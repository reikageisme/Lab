@track pwn
@title Khai thác nhị phân (Pwn)
@icon 💥
@color #ff6b6b
@summary Hiểu bộ nhớ tiến trình, các lớp lỗi an toàn bộ nhớ trong C/C++, cơ chế bảo vệ hiện đại và bộ công cụ. Thực hành có hướng dẫn trên pwn.college và picoCTF.
@tools gdb + pwndbg, pwntools, checksec, ROPgadget, Docker

=== bo-nho-tien-trinh | Bộ nhớ của một tiến trình | 1 | 40
## Bố cục bộ nhớ (Linux, đơn giản hoá)

```
Địa chỉ cao
┌──────────────────┐
│      Stack       │  biến cục bộ, địa chỉ trả về — mọc XUỐNG
│        ↓         │
│                  │
│        ↑         │
│       Heap       │  malloc/new — mọc LÊN
├──────────────────┤
│   .bss / .data   │  biến toàn cục
├──────────────────┤
│      .text       │  mã lệnh (chỉ đọc + thực thi)
└──────────────────┘
Địa chỉ thấp
```

## Stack frame

Mỗi lần gọi hàm, một **stack frame** được tạo:

```
     ┌─────────────────────┐ địa chỉ cao
     │ tham số (nếu có)     │
     │ địa chỉ trả về       │ ← lệnh call đẩy vào; ret lấy ra
     │ rbp cũ (saved rbp)   │
rbp →├─────────────────────┤
     │ biến cục bộ          │ ví dụ char buf[64]
rsp →└─────────────────────┘ địa chỉ thấp
```

Điểm mấu chốt: **mảng cục bộ nằm ngay dưới dữ liệu điều khiển** (saved rbp, địa chỉ trả về). Nếu chương trình ghi quá kích thước mảng, nó sẽ ghi đè lên những dữ liệu này — đó là gốc rễ của lớp lỗi *stack buffer overflow*.

## Vì sao học phần này?

- Hiểu vì sao C/C++ cần cẩn thận và vì sao Rust, Go, Java an toàn bộ nhớ.
- Là nền tảng cho Reverse, phân tích mã độc, và các bài Pwn trong CTF.
- Lập trình viên hiểu lỗi sẽ viết code an toàn hơn.

## Quy ước gọi hàm cần nhớ (x86-64 Linux)

