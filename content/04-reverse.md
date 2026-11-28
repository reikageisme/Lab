@track reverse
@title Dịch ngược (Reverse)
@icon 🧩
@color #c77dff
@summary Đọc hiểu chương trình khi không có mã nguồn: từ biên dịch, định dạng ELF/PE, hợp ngữ x86-64 tới Ghidra, gdb và các crackme kinh điển.
@tools Ghidra, IDA Free, Binary Ninja Cloud, gdb + pwndbg/GEF, strings, ltrace/strace, dnSpy/ILSpy, jadx

=== bien-dich | Từ mã nguồn tới file thực thi | 1 | 30
## Quá trình biên dịch C

```
main.c ──(tiền xử lý)──▶ ──(biên dịch)──▶ main.s (hợp ngữ) ──(hợp dịch)──▶ main.o ──(liên kết)──▶ main (ELF)
```

```bash
gcc -o hello hello.c        # biên dịch
gcc -S hello.c              # chỉ ra file hợp ngữ hello.s
gcc -g -O0 -o hello hello.c # kèm thông tin debug, không tối ưu — dễ đọc nhất
```

Khi biên dịch, **tên biến cục bộ, comment, cấu trúc vòng lặp** biến mất. Reverse là quá trình *dựng lại ý nghĩa* từ phần còn lại.

## Định dạng file thực thi

| Hệ điều hành | Định dạng | Magic |
|---|---|---|
| Linux | **ELF** | `7F 45 4C 46` |
| Windows | **PE** (.exe, .dll) | `MZ` |
| macOS | Mach-O | `CF FA ED FE` |
| Android | DEX trong APK | `dex\n035` |

## Biên dịch và thông dịch

- **Biên dịch ra mã máy**: C, C++, Rust, Go → khó đọc nhất.
- **Bytecode** chạy trên máy ảo: Java (`.class`), C# (.NET), Python (`.pyc`) → **dịch ngược gần như về mã nguồn** bằng jadx, dnSpy/ILSpy, pycdc/uncompyle6.
- **Script**: JavaScript, PowerShell → đọc trực tiếp, nhưng thường bị *làm rối* (obfuscate).

## Bước trinh sát đầu tiên

```bash
file ./chall              # ELF 64-bit? stripped? static?
strings -n 6 ./chall      # chuỗi: thông báo, flag giả, tên hàm
checksec --file=./chall   # các cơ chế bảo vệ
ltrace ./chall            # các lời gọi thư viện (strcmp lộ mật khẩu!)
strace ./chall            # các system call
```

> [!TIP]
> `stripped` nghĩa là đã xoá tên hàm. `not stripped` → bạn sẽ thấy tên `main`, `check_password`… trong Ghidra — dễ hơn rất nhiều.
--- quiz
? Ngôn ngữ nào dịch ngược gần như về mã nguồn gốc dễ nhất?
- C
- Rust
+ Java / C#
? ltrace dùng để làm gì?
+ Theo dõi các lời gọi hàm thư viện như strcmp, printf
- Xem magic bytes
- Biên dịch chương trình
? File ELF "stripped" nghĩa là?
+ Đã bị xoá bảng tên hàm/ký hiệu
- Bị hỏng
- Được nén
--- exercise
Bạn chạy `ltrace ./crackme` và nhập `abc`. Output có dòng:

```
strcmp("abc", "s3cr3t_k3y")                      = -18
```

