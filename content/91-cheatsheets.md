@docs cheatsheets
@title Cheatsheet
@icon 📋
@summary Bảng tra nhanh lệnh và kỹ thuật theo từng mảng.

=== cs-linux | Linux
## Điều hướng & file

```bash
pwd ; ls -la ; cd dir ; cd .. ; cd ~
cat f ; less f ; head -n 20 f ; tail -n 20 f ; tail -f log
cp a b ; mv a b ; rm f ; rm -r dir ; mkdir -p a/b/c
file f ; stat f ; du -sh dir ; df -h
```

## Tìm kiếm & xử lý văn bản

```bash
grep -rni "flag" .            # đệ quy, không phân biệt hoa thường, có số dòng
grep -v "noise" f             # loại dòng
grep -oE "[0-9]{1,3}(\.[0-9]{1,3}){3}" log   # trích IP
find / -type f -name "*.conf" 2>/dev/null
find . -newer ref.txt          # file mới hơn ref.txt
cut -d: -f1 /etc/passwd ; awk '{print $1}' f ; sed 's/a/b/g' f
sort | uniq -c | sort -nr ; wc -l ; tr 'a-z' 'A-Z' ; rev
```

## Dữ liệu nhị phân

```bash
xxd f | head ; xxd -r -p hex.txt > out.bin
strings -n 6 f ; strings -e l f
base64 -d ; base32 -d ; echo -n abc | md5sum ; sha256sum f
dd if=disk.img of=part.bin bs=512 skip=2048 count=1000
```

## Mạng

```bash
ip a ; ss -tulpn ; curl -i URL ; wget URL
nc -v host port ; nc -lvnp 4444
dig A domain ; dig TXT domain ; whois domain
```

## Nén & lưu trữ

```bash
unzip f.zip ; tar xf f.tar.gz ; 7z x f.7z ; gunzip f.gz ; bzip2 -d f.bz2
zip2john f.zip > h && john h --wordlist=rockyou.txt   # bài CTF có zip đặt mật khẩu
```

=== cs-python | Python cho CTF
## bytes / str / int

```python
b'abc'.hex()                 # '616263'
bytes.fromhex('616263')      # b'abc'
'abc'.encode() ; b'abc'.decode()
int.from_bytes(b'\x01\x00', 'little')   # 1
(1).to_bytes(4, 'big')       # b'\x00\x00\x00\x01'
int('ff', 16) ; int('1010', 2) ; hex(255) ; bin(10)
ord('A') ; chr(65)
```

## Mã hoá phổ biến

```python
import base64, codecs, urllib.parse, binascii
base64.b64decode(s) ; base64.b32decode(s) ; base64.urlsafe_b64decode(s + '==')
codecs.decode(s, 'rot13')
urllib.parse.unquote('%66%6c')
bytes(a ^ b for a, b in zip(x, y))
```

## Số học

```python
pow(a, e, n) ; pow(e, -1, phi)
from math import gcd, isqrt
from sympy import factorint, nextprime, isprime
from Crypto.Util.number import long_to_bytes, bytes_to_long   # pycryptodome
```

## Hash

```python
import hashlib
hashlib.md5(b'x').hexdigest() ; hashlib.sha256(b'x').hexdigest()
```

## Mạng

```python
import requests
r = requests.post(url, data={'a': 1}, cookies={'s': 'x'}, headers={'X': 'y'})
from pwn import remote ; io = remote('host', 1337) ; io.sendlineafter(b'> ', b'1')
```

=== cs-crypto | Nhận diện mã & encoding
| Trông như | Có thể là | Công cụ |
|---|---|---|
| `0-9 a-f`, độ dài chẵn | Hex | `bytes.fromhex` |
| `A-Za-z0-9+/` và `=` | Base64 | `base64 -d` |
| `A-Z2-7` và `=` | Base32 | `base32 -d` |
| `%xx` | URL encoding | URL decode |
| `&#65;` `&lt;` | HTML entities | CyberChef |
| `\u0041` | Unicode escape | Python `.encode().decode('unicode_escape')` |
| Chữ cái bị dịch, giữ dấu câu | Caesar/ROT/thay thế | Brute 25 khoá, quipqiup |
| Chữ bị dịch không đều | Vigenère | dCode, known plaintext |
| Đúng tần suất chữ nhưng lộn xộn | Hoán vị (transposition) | Rail fence, columnar |
| `.-` `-...` | Morse | |
| 32/40/64 hex | MD5/SHA1/SHA256 | hashcat, john, tra cứu |
| `$2b$`, `$6$`, `$argon2` | bcrypt/sha512crypt/Argon2 | hashcat |
| `-----BEGIN ...-----` | PEM (khoá/chứng chỉ) | `openssl` |
| `n`, `e`, `c` lớn | RSA | RsaCtfTool, Sage |
| `eyJ...` | JSON base64url (JWT) | jwt.io, Toolbox |

=== cs-forensics | Forensics
## Nhận diện & trích xuất

```bash
file x ; exiftool x ; binwalk -e x ; foremost -i x ; strings -n 8 x
pngcheck -v x.png ; zsteg -a x.png ; steghide extract -sf x.jpg ; stegseek x.jpg rockyou.txt
```

## Wireshark display filters

```
http.request            http.request.method=="POST"     dns
ip.addr==1.2.3.4        tcp.port==21                    ftp || telnet
frame contains "flag"   tcp.flags.syn==1 && tcp.flags.ack==0
http.response.code==200 tls.handshake.extensions_server_name
```

