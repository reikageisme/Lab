@track misc
@title Misc — đủ thứ thú vị
@icon 🎲
@color #ff9f43
@summary Mã hoá lạ, Morse, QR, ngôn ngữ "dị", lập trình tự động hoá, Git, sandbox/jail. Mảng rèn sự linh hoạt và khả năng tự học công cụ mới.
@tools CyberChef, dCode, Python, zbarimg, git

=== ma-hoa-la | Morse, Baudot, Braille và các bảng mã khác | 1 | 25
## Morse

Dấu chấm (`.`) và gạch (`-`), chữ cách nhau bằng khoảng trắng, từ cách nhau bằng `/`.

| A `.-` | B `-...` | C `-.-.` | D `-..` | E `.` | F `..-.` |
|---|---|---|---|---|---|
| G `--.` | H `....` | I `..` | J `.---` | K `-.-` | L `.-..` |
| M `--` | N `-.` | O `---` | P `.--.` | Q `--.-` | R `.-.` |
| S `...` | T `-` | U `..-` | V `...-` | W `.--` | X `-..-` |
| Y `-.--` | Z `--..` | 0 `-----` | 1 `.----` | | |

Biến thể ngụy trang: `0/1`, `A/B`, âm thanh bíp dài/ngắn, đèn nhấp nháy.

## Các "bảng mã" hay gặp

| Tên | Nhận diện |
|---|---|
| **Bacon** | Nhóm 5 chữ chỉ gồm A/B (hoặc hai kiểu chữ) |
| **Braille** | Ký tự ⠁⠃⠉ |
| **Semaphore, cờ hàng hải** | Hình người cầm cờ / lá cờ |
| **Pigpen** | Ký hiệu hình ô vuông, chữ V |
| **Tap code** | Cặp số 1–5 (gõ tù) |
| **Baudot / ITA2** | Mã 5 bit |
| **Leet speak** | `h4ck3r` |

> [!TIP]
> **dCode.fr** có công cụ "Cipher Identifier" — dán bản mã vào, nó gợi ý loại mã khả dĩ.
--- quiz
? Trong Morse, chữ E là?
+ .
- -
- ..
? Bản mã gồm các nhóm 5 chữ chỉ có A và B nhiều khả năng là?
+ Bacon cipher
- Base64
- Morse
--- exercise
Giải mã Morse sau (gõ chữ thường hoặc hoa đều được):