Mật khẩu đúng là gì?
answer: s3cr3t_k3y
hint: strcmp so sánh input của bạn với chuỗi đúng.
solution:
Chương trình so sánh input với `s3cr3t_k3y` bằng `strcmp` — ltrace in ra cả hai tham số. Đây là crackme dễ nhất và là lý do luôn thử `ltrace` trước.
--- practice
- [crackmes.one — kho crackme theo độ khó](https://crackmes.one/)

=== assembly | Hợp ngữ x86-64 cơ bản | 1 | 50
## Thanh ghi (register)

| 64-bit | 32-bit | Vai trò quen thuộc |
|---|---|---|
| `rax` | `eax` | Giá trị trả về của hàm |
| `rdi, rsi, rdx, rcx, r8, r9` | | Tham số 1→6 (Linux System V ABI) |
| `rsp` | | Đỉnh stack |
| `rbp` | | Đáy stack frame |
| `rip` | | Lệnh tiếp theo sẽ chạy |

Trên Windows x64, 4 tham số đầu là `rcx, rdx, r8, r9`.

## Lệnh cơ bản (cú pháp Intel: `lệnh đích, nguồn`)

```nasm
mov  rax, 5          ; rax = 5
add  rax, rbx        ; rax += rbx
sub  rax, 1          ; rax -= 1
imul rax, 3          ; rax *= 3
xor  eax, eax        ; eax = 0  (cách đặt 0 phổ biến)
shl  rax, 2          ; rax <<= 2  (nhân 4)
lea  rax, [rbx+rcx*4]; rax = rbx + rcx*4 (tính địa chỉ, hay dùng để tính toán)
push rax / pop rax   ; đưa vào / lấy ra khỏi stack
call func / ret      ; gọi hàm / trở về
```

## So sánh và nhảy

```nasm
cmp  eax, 0x539      ; so sánh eax với 1337 (đặt cờ)
jne  wrong           ; nhảy nếu KHÔNG bằng
je / jz              ; nhảy nếu bằng
jg / jl              ; lớn hơn / nhỏ hơn (có dấu)
ja / jb              ; lớn hơn / nhỏ hơn (không dấu)
```

Mẫu `if`:

```nasm
cmp  dword [rbp-4], 0x539
jne  .else
lea  rdi, [rel msg_ok]   ; "Correct!"
call puts
```

> [!TIP]
> Khi gặp `cmp` ngay trước nhánh in "Correct"/"Wrong" — giá trị được so sánh chính là đáp án bạn tìm.

## Byte order — little-endian

x86 lưu số **byte thấp trước**. Số `0x12345678` nằm trong bộ nhớ là `78 56 34 12`.
--- quiz
? Trên Linux x86-64, tham số đầu tiên của hàm nằm ở thanh ghi nào?
+ rdi
- rax
- rcx
? Lệnh xor eax, eax có tác dụng gì?
+ Đặt eax bằng 0
- Đảo dấu eax
- Không làm gì
? Bộ nhớ chứa các byte 78 56 34 12 (little-endian). Giá trị số 32-bit là?
+ 0x12345678
- 0x78563412
- 0x87654321
--- exercise
Sau khi chạy đoạn lệnh sau, `eax` bằng bao nhiêu (số thập phân)?

```nasm
mov  eax, 5
add  eax, 3
shl  eax, 2
sub  eax, 1
```
answer: 31
hint: shl eax, 2 = nhân 4.
solution:
5 → 8 → 8×4 = 32 → 31. Kết quả **31**.
--- practice
- [Compiler Explorer — xem C biên dịch ra hợp ngữ](https://godbolt.org/)
- [x86-64 cheat sheet (Brown University)](https://cs.brown.edu/courses/cs033/docs/guides/x64_cheatsheet.pdf)

=== ghidra | Phân tích tĩnh với Ghidra | 2 | 45
## Ghidra là gì?

Bộ công cụ reverse miễn phí của NSA: disassembler + **decompiler** (dịch ngược ra mã giả C).

## Quy trình

1. *File → New Project → Import File* → chọn binary → **Analyze** (để mặc định).
2. **Symbol Tree → Functions**: tìm `main`. Binary stripped? Vào `entry` → tham số đầu của `__libc_start_main` chính là `main`.
3. **Window → Defined Strings**: tìm "Correct", "flag", "Wrong" → *References* để nhảy tới code dùng chuỗi đó.
4. Đọc mã giả ở cửa sổ **Decompile**.

## Làm mã giả dễ đọc

- `L` — đổi tên biến/hàm (`local_28` → `input`).
- `Ctrl+L` / chuột phải *Retype Variable* — đặt đúng kiểu (`char[32]`, `int`).
- `;` — thêm comment.
- Chuột phải hằng số → hiển thị dạng char/hex/decimal.

## Ví dụ mã giả điển hình

```c
undefined8 main(void) {
  char input[32];
  int i;
  printf("Password: ");
  scanf("%31s", input);
  for (i = 0; i < 8; i++) {
    if ((input[i] ^ 0x13) != secret[i]) {
      puts("Wrong!");
      return 1;
    }
  }
  puts("Correct!");
  return 0;
}
```

Đọc: mỗi ký tự input XOR `0x13` phải bằng `secret[i]` → **đảo ngược**: `input[i] = secret[i] ^ 0x13`. Double-click `secret` để xem dữ liệu, rồi tính bằng Python.

## Mẫu "đảo ngược phép biến đổi"

| Kiểm tra trong code | Lời giải |
|---|---|
| `in[i] ^ k == s[i]` | `in[i] = s[i] ^ k` |
| `in[i] + k == s[i]` | `in[i] = s[i] - k` |
| `in[i] * 3 % 256 == s[i]` | Nhân nghịch đảo của 3 mod 256 |
| Hàm băm phức tạp | Brute-force từng ký tự hoặc dùng **z3** / **angr** |
--- quiz
? Phím tắt đổi tên biến trong Ghidra?
+ L
- R
- N
? Code kiểm tra (input[i] + 7) == secret[i]. Công thức tìm input?
+ input[i] = secret[i] - 7
- input[i] = secret[i] + 7
- input[i] = secret[i] ^ 7
? Cách nhanh để tìm đoạn code kiểm tra mật khẩu trong binary?
+ Tìm chuỗi "Correct"/"Wrong" trong Defined Strings rồi xem References
- Đọc từ địa chỉ đầu tiên
- Chạy strings rồi đoán
--- exercise
Mã giả từ Ghidra:

```c
int target[7] = {117, 54, 121, 54, 117, 118, 54};
for (i = 0; i < 7; i++)
    if (input[i] + 3 != target[i]) return fail();
return win();
```

Input đúng là chuỗi gì?
answer: r3v3rs3
hint: input[i] = target[i] - 3, rồi đổi số sang ký tự ASCII.
solution:
```python
''.join(chr(x - 3) for x in [117, 54, 121, 54, 117, 118, 54])
# 'r3v3rs3'
```
--- practice
- [Ghidra — tải về](https://ghidra-sre.org/)
- [picoCTF Reverse Engineering](https://play.picoctf.org/practice?category=3)

=== gdb | Phân tích động với gdb | 2 | 40
## Khi nào dùng phân tích động?

Khi logic quá rối để đọc tĩnh, hoặc giá trị chỉ được tính lúc chạy (giải mã chuỗi, sinh khoá). Ta **chạy chương trình, dừng ở điểm cần**, và đọc giá trị.

## gdb + pwndbg (hoặc GEF)

Cài pwndbg để có giao diện hiện sẵn thanh ghi, stack, mã lệnh.

```bash
gdb ./chall
```

```
pwndbg> info functions         # liệt kê hàm
pwndbg> disassemble main       # xem hợp ngữ
pwndbg> break *main+87         # breakpoint tại địa chỉ
pwndbg> break strcmp           # dừng khi gọi strcmp
pwndbg> run                    # chạy (r)
pwndbg> next / step / ni / si  # đi từng dòng / từng lệnh
pwndbg> continue               # chạy tiếp (c)
pwndbg> x/s $rsi               # in chuỗi tại địa chỉ trong rsi
pwndbg> x/8gx $rsp             # 8 giá trị 64-bit trên stack (hex)
pwndbg> set $rax = 0           # sửa thanh ghi
pwndbg> set {int}0x404040 = 1  # sửa bộ nhớ
```

## Mẹo kinh điển

- Đặt breakpoint ở `strcmp`/`memcmp` → đọc `x/s $rdi` và `x/s $rsi` để thấy chuỗi đúng.
- Tại lệnh `cmp` trước nhánh "Correct", đọc giá trị so sánh.
- **Đổi luồng**: sửa cờ hoặc `set $rip` để nhảy thẳng vào nhánh in flag (khi flag được giải mã trong chương trình).

## Anti-debug

Chương trình có thể phát hiện debugger: `ptrace(PTRACE_TRACEME)`, đo thời gian, đọc `/proc/self/status` (TracerPid). Vượt qua: patch lệnh nhảy (`jne` → `je`) hoặc sửa giá trị trả về trong gdb.
--- quiz
? Lệnh gdb nào in chuỗi tại địa chỉ trong thanh ghi rsi?
+ x/s $rsi
- print rsi
- info rsi
? Muốn dừng mỗi khi chương trình gọi strcmp, dùng lệnh nào?
+ break strcmp
- watch strcmp
- run strcmp
? Hàm ptrace(PTRACE_TRACEME) thường được dùng để?
+ Phát hiện chương trình đang bị debug
- Tăng tốc chương trình
- Mã hoá chuỗi
--- exercise
Trong gdb, lệnh nào hiển thị **8 giá trị 64-bit dạng hex** bắt đầu từ đỉnh stack? (gõ đúng lệnh)
answer: x/8gx $rsp
hint: x/[số lượng][g = giant 8 byte][x = hex] địa chỉ
solution:
`x/8gx $rsp` — `8` phần tử, `g` = 8 byte, `x` = hiển thị hex, bắt đầu tại `$rsp`.
--- practice
- [pwndbg](https://github.com/pwndbg/pwndbg)
- [GEF](https://github.com/hugsy/gef)

=== bytecode | Java, .NET, Python, Android | 2 | 30
## Ngôn ngữ bytecode — dễ thở hơn nhiều

| Nền tảng | File | Công cụ dịch ngược |
|---|---|---|
| Java | `.class`, `.jar` | **jadx**, JD-GUI, CFR |
| Android | `.apk` (DEX) | **jadx-gui**, apktool (smali) |
| .NET (C#) | `.exe`, `.dll` | **dnSpy / ILSpy** |
| Python | `.pyc`, exe đóng gói PyInstaller | `pyinstxtractor` + `pycdc` / `uncompyle6` |
| JavaScript | `.js` rối | DevTools "Pretty print", de4js |

## Python: PyInstaller

```bash
python pyinstxtractor.py chall.exe     # trích ra thư mục chall.exe_extracted/
pycdc chall.exe_extracted/chall.pyc    # dịch ngược .pyc
```

Chú ý **phiên bản Python** phải khớp, công cụ dịch ngược hỗ trợ tốt tới đâu thì đọc bytecode (`dis`) cho phần còn lại.

## Android APK

```bash
jadx-gui app.apk     # đọc code Java dịch ngược
apktool d app.apk    # giải nén tài nguyên + smali
```

Tìm trong `AndroidManifest.xml` (activity, quyền), `res/values/strings.xml`, và các lớp xử lý đăng nhập/kiểm tra.

## JavaScript bị làm rối

- Định dạng lại (Pretty print `{}` trong DevTools).
- Đặt breakpoint ngay trước hàm kiểm tra, đọc biến trong Console.
- Thay `eval(` bằng `console.log(` để xem code bị giải nén.
--- quiz
? Công cụ nào dịch ngược ứng dụng .NET (C#)?
+ dnSpy / ILSpy
- jadx
- pycdc
? File exe được đóng gói bằng PyInstaller, bước đầu tiên là?
+ Trích xuất bằng pyinstxtractor
- Mở bằng dnSpy
- Chạy strings là đủ
--- exercise
Công cụ phổ biến nhất có giao diện đồ hoạ để **dịch ngược file APK Android ra mã Java** tên là gì?
answer: jadx || jadx-gui
hint: 4 chữ cái, bắt đầu bằng j.
solution:
**jadx / jadx-gui** dịch DEX trong APK ra Java dễ đọc. `apktool` dùng khi cần sửa và đóng gói lại (smali).
--- practice
- [jadx](https://github.com/skylot/jadx)
- [dnSpyEx](https://github.com/dnSpyEx/dnSpy)

=== reverse-nang-cao | Reverse nâng cao: obfuscation, VM, symbolic | 3 | 40
## Kỹ thuật làm rối thường gặp

- **Packer** (UPX…): code thật bị nén, giải nén lúc chạy. `upx -d` cho UPX; packer tuỳ biến → dump bộ nhớ sau khi giải nén.
- **Control-flow flattening**: mọi khối code nằm trong một vòng `switch` lớn.
- **Mã hoá chuỗi**: chuỗi chỉ được giải mã lúc chạy → phân tích động.
- **Custom VM**: chương trình tự định nghĩa tập lệnh riêng và một "máy ảo" thông dịch bytecode. Cách giải: viết **disassembler** cho tập lệnh đó, rồi đọc chương trình bytecode.

## Thực thi biểu tượng (symbolic execution)

Thay vì đọc hết logic, mô tả input là **biến** và để solver tìm giá trị thoả điều kiện.

### z3

```python
from z3 import *
x = [BitVec(f'x{i}', 8) for i in range(4)]
s = Solver()
s.add(x[0] + x[1] == 0xd5, x[1] ^ x[2] == 0x1f, x[2] * 3 == 0x13b % 256, x[3] == x[0] - 2)
if s.check() == sat:
    m = s.model()
    print(bytes(m[c].as_long() for c in x))
```

### angr

```python
import angr
p = angr.Project('./chall', auto_load_libs=False)
sm = p.factory.simulation_manager(p.factory.entry_state())
sm.explore(find=lambda s: b'Correct' in s.posix.dumps(1))
print(sm.found[0].posix.dumps(0))
```

## Khi nào dùng gì

| Tình huống | Hướng |
|---|---|
| Phép biến đổi đảo ngược được | Viết hàm ngược bằng Python |
| Nhiều ràng buộc số học đan xen | **z3** |
| Logic dài nhưng kết quả chỉ cần "đi tới nhánh đúng" | **angr** |
| So sánh từng ký tự, có phản hồi theo ký tự | Brute-force từng vị trí (side-channel) |
--- quiz
? UPX là gì?
+ Một packer nén file thực thi
- Một decompiler
- Một debugger
? Công cụ nào giải hệ ràng buộc như x0 + x1 == 0xd5?
+ z3
- binwalk
- Wireshark
? Gặp chương trình tự định nghĩa tập lệnh và thông dịch bytecode riêng, hướng tiếp cận là?
+ Viết disassembler cho tập lệnh đó rồi phân tích bytecode
- Dùng exiftool
- Bỏ qua phần VM
--- exercise
Lệnh nào **giải nén** một file thực thi đã bị nén bằng UPX? (gõ đầy đủ lệnh với tuỳ chọn, không cần tên file)
answer: upx -d
hint: d = decompress.
solution:
`upx -d chall` khôi phục file gốc. Nếu header UPX bị sửa để chặn lệnh này, có thể sửa lại chữ ký `UPX!` hoặc dump từ bộ nhớ khi chạy.
--- practice
- [z3 Python guide](https://ericpony.github.io/z3py-tutorial/guide-examples.htm)
- [angr docs](https://docs.angr.io/)
