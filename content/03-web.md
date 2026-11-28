@track web
@title Bảo mật Web
@icon 🌐
@color #4fa3ff
@summary Hiểu web vận hành ra sao, các lớp lỗ hổng trong OWASP Top 10, cách nhận diện và cách phòng chống. Thực hành khai thác trên các lab hợp pháp như PortSwigger Web Security Academy và picoCTF.
@tools Trình duyệt + DevTools, Burp Suite Community, curl, Python requests

=== web-hoat-dong | Web hoạt động thế nào | 1 | 35
## Client — Server

Trình duyệt (client) gửi **request**, máy chủ (server) trả **response**. Phía server có thể là PHP, Node.js, Python, Java… và thường nói chuyện với một **database**.

```
Trình duyệt ──HTTP──▶ Web server ──SQL──▶ Database
     ◀──HTML/JSON──        ◀──dữ liệu──
```

## Thành phần của request

```http
POST /api/login HTTP/1.1
Host: shop.example
Content-Type: application/json
Cookie: session=8f2c...

{"username":"an","password":"..."}
```

- **Method**: `GET` (lấy), `POST` (gửi), `PUT/PATCH` (sửa), `DELETE` (xoá).
- **Đường dẫn + query string**: `/search?q=ao&page=2`.
- **Header**: `Host`, `User-Agent`, `Cookie`, `Authorization`, `Content-Type`…
- **Body**: dữ liệu form hoặc JSON.

## Trạng thái: cookie và session

HTTP **không nhớ** gì giữa các request. Để biết "bạn là ai", server cấp một **session ID** lưu trong cookie, hoặc một **token** (như JWT).

Cờ bảo vệ cookie:

| Cờ | Ý nghĩa |
|---|---|
| `HttpOnly` | JavaScript không đọc được cookie → giảm thiệt hại khi bị XSS |
| `Secure` | Chỉ gửi qua HTTPS |
| `SameSite=Lax/Strict` | Hạn chế gửi cookie từ trang khác → giảm CSRF |

## Same-Origin Policy (SOP)

Hai URL cùng **origin** nếu cùng *scheme + host + port*. Trình duyệt ngăn JavaScript của origin này đọc dữ liệu của origin khác. **CORS** là cơ chế server nới lỏng có kiểm soát quy tắc này.

## Nguyên tắc số 1

> [!IMPORTANT]
> **Mọi thứ từ client đều có thể bị sửa.** Form ẩn, giá trị JavaScript, header, cookie — người dùng đều kiểm soát được. Kiểm tra quyền và dữ liệu phải làm ở **phía server**.
--- quiz
? Cờ cookie nào ngăn JavaScript đọc cookie?
+ HttpOnly
- Secure
- Path
? Hai URL https://a.com và https://a.com:8443 có cùng origin không?
- Có
+ Không, vì khác port
? Vì sao kiểm tra giá tiền chỉ ở JavaScript phía client là sai?
+ Vì người dùng có thể sửa request trước khi gửi tới server
- Vì JavaScript chạy chậm
- Vì trình duyệt không hỗ trợ
--- exercise
Một cookie được đặt với header sau. Cờ nào đảm bảo cookie **chỉ được gửi qua HTTPS**?

