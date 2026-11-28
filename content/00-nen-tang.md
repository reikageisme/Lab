@track nen-tang
@title Nền tảng
@icon 🧱
@color #7c8cff
@summary Bắt đầu từ số 0: CTF là gì, dựng môi trường, Linux, mạng, mã hoá dữ liệu và Python. Học xong phần này bạn đủ hành trang để vào mọi mảng.
@tools Kali/Ubuntu, WSL, VS Code, Python 3, CyberChef

=== ctf-la-gi | CTF là gì? Bản đồ toàn cảnh | 1 | 15
## CTF — Capture The Flag

**CTF** là cuộc thi an toàn thông tin, trong đó mỗi bài (challenge) giấu một chuỗi bí mật gọi là **flag**. Bạn tìm được flag, nộp lên hệ thống để nhận điểm. Flag thường có dạng cố định:

```
flag{day_la_flag}
picoCTF{...}
HTB{...}
```

Mục tiêu của CTF **không phải là phá hoại** mà là *luyện tư duy*: đọc hiểu hệ thống, tìm chỗ sai, chứng minh bằng một flag.

## Các thể thức thi

| Thể thức | Mô tả | Phù hợp |
|---|---|---|
| **Jeopardy** | Bảng bài chia theo mảng và điểm. Giải bài nào lấy điểm bài đó. | Người mới — **bắt đầu ở đây** |
| **Attack/Defense** | Mỗi đội giữ một server có lỗi, vừa vá vừa tấn công đội khác (trong luật). | Đội có kinh nghiệm |
| **King of the Hill** | Giành và giữ quyền kiểm soát một máy chung. | Trung/nâng cao |

## Các mảng (category) phổ biến

- **Web** — lỗi trong ứng dụng web: xác thực, phân quyền, xử lý input.
- **Crypto** — mật mã: từ Caesar cổ điển tới RSA, AES dùng sai cách.
- **Forensics** — điều tra số: phân tích file, ảnh, gói tin mạng, bộ nhớ, ổ đĩa.
- **Reverse Engineering** — đọc hiểu chương trình đã biên dịch để tìm logic ẩn.
- **Pwn (Binary Exploitation)** — lỗi quản lý bộ nhớ trong chương trình C/C++.
- **OSINT** — tình báo nguồn mở: tìm thông tin từ dữ liệu công khai.
- **Misc** — mọi thứ còn lại: mã hoá lạ, lập trình, đố mẹo.

> [!TIP]
> Đừng cố học tất cả cùng lúc. Lộ trình gợi ý: **Nền tảng → Crypto cơ bản + Forensics cơ bản → Web → Reverse → Pwn**. OSINT và Misc có thể xen kẽ bất kỳ lúc nào.

## Đạo đức và pháp luật — đọc kỹ

Kỹ năng CTF là kỹ năng *lưỡng dụng*. Quy tắc vàng:

1. **Chỉ thực hành trên hệ thống bạn được phép**: bài CTF, lab cá nhân, nền tảng luyện tập hợp pháp.
2. Không quét, thử, tấn công website/hệ thống thật khi chưa có văn bản cho phép. Ở Việt Nam, hành vi xâm nhập trái phép có thể bị xử lý theo Bộ luật Hình sự (Điều 289) và Luật An ninh mạng.
3. Không phá hạ tầng của chính giải đấu (DoS server, tấn công đội khác ngoài luật, chia sẻ flag).
4. Phát hiện lỗi thật? Báo cáo có trách nhiệm (responsible disclosure) hoặc qua chương trình bug bounty.

## Bắt đầu chơi ở đâu?

- **picoCTF** — dành cho người mới, có bài luyện tập quanh năm.
- **OverTheWire (Bandit)** — học Linux qua trò chơi.
- **CTFtime.org** — lịch các giải CTF trên thế giới, writeup của các đội.
--- quiz
? Flag là gì trong CTF?
- Một lỗ hổng bảo mật
+ Chuỗi bí mật chứng minh bạn đã giải xong bài
- Tên của đội chơi
> Flag là bằng chứng giải bài, thường có định dạng như flag{...}.
? Thể thức nào phù hợp nhất cho người mới bắt đầu?
+ Jeopardy
- Attack/Defense
- King of the Hill
> Jeopardy chia bài theo mảng và độ khó, có thể chọn bài vừa sức.
? Bạn tìm thấy một lỗi trên website của một công ty thật. Nên làm gì?
- Khai thác để lấy flag
- Đăng lên mạng xã hội
+ Báo cáo có trách nhiệm cho công ty hoặc qua bug bounty
> Hệ thống thật không phải bài CTF. Không khai thác; hãy báo cáo có trách nhiệm.
? Mảng nào tập trung vào phân tích chương trình đã biên dịch để hiểu logic?
- OSINT
+ Reverse Engineering
- Web
--- exercise
Flag đầu tiên của bạn! Flag thường có dạng `flag{...}`. Hãy nộp đúng flag sau (gõ lại hoặc copy):