```
-.-. - ..-. / .-. --- -.-. -.- ...
```
answer: ctf rocks || ctfrocks
hint: Dấu / ngăn cách từ. Toolbox → Morse decode.
solution:
`-.-.`=C `-`=T `..-.`=F / `.-.`=R `---`=O `-.-.`=C `-.-`=K `...`=S → **CTF ROCKS**.
--- practice
- [dCode — Cipher Identifier](https://www.dcode.fr/cipher-identifier)

=== qr-barcode | QR code, barcode và ảnh | 1 | 20
## QR code

```bash
zbarimg qr.png            # đọc QR/barcode từ ảnh
qrencode -o out.png "hi"  # tạo QR
```

Bài thường gặp:

- QR bị **thiếu một phần** → QR có mã sửa lỗi (Reed–Solomon) mức L/M/Q/H khôi phục được 7–30% dữ liệu. Vẽ lại 3 ô định vị (ba hình vuông ở góc) là đọc được.
- QR **đảo màu** → đảo lại rồi quét.
- Nhiều QR nhỏ ghép thành ảnh lớn → cắt và quét từng cái (script Python + `pyzbar`).

## Barcode 1D

Code128, EAN-13, Code39… `zbarimg` đọc được đa số. Có thể bị vẽ bằng ký tự `|` và khoảng trắng trong file văn bản — chuyển thành ảnh rồi quét.

## Ảnh "ẩn" trong dữ liệu

- Chuỗi dài chỉ gồm `0/1` với độ dài là số chính phương (ví dụ 625 = 25×25) → vẽ thành lưới đen trắng có thể ra QR.

```python
from PIL import Image
bits = open('bits.txt').read().strip()
n = int(len(bits) ** 0.5)
img = Image.new('1', (n, n))
img.putdata([0 if b == '1' else 1 for b in bits])
img.resize((n*10, n*10)).save('out.png')
```
--- quiz
? QR code bị mất một phần vẫn có thể đọc được nhờ?
+ Mã sửa lỗi Reed–Solomon
- Mã hoá AES
- Base64
? Chuỗi 0/1 dài 625 ký tự gợi ý điều gì?
+ Có thể vẽ thành lưới 25×25 (ví dụ QR)
- Là mã Morse
- Là hash MD5
--- exercise
Một chuỗi nhị phân dài **841** ký tự. Nếu vẽ thành lưới vuông, mỗi cạnh có bao nhiêu ô?
answer: 29
hint: Căn bậc hai của 841.
solution:
√841 = **29** → lưới 29×29, đúng kích thước QR code phiên bản 3.

=== esolang | Ngôn ngữ lập trình "dị" (esolang) | 2 | 20
## Hay gặp nhất

| Ngôn ngữ | Nhận diện |
|---|---|
| **Brainfuck** | Chỉ gồm `+ - < > [ ] . ,` |
| **Ook!** | `Ook. Ook? Ook!` |
| **Whitespace** | Chỉ có dấu cách, tab, xuống dòng (file trông trống trơn!) |
| **Malbolge** | Ký tự loạn xạ, rất khó viết tay |
| **Piet** | Ảnh gồm các khối màu |
| **JSFuck** | Chỉ gồm `[ ] ( ) ! +` nhưng là JavaScript hợp lệ |
| **Befunge** | Lưới 2D với `> < ^ v` |

## Brainfuck trong 1 phút

Một mảng ô nhớ, một con trỏ:

| Lệnh | Ý nghĩa |
|---|---|
| `>` `<` | Dịch con trỏ phải/trái |
| `+` `-` | Tăng/giảm ô hiện tại |
| `.` | In ký tự ASCII của ô hiện tại |
| `[` `]` | Lặp khi ô hiện tại ≠ 0 |

```
++++++++[>++++++++<-]>+.   → in "A" (8×8 + 1 = 65)
```

Không cần học viết — chỉ cần **nhận ra** và dùng trình thông dịch online (dCode, tio.run) hoặc Toolbox của trang này.
--- quiz
? File văn bản trông hoàn toàn trống nhưng có kích thước vài KB có thể là?
+ Chương trình Whitespace
- Brainfuck
- Piet
? Đoạn code chỉ gồm [ ] ( ) ! + và chạy được trong trình duyệt là?
+ JSFuck
- Ook!
- Befunge
--- exercise
Chạy đoạn Brainfuck sau (Toolbox → Brainfuck) và cho biết nó in ra chữ gì:

```
++++++++[>++++++++<-]>+++.+.
```
answer: CD
hint: 8×8 = 64, cộng 3 = 67, rồi in, tăng 1, in.
solution:
Ô thứ hai = 64 + 3 = 67 (`C`), in; tăng lên 68 (`D`), in → **CD**.
--- practice
- [tio.run — chạy hàng trăm ngôn ngữ](https://tio.run/)

=== scripting | Lập trình tự động hoá giải bài | 2 | 30
## Bài "lập trình" trong CTF

Server đưa ra câu đố (phép tính, giải mã, mê cung…) và đòi trả lời **hàng trăm lần trong vài giây** — không thể làm tay.

## Khung script với pwntools

```python
from pwn import remote
import re

io = remote('chall.example.org', 31337)
while True:
    line = io.recvline(timeout=5).decode()
    print(line.strip())
    if 'flag{' in line:
        break
    m = re.search(r'(\d+) ([+*-]) (\d+) = \?', line)
    if m:
        a, op, b = int(m[1]), m[2], int(m[3])
        ans = a + b if op == '+' else a - b if op == '-' else a * b
        io.sendline(str(ans).encode())
```

> [!WARNING]
> Không dùng `eval()` lên dữ liệu server gửi về — server có thể gửi code Python độc hại. Tự phân tích bằng regex như trên.

## Kỹ năng hữu ích

- `re` (regex), `itertools` (hoán vị, tổ hợp), `collections.Counter`.
- Đọc nhanh tài liệu thư viện lạ — bài Misc hay buộc bạn dùng định dạng hoặc giao thức chưa gặp.
- Thuật toán cơ bản: BFS/DFS (mê cung), quy hoạch động, sắp xếp.
--- quiz
? Vì sao không nên eval() dữ liệu server gửi về?
+ Server có thể gửi code độc hại chạy trên máy bạn
- eval chạy chậm
- eval không hỗ trợ số lớn
? Thuật toán nào phù hợp tìm đường ngắn nhất trong mê cung lưới?
+ BFS
- Sắp xếp nổi bọt
- Tìm kiếm nhị phân
--- exercise
Viết script (hoặc tính nhanh): tổng các số nguyên từ **1 đến 1000** chia hết cho 3 **hoặc** 5 là bao nhiêu?
answer: 234168
hint: sum(i for i in range(1, 1001) if i % 3 == 0 or i % 5 == 0)
solution:
```python
sum(i for i in range(1, 1001) if i % 3 == 0 or i % 5 == 0)   # 234168
```
Lưu ý range(1, 1001) để tính cả 1000.

=== git-jail | Git forensics và sandbox (jail) | 3 | 30
## Git — kho báu lịch sử

```bash
git log --oneline --all          # mọi commit, mọi nhánh
git log -p -- secret.txt         # lịch sử thay đổi của một file
git show <hash>                  # chi tiết một commit
git stash list ; git reflog      # thứ "đã mất" thường còn ở đây
git fsck --lost-found            # object không thuộc commit nào
```

Bài kinh điển: mật khẩu từng bị commit rồi "xoá" ở commit sau — nhưng vẫn nằm trong lịch sử. Đây cũng là bài học thật: **bí mật đã commit phải coi là đã lộ**, cần thu hồi/đổi ngay; công cụ quét: `gitleaks`, `trufflehog`.

## Jail / sandbox escape (khái niệm)

Bài "jail" cho bạn nhập code trong một môi trường **bị giới hạn** (Python chặn `import`, bash chặn một số ký tự…) và yêu cầu đọc file flag. Bản chất là bài kiểm tra hiểu biết sâu về ngôn ngữ: những cách khác để truy cập hàm dựng sẵn, đối tượng, biến môi trường.

Bài học cho người phát triển:

- **Không thể** tạo sandbox an toàn bằng cách lọc chuỗi trong cùng tiến trình (blacklist từ khoá).
- Chạy code không tin cậy cần cô lập ở mức hệ điều hành: container hạn chế, seccomp, gVisor, máy ảo, WebAssembly.

Luyện tập jail có hướng dẫn: các bài *pyjail* trong picoCTF và kho writeup trên CTFtime.
--- quiz
? Mật khẩu từng bị commit vào Git rồi xoá ở commit sau. Điều đúng là?
+ Vẫn còn trong lịch sử, phải coi như đã lộ và đổi ngay
- Đã an toàn vì đã xoá
- Chỉ cần đổi tên file
? Cách đúng để chạy code không tin cậy là?
- Lọc từ khoá nguy hiểm bằng regex
+ Cô lập ở mức hệ điều hành (container hạn chế, seccomp, VM)
- Chạy với quyền root
--- exercise
Lệnh Git nào hiển thị **nhật ký mọi vị trí HEAD đã từng trỏ tới** (giúp tìm lại commit "bị mất" sau reset)?
answer: git reflog || reflog
hint: reference log.
solution:
`git reflog` — mỗi lần HEAD di chuyển (commit, checkout, reset) đều được ghi lại cục bộ, nên commit tưởng đã mất vẫn khôi phục được.
--- practice
- [gitleaks](https://github.com/gitleaks/gitleaks)