```http
Set-Cookie: session=abc; Path=/; Secure; HttpOnly; SameSite=Lax
```
answer: Secure
hint: Từ tiếng Anh nghĩa là "an toàn".
solution:
`Secure` buộc trình duyệt chỉ gửi cookie qua kết nối HTTPS. `HttpOnly` chặn JavaScript đọc, `SameSite` hạn chế gửi chéo trang.
--- practice
- [MDN — HTTP overview](https://developer.mozilla.org/en-US/docs/Web/HTTP/Overview)

=== devtools-burp | Công cụ: DevTools và Burp Suite | 1 | 35
## DevTools (F12) — có sẵn trong mọi trình duyệt

| Tab | Dùng để |
|---|---|
| **Elements** | Xem/sửa HTML hiện tại, tìm phần tử ẩn |
| **Console** | Chạy JavaScript, xem lỗi |
| **Sources** | Đọc file JS, đặt breakpoint |
| **Network** | Xem mọi request/response, header, cookie. Chuột phải → *Copy as cURL* |
| **Application** | Cookie, localStorage, sessionStorage |

`Ctrl+U` mở **mã nguồn trang** — trong bài CTF nhập môn, lập trình viên "quên" bình luận HTML hoặc đường dẫn nội bộ ở đây.

## Những nơi nên xem đầu tiên (recon nhẹ, trong phạm vi bài CTF)

- Mã nguồn HTML, bình luận `<!-- -->`, file `.js`, file `.map`.
- `/robots.txt`, `/sitemap.xml` — danh sách đường dẫn.
- Header response: `Server`, `X-Powered-By` tiết lộ công nghệ.
- Thông báo lỗi chi tiết.

## Burp Suite Community

Burp là **proxy** đứng giữa trình duyệt và server, cho phép xem và sửa request.

1. Mở Burp → tab **Proxy** → *Open browser* (trình duyệt tích hợp, đã cấu hình sẵn).
2. **HTTP history**: toàn bộ request đã đi qua.
3. Chuột phải một request → **Send to Repeater** → sửa và gửi lại bao nhiêu lần tuỳ thích.
4. **Decoder**: base64/URL/hex. **Comparer**: so sánh hai response.

## curl cho người thích dòng lệnh

```bash
curl -i http://localhost:8000/                       # xem header response
curl -X POST -d "user=an" http://localhost:8000/api  # gửi form
curl -H "X-Custom: 1" http://localhost:8000/         # thêm header
curl -b "session=abc" http://localhost:8000/me       # gửi cookie
```

> [!WARNING]
> Chỉ dùng Burp/curl để thử nghiệm trên **lab của bạn, bài CTF, hoặc chương trình bug bounty có phạm vi rõ ràng**.
--- quiz
? Phím tắt mở mã nguồn trang trong Chrome/Edge/Firefox?
+ Ctrl+U
- Ctrl+S
- Ctrl+P
? Tính năng Burp nào cho phép sửa và gửi lại một request nhiều lần?
- Proxy Intercept
+ Repeater
- Decoder
? File nào thường liệt kê các đường dẫn website không muốn bị search engine index?
+ robots.txt
- favicon.ico
- index.html
--- exercise
Một URL chứa đoạn đã được **URL-encode**: `%66%6c%61%67%7b%75%72%6c%7d`. Giải mã nó.
answer: flag{url}
hint: Toolbox → URL decode. Mỗi %xx là một byte hex.
solution:
`%66`=f, `%6c`=l, `%61`=a, `%67`=g, `%7b`={, `%75`=u, `%72`=r, `%6c`=l, `%7d`=} → `flag{url}`.
--- practice
- [PortSwigger — Burp Suite Community](https://portswigger.net/burp/communitydownload)
- [picoCTF Web Exploitation (bài nhập môn)](https://play.picoctf.org/practice?category=1)

=== owasp-top10 | OWASP Top 10 — bản đồ lỗ hổng web | 1 | 30
## OWASP Top 10 (2021)

Danh sách 10 nhóm rủi ro web phổ biến nhất — "bản đồ" để học Web security.

| # | Nhóm | Hiểu đơn giản |
|---|---|---|
| A01 | **Broken Access Control** | Xem/sửa được dữ liệu không phải của mình |
| A02 | Cryptographic Failures | Dữ liệu nhạy cảm không được mã hoá hoặc mã hoá yếu |
| A03 | **Injection** | Input bị hiểu thành lệnh (SQL, OS command, template…) |
| A04 | Insecure Design | Thiết kế sai từ đầu (ví dụ không giới hạn số lần thử) |
| A05 | Security Misconfiguration | Cấu hình mặc định, bật debug, lộ trang quản trị |
| A06 | Vulnerable Components | Thư viện cũ có lỗ hổng đã công bố (CVE) |
| A07 | Identification & Auth Failures | Đăng nhập, mật khẩu, session yếu |
| A08 | Software & Data Integrity | Tin dữ liệu/bản cập nhật không được kiểm chứng |
| A09 | Logging & Monitoring Failures | Bị tấn công mà không ai biết |
| A10 | **SSRF** | Server bị lừa gửi request tới nơi nó không nên tới |

## Cách học hiệu quả

Với mỗi nhóm, trả lời 4 câu:

1. **Nguyên nhân gốc** là gì? (thường: tin tưởng input, thiếu kiểm tra quyền)
2. **Dấu hiệu** nhận biết khi đọc code / quan sát ứng dụng?
3. **Tác động** — kẻ xấu đạt được gì?
4. **Phòng chống** đúng cách?

Rồi thực hành từng nhóm trên **PortSwigger Web Security Academy** — miễn phí, có lab riêng cho từng kỹ thuật, có lời giải.
--- quiz
? Người dùng A xem được hoá đơn của người dùng B chỉ bằng cách đổi số trong URL thuộc nhóm nào?
+ Broken Access Control
- Cryptographic Failures
- Logging Failures
? Website để chế độ debug hiển thị stack trace trên production thuộc nhóm nào?
- Injection
+ Security Misconfiguration
- SSRF
? Dùng thư viện phiên bản cũ có CVE đã công bố thuộc nhóm nào?
+ Vulnerable and Outdated Components
- Insecure Design
--- exercise
Trong OWASP Top 10 bản 2021, nhóm đứng **vị trí số 1 (A01)** là gì? (gõ tên tiếng Anh)
answer: Broken Access Control || broken access control
hint: Liên quan tới phân quyền.
solution:
**A01: Broken Access Control** — lỗi kiểm soát truy cập, phổ biến nhất trong các ứng dụng được khảo sát.
--- practice
- [OWASP Top 10](https://owasp.org/Top10/)
- [PortSwigger Web Security Academy — Learning path](https://portswigger.net/web-security/learning-paths)

=== access-control | Xác thực và phân quyền | 2 | 35
## Hai khái niệm khác nhau

- **Authentication (xác thực)**: *Bạn là ai?* — đăng nhập, mật khẩu, OTP.
- **Authorization (phân quyền)**: *Bạn được làm gì?* — có được xem đơn hàng #1002 không?

Rất nhiều lỗ hổng xảy ra vì ứng dụng làm tốt cái thứ nhất nhưng quên cái thứ hai.

## Các dạng lỗi phân quyền

| Dạng | Mô tả |
|---|---|
| **IDOR** (Insecure Direct Object Reference) | Server dùng ID do client gửi mà không kiểm tra đối tượng đó có thuộc về người dùng không |
| Leo quyền dọc | User thường gọi được chức năng của admin (ví dụ API `/admin/*` chỉ ẩn nút trên giao diện) |
| Leo quyền ngang | User A thao tác được dữ liệu của user B cùng cấp |
| Tin tham số client | Vai trò, giá tiền, trạng thái lấy từ form/cookie mà không đối chiếu server |

## Nhìn qua code — sai và đúng

```python
# SAI: chỉ kiểm tra đã đăng nhập
@app.get('/invoice/<int:id>')
@login_required
def invoice(id):
    return Invoice.get(id)

# ĐÚNG: kiểm tra quyền sở hữu
@app.get('/invoice/<int:id>')
@login_required
def invoice(id):
    inv = Invoice.get(id)
    if inv.owner_id != current_user.id:
        abort(403)
    return inv
```

## Phòng chống

- **Từ chối mặc định** (deny by default), kiểm tra quyền ở *mọi* endpoint phía server.
- Gom logic phân quyền về một chỗ (middleware/policy), không rải rác.
- Lấy danh tính từ session phía server, không từ tham số client.
- ID khó đoán (UUID) chỉ là lớp phụ, **không thay thế** kiểm tra quyền.
- Viết test tự động: user A gọi tài nguyên của user B phải nhận 403.
--- quiz
? Authentication trả lời câu hỏi nào?
+ Bạn là ai?
- Bạn được làm gì?
- Bạn ở đâu?
? Dùng UUID ngẫu nhiên thay cho ID tăng dần có đủ để chống IDOR không?
- Đủ, vì không đoán được
+ Không, vẫn phải kiểm tra quyền sở hữu ở server
? Chỉ ẩn nút "Xoá người dùng" trên giao diện với user thường có an toàn không?
- Có
+ Không, API phía sau vẫn phải kiểm tra quyền
--- exercise
Endpoint trả về dữ liệu của người khác khi người dùng đổi ID, vì server **không kiểm tra quyền sở hữu**. Tên viết tắt 4 chữ của lỗi này là gì?
answer: IDOR
hint: Insecure Direct Object Reference.
solution:
**IDOR** — Insecure Direct Object Reference, một dạng của Broken Access Control (A01).
--- practice
- [PortSwigger — Access control](https://portswigger.net/web-security/access-control)

=== injection | Injection: khi dữ liệu biến thành lệnh | 2 | 40
## Nguyên nhân gốc

Injection xảy ra khi ứng dụng **ghép chuỗi** input của người dùng vào một câu lệnh (SQL, lệnh hệ điều hành, template, LDAP…) — khiến dữ liệu bị trình thông dịch hiểu như *một phần của câu lệnh*.

```python
# Ghép chuỗi — nguồn gốc của SQL Injection
query = "SELECT * FROM users WHERE name = '" + name + "'"
```

Nếu `name` chứa dấu nháy `'`, cấu trúc câu SQL bị thay đổi.

## Các họ injection

| Loại | Trình thông dịch bị lừa | Phòng chống chính |
|---|---|---|
| SQL Injection | Database | **Prepared statement / truy vấn tham số hoá** |
| OS Command Injection | Shell | Không gọi shell; dùng API với danh sách tham số |
| Template Injection (SSTI) | Template engine | Không render chuỗi người dùng như template |
| NoSQL Injection | MongoDB… | Kiểm tra kiểu dữ liệu, không nhận object từ client |

## Phòng chống đúng cách

```python
# SQL: truy vấn tham số hoá — dữ liệu không bao giờ thành code
cur.execute("SELECT * FROM users WHERE name = ?", (name,))

# OS: không dùng shell=True, truyền danh sách tham số
subprocess.run(["ping", "-c", "1", host], check=True)
```

Lớp phòng thủ bổ sung: kiểm tra input theo **allow-list**, quyền database tối thiểu, tắt thông báo lỗi chi tiết, WAF.

## Nhận diện khi làm bài CTF

- Ứng dụng phản hồi khác thường khi input có ký tự đặc biệt (`'` `"` `;` `|`).
- Thông báo lỗi lộ tên database hay câu truy vấn.
- Thời gian phản hồi thay đổi theo input.

> [!NOTE]
> Kỹ thuật khai thác chi tiết (UNION-based, blind, out-of-band…) hãy học theo từng lab của **PortSwigger Academy** — mỗi lab có hướng dẫn, môi trường riêng và hoàn toàn hợp pháp.
--- quiz
? Nguyên nhân gốc của các lỗi injection là gì?
+ Ghép trực tiếp input người dùng vào câu lệnh được thông dịch
- Server dùng HTTPS
- Mật khẩu quá ngắn
? Cách phòng chống SQL Injection hiệu quả nhất?
- Xoá dấu nháy trong input
+ Dùng prepared statement / truy vấn tham số hoá
- Ẩn thông báo lỗi
? Với Python subprocess, cách nào an toàn hơn?
+ subprocess.run(["ping", "-c", "1", host])
- os.system("ping -c 1 " + host)
--- exercise
Kỹ thuật phòng chống SQL Injection mà câu lệnh SQL được biên dịch trước, dữ liệu truyền riêng qua placeholder `?`, gọi là **prepared ______**. Điền từ còn thiếu (tiếng Anh).
answer: statement || statements
hint: Câu lệnh = ?
solution:
**Prepared statement** (truy vấn tham số hoá): cấu trúc câu SQL cố định trước, dữ liệu không bao giờ được hiểu thành code.
--- practice
- [PortSwigger — SQL injection](https://portswigger.net/web-security/sql-injection)
- [OWASP Cheat Sheet — Injection Prevention](https://cheatsheetseries.owasp.org/cheatsheets/Injection_Prevention_Cheat_Sheet.html)

=== xss-csp | XSS và Content Security Policy | 2 | 35
## Cross-Site Scripting

XSS xảy ra khi ứng dụng đưa dữ liệu người dùng vào trang HTML **không escape**, khiến trình duyệt của nạn nhân chạy JavaScript do kẻ xấu chèn vào. Hậu quả: đánh cắp phiên (nếu cookie thiếu HttpOnly), thao tác thay người dùng, đổi giao diện lừa đảo.

| Loại | Dữ liệu độc nằm ở |
|---|---|
| **Reflected** | Tham số request, phản hồi ngay trong response |
| **Stored** | Lưu trên server (bình luận, hồ sơ) — ảnh hưởng mọi người xem |
| **DOM-based** | JavaScript phía client tự ghi dữ liệu không an toàn vào DOM (`innerHTML`, `document.write`) |

## Phòng chống

1. **Escape theo ngữ cảnh** khi xuất dữ liệu: HTML body, thuộc tính, JavaScript, URL mỗi chỗ một cách. Template engine hiện đại (React, Jinja2 autoescape) làm mặc định.
2. Dùng `textContent` thay cho `innerHTML` khi chèn chữ.
3. Cần cho phép HTML (trình soạn thảo)? Dùng thư viện lọc như **DOMPurify**.
4. **Content Security Policy** — lớp phòng thủ thứ hai.
5. Cookie `HttpOnly` để hạn chế thiệt hại.

## Content Security Policy (CSP)

Header cho trình duyệt biết được phép tải/chạy script từ đâu:

```http
Content-Security-Policy: default-src 'self'; script-src 'self'; object-src 'none'; base-uri 'none'
```

Với CSP này, script nội tuyến (inline) và script từ domain lạ bị chặn. Chính trang bạn đang học dùng CSP tương tự!

> [!TIP]
> Trong bài CTF về XSS, việc đầu tiên là đọc CSP của trang: nó quyết định kỹ thuật nào khả thi.
--- quiz
? Loại XSS nào lưu dữ liệu độc trên server và ảnh hưởng mọi người xem?
- Reflected
+ Stored
- DOM-based
? Để chèn chữ do người dùng nhập vào trang an toàn bằng JavaScript nên dùng?
+ element.textContent
- element.innerHTML
- document.write
? CSP script-src 'self' có tác dụng gì?
+ Chỉ cho phép script từ cùng origin, chặn script inline
- Cho phép mọi script
- Mã hoá script
--- exercise
Header HTTP nào khai báo chính sách cho phép tải script/style từ đâu, giúp giảm thiệt hại XSS? (gõ đúng tên header)
answer: Content-Security-Policy
hint: Viết tắt là CSP.
solution:
`Content-Security-Policy` — ví dụ `default-src 'self'` chỉ cho tải tài nguyên từ chính origin của trang.
--- practice
- [PortSwigger — Cross-site scripting](https://portswigger.net/web-security/cross-site-scripting)
- [OWASP — XSS Prevention Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html)

=== jwt-token | JWT và token xác thực | 2 | 30
## Cấu trúc JWT

```
eyJhbGciOiJIUzI1NiJ9 . eyJ1c2VyIjoiYW4ifQ . SflKxwRJSMeKKF2QT4fw
       header                payload             signature
```

Ba phần **base64url**, ngăn cách bằng dấu chấm:

- **Header**: thuật toán ký, ví dụ `{"alg":"HS256","typ":"JWT"}`.
- **Payload**: các *claim* — `sub`, `role`, `exp` (hết hạn)…
- **Signature**: chữ ký trên `header.payload` bằng khoá bí mật.

> [!IMPORTANT]
> Payload **chỉ được encode, không mã hoá** — ai có token cũng đọc được. Không bao giờ đặt mật khẩu hay bí mật vào JWT.

## Xác minh đúng cách

Server phải **luôn kiểm tra chữ ký** với thuật toán *cố định* phía server, kiểm tra `exp`, `iss`, `aud`.

```python
import jwt   # PyJWT
data = jwt.decode(token, SECRET, algorithms=["HS256"], audience="my-app")
```

## Các cấu hình sai thường gặp (để nhận diện khi làm CTF)

- Chỉ *decode* mà không *verify* chữ ký.
- Chấp nhận thuật toán do header token quyết định.
- Khoá HMAC yếu, đoán được.
- Nhầm lẫn khoá công khai/bí mật giữa RS256 và HS256.

Mỗi lỗi này đều có lab riêng trên PortSwigger Academy (chủ đề *JWT attacks*).
--- quiz
? Payload của JWT có được mã hoá không?
- Có, bằng AES
+ Không, chỉ là base64url — ai cũng đọc được
? Phần nào của JWT bảo đảm token không bị sửa?
- Header
- Payload
+ Signature
? Server nên chọn thuật toán xác minh JWT thế nào?
+ Cố định danh sách thuật toán phía server
- Theo trường alg trong header token
--- exercise
Giải mã phần **payload** của token sau và cho biết giá trị của trường `role`:

```
eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VyIjoibWluaCIsInJvbGUiOiJlZGl0b3IiLCJleHAiOjE3NjcyMjU2MDB9.dGhpcy1pcy1ub3QtYS1yZWFsLXNpZw
```
answer: editor
hint: Toolbox → JWT decode, hoặc base64url decode phần giữa hai dấu chấm.
solution:
Payload = `{"user":"minh","role":"editor","exp":1767225600}` → role = **editor**. Lưu ý: đọc được không có nghĩa là sửa được — chữ ký sẽ không khớp nếu server xác minh đúng.
--- practice
- [jwt.io — debugger](https://jwt.io/)
- [PortSwigger — JWT attacks](https://portswigger.net/web-security/jwt)

=== ssrf-file | SSRF, xử lý file và các lỗi phía server | 3 | 35
## SSRF — Server-Side Request Forgery

Tính năng "nhập URL để server tải về" (xem trước link, import ảnh từ URL, webhook). Nếu không giới hạn, server có thể bị dùng để gửi request tới **mạng nội bộ** mà người ngoài không với tới — trang quản trị nội bộ, dịch vụ metadata của cloud (chứa khoá truy cập tạm thời).

**Phòng chống**: allow-list domain/scheme; chặn dải IP nội bộ *sau khi phân giải DNS* (tránh DNS rebinding); tắt redirect hoặc kiểm tra lại sau redirect; trên AWS dùng **IMDSv2**; tách mạng (egress filtering).

## Path traversal

Ứng dụng ghép tên file người dùng gửi vào đường dẫn → có thể đọc file ngoài thư mục cho phép (dùng `../`).

**Phòng chống**: không dùng tên file từ client; nếu buộc phải, chuẩn hoá đường dẫn rồi kiểm tra vẫn nằm trong thư mục gốc; dùng ID ánh xạ tới file.

## Upload file

Rủi ro: tải lên file thực thi được trên server, file HTML/SVG chứa script, file quá lớn.

**Phòng chống**: allow-list định dạng theo *nội dung*, đổi tên file ngẫu nhiên, lưu ngoài web root hoặc trên object storage, không cấp quyền thực thi, giới hạn kích thước.

## Insecure deserialization

Giải tuần tự hoá dữ liệu không tin cậy (`pickle`, Java serialization, PHP `unserialize`) có thể dẫn tới thực thi mã. **Phòng chống**: dùng định dạng dữ liệu thuần (JSON) và kiểm tra schema; ký/xác thực dữ liệu.

## Business logic

Không phải lỗi kỹ thuật mà là *quy trình*: số lượng âm, bỏ qua bước thanh toán, dùng mã giảm giá nhiều lần, race condition. Phòng chống: kiểm tra mọi giả định nghiệp vụ ở server, transaction/khoá khi cập nhật số dư.
--- quiz
? SSRF nguy hiểm chủ yếu vì?
+ Server có thể bị lợi dụng để truy cập mạng nội bộ mà người ngoài không với tới
- Làm chậm trình duyệt
- Làm lộ mã nguồn JavaScript
? Cách phòng chống path traversal tốt nhất?
+ Không dùng tên file từ client; ánh xạ ID tới file, hoặc chuẩn hoá và kiểm tra nằm trong thư mục gốc
- Chỉ xoá chuỗi "../" một lần
- Đổi tên thư mục
? Cửa hàng cho đặt số lượng -5 và trừ tiền âm. Đây là loại lỗi gì?
+ Lỗi logic nghiệp vụ (business logic)
- XSS
- Lỗi mật mã
--- exercise
Dịch vụ metadata của AWS/GCP/Azure (đối tượng thường bị nhắm tới qua SSRF) nằm ở địa chỉ IP link-local nào?
answer: 169.254.169.254
hint: Dải 169.254.0.0/16.
solution:
**169.254.169.254** — vì vậy các biện pháp chống SSRF luôn chặn dải link-local, và AWS khuyến nghị bật IMDSv2 (yêu cầu token qua PUT).
--- practice
- [PortSwigger — SSRF](https://portswigger.net/web-security/ssrf)
- [PortSwigger — File upload vulnerabilities](https://portswigger.net/web-security/file-upload)

=== web-ctf-methodology | Phương pháp làm bài Web CTF | 3 | 25
## Checklist khi nhận một bài web

1. **Đọc đề và mã nguồn được cho** (nhiều bài cho cả source code — đọc kỹ là thắng 50%).
2. Dùng ứng dụng như người bình thường, bật Burp ghi lại mọi request.
3. Lập danh sách: endpoint, tham số, cookie/token, chức năng (upload, tìm kiếm, xuất file, URL fetch…).
4. Với mỗi chức năng, hỏi: *dữ liệu của mình đi đâu? được kiểm tra ở đâu? ai được phép gọi?*
5. Ánh xạ sang lớp lỗ hổng trong OWASP Top 10.
6. Thử nghiệm trong phạm vi bài, ghi chép từng bước.

## Đọc source code nhanh

- Tìm các "sink" nguy hiểm: `query(`, `exec(`, `eval(`, `system(`, `render_template_string(`, `innerHTML`, `pickle.loads`, `open(`.
- Truy ngược xem dữ liệu nào từ request chảy tới sink.
- So sánh logic kiểm tra quyền giữa các route.

## Lộ trình luyện tập hợp pháp

| Nền tảng | Ghi chú |
|---|---|
| **PortSwigger Web Security Academy** | Miễn phí, hơn 250 lab có lời giải — chuẩn vàng |
| **picoCTF** | Bài Web nhập môn |
| **OWASP Juice Shop** | Ứng dụng có lỗi chạy trên máy bạn (Docker) |
| **HackTheBox / TryHackMe** | Phòng lab có hướng dẫn |
| **DVWA, WebGoat** | Chạy cục bộ trong máy ảo |

> [!IMPORTANT]
> Ranh giới rõ ràng: kỹ thuật học ở đây chỉ dùng trên các nền tảng trên, máy của bạn, hoặc chương trình bug bounty có phạm vi cho phép.
--- quiz
? Bài web cho kèm source code. Việc nên làm trước tiên?
+ Đọc source, tìm các sink nguy hiểm và luồng dữ liệu tới chúng
- Chạy công cụ quét tự động lên server
- Bỏ qua source
? Nền tảng nào có hơn 250 lab web miễn phí kèm lời giải?
+ PortSwigger Web Security Academy
- CTFtime
- factordb
--- exercise
Trong Python/Flask, hàm nào render một **chuỗi** thành template — và vì thế là "sink" cần chú ý khi chuỗi đến từ người dùng? (gõ tên hàm)
answer: render_template_string
hint: Giống render_template nhưng nhận chuỗi.
solution:
`render_template_string(...)` biên dịch chuỗi thành template Jinja2. Nếu chuỗi chứa dữ liệu người dùng, đó là nguy cơ **SSTI**. Cách đúng: dùng `render_template` với file template cố định và truyền dữ liệu như biến.
--- practice
- [OWASP Juice Shop](https://owasp.org/www-project-juice-shop/)
- [PortSwigger Web Security Academy — All labs](https://portswigger.net/web-security/all-labs)