## tshark

```bash
tshark -r c.pcap -Y http.request -T fields -e ip.src -e http.host -e http.request.uri
tshark -r c.pcap --export-objects http,outdir/
tshark -r c.pcap -q -z conv,tcp
```

## Volatility 3

```bash
vol -f m windows.info | windows.pslist | windows.pstree | windows.cmdline
vol -f m windows.netscan | windows.filescan | windows.malfind | windows.hashdump
vol -f m windows.dumpfiles --virtaddr 0x...   ; vol -f m linux.bash
```

## Sleuth Kit

```bash
mmls img ; fls -r -o OFFSET img ; icat -o OFFSET img INODE > f ; tsk_recover -o OFFSET img out/
```

=== cs-reverse-pwn | Reverse & Pwn
## Trinh sát

```bash
file b ; checksec --file=b ; strings -n 6 b ; ltrace ./b ; strace ./b
objdump -d -M intel b | less ; readelf -a b ; nm b
```

## gdb (pwndbg/GEF)

```
b main | b *0x401136 | r | c | ni | si | finish
x/s $rdi | x/20gx $rsp | x/10i $rip | info registers | vmmap
set $rax=0 | set {int}0x404040=1 | disassemble func
```

## Ghidra

```
L đổi tên · Ctrl+L đổi kiểu · ; comment · G nhảy tới địa chỉ
Window → Defined Strings → References
```

## pwntools

```python
from pwn import *
elf = context.binary = ELF('./b')
io = process(elf.path)   # remote('host', port)
p64(x) ; u64(b) ; cyclic(200) ; cyclic_find(v)
elf.symbols['main'] ; elf.got['puts'] ; elf.plt['puts']
io.sendlineafter(b'> ', b'data') ; io.recvline() ; io.interactive()
```

## x86-64 Linux calling convention

| Tham số | 1 | 2 | 3 | 4 | 5 | 6 | trả về |
|---|---|---|---|---|---|---|---|
| Thanh ghi | rdi | rsi | rdx | rcx | r8 | r9 | rax |

=== cs-web | Web
## Kiểm tra nhanh trong bài CTF

- Ctrl+U mã nguồn, comment, file `.js`, `.map`
- `/robots.txt`, `/sitemap.xml`, `/.well-known/`
- DevTools → Network (header), Application (cookie, storage)
- Burp: Proxy → HTTP history → Repeater

## curl

```bash
curl -i URL                         # kèm header response
curl -s -X POST -d 'a=1&b=2' URL    # form
curl -H 'Content-Type: application/json' -d '{"a":1}' URL
curl -b 'session=x' -c jar.txt URL  # gửi / lưu cookie
curl -A 'MyAgent' -e 'http://ref' URL
curl -L URL                         # theo redirect
```

## Header bảo mật nên có (khi bạn làm web)

```http
Content-Security-Policy: default-src 'self'
Strict-Transport-Security: max-age=31536000; includeSubDomains
X-Content-Type-Options: nosniff
Referrer-Policy: no-referrer
Set-Cookie: s=...; HttpOnly; Secure; SameSite=Lax
```

=== thuat-ngu | Thuật ngữ
| Thuật ngữ | Giải thích |
|---|---|
| **Flag** | Chuỗi bí mật chứng minh đã giải bài |
| **Jeopardy** | Thể thức CTF chia bài theo mảng/điểm |
| **Writeup** | Bài viết trình bày cách giải |
| **Payload** | Dữ liệu được gửi để kích hoạt một hành vi |
| **Exploit** | Cách tận dụng lỗ hổng |
| **CVE** | Mã định danh lỗ hổng công khai |
| **PoC** | Proof of Concept — bằng chứng khả thi |
| **IOC** | Indicator of Compromise — dấu hiệu xâm nhập |
| **Recon** | Trinh sát, thu thập thông tin |
| **Encoding** | Đổi cách biểu diễn, không có khoá (Base64) |
| **Encryption** | Mã hoá cần khoá (AES, RSA) |
| **Hash** | Hàm băm một chiều (SHA-256) |
| **Salt** | Chuỗi ngẫu nhiên thêm vào trước khi băm |
| **Nonce/IV** | Giá trị dùng một lần trong mã hoá |
| **Endianness** | Thứ tự byte (little/big-endian) |
| **ELF / PE** | Định dạng file thực thi Linux / Windows |
| **Decompiler** | Dịch mã máy ra mã giả cấp cao |
| **Stack / Heap** | Vùng nhớ cho biến cục bộ / cấp phát động |
| **ASLR, NX, PIE, Canary** | Cơ chế bảo vệ bộ nhớ |
| **PCAP** | File ghi gói tin mạng |
| **Steganography** | Giấu tin trong dữ liệu khác |
| **OSINT** | Tình báo nguồn mở |
| **SOP / CORS** | Chính sách cùng nguồn / chia sẻ tài nguyên khác nguồn |
| **CSP** | Content Security Policy |
| **IDOR** | Truy cập đối tượng trực tiếp không kiểm tra quyền |
| **SSRF** | Server bị lừa gửi request tới đích không mong muốn |
| **YARA** | Ngôn ngữ quy tắc nhận diện mã độc |
| **Bug bounty** | Chương trình trả thưởng cho người báo lỗi hợp lệ |
