@track osint
@title Tình báo nguồn mở (OSINT)
@icon 🛰️
@color #22c3c3
@summary Tìm, kiểm chứng và liên kết thông tin công khai: tìm kiếm nâng cao, phân tích ảnh và định vị, dấu vết kỹ thuật (DNS, WHOIS, chứng chỉ) — luôn trong giới hạn đạo đức và quyền riêng tư.
@tools Google/Bing operators, Google Lens, Yandex Images, exiftool, Wayback Machine, crt.sh, whois, Google Maps/Earth

=== osint-co-ban | Tư duy và đạo đức OSINT | 1 | 25
## OSINT là gì?

Thu thập và phân tích thông tin từ **nguồn công khai**: website, mạng xã hội, ảnh, bản đồ, hồ sơ doanh nghiệp, dữ liệu kỹ thuật. Trong CTF, bài OSINT thường xoay quanh *nhân vật hư cấu* hoặc địa điểm, yêu cầu bạn tìm một chi tiết cụ thể.

## Chu trình

1. **Xác định câu hỏi** chính xác (ví dụ: "ảnh chụp ở thành phố nào?").
2. **Thu thập** từ nhiều nguồn.
3. **Kiểm chứng chéo** — một nguồn chưa đủ.
4. **Liên kết** các mảnh: username → email → tài khoản khác.
5. **Ghi lại nguồn** từng thông tin.

## Ranh giới đạo đức — bắt buộc

> [!WARNING]
> - Chỉ làm OSINT trong phạm vi bài CTF hoặc nhiệm vụ được uỷ quyền.
> - **Không** điều tra, theo dõi hay công khai thông tin của người thật (doxxing) — đó là vi phạm quyền riêng tư và có thể vi phạm pháp luật.
> - Không đăng nhập trái phép, không lừa đảo để lấy thông tin (social engineering ngoài phạm vi cho phép).
> - Thông tin công khai không có nghĩa là được dùng tuỳ ý.

## Các nhóm nguồn

