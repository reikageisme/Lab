@docs huong-dan
@title Hướng dẫn & lộ trình
@icon 🧭
@summary Cách dùng trang, lộ trình 12 tuần, cách tham gia giải đấu.

=== bat-dau | Bắt đầu từ đâu?
## Chào mừng!

Trang này là **giáo án tự học CTF** từ con số 0. Không cần đăng nhập — tiến độ của bạn được lưu ngay trên trình duyệt này.

### Cách học một bài

1. **Đọc bài giảng** — có ví dụ, bảng tóm tắt, mẹo.
2. **Làm quiz** — kiểm tra hiểu bài, có giải thích cho từng câu.
3. **Làm bài tập** — nhập đáp án, hệ thống chấm ngay. Kẹt thì mở *gợi ý*, rồi *lời giải*.
4. **Luyện thêm** — mỗi bài có link tới nền tảng luyện tập hợp pháp.
5. Bấm **Hoàn thành bài** để đánh dấu tiến độ.

Một bài được tính **hoàn thành** khi bạn đánh dấu xong. Quiz đúng hết và bài tập đúng sẽ được ghi nhận riêng (biểu tượng ✓).

### Thứ tự gợi ý

- **Tuyệt đối mới**: làm hết *Giai đoạn 0 · Nền tảng*.
- Sau đó: Crypto + Forensics (dễ vào nhất) → Web → Reverse → Pwn.
- OSINT, Misc: xen kẽ bất kỳ lúc nào để đổi gió.

### Linux Playground

[Linux Playground](#/linux-lab) là một terminal Linux mô phỏng chạy ngay trên trình duyệt: gõ `ls`, `cd`, `grep`, `find`, `sort | uniq`, `awk`… như trên máy thật, có pipe, chuyển hướng, Tab và lịch sử lệnh. 14 màn chơi từ dễ tới khó, mỗi màn giấu một flag. Hoàn toàn an toàn: không lệnh nào chạy trên máy thật. Học song song với mảng **Linux từ cơ bản tới nâng cao**.

### Toolbox

Mục **Toolbox** có sẵn: Base64, Hex, URL, ROT/Caesar, Vigenère, XOR, Morse, nhị phân, MD5/SHA, JWT decode, Brainfuck, tính modulo… — đủ để làm toàn bộ bài tập trên trang mà không cần cài gì.

> [!TIP]
> Bật **chế độ tập trung**: mỗi ngày 1 bài, 30–60 phút, đều đặn hơn là học dồn.

=== lo-trinh-12-tuan | Lộ trình 12 tuần
## Lộ trình 12 tuần (≈ 6–8 giờ/tuần)

| Tuần | Nội dung trên trang | Luyện thêm |
|---|---|---|
| 1 | Nền tảng: CTF là gì, môi trường; Linux: terminal, file, tìm kiếm, quyền, nén | Linux Playground màn 0–5, OverTheWire Bandit 0–10 |
| 2 | Hệ đếm, encoding, mạng, Python; Linux: pipe, sed/awk, tiến trình, mạng, Bash | Linux Playground màn 6–13, Bandit 11–20, picoCTF General Skills |
| 3 | Crypto: cổ điển, XOR, hash | CryptoHack Introduction, picoCTF Crypto Easy |
| 4 | Forensics: file, metadata, stego | picoCTF Forensics Easy |
| 5 | Web: HTTP, DevTools/Burp, OWASP Top 10 | PortSwigger: Apprentice labs |
| 6 | Web: phân quyền, injection, XSS, JWT | PortSwigger: Access control, SQLi, XSS |
| 7 | Reverse: biên dịch, assembly, Ghidra | crackmes.one level 1, picoCTF Reverse |
| 8 | Reverse: gdb, bytecode | picoCTF Reverse Medium |
| 9 | Pwn: bộ nhớ, lớp lỗi, bảo vệ, công cụ | pwn.college: các module đầu |
| 10 | Crypto: modulo, RSA, AES | CryptoHack RSA, Cryptopals Set 1–2 |
| 11 | Forensics: PCAP, log, memory | Malware-Traffic-Analysis, MemLabs |
| 12 | OSINT, Misc, Chuyên đề; **thi một giải thật** | Một giải trên CTFtime (rating thấp, dành cho người mới) |

### Sau 12 tuần

- Chọn **1–2 mảng chính** để đào sâu, giữ các mảng còn lại ở mức Easy/Medium.
- Thi đều đặn mỗi tháng 1–2 giải, **viết writeup** cho mỗi bài giải được.
- Tham gia một đội (CLB trường, nhóm cộng đồng) — CTF là môn thể thao đồng đội.

=== thi-dau | Tham gia giải đấu
## Tìm giải

- **CTFtime.org** → *Upcoming*: lịch giải, định dạng, trọng số (weight). Weight thấp thường dễ hơn — hợp người mới.
- Giải dành cho người mới/học sinh sinh viên: **picoCTF** (thường tháng 3), các giải của trường đại học, giải sinh viên ATTT trong nước.

## Chuẩn bị

- Máy ảo đã cài đủ công cụ (bài Nền tảng · Dựng môi trường).
- Kho script cá nhân: template pwntools, giải RSA, đọc PCAP…
- Kênh chat đội, tài liệu ghi chép chung.

## Trong giải

1. Đọc **luật** (rules): giới hạn, cấm tấn công hạ tầng, cấm chia sẻ flag.
2. Lướt qua mọi bài, chọn bài nhiều đội đã giải (dễ) trước.
3. Báo đồng đội bài mình đang làm.
4. Kẹt quá 1 giờ? Đổi bài.
5. Nghỉ ngơi — giải 48 giờ là marathon.

## Sau giải

- Đọc writeup những bài chưa giải được — đây là lúc học nhiều nhất.
- Viết writeup bài mình giải, đăng blog/GitHub.

=== dao-duc | Đạo đức và pháp lý
## Nguyên tắc

1. **Có phép mới thử**: chỉ thực hành trên bài CTF, lab của bạn, nền tảng luyện tập, hoặc chương trình bug bounty trong phạm vi công bố.
2. **Không gây hại**: không phá dữ liệu, không làm gián đoạn dịch vụ, không truy cập dữ liệu cá nhân người khác.
3. **Báo cáo có trách nhiệm**: phát hiện lỗi thật → báo chủ sở hữu hoặc qua bug bounty, cho thời gian khắc phục trước khi công bố.
4. **Tôn trọng quyền riêng tư**: OSINT không dùng để theo dõi hay công khai thông tin người thật.

## Pháp luật Việt Nam (tham khảo)

- Bộ luật Hình sự 2015 (sửa đổi 2017): các Điều 285–294 về tội phạm trong lĩnh vực công nghệ thông tin, mạng viễn thông (ví dụ Điều 289: xâm nhập trái phép vào mạng máy tính, phương tiện điện tử của người khác).
- Luật An ninh mạng 2018, Luật An toàn thông tin mạng 2015.

> [!IMPORTANT]
> Kỹ năng bảo mật có giá trị lớn nhất khi dùng để **bảo vệ**: pentest được thuê, SOC, DFIR, nghiên cứu lỗ hổng có trách nhiệm.
