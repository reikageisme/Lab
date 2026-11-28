@track forensics
@title Điều tra số (Forensics)
@icon 🔍
@color #3ecf8e
@summary Phân tích file, metadata, ảnh giấu tin, gói tin mạng, log, bộ nhớ và ổ đĩa. Tư duy như một điều tra viên: mọi chi tiết đều là chứng cứ.
@tools file, xxd, binwalk, exiftool, Wireshark, Volatility 3, Autopsy, zsteg, steghide

=== dinh-dang-file | Định dạng file và magic bytes | 1 | 30
## Đừng tin phần mở rộng

`anh.jpg` có thể là file ZIP. Hệ điều hành và công cụ forensics nhận diện file qua **magic bytes** — vài byte đầu tiên.

| Định dạng | Magic bytes (hex) | ASCII |
|---|---|---|
| PNG | `89 50 4E 47 0D 0A 1A 0A` | `.PNG....` |
| JPEG | `FF D8 FF` | |
| GIF | `47 49 46 38` | `GIF8` |
| PDF | `25 50 44 46` | `%PDF` |
| ZIP/DOCX/APK/JAR | `50 4B 03 04` | `PK..` |
| ELF (Linux) | `7F 45 4C 46` | `.ELF` |
| PE (Windows .exe) | `4D 5A` | `MZ` |
| gzip | `1F 8B` | |
| 7z | `37 7A BC AF 27 1C` | `7z..'.` |

```bash
file mystery.bin
xxd mystery.bin | head -3
```

## Sửa header hỏng