- Tham số: `rdi, rsi, rdx, rcx, r8, r9`.
- Giá trị trả về: `rax`.
- `call` = push địa chỉ lệnh kế tiếp + nhảy; `ret` = pop vào `rip`.
--- quiz
? Biến cục bộ char buf[64] của một hàm nằm ở vùng nhớ nào?
+ Stack
- Heap
- .text
? Lệnh ret lấy giá trị nào để quyết định chạy tiếp ở đâu?
+ Địa chỉ trả về nằm trên stack
- Giá trị trong rax
- Địa chỉ đầu hàm main
? Vùng nhớ cấp phát bằng malloc gọi là?
- Stack
+ Heap
- .bss
--- exercise
Bộ nhớ cấp phát động bằng `malloc()` trong C nằm ở vùng nào? (gõ tên tiếng Anh)
answer: heap
hint: Vùng mọc lên, đối lập với stack.
solution:
**Heap**. Stack dành cho biến cục bộ và khung hàm, được giải phóng tự động khi hàm trả về; heap tồn tại tới khi `free()`.
--- practice
- [pwn.college — Program Interaction & Memory](https://pwn.college/)

=== loi-bo-nho | Các lớp lỗi an toàn bộ nhớ | 2 | 40
## Bản đồ lỗi

| Lớp lỗi | Nguyên nhân | Ví dụ hàm/tình huống nguy hiểm |
|---|---|---|
| **Stack buffer overflow** | Ghi quá kích thước mảng trên stack | `gets`, `strcpy`, `scanf("%s")`, `read` với kích thước sai |
| **Heap overflow** | Ghi quá vùng malloc | `memcpy` với độ dài do người dùng quyết định |
| **Format string** | Dùng input làm chuỗi định dạng | `printf(user_input)` thay vì `printf("%s", user_input)` |
| **Use-after-free (UAF)** | Dùng con trỏ sau khi đã `free` | Con trỏ không được đặt về NULL |
| **Double free** | `free` hai lần cùng vùng nhớ | Logic dọn dẹp lặp |
| **Integer overflow** | Phép tính vượt giới hạn kiểu số | `size = n * sizeof(x)` bị tràn → cấp phát thiếu |
| **Off-by-one** | Sai một đơn vị ở biên | `for (i = 0; i <= len; i++)` |

## Phiên bản sai và đúng

```c
// SAI
char name[32];
gets(name);                  // không giới hạn độ dài — đã bị loại khỏi chuẩn C11
printf(name);                // input trở thành chuỗi định dạng

// ĐÚNG
char name[32];
if (fgets(name, sizeof name, stdin)) {
    name[strcspn(name, "\n")] = 0;
    printf("%s\n", name);
}
```

```c
// Integer overflow khi tính kích thước
size_t total;
if (__builtin_mul_overflow(count, sizeof(item_t), &total)) abort();
item_t *items = malloc(total);
```

## Tác động

Ghi đè dữ liệu điều khiển có thể làm chương trình **crash** (từ chối dịch vụ) hoặc tệ hơn là bị chiếm luồng thực thi. Vì thế các hệ điều hành hiện đại có nhiều lớp bảo vệ (bài tiếp theo) — và vì thế ngành công nghiệp đang chuyển sang ngôn ngữ an toàn bộ nhớ như Rust.

## Công cụ tìm lỗi khi lập trình

- `gcc -Wall -Wextra -Wformat-security`
- **AddressSanitizer**: `gcc -fsanitize=address -g` — báo ngay khi ghi tràn hoặc dùng sau free.
- **Valgrind**, fuzzing với **AFL++** / libFuzzer.
--- quiz
? Dòng nào có lỗi format string?
+ printf(user_input);
- printf("%s", user_input);
- puts(user_input);
? Hàm nào nguy hiểm đến mức đã bị loại khỏi chuẩn C11?
+ gets
- fgets
- strncpy
? Công cụ nào của trình biên dịch phát hiện ghi tràn bộ nhớ lúc chạy?
+ AddressSanitizer (-fsanitize=address)
- strip
- objdump
--- exercise
Lỗi khi chương trình tiếp tục sử dụng một con trỏ **sau khi vùng nhớ đã được free** có tên viết tắt 3 chữ cái là gì?
answer: UAF
hint: Use-After-Free.
solution:
**UAF — Use-After-Free**. Phòng tránh: đặt con trỏ về `NULL` sau khi `free`, dùng smart pointer (C++), hoặc ngôn ngữ có quản lý vòng đời (Rust).
--- practice
- [AddressSanitizer](https://github.com/google/sanitizers/wiki/AddressSanitizer)

=== co-che-bao-ve | Cơ chế bảo vệ hiện đại | 2 | 35
## checksec

```bash
$ checksec --file=./chall
    Arch:     amd64-64-little
    RELRO:    Full RELRO
    Stack:    Canary found
    NX:       NX enabled
    PIE:      PIE enabled
```

| Bảo vệ | Ý nghĩa | Chống lại |
|---|---|---|
| **NX / DEP** | Vùng dữ liệu (stack, heap) không được thực thi | Chạy mã chèn vào stack |
| **Stack Canary** | Giá trị ngẫu nhiên đặt trước địa chỉ trả về, kiểm tra trước khi `ret` | Ghi tràn liên tục trên stack |
| **ASLR** | Ngẫu nhiên hoá địa chỉ stack, heap, thư viện mỗi lần chạy (cấu hình của OS) | Biết trước địa chỉ |
| **PIE** | Chính file thực thi cũng được nạp ở địa chỉ ngẫu nhiên | Biết trước địa chỉ code |
| **RELRO (Full)** | Bảng GOT chỉ đọc sau khi nạp | Ghi đè con trỏ hàm trong GOT |
| **FORTIFY_SOURCE** | Thay hàm nguy hiểm bằng bản có kiểm tra độ dài khi biết kích thước | Tràn với hàm libc |
| **CET / Shadow stack** | Phần cứng lưu bản sao địa chỉ trả về | Chiếm luồng qua ret |

## Bật bảo vệ khi biên dịch

```bash
gcc -O2 -fstack-protector-strong -D_FORTIFY_SOURCE=2 -fPIE -pie \
    -Wl,-z,relro,-z,now -o app app.c
```

## Trong CTF

Bài Pwn nhập môn thường **tắt bớt** bảo vệ để bạn học từng khái niệm một; bài khó hơn bật dần và đòi hỏi kỹ thuật vượt qua từng lớp. Luôn chạy `checksec` đầu tiên — nó cho biết hướng đi.

> [!NOTE]
> Không có lớp bảo vệ nào là tuyệt đối — "defense in depth" là kết hợp nhiều lớp để kẻ tấn công cần nhiều lỗi cùng lúc.
--- quiz
? NX enabled nghĩa là?
+ Stack/heap không được thực thi như code
- Chương trình không có lỗi
- Địa chỉ được ngẫu nhiên hoá
? Stack canary phát hiện điều gì?
+ Dữ liệu trước địa chỉ trả về bị ghi đè
- Rò rỉ bộ nhớ
- Sai mật khẩu
? ASLR là cấu hình của?
+ Hệ điều hành
- Trình biên dịch
- Trình duyệt
--- exercise
Output `checksec` dưới đây. Cơ chế bảo vệ nào **đang bị tắt**? (gõ tên viết tắt như trong bảng)

```
RELRO:    Partial RELRO
Stack:    No canary found
NX:       NX enabled
PIE:      PIE enabled
```
answer: canary || stack canary
hint: Đọc dòng có chữ "No".
solution:
Dòng `Stack: No canary found` → **stack canary** bị tắt. Ngoài ra RELRO chỉ ở mức Partial (GOT vẫn ghi được). Khi viết phần mềm thật, bật `-fstack-protector-strong` và `-Wl,-z,relro,-z,now`.
--- practice
- [checksec](https://github.com/slimm609/checksec.sh)

=== cong-cu-pwn | Bộ công cụ và môi trường luyện Pwn | 2 | 30
## Môi trường

- Linux x86-64 (máy ảo/WSL/Docker). Bài thường cho kèm `Dockerfile` hoặc file `libc.so.6` — **dùng đúng phiên bản libc** của đề, công cụ `pwninit` giúp ghép tự động.
- gdb + **pwndbg** hoặc **GEF**.

## pwntools — thư viện Python số 1

```python
from pwn import *
context.binary = elf = ELF('./chall')   # đọc thông tin binary
io = process('./chall')                 # chạy cục bộ ; remote('host', port) cho server đề

io.recvuntil(b'> ')
io.sendline(b'hello')
print(io.recvline())

p64(0x401136)      # đóng gói số 64-bit thành 8 byte little-endian
u64(b'\x36\x11\x40\x00\x00\x00\x00\x00')   # ngược lại
cyclic(100)        # chuỗi không lặp — tìm vị trí ghi đè khi crash
cyclic_find(0x6161616c)
elf.symbols['main'], elf.got['puts']
gdb.attach(io)     # mở gdb gắn vào tiến trình
```

## Công cụ khác

| Công cụ | Dùng để |
|---|---|
| `ROPgadget`, `ropper` | Liệt kê các đoạn lệnh nhỏ kết thúc bằng `ret` |
| `one_gadget` | Tìm điểm nhảy đặc biệt trong libc |
| `patchelf`, `pwninit` | Ghép binary với đúng libc/loader |
| `seccomp-tools` | Đọc bộ lọc system call |

## Lộ trình luyện tập hợp pháp

1. **pwn.college** (Arizona State University) — miễn phí, từ con số 0, có video bài giảng và môi trường trong trình duyệt. *Khuyên dùng số 1.*
2. **picoCTF** — Binary Exploitation từ dễ tới trung bình.
3. **ROP Emporium** — chuyên đề ROP có hướng dẫn.
4. **pwnable.kr / pwnable.tw** — thử thách sau khi đã vững.
5. **How2Heap** (shellphish) — tài liệu heap kèm ví dụ.
--- quiz
? Hàm pwntools nào đóng gói một số thành 8 byte little-endian?
+ p64
- u64
- pack8
? cyclic() trong pwntools dùng để?
+ Tạo chuỗi không lặp giúp xác định vị trí ghi đè khi chương trình crash
- Mã hoá dữ liệu
- Kết nối server
? Nền tảng nào được khuyên dùng đầu tiên để học Pwn từ số 0?
+ pwn.college
- factordb
- jwt.io
--- exercise
Trong pwntools, hàm **ngược** của `p64` (chuyển 8 byte little-endian thành số) tên là gì?
answer: u64
hint: u = unpack.
solution:
`u64(b'...8 byte...')` trả về số nguyên. Tương tự `p32/u32`, `p16/u16`.
--- practice
- [pwn.college](https://pwn.college/)
- [ROP Emporium](https://ropemporium.com/)
- [pwntools docs](https://docs.pwntools.com/)

=== pwn-nang-cao | Lộ trình nâng cao và lập trình an toàn | 3 | 30
## Các chủ đề nâng cao

| Chủ đề | Nội dung chính | Nơi học |
|---|---|---|
| Return-oriented programming | Tái sử dụng đoạn code có sẵn khi NX bật | ROP Emporium, pwn.college |
| Heap glibc | Cấu trúc chunk, tcache, fastbin | How2Heap, pwn.college |
| Format string nâng cao | Đọc/ghi bộ nhớ tuỳ ý | picoCTF, pwn.college |
| Sandbox / seccomp | Hạn chế system call | pwn.college |
| Kernel | Driver, race condition | pwn.college Kernel module |
| Browser / JIT | Engine JavaScript | Nghiên cứu chuyên sâu |

## Tư duy của người phòng thủ

Mỗi kỹ thuật tấn công đều có biện pháp tương ứng — hiểu cả hai chiều là giá trị lớn nhất của mảng Pwn:

- Viết C/C++: hàm có giới hạn độ dài, kiểm tra tràn số, sanitizers, fuzzing trong CI.
- Dùng ngôn ngữ an toàn bộ nhớ cho code mới (Rust, Go, Swift, Java/C#).
- Bật đầy đủ cờ biên dịch bảo vệ, cập nhật libc và kernel.
- Mô hình đặc quyền tối thiểu, sandbox tiến trình xử lý dữ liệu không tin cậy.

## Fuzzing — cách tìm lỗi bộ nhớ hiệu quả nhất

```bash
# AFL++ cơ bản
afl-cc -fsanitize=address -o target target.c
afl-fuzz -i seeds/ -o findings/ -- ./target @@
```

Fuzzer sinh input ngẫu nhiên có định hướng; ASan biến lỗi âm thầm thành crash dễ thấy.

> [!TIP]
> Mục tiêu dài hạn: tham gia các giải CTF đội nhóm, rồi chuyển kỹ năng sang **nghiên cứu lỗ hổng có trách nhiệm** và bug bounty.
--- quiz
? Ngôn ngữ nào được khuyến nghị cho code mới để tránh lớp lỗi bộ nhớ?
+ Rust
- C
- Hợp ngữ
? Kết hợp fuzzing với AddressSanitizer giúp gì?
+ Biến lỗi bộ nhớ âm thầm thành crash dễ phát hiện
- Chương trình chạy nhanh hơn
- Mã hoá input
--- exercise
Fuzzer mã nguồn mở phổ biến, tên gồm 3 chữ cái viết hoa và hai dấu cộng, được dùng trong ví dụ trên là gì?
answer: AFL++ || afl++ || afl
hint: American Fuzzy Lop.
solution:
**AFL++** (American Fuzzy Lop plus plus), bản kế thừa cộng đồng của AFL. Các lựa chọn khác: libFuzzer, honggfuzz.
--- practice
- [How2Heap](https://github.com/shellphish/how2heap)
- [AFL++](https://github.com/AFLplusplus/AFLplusplus)