| Nhóm | Ví dụ |
|---|---|
| Công cụ tìm kiếm | Google, Bing, DuckDuckGo, Yandex |
| Lưu trữ web | Wayback Machine (archive.org), archive.today |
| Ảnh | Google Lens, Yandex Images, TinEye, metadata EXIF |
| Bản đồ | Google Maps/Street View/Earth, OpenStreetMap |
| Kỹ thuật | WHOIS, DNS, crt.sh (Certificate Transparency), Shodan |
| Mã nguồn | GitHub (commit, issue, gist) |
--- quiz
? Bước nào quan trọng để tránh kết luận sai trong OSINT?
+ Kiểm chứng chéo nhiều nguồn
- Tin nguồn đầu tiên tìm thấy
- Chỉ dùng một công cụ
? Bài CTF OSINT yêu cầu tìm địa chỉ nhà một người nổi tiếng có thật. Bạn nên?
- Tìm và công khai
+ Từ chối/báo ban tổ chức — đây là vi phạm quyền riêng tư
- Hỏi bạn bè người đó
--- exercise
Dịch vụ lưu trữ lịch sử các phiên bản website, giúp xem trang web đã bị xoá hoặc sửa, tên là **Wayback ______** (điền từ còn thiếu).
answer: Machine
hint: Của Internet Archive, archive.org.
solution:
**Wayback Machine** (web.archive.org) — xem bản chụp website theo thời gian. Bài OSINT hay giấu manh mối trong phiên bản cũ của trang.
--- practice
- [OSINT Framework](https://osintframework.com/)
- [Wayback Machine](https://web.archive.org/)

=== tim-kiem-nang-cao | Tìm kiếm nâng cao (Google dorks) | 1 | 25
## Toán tử tìm kiếm

| Toán tử | Ý nghĩa | Ví dụ |
|---|---|---|
| `"..."` | Cụm chính xác | `"bánh mì Hội An"` |
| `site:` | Giới hạn website | `site:github.com ctf writeup` |
| `filetype:` | Loại file | `filetype:pdf báo cáo thường niên` |
| `intitle:` | Từ trong tiêu đề | `intitle:"index of" ảnh` |
| `inurl:` | Từ trong URL | `inurl:blog ctf` |
| `-` | Loại trừ | `jaguar -car` |
| `OR` | Hoặc | `ctf (writeup OR solution)` |
| `before:` `after:` | Khoảng thời gian | `after:2025-01-01` |

## Mẹo

- Kết hợp toán tử: `site:linkedin.com "Kỹ sư" "Đà Nẵng"` (trong bài CTF với nhân vật hư cấu).
- Thử nhiều công cụ: Yandex mạnh về ảnh và nội dung tiếng Nga/Đông Âu; Bing đôi khi index khác Google.
- Tìm username trên nhiều nền tảng: **WhatsMyName**, **Sherlock** (chỉ với nhân vật trong bài).

> [!NOTE]
> "Google dorking" vào hệ thống của tổ chức khác để tìm file nhạy cảm bị lộ là vùng xám pháp lý — trong CTF chỉ áp dụng cho tài sản trong phạm vi đề.
--- quiz
? Toán tử nào giới hạn kết quả trong một website?
+ site:
- inurl:
- filetype:
? Muốn tìm file PDF có cụm "kế hoạch 2026", truy vấn nào đúng?
+ filetype:pdf "kế hoạch 2026"
- pdf:"kế hoạch 2026"
- site:pdf kế hoạch 2026
--- exercise
Viết toán tử Google để **chỉ lấy kết quả là file PDF** (gõ toán tử kèm giá trị, ví dụ dạng `xxx:yyy`).
answer: filetype:pdf || ext:pdf
hint: filetype hoặc ext.
solution:
`filetype:pdf` (hoặc `ext:pdf`). Kết hợp với cụm từ chính xác trong ngoặc kép để thu hẹp.

=== anh-dinh-vi | Phân tích ảnh và định vị | 2 | 35
## Hai hướng tiếp cận

1. **Metadata**: `exiftool anh.jpg` → toạ độ GPS, thời gian, thiết bị. (Mạng xã hội thường xoá EXIF, nhưng file gốc trong bài CTF thì không.)
2. **Nội dung ảnh** (GEOINT): biển báo, ngôn ngữ, kiểu cột điện, vạch kẻ đường, hướng lái xe, kiến trúc, thực vật, bóng nắng.

## Đổi toạ độ DMS sang thập phân

EXIF lưu dạng **độ-phút-giây (DMS)**:

```
GPS Latitude : 21 deg 1' 42.00" N
```

Công thức: `độ + phút/60 + giây/3600`. Hướng **S** hoặc **W** thì mang dấu âm.

```
21 + 1/60 + 42/3600 = 21.0283
```

Dán `21.0283, 105.8508` vào Google Maps để xem vị trí.

## Tìm ngược ảnh

Google Lens, Yandex Images, Bing Visual Search, TinEye. Cắt riêng chi tiết đặc trưng (logo, toà nhà) trước khi tìm thường cho kết quả tốt hơn.

## Manh mối thị giác hay dùng

| Manh mối | Gợi ý |
|---|---|
| Chiều lưu thông | Lái bên trái: Anh, Nhật, Úc, Thái Lan… |
| Biển số, biển báo | Màu sắc, font chữ theo quốc gia |
| Ngôn ngữ, chữ viết | Thu hẹp khu vực |
| Mặt trời, bóng đổ | Bán cầu, hướng, giờ |
| Kiến trúc, cây cối | Khí hậu, vùng |

Luyện tập: **GeoGuessr**, các thử thách của *Quiztime*.
--- quiz
? Toạ độ có hướng W (West) chuyển sang thập phân sẽ mang dấu gì?
- Dương
+ Âm
? Mạng xã hội thường làm gì với EXIF của ảnh tải lên?
+ Xoá bớt hoặc toàn bộ EXIF
- Thêm GPS
- Mã hoá EXIF
--- exercise
EXIF ghi `GPS Latitude: 21 deg 1' 42.00" N`. Đổi sang độ thập phân, **làm tròn 4 chữ số** sau dấu phẩy (dùng dấu chấm).
answer: 21.0283
hint: 21 + 1/60 + 42/3600.
solution:
21 + 0.016667 + 0.011667 = **21.0283**. Với kinh độ `105° 51' 3" E` → 105.8508 → toạ độ thuộc khu vực trung tâm Hà Nội.
--- practice
- [GeoGuessr](https://www.geoguessr.com/)
- [Google Lens](https://lens.google/)

=== dau-vet-ky-thuat | Dấu vết kỹ thuật: DNS, WHOIS, chứng chỉ, Git | 3 | 30
## WHOIS và DNS

```bash
whois example.com              # nhà đăng ký, ngày tạo/hết hạn, (thường bị ẩn chủ sở hữu)
dig example.com ANY            # các bản ghi
dig TXT example.com            # SPF, xác minh dịch vụ — đôi khi chứa thông tin thú vị
dig MX example.com             # máy chủ mail
```

| Bản ghi | Nội dung |
|---|---|
| `A/AAAA` | IPv4/IPv6 |
| `CNAME` | Bí danh trỏ tới tên khác |
| `MX` | Máy chủ email |
| `TXT` | Văn bản tuỳ ý (SPF, DKIM, xác minh) |
| `NS` | Máy chủ tên miền |

Lịch sử DNS/WHOIS: SecurityTrails, ViewDNS (có giới hạn miễn phí).

## Certificate Transparency

Mọi chứng chỉ TLS công khai đều được ghi vào nhật ký CT. **crt.sh** cho phép tra cứu → lộ ra các subdomain (`dev.`, `staging.`, `vpn.`) và lịch sử phát hành.

## Git và mã nguồn

- Commit lưu **tên và email** người commit: `git log --format='%an <%ae>'`.
- File đã xoá vẫn nằm trong lịch sử: `git log -p`, `git show <commit>`.
- Thư mục `.git` bị lộ trên web (trong bài CTF) → tải về và khôi phục mã nguồn.

## Liên kết dấu vết

Username dùng lại giữa các nền tảng, avatar giống nhau, múi giờ hoạt động, phong cách viết — trong bài CTF, nhân vật hư cấu thường để lại chuỗi manh mối như vậy.
--- quiz
? Bản ghi DNS nào chỉ ra máy chủ email?
+ MX
- CNAME
- AAAA
? crt.sh giúp tìm gì?
+ Các chứng chỉ TLS đã phát hành và subdomain liên quan
- Mật khẩu bị lộ
- Toạ độ GPS
? Lệnh nào liệt kê tên và email của người commit trong một repo?
+ git log --format='%an <%ae>'
- git status
- git branch
--- exercise
Bản ghi DNS loại nào chứa **văn bản tuỳ ý** (thường dùng cho SPF, DKIM, xác minh quyền sở hữu domain)?
answer: TXT
hint: Viết tắt của text.
solution:
Bản ghi **TXT**. Trong bài CTF, flag hoặc manh mối đôi khi được đặt trong bản ghi TXT của domain đề bài: `dig TXT chall.example`.
--- practice
- [crt.sh](https://crt.sh/)
- [Trace Labs — OSINT vì mục đích tốt (tìm người mất tích)](https://www.tracelabs.org/)
