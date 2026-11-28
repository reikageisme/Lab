# 6h4T9pTpR0 · CTF Academy

Giáo án tự học CTF bằng tiếng Việt, từ con số 0 tới nâng cao. Đây là site tĩnh: không đăng nhập, không admin, không database. Tiến độ học lưu trên trình duyệt của từng người (localStorage, có xuất/nhập file).

Đang chạy tại **https://lab.tanh.online** (cổng 2000) và **https://challenge.tanh.online** (cổng 2020) trên CT103.

- **10 mảng**: Nền tảng, **Linux từ cơ bản tới nâng cao**, Crypto, Forensics, Web, Reverse, Pwn, OSINT, Misc, Chuyên đề (AI, IoT, phân tích mã độc, blockchain/mobile)
- **70 bài giảng**, 196 câu quiz có giải thích, **100 bài tập** tự chấm (đáp án chỉ lưu dạng SHA-256), kèm gợi ý và lời giải
- **Linux Playground**: terminal Linux mô phỏng ngay trên trình duyệt (khoảng 60 lệnh: ls, cd, cat, grep, find, sort, uniq, cut, tr, sed, awk, base64, strings, xxd, chmod…, có pipe, chuyển hướng, biến, globbing, Tab, lịch sử) và 14 màn chơi kiểu OverTheWire Bandit
- **Lộ trình 4 giai đoạn** + kế hoạch 12 tuần
- **Toolbox** 41 công cụ chạy trên trình duyệt: Base64/32, Hex, URL, Caesar/Vigenère/Morse, XOR + brute-force, MD5/SHA, JWT decode, RSA, modulo, Brainfuck…
- **Tài liệu**: Lệnh Linux A–Z (9 trang), cheatsheet Linux/Python/Forensics/Reverse-Pwn/Web, thuật ngữ, tài nguyên luyện tập hợp pháp

Phần thực hành khai thác lỗ hổng thật được dẫn sang các nền tảng hợp pháp (picoCTF, PortSwigger Academy, pwn.college, CryptoHack, OverTheWire…).

## Cấu trúc

```
content/        Nội dung bài học (Markdown, định dạng ở dưới)
public/         HTML, CSS, JS giao diện (js/shell.js = Linux Playground)
build.js        Gom content → dist/ (sinh dist/js/data.js, băm đáp án, gắn version cho asset)
serve.js        Server xem thử cục bộ với cùng header bảo mật như nginx
test/           Kiểm tra nội dung (mọi đáp án, quiz, link, asset) và giải tự động 14 màn Playground
Dockerfile      Build bằng Node, phục vụ bằng nginx non-root
nginx.conf      CSP chặt, nosniff, cache theo version
docker-compose.yml  Cổng 2000 và 2020 → 8080, read-only, cap_drop ALL
scripts/deploy.sh   Triển khai trên CT103
```

## Chạy thử cục bộ

```powershell
npm test
npm start
```

Mở http://localhost:8080.

## Triển khai lên CT103 (192.168.10.103)

Từ máy Windows (cần quyền SSH vào CT103):

```powershell
tar --force-local --exclude=./dist --exclude=./.git --exclude=./.claude -czf ctf-academy.tgz .
scp ctf-academy.tgz root@192.168.10.103:/root/
ssh root@192.168.10.103 "mkdir -p /root/ctf-academy && tar --no-same-owner -xzf /root/ctf-academy.tgz -C /root/ctf-academy && sh /root/ctf-academy/scripts/deploy.sh"
```

Lần đầu thay hệ thống cũ, chạy kèm `--stop-old-lab`: lệnh này dừng `lab_ctf_platform`, `lab_challenge_targets` và `lab_dashboard` để nhả cổng 2000/2020. Script chỉ dừng, không xoá volume hay image. Reverse proxy giữ nguyên: `lab.tanh.online` → `192.168.10.103:2000`, `challenge.tanh.online` → `192.168.10.103:2020`.

## Viết thêm bài học

Mỗi file `content/NN-ten.md` là một mảng:

```
@track id-mang
@title Tên mảng
@icon 🔐
@color #f5b942
@summary Mô tả ngắn
@tools Công cụ chính

=== id-bai | Tiêu đề bài | 1 | 30        (cấp 1 Cơ bản, 2 Trung cấp, 3 Nâng cao | số phút)
Nội dung Markdown: ## tiêu đề, bảng, ```code```, > [!TIP] ...
--- quiz
? Câu hỏi
- Đáp án sai
+ Đáp án đúng
> Giải thích
--- exercise
Đề bài (Markdown)
answer: dap_an || dap_an_khac
hint: Gợi ý
solution:
Lời giải (Markdown)
--- exercise
(có thể thêm nhiều bài tập cho một bài học)
--- practice
- [Tên nền tảng](https://...)
```

File có `@docs id` thay cho `@track` là nhóm tài liệu (chỉ có tiêu đề và nội dung). Màn chơi Playground nằm trong `public/js/shell.js` (mảng `missions`). Sau khi sửa: `npm test` (thêm đáp án mới vào `test/content.test.js`, lời giải màn mới vào `test/playground.test.js`).