Bài hay gặp: file PNG bị sửa vài byte đầu → không mở được. Sửa bằng hex editor (**HxD** trên Windows, `hexedit`/**ImHex** trên Linux) về đúng magic bytes.

## File lồng file

Một file có thể chứa file khác bên trong (ví dụ ZIP gắn sau ảnh JPEG):

```bash
binwalk anh.jpg            # liệt kê các file nhúng và vị trí
binwalk -e anh.jpg         # tự trích xuất
foremost -i anh.jpg        # carving theo header/footer
```

> [!TIP]
> Cấu trúc **PNG** gồm các chunk `IHDR … IDAT … IEND`. Dữ liệu sau `IEND` là đáng ngờ. **JPEG** kết thúc bằng `FF D9`.
--- quiz
? File bắt đầu bằng 50 4B 03 04 là định dạng gì?
- PNG
+ ZIP (hoặc DOCX/APK/JAR)
- PDF
? Công cụ nào liệt kê các file nhúng bên trong một file khác?
+ binwalk
- ping
- grep
? File thực thi Windows (PE) bắt đầu bằng hai ký tự nào?
+ MZ
- PK
- EL
--- exercise
Bạn mở một file bằng `xxd` và thấy dòng đầu:

```
00000000: 8950 4e47 0d0a 1a0a 0000 000d 4948 4452  .PNG........IHDR
```

File này thực chất là định dạng gì? (gõ phần mở rộng, ví dụ `zip`)
answer: png
hint: Nhìn cột ASCII bên phải và chunk IHDR.
solution:
`89 50 4E 47 0D 0A 1A 0A` là chữ ký PNG; chunk `IHDR` ngay sau đó xác nhận đây là ảnh **PNG**.
--- practice
- [Danh sách magic bytes (Wikipedia)](https://en.wikipedia.org/wiki/List_of_file_signatures)
- [ImHex — hex editor mạnh mẽ](https://imhex.werwolv.net/)

=== metadata | Metadata và strings | 1 | 25
## Dữ liệu về dữ liệu

Ảnh, tài liệu Office, PDF chứa **metadata**: tác giả, phần mềm, thời gian, toạ độ GPS, bình luận…

```bash
exiftool anh.jpg
exiftool -a -u -g1 tailieu.pdf     # hiện tất cả, kể cả trường lạ
```

Các trường đáng chú ý: `Comment`, `Artist`, `Author`, `GPS Position`, `Create Date`, `Software`, `XP Comment`.

## strings

In mọi chuỗi ký tự đọc được (mặc định ≥ 4 ký tự):

```bash
strings -n 6 file.bin | less
strings -e l file.exe         # chuỗi UTF-16 little-endian (hay gặp trên Windows)
strings file | grep -iE "flag|pass|key|secret"
```

## Tài liệu Office

`.docx`, `.xlsx`, `.pptx` thực chất là file **ZIP** chứa XML:

```bash
unzip -l baocao.docx
unzip baocao.docx -d out/ && grep -r "flag" out/
```

Macro VBA trong `.docm/.xls` có thể trích bằng `olevba` (bộ `oletools`).
--- quiz
? Công cụ nào đọc metadata của ảnh?
+ exiftool
- binwalk
- nmap
? File .docx thực chất là?
- File văn bản thuần
+ File ZIP chứa XML
- File PDF
? Trên Windows, chuỗi thường được lưu dạng UTF-16. Tùy chọn strings nào để tìm chúng?
+ strings -e l
- strings -n 100
- strings -x
--- exercise
Kết quả `strings` của một file có đoạn:

```
JFIF
Exif
Canon EOS 80D
secret_pass=hunter2
Adobe Photoshop 2026
```

Mật khẩu bị lộ là gì?
answer: hunter2
hint: Tìm dòng có chữ "pass".
solution:
Dòng `secret_pass=hunter2` cho thấy mật khẩu **hunter2** bị nhúng vào file. Luôn chạy `strings | grep -i pass` ở bước thu thập.

=== steganography | Giấu tin trong ảnh và âm thanh | 2 | 35
## Steganography ≠ Cryptography

Crypto làm thông điệp *không đọc được*; Stego làm thông điệp *không bị phát hiện*.

## LSB — bit thấp nhất

Mỗi pixel RGB có 3 byte. Đổi **bit cuối** (LSB) của mỗi byte gần như không làm ảnh thay đổi bằng mắt, nhưng mỗi pixel giấu được 3 bit.

```
Byte gốc:   1011010[0]  → giấu bit 1 → 1011010[1]
```

Đọc lại: lấy LSB của các byte theo thứ tự, ghép 8 bit thành 1 byte.

## Công cụ theo định dạng

| Định dạng | Công cụ |
|---|---|
| PNG, BMP | `zsteg -a anh.png`, **StegSolve** (xem từng bit plane), Aperi'Solve |
| JPEG | `steghide extract -sf anh.jpg` (cần passphrase), `stegseek` (brute-force passphrase) |
| WAV/MP3 | **Audacity / Sonic Visualiser** → xem **spectrogram** (ảnh/chữ vẽ trong phổ âm) |
| Mọi loại | `binwalk`, `strings`, so sánh với ảnh gốc |

## Quy trình stego

1. `file`, `exiftool`, `strings`, `binwalk` — các bước rẻ trước.
2. PNG → `zsteg`. JPEG → `steghide`/`stegseek`.
3. Mở StegSolve, lật qua các bit plane, đảo màu.
4. Âm thanh → spectrogram. Tiếng bíp đều → có thể là Morse hoặc SSTV.

> [!TIP]
> **Aperi'Solve** (web) chạy hàng loạt công cụ stego cùng lúc — rất tiện cho bước đầu.
--- quiz
? LSB steganography thay đổi phần nào của byte?
- Bit cao nhất
+ Bit thấp nhất
- Toàn bộ byte
? Với file âm thanh nghi giấu ảnh hoặc chữ, nên xem gì?
+ Spectrogram
- Metadata EXIF
- Magic bytes
? Công cụ nào thường dùng cho ảnh JPEG có passphrase?
+ steghide / stegseek
- zsteg
- Wireshark
--- exercise
Ta đọc LSB của 8 byte pixel liên tiếp: `0x64 0x65 0x64 0x65 0x64 0x64 0x64 0x65`. Ghép 8 bit (byte đầu là bit cao nhất) thành 1 byte. Ký tự ASCII đó là gì?
answer: A
hint: 0x64 chẵn → LSB = 0; 0x65 lẻ → LSB = 1. Bit: 0 1 0 0 0 0 0 1.
solution:
LSB lần lượt `0 1 0 0 0 0 0 1` = `0b01000001` = 65 = **A**.
--- practice
- [Aperi'Solve](https://www.aperisolve.com/)

=== mang-pcap | Phân tích gói tin với Wireshark | 2 | 45
## PCAP là gì?

File `.pcap/.pcapng` ghi lại toàn bộ gói tin mạng. Bài forensics mạng: tìm mật khẩu, file đã truyền, lệnh của kẻ tấn công…

## Bộ lọc hiển thị (display filter) hay dùng

```
http                          tất cả HTTP
http.request.method == "POST" chỉ request POST (form đăng nhập!)
ip.addr == 10.0.0.5           liên quan tới một IP
tcp.port == 21                FTP
dns                           truy vấn DNS
frame contains "flag"         gói chứa chuỗi
tcp.flags.syn==1 && tcp.flags.ack==0   quét cổng
```

## Thao tác vàng

- **Follow → TCP Stream** (chuột phải): ghép cả cuộc hội thoại thành văn bản.
- **Statistics → Conversations / Protocol Hierarchy**: tổng quan ai nói với ai, giao thức gì.
- **File → Export Objects → HTTP/SMB/FTP**: lấy lại file đã truyền.
- **Edit → Find Packet** (Ctrl+F) với kiểu String.

## Giao thức "nói rõ" (plaintext)

HTTP, FTP, Telnet, SMTP, POP3 không mã hoá → mật khẩu đọc được thẳng. HTTP Basic Auth gửi `Authorization: Basic base64(user:pass)`.

## Dòng lệnh: tshark

```bash
tshark -r cap.pcap -Y http.request -T fields -e http.host -e http.request.uri
tshark -r cap.pcap -q -z conv,tcp
```

## Dấu hiệu bất thường

- Truy vấn DNS với subdomain dài lạ → **DNS exfiltration** (dữ liệu giấu trong tên miền).
- Nhiều ICMP có payload lạ → dữ liệu giấu trong ping.
- Lưu lượng TLS: cần file key log (`SSLKEYLOGFILE`) mới giải mã được.
--- quiz
? Tính năng nào ghép toàn bộ một phiên TCP thành văn bản dễ đọc?
+ Follow TCP Stream
- Protocol Hierarchy
- Coloring Rules
? Bộ lọc nào chỉ hiện request HTTP POST?
- http.post
+ http.request.method == "POST"
- tcp.port == 80
? Truy vấn DNS có subdomain dài, ngẫu nhiên liên tục tới một tên miền lạ gợi ý điều gì?
+ Có thể là DNS exfiltration
- Mạng chậm
- Lỗi DNS bình thường
--- exercise
Trong một PCAP bạn thấy header HTTP:

```
Authorization: Basic YWRtaW46UzNjdXIzUGFzcyE=
```

Mật khẩu của user là gì?
answer: S3cur3Pass!
hint: Base64 decode phần sau chữ Basic. Kết quả có dạng user:password.
solution:
`base64 -d` → `admin:S3cur3Pass!`. Basic Auth chỉ *encode*, không mã hoá — vì vậy luôn phải đi kèm HTTPS.
--- practice
- [Wireshark Display Filter Reference](https://www.wireshark.org/docs/dfref/)
- [Malware-Traffic-Analysis — bài tập PCAP](https://www.malware-traffic-analysis.net/training-exercises.html)

=== log | Phân tích log và dòng thời gian | 2 | 30
## Log là nhật ký của hệ thống

| Log | Nội dung |
|---|---|
| `/var/log/auth.log` | Đăng nhập SSH, sudo (Debian/Ubuntu) |
| `/var/log/apache2/access.log`, nginx | Request web |
| Windows Event Log | 4624 đăng nhập thành công, 4625 thất bại, 4688 tạo process, 7045 cài service |
| `.bash_history` | Lệnh người dùng đã gõ |

## Kỹ thuật lọc

```bash
grep "Failed password" auth.log | awk '{print $(NF-3)}' | sort | uniq -c | sort -nr
grep "Accepted" auth.log
awk '$9 == 500' access.log            # request lỗi 500
grep -E "union|select|<script|\.\./" access.log   # dấu hiệu tấn công web
```

## Dựng dòng thời gian (timeline)

1. Gom sự kiện từ nhiều nguồn về **cùng múi giờ** (UTC!).
2. Sắp theo thời gian.
3. Tìm *mốc đầu tiên* (initial access) và chuỗi hành động sau đó.

> [!WARNING]
> Lỗi kinh điển: log máy A theo giờ Việt Nam (UTC+7), log máy B theo UTC → sai lệch 7 tiếng làm đảo lộn thứ tự sự kiện.

## Windows

Dùng **Event Viewer**, `EvtxECmd`/`Chainsaw`/`Hayabusa` để lọc log `.evtx` nhanh theo quy tắc Sigma.
--- quiz
? Windows Event ID 4625 nghĩa là?
- Đăng nhập thành công
+ Đăng nhập thất bại
- Tạo process mới
? Vì sao phải chuẩn hoá múi giờ khi dựng timeline?
+ Để các sự kiện từ nhiều nguồn sắp xếp đúng thứ tự
- Để log nhỏ hơn
- Không cần thiết
--- exercise
Đoạn `auth.log` dưới đây. IP nào đã **dò mật khẩu rồi đăng nhập thành công**?

```
Nov 27 02:11:01 web sshd[811]: Failed password for root from 203.0.113.50 port 51122 ssh2
Nov 27 02:11:03 web sshd[811]: Failed password for root from 203.0.113.50 port 51124 ssh2
Nov 27 02:11:04 web sshd[812]: Failed password for admin from 198.51.100.7 port 40001 ssh2
Nov 27 02:11:06 web sshd[811]: Failed password for root from 203.0.113.50 port 51130 ssh2
Nov 27 02:11:09 web sshd[813]: Accepted password for root from 203.0.113.50 port 51133 ssh2
Nov 27 08:30:00 web sshd[901]: Accepted publickey for dev from 192.168.1.20 port 50022 ssh2
```
answer: 203.0.113.50
hint: Tìm IP có nhiều "Failed" rồi có "Accepted password".
solution:
`203.0.113.50` thất bại 3 lần với root rồi **Accepted password** lúc 02:11:09 — dấu hiệu brute-force thành công. `192.168.1.20` đăng nhập bằng key nội bộ lúc 08:30, bình thường.

=== bo-nho | Phân tích bộ nhớ với Volatility | 3 | 40
## Memory forensics

Bản dump RAM chứa những thứ không có trên ổ đĩa: process đang chạy, kết nối mạng, lệnh đã gõ, khoá giải mã, mã độc chỉ chạy trong bộ nhớ.

## Volatility 3 — lệnh cơ bản

```bash
vol -f mem.raw windows.info          # thông tin hệ điều hành
vol -f mem.raw windows.pslist        # danh sách process
vol -f mem.raw windows.pstree        # cây cha-con — tìm process lạ
vol -f mem.raw windows.cmdline       # tham số dòng lệnh của từng process
vol -f mem.raw windows.netscan       # kết nối mạng
vol -f mem.raw windows.filescan | grep -i flag
vol -f mem.raw windows.dumpfiles --virtaddr 0x...
vol -f mem.raw windows.hashdump      # hash mật khẩu cục bộ
vol -f mem.raw linux.bash            # lịch sử bash trên Linux
```

## Dấu hiệu process đáng ngờ

- Tên giống hệ thống nhưng sai chính tả: `scvhost.exe`, `lsas.exe`.
- Process hệ thống chạy sai vị trí (svchost.exe không nằm trong `System32`).
- Quan hệ cha-con lạ: `winword.exe` → `powershell.exe` → `cmd.exe`.
- `powershell -enc <base64>` trong cmdline.

## Dump nội dung process

Notepad, trình duyệt, cmd có thể còn văn bản trong bộ nhớ: dump bằng `windows.memmap --dump --pid N`, rồi `strings -e l`.
--- quiz
? Plugin nào hiện quan hệ cha-con giữa các process?
- windows.netscan
+ windows.pstree
- windows.info
? Process nào đáng ngờ nhất?
- C:\Windows\System32\svchost.exe
+ C:\Users\Public\scvhost.exe
- C:\Windows\explorer.exe
? Muốn xem tham số dòng lệnh của các process dùng plugin nào?
+ windows.cmdline
- windows.hashdump
- windows.filescan
--- exercise
Output `windows.pstree` (rút gọn). Nhập **PID** của process đáng ngờ nhất:

```
PID   PPID  Name
4     0     System
624   4     smss.exe
1880  1720  explorer.exe
2210  1880  WINWORD.EXE
3344  2210  powershell.exe
3390  3344  scvhost.exe
2900  1880  chrome.exe
```
answer: 3390
hint: Word → PowerShell → một process có tên "gần giống" dịch vụ Windows.
solution:
Chuỗi `WINWORD.EXE → powershell.exe → scvhost.exe` là kịch bản macro độc hại kinh điển. `scvhost.exe` (đảo chữ của svchost) với PID **3390** là payload.
--- practice
- [Volatility 3 — tài liệu](https://volatility3.readthedocs.io/)
- [MemLabs — bài tập memory forensics](https://github.com/stuxnet999/MemLabs)

=== o-dia | Ổ đĩa và khôi phục dữ liệu | 3 | 30
## Ảnh đĩa (disk image)

Định dạng `.dd/.raw` (bản sao từng bit), `.E01` (EnCase, có nén và hash). **Luôn làm việc trên bản sao**, tính hash trước và sau để chứng minh không sửa chứng cứ.

## Công cụ

```bash
fdisk -l disk.img                    # bảng phân vùng
mmls disk.img                        # (The Sleuth Kit) vị trí phân vùng
fls -r -o 2048 disk.img              # liệt kê file, kể cả đã xoá (dấu *)
icat -o 2048 disk.img 1234 > file    # trích file theo inode
sudo mount -o ro,loop,offset=$((2048*512)) disk.img /mnt/x
```

**Autopsy** (giao diện đồ hoạ trên nền Sleuth Kit) phù hợp cho người mới: duyệt file, file đã xoá, lịch sử web, timeline.

## File bị xoá

Xoá file thường chỉ xoá *mục lục*; dữ liệu còn trên đĩa cho tới khi bị ghi đè. Khôi phục bằng `fls/icat`, **PhotoRec**, `foremost`.

## Hiện vật Windows đáng giá

| Hiện vật | Cho biết |
|---|---|
| Registry `NTUSER.DAT`, `SAM`, `SYSTEM` | Tài khoản, phần mềm, USB đã cắm |
| Prefetch | Chương trình đã chạy, số lần, thời điểm |
| `$MFT` | Mọi file và mốc thời gian |
| Recycle Bin `$I/$R` | File đã xoá vào thùng rác |
| Browser history (SQLite) | Trang đã truy cập |
--- quiz
? Vì sao phải tính hash ảnh đĩa trước và sau khi phân tích?
+ Chứng minh chứng cứ không bị thay đổi
- Để ảnh đĩa nhỏ hơn
- Để giải mã ổ đĩa
? Khi xoá một file thông thường, điều gì xảy ra với dữ liệu?
- Bị ghi đè bằng số 0 ngay lập tức
+ Thường vẫn còn trên đĩa cho tới khi bị ghi đè
- Bị mã hoá
--- exercise
`mmls` cho biết phân vùng bắt đầu ở **sector 2048**, mỗi sector 512 byte. Offset (byte) cần truyền cho lệnh `mount` là bao nhiêu?
answer: 1048576
hint: 2048 × 512.
solution:
2048 × 512 = **1048576** byte (= 1 MiB). Đây là vị trí phân vùng đầu tiên phổ biến nhất trên ổ đĩa hiện đại.
--- practice
- [Autopsy](https://www.autopsy.com/)
- [CyberDefenders — bài tập DFIR](https://cyberdefenders.org/)