```
flag{hello_ctf_world}
```
answer: flag{hello_ctf_world}
hint: Copy nguyên chuỗi, kể cả dấu ngoặc nhọn.
solution:
Chỉ cần nộp đúng nguyên văn `flag{hello_ctf_world}`. Hệ thống chấm so sánh không phân biệt hoa/thường và bỏ khoảng trắng thừa ở hai đầu — nhưng trong giải thật, flag thường **phân biệt hoa thường**, hãy luôn giữ nguyên.
--- practice
- [picoCTF Practice (picoGym)](https://play.picoctf.org/practice)
- [CTFtime — lịch thi và writeup](https://ctftime.org/)

=== moi-truong | Dựng môi trường làm việc | 1 | 30
## Bạn cần gì?

Một máy tính bình thường là đủ. Ta cần **một môi trường Linux** vì phần lớn công cụ CTF chạy tốt nhất trên Linux.

### Lựa chọn 1 — WSL2 (Windows, nhẹ nhất)

```powershell
wsl --install -d Ubuntu
```

Khởi động lại máy, mở "Ubuntu" từ Start Menu, tạo user/password. Xong!

### Lựa chọn 2 — Máy ảo Kali Linux (đầy đủ công cụ)

1. Cài **VirtualBox** hoặc **VMware Workstation Player** (miễn phí).
2. Tải bản *Kali Linux Virtual Machine* (đã đóng gói sẵn) từ trang chủ Kali.
3. Import vào VirtualBox, cấp tối thiểu **4 GB RAM, 2 CPU**.
4. Tài khoản mặc định ghi trên trang tải — đổi mật khẩu ngay sau khi đăng nhập.

> [!WARNING]
> Dùng chế độ mạng **NAT** cho máy ảo. Mọi file tải từ bài CTF (nhất là mảng Malware/Reverse) chỉ nên mở **trong máy ảo**, không mở trên máy thật.

### Lựa chọn 3 — Docker

Nếu đã quen Docker: `docker run -it --rm kalilinux/kali-rolling bash`.

## Bộ công cụ tối thiểu

```bash
sudo apt update && sudo apt install -y \
  python3 python3-pip git curl wget file binutils xxd \
  binwalk exiftool foremost steghide gdb netcat-openbsd \
  wireshark tshark sqlite3 john hashcat
pip3 install pwntools pycryptodome requests
```

| Nhóm | Công cụ | Dùng để |
|---|---|---|
| Đa năng | **CyberChef** (web) | Giải mã, đổi định dạng dữ liệu — "dao Thuỵ Sĩ" |
| Soạn code | **VS Code** | Viết script, đọc file |
| Web | **Burp Suite Community**, DevTools trình duyệt | Xem và sửa request HTTP |
| Forensics | Wireshark, binwalk, exiftool, Autopsy | Gói tin, file, metadata, ổ đĩa |
| Reverse | **Ghidra**, IDA Free, gdb + pwndbg | Dịch ngược, debug |
| Crypto | Python + pycryptodome, SageMath | Tính toán số học |

## Tổ chức thư mục

```
~/ctf/
  2026-picoctf/
    crypto-caesar/
      challenge.txt
      solve.py
      notes.md
```

Mỗi bài một thư mục, luôn có `notes.md` ghi lại bạn đã thử gì. Sau này đây là nguyên liệu viết writeup.
--- quiz
? Vì sao nên mở file bài Malware/Reverse trong máy ảo?
- Vì máy ảo chạy nhanh hơn
+ Để cô lập, tránh ảnh hưởng máy thật nếu file độc hại
- Vì Windows không mở được file
? Lệnh nào cài WSL với Ubuntu trên Windows?
+ wsl --install -d Ubuntu
- apt install wsl
- docker install ubuntu
? Công cụ nào được gọi là "dao Thuỵ Sĩ" để biến đổi dữ liệu?
- Wireshark
+ CyberChef
- Ghidra
--- exercise
Trên Linux, lệnh nào dùng để **xem kiểu thật của một file** (ví dụ phát hiện file `.jpg` thực chất là `.zip`)? Gõ tên lệnh.
answer: file
hint: Tên lệnh chính là từ tiếng Anh "tập tin".
solution:
Lệnh `file` đọc *magic bytes* ở đầu file để đoán định dạng, không tin vào phần mở rộng:

```bash
$ file anh.jpg
anh.jpg: Zip archive data, at least v2.0 to extract
```
--- practice
- [CyberChef](https://gchq.github.io/CyberChef/)
- [Kali Linux — tải máy ảo](https://www.kali.org/get-kali/)

=== linux-co-ban | Linux dòng lệnh căn bản | 1 | 40
## Vì sao phải biết terminal?

Gần như mọi bài CTF đều cần: giải nén, tìm chuỗi, lọc dữ liệu, chạy script. Terminal giúp bạn làm những việc đó nhanh gấp nhiều lần so với chuột.

## Di chuyển và xem file

```bash
pwd                 # đang ở thư mục nào
ls -la              # liệt kê cả file ẩn (bắt đầu bằng dấu chấm)
cd /tmp             # đi tới /tmp ;  cd ..  lùi một cấp ;  cd ~  về home
cat notes.txt       # in nội dung
less big.log        # xem file lớn (q để thoát, / để tìm)
head -n 20 a.txt    # 20 dòng đầu ;  tail -f app.log  theo dõi file đang ghi
```

> [!TIP]
> File bắt đầu bằng dấu `.` (như `.secret`) bị **ẩn** với `ls` thường. Rất nhiều bài nhập môn giấu flag ở đó — luôn dùng `ls -la`.

## Tìm kiếm — kỹ năng quan trọng nhất

```bash
grep -r "flag{" .                 # tìm chuỗi trong mọi file
grep -i "password" config.txt     # không phân biệt hoa thường
grep -n -A2 "error" app.log       # kèm số dòng và 2 dòng sau
find / -name "*.txt" 2>/dev/null  # tìm file theo tên, giấu lỗi
find . -size +1M                  # file lớn hơn 1MB
strings binary | grep -i flag     # chuỗi đọc được trong file nhị phân
```

## Pipe và chuyển hướng

Dấu `|` đưa output lệnh trước làm input lệnh sau — đây là sức mạnh thật sự của Linux:

```bash
cat access.log | cut -d' ' -f1 | sort | uniq -c | sort -nr | head
#   in file   →  lấy cột IP   → sắp → đếm trùng → sắp giảm dần → top 10
echo "hello" > out.txt      # ghi đè vào file
echo "world" >> out.txt     # ghi nối thêm
```

## Giải nén và kiểm tra file

```bash
file mystery            # đoán kiểu file
unzip a.zip ; tar xf a.tar.gz ; 7z x a.7z
xxd file | head         # xem dạng hex
base64 -d enc.txt       # giải base64
```

## Quyền truy cập

```
-rwxr-x---  1 alice dev  4096  run.sh
 │└┬┘└┬┘└┬┘
 │ │  │  └─ người khác: không có quyền
 │ │  └──── nhóm dev: đọc + chạy
 │ └─────── chủ alice: đọc + ghi + chạy
 └───────── "-" file thường, "d" thư mục, "l" symlink
```

`chmod +x solve.py` cho phép chạy file. `sudo` chạy lệnh với quyền root — dùng cẩn thận.

## Bảng tóm tắt

| Việc | Lệnh |
|---|---|
| Tìm chuỗi | `grep -r "x" .` |
| Tìm file | `find . -name "*x*"` |
| Đếm dòng | `wc -l file` |
| Đếm và xếp hạng | `sort \| uniq -c \| sort -nr` |
| Xem hex | `xxd file` |
| Chuỗi trong binary | `strings file` |
--- quiz
? Lệnh nào liệt kê cả file ẩn?
- ls
+ ls -la
- dir /h
? Đâu là cách tìm chuỗi "flag{" trong tất cả file của thư mục hiện tại?
+ grep -r "flag{" .
- find "flag{"
- cat * flag
? Ký tự | (pipe) làm gì?
- Ghi output vào file
+ Đưa output của lệnh trước làm input của lệnh sau
- Chạy hai lệnh song song
? Quyền rwxr-x--- nghĩa là nhóm (group) có quyền gì?
- Đọc, ghi, chạy
+ Đọc và chạy
- Không có quyền gì
--- exercise
Một file log web có các dòng dạng `IP - - [time] "GET /..."`. Bạn muốn **đếm mỗi IP xuất hiện bao nhiêu lần** và xếp từ nhiều tới ít. Điền lệnh còn thiếu vào chỗ `???`:

```bash
cut -d' ' -f1 access.log | sort | ??? | sort -nr
```
answer: uniq -c
hint: Lệnh loại bỏ dòng trùng lặp liên tiếp, kèm tùy chọn đếm.
solution:
`uniq -c` gộp các dòng trùng **liên tiếp** và in số lần lặp — vì vậy phải `sort` trước. Sau đó `sort -nr` sắp theo số giảm dần.
--- practice
- [OverTheWire Bandit — học Linux bằng trò chơi (level 0 → 20)](https://overthewire.org/wargames/bandit/)
- [explainshell — giải thích từng phần của lệnh](https://explainshell.com/)

=== he-dem-ma-hoa | Hệ đếm và mã hoá dữ liệu | 1 | 35
## Máy tính chỉ biết số

Mọi dữ liệu — chữ, ảnh, chương trình — đều là dãy **byte** (số từ 0 đến 255). Hiểu các cách *biểu diễn* byte là chìa khoá của Crypto, Forensics, Reverse.

## Các hệ đếm

| Hệ | Cơ số | Ví dụ số 65 | Ghi chú |
|---|---|---|---|
| Thập phân (decimal) | 10 | `65` | Cách người đọc |
| Nhị phân (binary) | 2 | `01000001` | 1 byte = 8 bit |
| Thập lục phân (hex) | 16 | `0x41` | 1 byte = 2 ký tự hex |
| Bát phân (octal) | 8 | `0101` | Hay gặp trong quyền file |

Hex dùng ký tự `0-9 a-f`. Mỗi ký tự hex = 4 bit, nên `0x41` = `0100 0001`.

## ASCII — bảng chữ ↔ số

| Ký tự | Dec | Hex |
|---|---|---|
| `0`–`9` | 48–57 | 30–39 |
| `A`–`Z` | 65–90 | 41–5a |
| `a`–`z` | 97–122 | 61–7a |
| `{` `}` | 123 125 | 7b 7d |
| dấu cách | 32 | 20 |

> [!TIP]
> Mẹo nhận diện nhanh: thấy chuỗi hex bắt đầu bằng `666c6167` → đó là `flag`. Thấy `7b`…`7d` → có cặp ngoặc nhọn.

## Encoding ≠ Encryption

- **Encoding** (mã hoá dạng biểu diễn): Base64, hex, URL encoding… *Không có khoá*, ai cũng giải được.
- **Encryption** (mã hoá mật): AES, RSA… *Cần khoá* để giải.
- **Hashing** (băm): MD5, SHA-256… *Một chiều*, không "giải" được, chỉ có thể đoán thử.

## Base64

Biến dữ liệu bất kỳ thành 64 ký tự an toàn `A-Z a-z 0-9 + /`, thường kết thúc bằng `=` hoặc `==` để đệm.

```bash
echo -n "flag" | base64        # ZmxhZw==
echo "ZmxhZw==" | base64 -d     # flag
```

Dấu hiệu nhận biết Base64: chỉ gồm chữ/số/`+`/`/`, độ dài chia hết cho 4, hay có `=` ở cuối. Biến thể **base64url** dùng `-` `_` thay cho `+` `/` (gặp trong JWT).

## URL encoding

Ký tự đặc biệt trong URL được viết `%` + hex: dấu cách → `%20`, `{` → `%7b`.

## Python làm tất cả

```python
>>> ord('A'), chr(65), hex(65), bin(65)
(65, 'A', '0x41', '0b1000001')
>>> bytes.fromhex('666c6167').decode()
'flag'
>>> import base64; base64.b64decode('ZmxhZw==')
b'flag'
>>> int('ff', 16), int('1010', 2)
(255, 10)
```
--- quiz
? 1 byte biểu diễn bằng bao nhiêu ký tự hex?
- 1
+ 2
- 8
? Base64 có phải là mã hoá mật (encryption) không?
- Có, vì cần khoá
+ Không, nó chỉ là cách biểu diễn, ai cũng giải được
> Encoding không có khoá. Đừng nhầm với encryption.
? Chuỗi hex 7b tương ứng ký tự nào?
+ {
- }
- A
? Dấu hiệu nào gợi ý chuỗi là Base64?
- Chỉ có chữ số 0-9
+ Chỉ gồm A-Z a-z 0-9 + / và thường có = ở cuối
- Có ký tự %
--- exercise
Giải chuỗi **hex** sau thành văn bản để lấy flag:

```
666c61677b6865785f69735f656173797d
```
answer: flag{hex_is_easy}
hint: Mỗi 2 ký tự hex là 1 byte. Dùng Toolbox → Hex decode, hoặc Python bytes.fromhex(...).decode().
solution:
```python
bytes.fromhex('666c61677b6865785f69735f656173797d').decode()
# 'flag{hex_is_easy}'
```
Nhận diện nhanh: `666c6167` = `flag`, `7b` = `{`, `7d` = `}`.
--- practice
- [picoCTF: các bài General Skills](https://play.picoctf.org/practice?category=5)

=== base64-binary | Base64, nhị phân và chuỗi nhiều lớp | 1 | 25
## Giải nhiều lớp

Bài nhập môn hay "bọc" flag nhiều lớp: Base64 → hex → ROT13… Quy trình chung:

1. **Nhìn** chuỗi: bộ ký tự gì? độ dài? có `=` không?
2. **Đoán** encoding, thử giải một lớp.
3. Kết quả trông có nghĩa hơn chưa? Nếu chưa, lặp lại bước 1.

## Bảng nhận diện

| Trông như | Có thể là |
|---|---|
| `01100110 01101100` | Nhị phân (8 bit/nhóm) |
| `102 108 97 103` | Thập phân ASCII |
| `666c6167` | Hex |
| `ZmxhZw==` | Base64 |
| `MZWGCZY=` | Base32 (chỉ A-Z 2-7) |
| `%66%6c` | URL encoding |
| `synt{...}` | ROT13 của `flag{...}` |
| `..-. .-.. .- --.` | Morse |

> [!TIP]
> CyberChef có chức năng **Magic** tự đoán encoding. Hãy dùng — nhưng cũng tự hiểu vì sao nó đúng, vì bài khó sẽ cố tình đánh lừa Magic.

## Nhị phân sang chữ

```python
s = "01000011 01010100 01000110"
''.join(chr(int(b, 2)) for b in s.split())   # 'CTF'
```

## Ví dụ hai lớp

```python
import base64, codecs
step1 = base64.b64decode('c3ludHt...').decode()   # ra chuỗi ROT13
step2 = codecs.decode(step1, 'rot13')             # ra flag
```
--- quiz
? Chuỗi "MZWGCZY=" (chỉ có A-Z và 2-7) nhiều khả năng là?
- Base64
+ Base32
- Hex
? "synt{" là kết quả ROT13 của?
+ flag{
- ctf{
- pico{
--- exercise
Flag được bọc **hai lớp**: đầu tiên là ROT13, sau đó là Base64. Hãy gỡ từng lớp:

```
c3ludHt5bmxyZXJxX3JhcGJxdmF0fQ==
```
answer: flag{layered_encoding}
hint: Base64 decode trước (sẽ ra chuỗi bắt đầu bằng synt{), sau đó ROT13.
solution:
1. Base64 decode → `synt{ynlrerq_rapbqvat}`
2. ROT13 → `flag{layered_encoding}`

Trong Toolbox: chọn *Base64 decode*, bấm "Dùng kết quả làm input", rồi chọn *ROT13*.

=== mang-can-ban | Mạng máy tính căn bản | 1 | 35
## Mô hình đơn giản

Khi bạn mở `http://example.com`:

1. **DNS** đổi tên miền → địa chỉ IP (ví dụ `93.184.215.14`).
2. Máy bạn mở kết nối **TCP** tới IP đó, **port 80** (HTTP) hoặc 443 (HTTPS).
3. Trình duyệt gửi **HTTP request**, server trả **HTTP response**.

## IP và port

- **IP** là địa chỉ máy. IPv4: `192.168.1.10`. Dải riêng (LAN): `10.x`, `172.16–31.x`, `192.168.x`. `127.0.0.1` là chính máy mình (localhost).
- **Port** là "cửa" của từng dịch vụ trên máy (0–65535).

| Port | Dịch vụ | Port | Dịch vụ |
|---|---|---|---|
| 21 | FTP | 53 | DNS |
| 22 | SSH | 80 | HTTP |
| 23 | Telnet | 443 | HTTPS |
| 25 | SMTP (mail) | 3306 | MySQL |
| 445 | SMB | 3389 | RDP |

## TCP vs UDP

- **TCP**: có bắt tay 3 bước (SYN → SYN-ACK → ACK), đảm bảo thứ tự, gửi lại khi mất. Dùng cho web, SSH.
- **UDP**: gửi luôn, không đảm bảo. Dùng cho DNS, video call, game.

## HTTP — ngôn ngữ của web

```http
GET /login?next=/home HTTP/1.1
Host: example.com
User-Agent: Mozilla/5.0
Cookie: session=abc123

```

```http
HTTP/1.1 200 OK
Content-Type: text/html
Set-Cookie: session=xyz; HttpOnly

<html>...</html>
```

Mã trạng thái: `200` OK · `301/302` chuyển hướng · `400` request sai · `401` chưa xác thực · `403` bị cấm · `404` không thấy · `500` lỗi server.

## Công cụ

```bash
ping 8.8.8.8                 # máy có sống không
nslookup example.com         # tra DNS ; dig example.com A
curl -i https://example.com  # gửi request, xem cả header
nc -v host 1234              # kết nối TCP thô — rất hay dùng trong CTF
```

> [!NOTE]
> Trong CTF, bài thường cho dạng `nc chall.ctf.org 31337`: bạn kết nối bằng **netcat** và tương tác với chương trình qua mạng.
--- quiz
? DNS dùng để làm gì?
+ Đổi tên miền thành địa chỉ IP
- Mã hoá dữ liệu
- Chặn tấn công
? Mã HTTP 403 nghĩa là?
- Không tìm thấy
+ Bị cấm truy cập
- Lỗi server
? Giao thức nào có bắt tay 3 bước SYN, SYN-ACK, ACK?
+ TCP
- UDP
- ICMP
? 127.0.0.1 là gì?
- IP của Google
+ Chính máy đang dùng (localhost)
- Router nhà bạn
--- exercise
Dịch vụ **SSH** mặc định chạy trên port nào? (chỉ nhập số)
answer: 22
hint: Nằm giữa FTP (21) và Telnet (23).
solution:
SSH dùng port **22**. Nên thuộc lòng bảng port phổ biến: 21 FTP, 22 SSH, 53 DNS, 80 HTTP, 443 HTTPS.
--- practice
- [Wireshark — tải về](https://www.wireshark.org/download.html)

=== python-ctf | Python cho CTF | 1 | 45
## Vì sao Python?

Python là ngôn ngữ số 1 trong CTF: viết nhanh, thư viện phong phú (pwntools, pycryptodome, requests). Bạn không cần giỏi — chỉ cần thuần thục khoảng 20 thao tác dưới đây.

## str và bytes — phân biệt rõ

```python
s = "flag"            # str: văn bản
b = b"flag"           # bytes: dãy số 0-255
s.encode()            # str → bytes
b.decode()            # bytes → str
list(b)               # [102, 108, 97, 103]
bytes([102, 108])     # b'fl'
b.hex()               # '666c6167'
bytes.fromhex('41')   # b'A'
```

## XOR từng byte

```python
data = bytes.fromhex('242e2325')
key = 0x42
print(bytes(c ^ key for c in data))
```

## Số lớn và số học modulo

```python
n = 0x1234_5678_9abc        # Python không giới hạn kích thước số nguyên
pow(3, 200, 13)             # 3^200 mod 13 — nhanh dù số mũ lớn
pow(17, -1, 3120)           # nghịch đảo modulo (Python 3.8+)
int.from_bytes(b'AB', 'big')    # 16706
(16706).to_bytes(2, 'big')      # b'AB'
```

## Đọc file, regex, vòng lặp

```python
import re
data = open('dump.bin', 'rb').read()
print(re.findall(rb'flag\{[^}]+\}', data))

for shift in range(26):          # brute-force đơn giản
    ...
```

## Gửi request HTTP

```python
import requests
r = requests.get('http://localhost:8000/api', params={'id': 1})
print(r.status_code, r.headers, r.text)
```

## Kết nối netcat bằng pwntools

```python
from pwn import remote
io = remote('chall.example.org', 31337)
print(io.recvline())
io.sendline(b'hello')
io.interactive()
```

> [!TIP]
> Luôn dùng `python3 -i solve.py` khi viết lời giải: script chạy xong bạn vẫn ở trong REPL để xem biến.
--- quiz
? Lệnh nào đổi chuỗi hex '41' thành bytes?
+ bytes.fromhex('41')
- int('41')
- '41'.encode()
? pow(3, 200, 13) tính gì?
- 3 * 200 / 13
+ 3 mũ 200 rồi lấy dư khi chia 13
- 200 mũ 3 chia 13
? Muốn chuyển str thành bytes dùng gì?
+ s.encode()
- s.decode()
- bytes.hex(s)
--- exercise
Dùng Python (hoặc Toolbox → Tính modulo) tính giá trị của **3^200 mod 13**.
answer: 9
hint: pow(3, 200, 13)
solution:
```python
>>> pow(3, 200, 13)
9
```
Giải thích tay: 3^3 = 27 ≡ 1 (mod 13), nên 3^200 = 3^(3·66+2) ≡ 3^2 = 9.
--- practice
- [Python tutorial chính thức (tiếng Việt có bản dịch cộng đồng)](https://docs.python.org/3/tutorial/)
- [pwntools — tài liệu](https://docs.pwntools.com/)

=== phuong-phap | Phương pháp giải bài và viết writeup | 2 | 25
## Quy trình 6 bước

1. **Đọc kỹ đề** — tiêu đề, mô tả, file đính kèm. Tên bài thường là gợi ý (ví dụ "Julius" → Caesar).
2. **Thu thập** — `file`, `strings`, `exiftool`, xem mã nguồn trang, đọc mọi thứ có thể.
3. **Đặt giả thuyết** — "đây có thể là XOR khoá 1 byte", "server không kiểm tra quyền".
4. **Kiểm chứng nhỏ** — thử trên dữ liệu nhỏ trước khi viết script lớn.
5. **Tự động hoá** — viết script khi phải lặp.
6. **Ghi chép** — mọi thứ đã thử, kể cả thất bại.

## Khi bị kẹt

- Đọc lại đề. Thật sự. 50% trường hợp gợi ý nằm ở đó.
- Liệt kê giả định đang ngầm tin, rồi nghi ngờ từng cái.
- Tìm kiếm với từ khoá kỹ thuật: *"ctf writeup rsa small e"*.
- Nghỉ 15 phút. Đổi bài khác rồi quay lại.
- Hỏi đồng đội: giải thích vấn đề cho người khác thường giúp bạn tự thấy lời giải.

## Làm việc nhóm

- Một kênh chat/bài để không lẫn thông tin.
- Ghi rõ "đang làm bài X" để tránh trùng.
- Chia theo thế mạnh nhưng luôn để người mới cặp với người có kinh nghiệm.

## Mẫu writeup

```markdown
# [Tên bài] — [Mảng] — [Điểm]
## Đề bài
(tóm tắt + file)
## Phân tích
(quan sát, giả thuyết, vì sao)
## Lời giải
(các bước + script)
## Flag
flag{...}
## Bài học rút ra
(kỹ thuật mới, công cụ mới)
```

> [!TIP]
> Viết writeup là cách học nhanh nhất. Đọc writeup của người khác **sau khi** đã tự cố gắng là cách học nhanh thứ hai.
--- quiz
? Bị kẹt lâu ở một bài, việc nên làm đầu tiên là?
+ Đọc lại đề bài thật kỹ
- Bỏ cuộc
- Hỏi ban tổ chức xin flag
? Vì sao nên ghi lại cả những hướng thất bại?
- Để nộp cho ban tổ chức
+ Tránh lặp lại và giúp viết writeup
- Không cần thiết
--- exercise
Trong quy trình giải bài, bước nào nên làm **ngay sau khi đặt giả thuyết** và trước khi viết script lớn? Gõ 2 từ tiếng Việt như trong bài.
answer: kiểm chứng nhỏ || kiem chung nho || kiểm chứng
hint: Bước 4 của quy trình 6 bước.
solution:
Bước 4 — **kiểm chứng nhỏ**: thử giả thuyết trên một mẩu dữ liệu nhỏ trước, để không mất thời gian viết script cho một hướng sai.
