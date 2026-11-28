@track linux
@title Linux từ cơ bản tới nâng cao
@icon 🐧
@color #f0c419
@summary Làm chủ dòng lệnh Linux: hệ thống thư mục, file, tìm kiếm, quyền, pipe, sed/awk, tiến trình, mạng, nén, Bash script, kỹ thuật nâng cao và bảo mật hệ thống. Kèm Linux Playground để gõ lệnh thật ngay trên trình duyệt.
@tools bash, coreutils, grep, find, sed, awk, ssh, tar, systemd

=== linux-terminal | Terminal, shell và hệ thống thư mục | 1 | 30
## Terminal, shell là gì?

- **Terminal**: cửa sổ để gõ lệnh.
- **Shell**: chương trình đọc và thực thi lệnh bạn gõ. Phổ biến nhất là **bash**; ngoài ra có zsh (mặc định trên macOS, Kali), fish, sh.

```
an@kali:~/ctf$ ls -la /etc
│   │    │   │ └─┬─┘ └─┬┘
│   │    │   │   │     └── tham số (argument)
│   │    │   │   └──────── tuỳ chọn (option)
│   │    │   └──────────── $ = user thường, # = root
│   │    └──────────────── thư mục hiện tại (~ = home)
│   └───────────────────── tên máy
└───────────────────────── tên user
```

Cấu trúc một lệnh: `lệnh [-tuỳ_chọn] [tham_số]`. Tuỳ chọn ngắn `-l -a` gộp được thành `-la`; tuỳ chọn dài viết `--all`.

## Cây thư mục Linux (FHS)

Linux chỉ có **một gốc** `/` — không có ổ C:, D: như Windows.

| Thư mục | Chứa gì |
|---|---|
| `/` | Gốc của mọi thứ |
| `/home/<user>` | Thư mục cá nhân của từng người dùng (`~`) |
| `/root` | Home của tài khoản root |
| `/etc` | **File cấu hình** hệ thống (`passwd`, `hosts`, `ssh/sshd_config`…) |
| `/bin`, `/usr/bin` | Chương trình (lệnh) cho mọi người dùng |
| `/sbin`, `/usr/sbin` | Lệnh quản trị hệ thống |
| `/var` | Dữ liệu thay đổi: **log** (`/var/log`), web (`/var/www`), mail |
| `/tmp` | File tạm, ai cũng ghi được, thường bị xoá khi khởi động lại |
| `/opt` | Phần mềm cài thêm |
| `/dev` | Thiết bị (`/dev/sda`, `/dev/null`) |
| `/proc` | Hệ thống file ảo: thông tin tiến trình và kernel |
| `/mnt`, `/media` | Điểm gắn ổ đĩa, USB |

## Đường dẫn tuyệt đối và tương đối

- **Tuyệt đối**: bắt đầu bằng `/` — `/home/an/ctf/notes.txt`.
- **Tương đối**: tính từ thư mục hiện tại — `ctf/notes.txt`.
- `.` = thư mục hiện tại, `..` = thư mục cha, `~` = home, `-` = thư mục vừa ở trước đó (`cd -`).

```bash
pwd                # /home/an/ctf/crypto
cd ..              # /home/an/ctf
cd ../docs         # /home/an/docs
cd ~               # /home/an
cd -               # quay lại thư mục trước
```

## Tự giúp mình

```bash
man ls             # sách hướng dẫn đầy đủ (q để thoát, / để tìm)
ls --help          # tóm tắt tuỳ chọn
tldr tar           # ví dụ thực tế (cài: sudo apt install tldr)
type cd ; which python3
```

## Phím tắt tiết kiệm hàng giờ

| Phím | Tác dụng |
|---|---|
| `Tab` | Tự hoàn thành tên lệnh/file (nhấn 2 lần để xem gợi ý) |
| `↑` `↓` | Lệnh đã gõ trước đó |
| `Ctrl+R` | Tìm trong lịch sử lệnh |
| `Ctrl+C` | Dừng lệnh đang chạy |
| `Ctrl+D` | Thoát shell / kết thúc input |
| `Ctrl+L` | Xoá màn hình (như `clear`) |
| `Ctrl+A` / `Ctrl+E` | Về đầu / cuối dòng |
| `Ctrl+U` / `Ctrl+K` | Xoá từ con trỏ về đầu / cuối dòng |
| `!!` | Lặp lại lệnh vừa gõ (`sudo !!` rất hay dùng) |

> [!TIP]
> Mở **Linux Playground** (thanh bên trái) để gõ thử mọi lệnh trong bài này ngay trên trình duyệt.
--- quiz
? Ký tự cuối của prompt là # cho biết điều gì?
- Đang ở thư mục gốc
+ Đang chạy với quyền root
- Lệnh trước bị lỗi
? Đường dẫn nào là tuyệt đối?
+ /var/log/auth.log
- ../log/auth.log
- log/auth.log
? Phím tắt nào tìm kiếm trong lịch sử lệnh?
- Ctrl+L
+ Ctrl+R
- Ctrl+D
? Log hệ thống thường nằm ở đâu?
- /etc/log
+ /var/log
- /home/log
--- exercise
Thư mục nào chứa **các file cấu hình** của hệ thống Linux? (ghi đường dẫn tuyệt đối)
answer: /etc || /etc/
hint: Ba chữ cái, viết tắt của "et cetera".
solution:
`/etc` — ví dụ `/etc/passwd` (tài khoản), `/etc/hosts`, `/etc/ssh/sshd_config`.
--- exercise
Bạn đang ở `/home/an/ctf/crypto` và chạy `cd ../../docs`. Đường dẫn tuyệt đối của thư mục hiện tại sau đó là gì?
answer: /home/an/docs || /home/an/docs/
hint: Mỗi .. lùi lên một cấp: crypto → ctf → an.
solution:
`..` lần 1 → `/home/an/ctf`, `..` lần 2 → `/home/an`, rồi vào `docs` → **/home/an/docs**.
--- exercise
Lệnh nào **in ra thư mục hiện tại** (đường dẫn tuyệt đối)?
answer: pwd
hint: print working directory.
solution:
`pwd` — print working directory.
--- practice
- [OverTheWire Bandit — level 0 → 5](https://overthewire.org/wargames/bandit/bandit0.html)
- [Linux Journey — Command Line](https://linuxjourney.com/lesson/the-shell)

=== linux-file | Làm việc với file và thư mục | 1 | 35
## Liệt kê: ls

```bash
ls              # liệt kê
ls -l           # dạng dài: quyền, chủ, kích thước, thời gian
ls -a           # cả file ẩn (tên bắt đầu bằng .)
ls -lh          # kích thước dễ đọc (K, M, G)
ls -lt          # sắp theo thời gian sửa, mới nhất trước ; -ltr để đảo ngược
ls -lS          # sắp theo kích thước
ls -R           # đệ quy vào thư mục con
```

## Tạo, sao chép, di chuyển, xoá

```bash
touch notes.txt                 # tạo file rỗng (hoặc cập nhật thời gian)
mkdir work                      # tạo thư mục
mkdir -p a/b/c                  # tạo cả cây thư mục một lần
cp a.txt b.txt                  # sao chép file
cp -r src/ backup/              # sao chép cả thư mục (-r = đệ quy)
mv old.txt new.txt              # đổi tên
mv file.txt ~/Documents/        # di chuyển
rm file.txt                     # xoá file
rm -r folder/                   # xoá thư mục và mọi thứ bên trong
rmdir empty/                    # xoá thư mục rỗng
ln -s /opt/tool/bin/tool ~/tool # tạo symbolic link (lối tắt)
```

> [!WARNING]
> Linux **không có thùng rác** ở dòng lệnh: `rm` là mất. Luôn đọc kỹ lệnh có `rm -r` trước khi Enter, và không bao giờ chạy lệnh xoá chép từ nguồn không tin cậy.

## Tên file "khó chịu"

| Tên file | Cách mở |
|---|---|
| `my file.txt` (có dấu cách) | `cat "my file.txt"` hoặc `cat my\ file.txt` |
| `-secret` (bắt đầu bằng gạch ngang) | `cat ./-secret` hoặc `cat -- -secret` |
| `.hidden` | `ls -a` mới thấy |

`--` báo cho lệnh biết: "hết tuỳ chọn, mọi thứ sau đây là tên file".

## Ký tự đại diện (globbing)

Shell **tự mở rộng** các mẫu trước khi chạy lệnh:

| Mẫu | Khớp |
|---|---|
| `*` | Mọi chuỗi (trừ file ẩn bắt đầu bằng `.`) |
| `?` | Đúng một ký tự |
| `[abc]` | Một ký tự a, b hoặc c |
| `[0-9]` | Một chữ số |
| `{jpg,png}` | Mở rộng thành nhiều từ: `ls *.{jpg,png}` |

```bash
ls *.txt          # mọi file đuôi .txt (phân biệt hoa thường!)
ls log?.txt       # log1.txt, logA.txt...
cp report{,.bak}  # = cp report report.bak
```

## Thông tin file

```bash
file mystery      # kiểu file thật
stat notes.txt    # kích thước, quyền, 3 mốc thời gian (access/modify/change)
du -sh folder/    # tổng dung lượng thư mục
df -h             # dung lượng các ổ đĩa
```
--- quiz
? Lệnh nào tạo thư mục a/b/c dù a và b chưa tồn tại?
- mkdir a/b/c
+ mkdir -p a/b/c
- touch a/b/c
? Mẫu *.txt có khớp file .notes.txt không?
- Có
+ Không, vì * không khớp file ẩn bắt đầu bằng dấu chấm
? Lệnh nào đổi tên file a.txt thành b.txt?
+ mv a.txt b.txt
- cp a.txt b.txt
- rename a.txt
--- exercise
Trong thư mục có file tên `-secret`. Viết lệnh `cat` để in nội dung file này (một cách bất kỳ).
answer: cat ./-secret || cat -- -secret || cat -- ./-secret || cat < -secret
hint: Thêm ./ phía trước tên file, hoặc dùng -- để kết thúc tuỳ chọn.
solution:
`cat ./-secret` hoặc `cat -- -secret`. Nếu gõ `cat -secret`, lệnh hiểu `-s -e -c...` là tuỳ chọn. Đây chính là Bandit level 1.
--- exercise
Thư mục chứa các file: `a.txt`, `b.TXT`, `c.txt.bak`, `notes.txt`, `.hidden.txt`. Lệnh `ls *.txt` liệt kê **bao nhiêu** file?
answer: 2
hint: Globbing phân biệt hoa thường và không khớp file ẩn.
solution:
Chỉ `a.txt` và `notes.txt` → **2**. `b.TXT` khác hoa thường, `c.txt.bak` không kết thúc bằng .txt, `.hidden.txt` là file ẩn.
--- exercise
Viết lệnh **sao chép cả thư mục** `src` thành `backup` (kèm mọi thứ bên trong).
answer: cp -r src backup || cp -r src/ backup || cp -r src/ backup/ || cp -a src backup || cp -R src backup || cp -r src backup/
hint: cp cần tuỳ chọn đệ quy.
solution:
`cp -r src backup` (hoặc `cp -a` để giữ nguyên quyền và thời gian).

=== linux-xem-tim | Xem nội dung và tìm kiếm | 1 | 40
## Xem nội dung

```bash
cat file            # in toàn bộ
tac file            # in ngược từ dòng cuối
nl file             # in kèm số dòng
less file           # xem từng trang: Space/b lật trang, /từ tìm, n tiếp, q thoát
head -n 5 file      # 5 dòng đầu
tail -n 5 file      # 5 dòng cuối
tail -f app.log     # theo dõi file đang được ghi thêm (Ctrl+C để dừng)
wc -l file          # đếm dòng ; -w từ ; -c byte
```

## grep — tìm chuỗi trong nội dung

| Tuỳ chọn | Ý nghĩa |
|---|---|
| `-i` | Không phân biệt hoa thường |
| `-v` | Đảo ngược: in dòng **không** khớp |
| `-n` | Kèm số dòng |
| `-c` | Chỉ đếm số dòng khớp |
| `-r` | Đệ quy trong thư mục |
| `-l` | Chỉ in tên file có khớp |
| `-o` | Chỉ in phần khớp |
| `-w` | Khớp nguyên từ |
| `-E` | Regex mở rộng (`+ ? | ()`) |
| `-A 2` / `-B 2` / `-C 2` | Kèm 2 dòng sau / trước / cả hai |

```bash
grep -rn "password" /etc 2>/dev/null
grep -c "Failed password" /var/log/auth.log
grep -oE "flag\{[^}]+\}" dump.txt
grep -v "^#" config.conf | grep -v "^$"     # bỏ comment và dòng trống
```

## find — tìm file theo thuộc tính

```bash
find . -name "*.txt"                 # theo tên (phân biệt hoa thường)
find . -iname "readme*"              # không phân biệt hoa thường
find / -type f -name "flag*" 2>/dev/null
find . -type d                       # chỉ thư mục
find . -type f -size +1M             # lớn hơn 1 MiB ; -size 1033c = đúng 1033 byte
find . -mtime -1                     # sửa trong 24 giờ qua
find / -user ctf -group dev 2>/dev/null
find . -empty                        # file/thư mục rỗng
find . -name "*.log" -exec wc -l {} \;   # chạy lệnh trên từng kết quả
```

`2>/dev/null` giấu các dòng "Permission denied" để kết quả gọn.

## Tìm chương trình

```bash
which nc          # đường dẫn chương trình trong PATH
whereis gcc       # binary, source, man page
type ll           # alias? builtin? file?
locate sshd_config   # tìm nhanh theo cơ sở dữ liệu (updatedb)
```
--- quiz
? Tuỳ chọn grep nào in các dòng KHÔNG chứa chuỗi tìm kiếm?
+ -v
- -n
- -c
? Lệnh nào tìm các file (không phải thư mục) tên bắt đầu bằng flag trên toàn hệ thống và giấu lỗi?
+ find / -type f -name "flag*" 2>/dev/null
- grep -r flag /
- ls -R / | grep flag
? Trong less, phím nào để thoát?
- Esc
+ q
- Ctrl+X
--- exercise
Tuỳ chọn của `grep` để **chỉ đếm** số dòng khớp là gì?
answer: -c || --count
hint: count.
solution:
`grep -c "Failed" auth.log` in ra một con số thay vì các dòng.
--- exercise
Viết lệnh `find` tìm trong thư mục hiện tại các **file** có kích thước **đúng 1033 byte**.
answer: find . -type f -size 1033c || find . -size 1033c -type f || find . -size 1033c
hint: Hậu tố c = byte (character).
solution:
`find . -type f -size 1033c` — chính là mẹo của Bandit level 5. Không có hậu tố thì đơn vị mặc định là khối 512 byte.
--- exercise
Tuỳ chọn nào của `tail` giúp **theo dõi file log đang được ghi thêm** theo thời gian thực?
answer: -f || --follow
hint: follow.
solution:
`tail -f /var/log/syslog` — dòng mới hiện ngay khi được ghi. `tail -F` còn theo dõi được cả khi file bị xoay vòng (log rotate).
--- practice
- [OverTheWire Bandit — level 5 → 10](https://overthewire.org/wargames/bandit/bandit5.html)

=== linux-quyen | Quyền truy cập, user và group | 1 | 40
## Đọc quyền

```
-rwxr-x---  1 an  dev  4096 Nov 27 10:00 run.sh
│└┬┘└┬┘└┬┘     │   │
│ │  │  │      │   └── nhóm sở hữu
│ │  │  │      └────── user sở hữu
│ │  │  └── others (người khác)
│ │  └───── group
│ └──────── user (chủ)
└────────── loại: - file, d thư mục, l link
```

| Quyền | File | Thư mục |
|---|---|---|
| `r` | Đọc nội dung | Liệt kê tên file (`ls`) |
| `w` | Sửa nội dung | Tạo/xoá/đổi tên file bên trong |
| `x` | Chạy như chương trình | Đi vào (`cd`) và truy cập file bên trong |

## Dạng số (octal)

`r = 4`, `w = 2`, `x = 1`, cộng lại cho từng nhóm:

| Ký hiệu | Số | Dùng cho |
|---|---|---|
| `rwxr-xr-x` | 755 | Script, thư mục |
| `rw-r--r--` | 644 | File thường |
| `rw-------` | 600 | Khoá riêng SSH, file bí mật |
| `rwx------` | 700 | Thư mục riêng tư (`~/.ssh`) |

```bash
chmod 644 notes.txt
chmod +x solve.sh          # thêm quyền chạy cho mọi người
chmod u+x,go-w file        # user thêm x; group & others bỏ w
chmod -R 750 project/      # đệ quy
chown an:dev file          # đổi chủ và nhóm (cần sudo)
```

## User, group, sudo

```bash
whoami ; id                # tôi là ai, thuộc nhóm nào
groups an
sudo cmd                   # chạy với quyền root (nếu được phép trong sudoers)
sudo -l                    # xem mình được sudo những gì
su - user                  # chuyển sang user khác
```

`/etc/passwd` (ai cũng đọc được) — mỗi dòng một tài khoản:

```
ctf:x:1001:1001:CTF Player:/home/ctf:/bin/bash
 │  │  │    │       │           │        └── shell
 │  │  │    │       │           └─────────── home
 │  │  │    │       └─────────────────────── mô tả
 │  │  │    └─────────────────────────────── GID
 │  │  └──────────────────────────────────── UID (0 = root)
 │  └─────────────────────────────────────── x = mật khẩu băm nằm ở /etc/shadow
 └────────────────────────────────────────── tên user
```

`/etc/shadow` chứa hash mật khẩu — chỉ root đọc được.

## umask

Quyền mặc định khi tạo mới = quyền tối đa **trừ** umask. Tối đa: file 666, thư mục 777. Với `umask 022`: file 644, thư mục 755.

## Bit đặc biệt

| Bit | Ký hiệu | Ý nghĩa |
|---|---|---|
| **SUID** (4000) | `-rwsr-xr-x` | Chương trình chạy với quyền **chủ file** (ví dụ `passwd` chạy như root) |
| SGID (2000) | `-rwxr-sr-x` | Chạy với quyền nhóm; trên thư mục: file mới kế thừa nhóm |
| Sticky (1000) | `drwxrwxrwt` | Trong thư mục, chỉ chủ file mới xoá được file của mình (`/tmp`) |

SUID trên chương trình không cần thiết là rủi ro bảo mật lớn — quản trị viên nên kiểm tra định kỳ (bài *Bảo mật Linux*).
--- quiz
? Quyền x trên một thư mục cho phép gì?
- Chạy thư mục như chương trình
+ Đi vào thư mục (cd) và truy cập file bên trong
- Xoá thư mục
? Khoá riêng SSH (~/.ssh/id_ed25519) nên có quyền nào?
+ 600
- 644
- 777
? UID của root là?
+ 0
- 1
- 1000
? Chữ t ở cuối drwxrwxrwt của /tmp là gì?
- SUID
+ Sticky bit
- Lỗi hiển thị
--- exercise
Đổi quyền `rwxr-x---` sang dạng **số** (3 chữ số).
answer: 750 || 0750
hint: rwx = 4+2+1, r-x = 4+0+1, --- = 0.
solution:
7 (rwx) 5 (r-x) 0 (---) → **750**.
--- exercise
`chmod 640 file` cho quyền dạng ký hiệu nào? (9 ký tự, ví dụ rwxr-xr-x)
answer: rw-r-----
hint: 6 = 4+2, 4 = 4, 0 = không có gì.
solution:
6 → `rw-`, 4 → `r--`, 0 → `---` → **rw-r-----**.
--- exercise
Với `umask 027`, một **thư mục** mới tạo sẽ có quyền dạng số là bao nhiêu?
answer: 750 || 0750
hint: Thư mục tối đa 777, trừ đi 027.
solution:
777 − 027 = **750** (`rwxr-x---`). File mới sẽ là 666 − 027 → 640.
--- exercise
Dòng `/etc/passwd`: `ctf:x:1001:1002:CTF Player:/home/ctf:/bin/bash`. **UID** của user `ctf` là bao nhiêu?
answer: 1001
hint: Trường thứ 3 (tính từ 1), ngăn cách bằng dấu hai chấm.
solution:
Các trường: tên `ctf` · `x` · **UID 1001** · GID 1002 · mô tả · home · shell.

=== linux-nen-goi | Nén, lưu trữ và quản lý gói | 1 | 30
## tar — đóng gói

`tar` gom nhiều file thành một; kết hợp nén gzip (`z`), bzip2 (`j`), xz (`J`).

| Chữ | Ý nghĩa |
|---|---|
| `c` | create — tạo |
| `x` | extract — giải nén |
| `t` | list — liệt kê nội dung |
| `v` | verbose — in tên file |
| `f` | file — tên archive theo sau |
| `z` / `j` / `J` | gzip / bzip2 / xz |
| `-C dir` | Giải nén vào thư mục dir |

```bash
tar czf backup.tar.gz project/      # nén
tar tzf backup.tar.gz               # xem bên trong
tar xzf backup.tar.gz -C /tmp/out   # giải nén
tar xf anything.tar.xz              # tar hiện đại tự nhận dạng kiểu nén
```

## Các định dạng khác

```bash
gzip file ; gunzip file.gz ; zcat file.gz
bzip2 -d file.bz2 ; xz -d file.xz
zip -r out.zip folder/ ; unzip out.zip ; unzip -l out.zip
7z x file.7z
file data.bin     # không rõ là gì? hỏi file trước!
```

> [!TIP]
> Bài CTF kinh điển (Bandit 12): file bị nén **nhiều lớp** lẫn lộn gzip/bzip2/tar. Quy trình: `file x` → đổi tên đúng đuôi → giải nén → lặp lại.

## Quản lý gói (Debian/Ubuntu/Kali)

```bash
sudo apt update                 # cập nhật danh sách gói
sudo apt upgrade                # nâng cấp các gói đã cài
sudo apt install nmap           # cài
sudo apt remove nmap            # gỡ
apt search wireshark ; apt show binwalk
sudo dpkg -i tool.deb           # cài file .deb tải về
pip install --user pwntools     # thư viện Python
```

Trên Fedora/RHEL: `dnf`; Arch: `pacman -S`; Alpine: `apk add`.

## Kiểm tra toàn vẹn

```bash
sha256sum kali.iso
sha256sum -c SHA256SUMS         # so với danh sách hash do nhà phát hành cung cấp
```
--- quiz
? Trong tar, chữ cái nào để giải nén?
- c
+ x
- t
? Lệnh nào nên chạy trước khi apt install trên máy mới?
+ sudo apt update
- sudo apt remove
- dpkg -l
? Kiểm tra file ISO tải về có đúng bản gốc không bằng cách nào?
+ So sánh sha256sum với hash nhà phát hành công bố
- Xem kích thước file
- Mở bằng trình xem ảnh
--- exercise
Viết lệnh **giải nén** file `archive.tar.gz` vào thư mục hiện tại.
answer: tar xzf archive.tar.gz || tar -xzf archive.tar.gz || tar xvzf archive.tar.gz || tar -xvzf archive.tar.gz || tar xf archive.tar.gz || tar -xf archive.tar.gz || tar zxf archive.tar.gz || tar -zxvf archive.tar.gz || tar zxvf archive.tar.gz || tar -zxf archive.tar.gz
hint: x = extract, z = gzip, f = file.
solution:
`tar xzf archive.tar.gz` (thêm `v` để xem tên file). Với tar đời mới, `tar xf` cũng tự nhận gzip.
--- exercise
Chữ cái tuỳ chọn nào của `tar` dùng để **liệt kê** nội dung archive mà không giải nén?
answer: t || -t
hint: list nhưng không phải chữ l.
solution:
`t` — ví dụ `tar tzf backup.tar.gz`.
--- exercise
`file data` trả về `data: bzip2 compressed data, block size = 900k`. Lệnh nào giải nén nó (dùng chương trình bzip2)?
answer: bzip2 -d data || bunzip2 data || bzip2 -dc data || bzip2 --decompress data
hint: -d = decompress.
solution:
`bzip2 -d data` (hoặc `bunzip2 data`). Nếu bzip2 phàn nàn về đuôi file, đổi tên thành `data.bz2` trước.

=== linux-pipe | Pipe, chuyển hướng và xử lý văn bản | 2 | 45
## Ba luồng chuẩn

| Số | Tên | Mặc định |
|---|---|---|
| 0 | stdin | Bàn phím |
| 1 | stdout | Màn hình |
| 2 | stderr | Màn hình (thông báo lỗi) |

## Chuyển hướng

```bash
cmd > out.txt          # stdout ghi đè vào file
cmd >> out.txt         # stdout ghi nối
cmd 2> err.txt         # stderr vào file
cmd 2>/dev/null        # vứt bỏ lỗi
cmd > all.txt 2>&1     # cả stdout và stderr vào một file (thứ tự quan trọng!)
cmd &> all.txt         # viết tắt của dòng trên (bash)
cmd < in.txt           # đọc stdin từ file
cat <<'EOF' > cfg.txt  # here-document: nhiều dòng
host=localhost
EOF
```

`/dev/null` là "hố đen" — mọi thứ ghi vào đều biến mất.

## Pipe

`|` nối stdout của lệnh trước vào stdin của lệnh sau:

```bash
cat access.log | cut -d' ' -f1 | sort | uniq -c | sort -nr | head -5
ps aux | grep nginx
ls -l | tee list.txt | wc -l       # tee: vừa ghi file vừa đi tiếp
find . -name "*.log" | xargs grep -l ERROR   # xargs: biến dòng input thành tham số
```

## Bộ công cụ xử lý văn bản

| Lệnh | Việc | Ví dụ |
|---|---|---|
| `cut` | Lấy cột | `cut -d: -f1,6 /etc/passwd` |
| `sort` | Sắp xếp | `sort -n` số, `-r` đảo, `-u` bỏ trùng, `-k2` theo cột 2, `-t,` dấu phân cách |
| `uniq` | Gộp dòng trùng **liền kề** | `uniq -c` đếm, `-u` chỉ dòng xuất hiện 1 lần, `-d` chỉ dòng lặp |
| `tr` | Thay/xoá ký tự | `tr 'a-z' 'A-Z'`, `tr -d '\n'`, `tr -s ' '` |
| `wc` | Đếm | `wc -l` |
| `head/tail` | Cắt đầu/cuối | `head -n 3` |
| `rev` | Đảo ngược từng dòng | |
| `paste` | Ghép cột | `paste a b` |
| `column -t` | Căn bảng | |

> [!TIP]
> `uniq` chỉ gộp dòng trùng **đứng cạnh nhau** — gần như luôn phải `sort` trước. Bandit level 8 (tìm dòng xuất hiện đúng 1 lần) chính là `sort data.txt | uniq -u`.
--- quiz
? Lệnh nào vứt bỏ thông báo lỗi nhưng giữ output bình thường?
+ cmd 2>/dev/null
- cmd >/dev/null
- cmd | /dev/null
? Vì sao thường phải sort trước khi uniq?
+ Vì uniq chỉ gộp các dòng trùng nằm liền kề nhau
- Vì uniq chạy chậm
- Vì sort xoá dòng trống
? tee làm gì?
+ Ghi dữ liệu vào file đồng thời chuyển tiếp ra stdout
- Xoá file
- Nén dữ liệu
--- exercise
File `fruits.txt` có 6 dòng: `apple`, `banana`, `apple`, `cherry`, `banana`, `apple`. Output của lệnh sau là gì? (một dòng)

```bash
sort fruits.txt | uniq -c | sort -nr | head -1
```
answer: 3 apple
hint: Đếm số lần mỗi loại quả rồi lấy dòng nhiều nhất.
solution:
`uniq -c` cho `3 apple`, `2 banana`, `1 cherry`; `sort -nr` đưa `3 apple` lên đầu; `head -1` lấy dòng đó → **3 apple** (có khoảng trắng đệm phía trước).
--- exercise
Output của lệnh sau?

```bash
echo "an:x:1000:1000::/home/an:/bin/bash" | cut -d: -f6
```
answer: /home/an
hint: Đếm trường thứ 6, phân tách bởi dấu hai chấm (trường trống vẫn được đếm).
solution:
Trường: 1 `an` · 2 `x` · 3 `1000` · 4 `1000` · 5 (trống) · **6 `/home/an`** · 7 `/bin/bash`.
--- exercise
Output của lệnh `echo "hello world" | tr 'a-z' 'A-Z'`?
answer: HELLO WORLD
hint: tr thay từng ký tự trong tập thứ nhất bằng ký tự tương ứng ở tập thứ hai.
solution:
**HELLO WORLD**. Mẹo: `tr 'A-Za-z' 'N-ZA-Mn-za-m'` chính là ROT13 (Bandit level 11).
--- exercise
Viết lệnh tìm dòng **chỉ xuất hiện đúng một lần** trong `data.txt`.
answer: sort data.txt | uniq -u || cat data.txt | sort | uniq -u || sort data.txt|uniq -u
hint: sort rồi uniq với tuỳ chọn "unique".
solution:
`sort data.txt | uniq -u`. Tuỳ chọn `-u` của uniq in những dòng không có bản sao liền kề.
--- practice
- [OverTheWire Bandit — level 6 → 12](https://overthewire.org/wargames/bandit/bandit7.html)

=== linux-sed-awk | Regex, sed và awk | 2 | 50
## Regex cơ bản

| Mẫu | Khớp |
|---|---|
| `.` | Một ký tự bất kỳ |
| `*` | 0 hoặc nhiều lần ký tự trước |
| `+` | 1 hoặc nhiều lần (ERE: `grep -E`) |
| `?` | 0 hoặc 1 lần (ERE) |
| `^` / `$` | Đầu / cuối dòng |
| `[abc]` `[^abc]` | Một trong / không thuộc tập |
| `[0-9]` `[a-z]` | Khoảng |
| `{3}` `{2,5}` | Đúng 3 lần / 2–5 lần (ERE) |
| `(a|b)` | Nhóm, lựa chọn (ERE) |
| `\b` | Ranh giới từ |

```bash
grep -E "^[0-9]{1,3}(\.[0-9]{1,3}){3}$" ips.txt     # dòng là địa chỉ IPv4
grep -E "flag\{[A-Za-z0-9_]+\}" -o dump.txt
grep -P "\d+" file                                  # Perl regex (\d, \w, lookahead)
```

## sed — sửa luồng văn bản

```bash
sed 's/cat/dog/' f          # thay lần xuất hiện ĐẦU TIÊN trên mỗi dòng
sed 's/cat/dog/g' f         # thay tất cả
sed -i 's/old/new/g' f      # sửa thẳng vào file (cẩn thận! dùng -i.bak để giữ bản sao)
sed -n '5,10p' f            # chỉ in dòng 5–10
sed '/^#/d' f               # xoá dòng comment
sed 's#/usr/local#/opt#g' f # đổi dấu phân cách khi có / trong mẫu
sed -E 's/([0-9]+)-([0-9]+)/\2-\1/' f   # nhóm và tham chiếu ngược
```

## awk — xử lý theo cột

awk đọc từng dòng, tách thành các trường `$1 $2 …`, `$0` là cả dòng, `$NF` là trường cuối, `NR` là số dòng.

```bash
awk '{print $1}' access.log                  # cột 1
awk -F: '{print $1, $7}' /etc/passwd         # dấu phân cách :
awk -F: '$3 >= 1000 {print $1}' /etc/passwd  # điều kiện
awk '{s += $2} END {print s}' data.txt       # tổng cột 2
awk 'NR % 2 == 0' file                       # dòng chẵn
awk '{print NR": "$0}' file                  # đánh số dòng
awk 'length($0) > 80' file                   # dòng dài hơn 80 ký tự
awk '{c[$1]++} END {for (k in c) print c[k], k}' log | sort -nr   # đếm theo khoá
```
--- quiz
? sed 's/a/b/' khác sed 's/a/b/g' thế nào?
+ Không có g chỉ thay lần đầu tiên trên mỗi dòng
- Không có khác biệt
- g nghĩa là chạy trên toàn hệ thống
? Trong awk, $NF là gì?
- Số dòng hiện tại
+ Trường cuối cùng của dòng
- Tên file
? Regex ^abc$ khớp với dòng nào?
+ Dòng chỉ chứa đúng abc
- Mọi dòng chứa abc
- Dòng bắt đầu bằng abc
--- exercise
Output của: `echo "cat cat dog" | sed 's/cat/fox/'`
answer: fox cat dog
hint: Không có cờ g.
solution:
Chỉ lần xuất hiện đầu tiên bị thay → **fox cat dog**.
--- exercise
File `data.txt`:

```
a 3
b 5
c 10
```

Output của `awk '{s += $2} END {print s}' data.txt`?
answer: 18
hint: Cộng cột thứ hai.
solution:
3 + 5 + 10 = **18**.
--- exercise
Output của `echo "a,b,c,d" | awk -F, '{print $NF}'`?
answer: d
hint: -F, đặt dấu phẩy làm dấu phân cách; NF = số trường.
solution:
Có 4 trường, `$NF` = `$4` = **d**.
--- exercise
Trong 3 chuỗi `abc123`, `123abc`, `abc`, chuỗi nào khớp regex `^[a-z]+[0-9]+$`?
answer: abc123
hint: Phải bắt đầu bằng chữ thường, kết thúc bằng chữ số.
solution:
`abc123`: chữ rồi số, khớp. `123abc` bắt đầu bằng số; `abc` không có số → chỉ **abc123**.

=== linux-tien-trinh | Tiến trình, tác vụ nền và dịch vụ | 2 | 40
## Xem tiến trình

```bash
ps aux                  # mọi tiến trình: USER PID %CPU %MEM ... COMMAND
ps aux --sort=-%mem | head
ps -ef --forest         # dạng cây cha-con
pstree -p
top                     # thời gian thực (q thoát, P sắp CPU, M sắp RAM)
htop                    # bản đẹp hơn của top
pgrep -a python         # tìm PID theo tên
```

## Tín hiệu (signal)

| Số | Tên | Ý nghĩa |
|---|---|---|
| 1 | SIGHUP | "Treo máy" — nhiều daemon hiểu là tải lại cấu hình |
| 2 | SIGINT | Ctrl+C |
| 9 | **SIGKILL** | Giết ngay, không thể chặn |
| 15 | SIGTERM | Yêu cầu dừng lịch sự (mặc định của `kill`) |
| 19/20 | SIGSTOP/SIGTSTP | Tạm dừng (Ctrl+Z gửi SIGTSTP) |

```bash
kill 1234            # SIGTERM
kill -9 1234         # SIGKILL — dùng khi TERM không ăn thua
pkill -f "python app.py"
killall firefox
```

## Tác vụ nền (job control)

```bash
long_task &          # chạy nền ngay
Ctrl+Z               # tạm dừng tác vụ đang chạy
jobs                 # danh sách tác vụ
bg %1                # cho tác vụ 1 chạy tiếp ở nền
fg %1                # đưa về tiền cảnh
nohup ./server.sh > out.log 2>&1 &   # vẫn chạy sau khi thoát SSH
```

Phiên làm việc lâu dài qua SSH: dùng **tmux** (`tmux new -s ctf`, tách `Ctrl+B d`, nối lại `tmux attach -t ctf`).

## Dịch vụ với systemd

```bash
systemctl status ssh
sudo systemctl start|stop|restart nginx
sudo systemctl enable --now nginx     # bật khi khởi động + chạy ngay
systemctl list-units --type=service --state=running
journalctl -u nginx -f                # log của dịch vụ, theo dõi thời gian thực
journalctl --since "1 hour ago" -p err
```

## Lập lịch: cron

```
# phút giờ ngày tháng thứ  lệnh
  30   2   *    *     1    /opt/backup.sh        → 02:30 mỗi thứ Hai
  */15 *   *    *     *    /opt/check.sh         → mỗi 15 phút
  0    0   1    *     *    /opt/report.sh        → 00:00 ngày 1 hằng tháng
```

```bash
crontab -l            # xem cron của mình ; crontab -e để sửa
ls /etc/cron.d /etc/cron.daily ; cat /etc/crontab
```
--- quiz
? Tín hiệu nào không thể bị chương trình chặn hoặc bỏ qua?
- SIGTERM
+ SIGKILL
- SIGHUP
? Ctrl+Z làm gì với chương trình đang chạy?
- Thoát hẳn
+ Tạm dừng (có thể tiếp tục bằng fg/bg)
- Chạy lại từ đầu
? Lệnh nào bật dịch vụ tự chạy khi khởi động và chạy ngay?
+ sudo systemctl enable --now nginx
- sudo systemctl status nginx
- journalctl -u nginx
--- exercise
Số hiệu của tín hiệu **SIGKILL** là bao nhiêu?
answer: 9
hint: kill -?
solution:
**9** — `kill -9 PID`. Hãy thử `kill PID` (SIGTERM 15) trước để chương trình kịp dọn dẹp.
--- exercise
Một dòng cron có lịch `*/15 * * * *`. Lệnh đó chạy **bao nhiêu lần mỗi giờ**?
answer: 4
hint: Phút 0, 15, 30, 45.
solution:
`*/15` ở trường phút = mỗi 15 phút → **4** lần/giờ.
--- exercise
Viết lệnh xem log của dịch vụ `nginx` và **theo dõi thời gian thực** bằng journalctl.
answer: journalctl -u nginx -f || journalctl -f -u nginx || journalctl -fu nginx || sudo journalctl -u nginx -f || sudo journalctl -fu nginx || journalctl -u nginx.service -f
hint: -u chọn unit, -f follow.
solution:
`journalctl -u nginx -f`.

=== linux-mang | Mạng trên Linux | 2 | 40
## Cấu hình và trạng thái

```bash
ip a                     # địa chỉ IP các card mạng (thay ifconfig)
ip r                     # bảng định tuyến, default gateway
ss -tulpn                # cổng đang lắng nghe: t=TCP u=UDP l=listen p=process n=số
ss -tn state established # kết nối đang mở
cat /etc/resolv.conf     # DNS server đang dùng
cat /etc/hosts           # ánh xạ tên → IP cục bộ (ưu tiên trước DNS)
hostname -I
```

## Kiểm tra kết nối

```bash
ping -c 4 8.8.8.8
traceroute example.com ; mtr example.com
dig example.com +short ; dig MX example.com ; host example.com
curl -I https://example.com          # chỉ header
curl -sS -o page.html https://...    # tải về
wget https://.../file.zip
nc -zv 192.168.1.10 22               # cổng có mở không (máy của bạn)
```

## SSH — làm việc từ xa

```bash
ssh user@server                      # đăng nhập
ssh -p 2222 user@server              # cổng khác
ssh -i ~/.ssh/id_ed25519 user@server
ssh-keygen -t ed25519 -C "laptop"    # tạo cặp khoá
ssh-copy-id user@server              # cài public key lên server
scp file.txt user@server:/tmp/       # chép file lên
scp user@server:/var/log/app.log .   # chép file về
rsync -avz project/ user@server:~/project/   # đồng bộ thư mục
ssh -L 8080:127.0.0.1:80 user@server # port forwarding: localhost:8080 → cổng 80 của server
```

`~/.ssh/config` giúp gõ ngắn:

```
Host lab
    HostName 192.168.10.103
    User an
    IdentityFile ~/.ssh/id_ed25519
```

→ chỉ cần `ssh lab`.

## netcat — "dao Thuỵ Sĩ TCP"

```bash
nc chall.example.org 31337           # kết nối tới bài CTF
nc -lvnp 4444                        # mở cổng lắng nghe (trên máy của bạn)
nc -lvnp 4444 > recv.bin             # nhận file …
nc 192.168.1.5 4444 < file.bin       # … gửi file từ máy kia
```

## Tường lửa cơ bản (ufw)

```bash
sudo ufw allow 22/tcp
sudo ufw enable
sudo ufw status verbose
```
--- quiz
? Lệnh hiện đại thay thế ifconfig để xem địa chỉ IP là?
+ ip a
- ipconfig
- netstat -r
? File nào ánh xạ tên miền sang IP cục bộ, được ưu tiên trước DNS?
+ /etc/hosts
- /etc/resolv.conf
- /etc/passwd
? ssh-copy-id dùng để làm gì?
+ Cài public key của bạn lên server để đăng nhập bằng khoá
- Sao chép file qua SSH
- Đổi mật khẩu SSH
--- exercise
Viết lệnh `ss` liệt kê các cổng **TCP và UDP đang lắng nghe**, kèm tiến trình và dạng số.
answer: ss -tulpn || ss -tulnp || ss -tunlp || ss -lntup || ss -plunt || ss -lnptu || ss -antup || sudo ss -tulpn || sudo ss -tulnp || ss -ltunp
hint: t, u, l, p, n.
solution:
`ss -tulpn` (thứ tự chữ cái không quan trọng). Cần `sudo` để thấy tiến trình của user khác.
--- exercise
Lệnh nào tạo cặp khoá SSH loại **ed25519**? (gõ lệnh với tuỳ chọn loại khoá)
answer: ssh-keygen -t ed25519
hint: ssh-keygen -t ...
solution:
`ssh-keygen -t ed25519` → tạo `~/.ssh/id_ed25519` (bí mật, quyền 600) và `id_ed25519.pub` (công khai, đưa lên server).
--- exercise
Lệnh `scp` nào chép file `app.log` từ thư mục `/var/log` của máy `user@server` **về thư mục hiện tại**?
answer: scp user@server:/var/log/app.log . || scp user@server:/var/log/app.log ./
hint: scp nguồn đích; dấu chấm là thư mục hiện tại.
solution:
`scp user@server:/var/log/app.log .`

=== linux-bash-script | Bash scripting | 2 | 50
## Script đầu tiên

```bash
#!/usr/bin/env bash
# hello.sh
set -euo pipefail        # dừng khi lỗi, cấm biến chưa khai báo, lỗi trong pipe
name="${1:-bạn}"         # tham số 1, mặc định "bạn"
echo "Xin chào, $name!"
```

```bash
chmod +x hello.sh
./hello.sh An            # Xin chào, An!
```

## Biến và trích dẫn

```bash
x=5                      # KHÔNG có khoảng trắng quanh dấu =
echo "$x"                # 5
echo '$x'                # $x  (nháy đơn: không thay biến)
now=$(date +%F)          # lấy output của lệnh
echo $((x * 3 + 1))      # 16  (số học số nguyên)
files=(a.txt b.txt)      # mảng ; ${files[0]} ; ${#files[@]}
```

> [!TIP]
> Luôn đặt biến trong nháy kép `"$var"` — tránh lỗi khi giá trị có dấu cách.

## Tham số đặc biệt

| Biến | Ý nghĩa |
|---|---|
| `$0` | Tên script |
| `$1 … $9` | Tham số thứ 1…9 |
| `$#` | **Số lượng** tham số |
| `$@` | Tất cả tham số (giữ nguyên từng phần khi viết `"$@"`) |
| `$?` | Mã thoát của lệnh vừa chạy (0 = thành công) |
| `$$` | PID của shell hiện tại |

## Điều kiện

```bash
if [[ -f "$file" ]]; then echo "là file"
elif [[ -d "$file" ]]; then echo "là thư mục"
else echo "không tồn tại"; fi

[[ "$a" == "$b" ]]   [[ $n -gt 10 ]]   [[ -z "$s" ]] (rỗng)   [[ -x run.sh ]] (chạy được)
cmd && echo "thành công" || echo "thất bại"
```

So sánh số: `-eq -ne -lt -le -gt -ge`.

## Vòng lặp và hàm

```bash
for f in *.txt; do echo "== $f"; wc -l < "$f"; done
for i in {1..5}; do echo "$i"; done
while read -r line; do echo "> $line"; done < input.txt
count=0; while [[ $count -lt 3 ]]; do ((count++)); done

greet() { local who="$1"; echo "Hi $who"; return 0; }
greet An
```

## Ví dụ CTF: giải Base64 lặp nhiều lớp

```bash
#!/usr/bin/env bash
data=$(cat encoded.txt)
for i in $(seq 1 50); do
    next=$(echo "$data" | base64 -d 2>/dev/null) || break
    data="$next"
    [[ "$data" == flag\{* ]] && { echo "Sau $i lớp: $data"; exit 0; }
done
echo "Không tìm thấy"
```
--- quiz
? Dòng nào gán biến đúng cú pháp bash?
+ name="An"
- name = "An"
- $name="An"
? echo '$HOME' in ra gì?
+ $HOME (nguyên văn)
- /home/an
- Lỗi
? Mã thoát 0 của một lệnh nghĩa là?
+ Thành công
- Thất bại
- Không xác định
--- exercise
Output của: `x=5; echo $((x * 3 + 1))`
answer: 16
hint: Nhân trước cộng sau.
solution:
5 × 3 + 1 = **16**.
--- exercise
Biến đặc biệt nào chứa **số lượng tham số** truyền vào script?
answer: $# || #
hint: Dấu dollar cùng dấu thăng.
solution:
`$#` — ví dụ `./s.sh a b c` thì `$#` = 3.
--- exercise
Output của đoạn sau (biến `s` chưa có giá trị trước đó)?

```bash
for i in 1 2 3 4; do s=$((s + i)); done; echo $s
```
answer: 10
hint: Biến chưa gán được coi là 0 trong $(( )).
solution:
0 + 1 + 2 + 3 + 4 = **10**.
--- exercise
Output của: `false; echo $?`
answer: 1
hint: Lệnh false luôn "thất bại".
solution:
`false` trả mã thoát **1**; `true` trả 0.
--- practice
- [ShellCheck — kiểm tra lỗi script](https://www.shellcheck.net/)
- [Bash Guide (Greg's Wiki)](https://mywiki.wooledge.org/BashGuide)

=== linux-nang-cao | Kỹ thuật dòng lệnh nâng cao | 3 | 45
## find nâng cao

```bash
find . -name "*.log" -exec gzip {} \;     # chạy gzip cho TỪNG file
find . -name "*.log" -exec ls -l {} +     # gom nhiều file vào MỘT lần gọi (nhanh hơn)
find . -type f -print0 | xargs -0 sha256sum   # an toàn với tên file có dấu cách
find . -newer ref.txt -type f             # mới hơn ref.txt
find / -perm -o+w -type f 2>/dev/null     # file ai cũng ghi được
```

## xargs

```bash
cat urls.txt | xargs -n 1 -P 4 curl -sO    # tải song song 4 luồng
ls *.txt | xargs -I{} cp {} backup/{}.bak
```

## Thay thế tiến trình và so sánh

```bash
diff <(sort a.txt) <(sort b.txt)       # so sánh hai output như hai file
comm -12 <(sort a.txt) <(sort b.txt)   # dòng có ở CẢ HAI file
comm -23 <(sort a.txt) <(sort b.txt)   # chỉ có ở a
diff -u old.conf new.conf              # dạng unified (như git diff)
```

## Môi trường shell

```bash
env ; echo "$PATH"                    # PATH: danh sách thư mục tìm lệnh, ngăn cách bởi :
export API_URL=http://localhost:8000  # biến cho các tiến trình con
alias ll='ls -lah'                    # lưu vào ~/.bashrc để dùng lâu dài
source ~/.bashrc                      # nạp lại cấu hình
history | grep ssh ; !123             # chạy lại lệnh số 123
```

## /proc — nhìn vào bên trong tiến trình

```bash
cat /proc/cpuinfo ; cat /proc/meminfo
ls -l /proc/1234/exe                  # chương trình thật của PID 1234
tr '\0' ' ' < /proc/1234/cmdline      # dòng lệnh đầy đủ
ls -l /proc/1234/fd                   # các file đang mở
lsof -i :80                           # ai đang dùng cổng 80
lsof -p 1234
strace -f -e trace=openat ./prog      # theo dõi system call
```

## Hiệu năng và chẩn đoán

```bash
time ./solve.py
free -h ; uptime ; vmstat 1 5 ; iostat
du -ah / 2>/dev/null | sort -rh | head -20   # file/thư mục to nhất
dmesg -T | tail                              # log kernel
```
--- quiz
? Khác biệt giữa find -exec cmd {} \; và -exec cmd {} + là?
+ \; chạy lệnh cho từng file; + gom nhiều file vào một lần gọi
- Không khác nhau
- + chạy song song nhiều luồng
? Vì sao dùng find -print0 | xargs -0?
+ Xử lý đúng tên file có dấu cách hoặc ký tự đặc biệt
- Để chạy nhanh hơn gấp đôi
- Để giấu lỗi
? lsof -i :80 cho biết gì?
+ Tiến trình nào đang mở cổng 80
- Tốc độ mạng cổng 80
- Danh sách website
--- exercise
Biến môi trường nào chứa **danh sách thư mục** mà shell tìm chương trình khi bạn gõ một lệnh?
answer: PATH || $PATH
hint: 4 chữ cái viết hoa.
solution:
`PATH`, ví dụ `/usr/local/bin:/usr/bin:/bin`. Thêm thư mục: `export PATH="$HOME/tools:$PATH"`.
--- exercise
`a.txt` chứa 3 dòng `x`, `y`, `z`; `b.txt` chứa `y`, `z`, `w`. Lệnh `comm -12 <(sort a.txt) <(sort b.txt)` in ra **bao nhiêu** dòng?
answer: 2
hint: -12 ẩn cột 1 (chỉ có ở a) và cột 2 (chỉ có ở b), còn lại cột chung.
solution:
Dòng chung: `y`, `z` → **2** dòng.
--- exercise
Ký hiệu nào kết thúc `-exec` của find để **gom nhiều file vào một lần gọi lệnh**?
answer: + || {} +
hint: Không phải \; mà là một dấu cộng.
solution:
`find . -name "*.log" -exec ls -l {} +` — hiệu quả hơn nhiều so với `\;` khi có hàng nghìn file.

=== linux-bao-mat | Bảo mật và hardening Linux | 3 | 45
## Tư duy của người quản trị

Mục tiêu: **giảm bề mặt tấn công** và **phát hiện sớm**. Nguyên tắc đặc quyền tối thiểu — mỗi user, dịch vụ chỉ có đúng quyền cần thiết.

## Kiểm tra tài khoản

```bash
awk -F: '$3 == 0 {print $1}' /etc/passwd     # tài khoản UID 0 — chỉ nên có root
awk -F: '$7 !~ /nologin|false/ {print $1}' /etc/passwd   # tài khoản có shell đăng nhập
sudo cat /etc/sudoers ; sudo ls /etc/sudoers.d/
sudo -l -U an                                # an được sudo những gì
last ; lastb ; who ; w                       # ai đã/đang đăng nhập, lần thất bại
```

## Kiểm tra file nguy hiểm

```bash
find / -perm -4000 -type f 2>/dev/null       # chương trình SUID
find / -perm -2000 -type f 2>/dev/null       # SGID
find / -xdev -type f -perm -o+w 2>/dev/null  # file ai cũng ghi được
find / -nouser -o -nogroup 2>/dev/null       # file mồ côi chủ
ls -la /etc/cron* ; crontab -l               # tác vụ định kỳ
```

So sánh danh sách SUID với danh sách chuẩn của bản phân phối. Một chương trình như trình soạn thảo, `find`, `python` mà có SUID hoặc được sudo tự do là cấu hình sai nghiêm trọng — chúng có thể bị lợi dụng để leo quyền. Đội phòng thủ dùng tài liệu **GTFOBins** để tra binary nào nguy hiểm khi bị cấu hình như vậy.

## SSH an toàn (`/etc/ssh/sshd_config`)

```
PermitRootLogin prohibit-password   # hoặc no
PasswordAuthentication no           # chỉ đăng nhập bằng khoá
PubkeyAuthentication yes
MaxAuthTries 3
AllowUsers an deploy
```

```bash
sudo sshd -t && sudo systemctl reload ssh    # kiểm tra cú pháp rồi mới nạp lại
```

> [!WARNING]
> Trước khi tắt đăng nhập bằng mật khẩu, kiểm tra chắc chắn đăng nhập bằng khoá đã hoạt động — và giữ một phiên SSH đang mở để phòng bị khoá ngoài.

## Cập nhật, tường lửa, giám sát

```bash
sudo apt update && sudo apt upgrade
sudo apt install unattended-upgrades          # tự cập nhật bản vá bảo mật
sudo ufw default deny incoming ; sudo ufw allow 22/tcp ; sudo ufw enable
sudo apt install fail2ban                     # chặn IP brute-force SSH
sudo grep "Failed password" /var/log/auth.log | awk '{print $(NF-3)}' | sort | uniq -c | sort -nr | head
ss -tulpn                                     # dịch vụ nào đang mở ra ngoài?
```

## Checklist nhanh

| Hạng mục | Kiểm tra |
|---|---|
| Tài khoản | Chỉ root có UID 0; không có tài khoản thừa có shell |
| sudo | Không có `NOPASSWD: ALL` bừa bãi |
| SUID/SGID | Khớp danh sách chuẩn |
| SSH | Khoá thay mật khẩu, không cho root đăng nhập bằng mật khẩu |
| Dịch vụ | Chỉ mở cổng cần thiết, tường lửa bật |
| Cập nhật | Bản vá bảo mật tự động |
| Log | auth.log, journal được theo dõi; cân nhắc auditd |

Công cụ kiểm tra tự động: **Lynis** (`sudo lynis audit system`).
--- quiz
? Ngoài root, có tài khoản khác mang UID 0. Điều này nghĩa là?
+ Tài khoản đó có toàn quyền root — rất đáng ngờ
- Bình thường
- Tài khoản bị khoá
? Trước khi đặt PasswordAuthentication no, cần làm gì?
+ Đảm bảo đăng nhập bằng khoá đã hoạt động và giữ một phiên đang mở
- Xoá file authorized_keys
- Khởi động lại máy
? Công cụ nào tự động chặn IP dò mật khẩu SSH?
+ fail2ban
- htop
- rsync
--- exercise
Trong lệnh `find / ??? -type f 2>/dev/null` để liệt kê các chương trình có bit **SUID**, điền phần tuỳ chọn còn thiếu.
answer: -perm -4000 || -perm -u=s || -perm /4000 || -perm -u+s
hint: SUID có giá trị 4000.
solution:
`find / -perm -4000 -type f 2>/dev/null` (tương đương `-perm -u=s`).
--- exercise
Trong `sshd_config`, viết dòng cấu hình **tắt đăng nhập bằng mật khẩu**.
answer: PasswordAuthentication no
hint: Tên tuỳ chọn ghép từ Password + Authentication.
solution:
`PasswordAuthentication no` rồi `sudo sshd -t && sudo systemctl reload ssh`.
--- exercise
Trích `/etc/passwd`:

```
root:x:0:0:root:/root:/bin/bash
daemon:x:1:1:daemon:/usr/sbin:/usr/sbin/nologin
an:x:1000:1000:An:/home/an:/bin/bash
backup2:x:0:0::/root:/bin/bash
www-data:x:33:33:www-data:/var/www:/usr/sbin/nologin
```

Tài khoản nào **đáng ngờ nhất**?
answer: backup2
hint: Tìm UID 0 không phải root.
solution:
`backup2` có **UID 0** (toàn quyền root) và shell bash — dấu hiệu backdoor kinh điển. Phát hiện bằng `awk -F: '$3 == 0' /etc/passwd`.
--- practice
- [Lynis — công cụ audit bảo mật](https://cisofy.com/lynis/)
- [CIS Benchmarks (hướng dẫn hardening)](https://www.cisecurity.org/cis-benchmarks)

=== linux-ctf | Linux trong CTF: quy trình và mẹo | 3 | 30
## Khi bài cho bạn một shell (Misc / jail / Bandit-style)

1. **Định hướng**: `id`, `pwd`, `ls -la`, `ls -la ~`, `cat ~/.bash_history`.
2. **Đọc mô tả** trong file `README`, `/etc/motd`.
3. **Tìm thứ đáng chú ý**:

```bash
find / -name "*flag*" 2>/dev/null
grep -rI "flag{" / 2>/dev/null | head
find / -user $(whoami) -type f 2>/dev/null | grep -v proc
find / -newer /etc/hostname -type f 2>/dev/null | grep -vE "^/(proc|sys|run)"
env ; cat /proc/self/environ | tr '\0' '\n'
```

4. **Hiểu môi trường**: dịch vụ nội bộ `ss -tlnp`, cron `ls /etc/cron*`, file cấu hình trong `/opt`, `/srv`, `/var/www`.

## Các mẹo dữ liệu hay gặp

| Tình huống | Lệnh |
|---|---|
| File mang tên lạ `-`, có dấu cách | `cat ./-`, `cat "a b"` |
| Tìm trong file nhị phân | `strings -n 8 f | grep -i flag` |
| Dòng xuất hiện 1 lần | `sort f | uniq -u` |
| Nén nhiều lớp | `file` → giải → lặp |
| ROT13 | `tr 'A-Za-z' 'N-ZA-Mn-za-m'` |
| Hex dump → nhị phân | `xxd -r` |
| So sánh 2 file | `diff a b` |
| Base64 | `base64 -d` |
| Kết nối dịch vụ | `nc host port`, `openssl s_client -connect host:port` |

## Khi shell bị hạn chế (restricted shell)

Nhiều bài chặn bớt lệnh. Tư duy: *còn công cụ nào cho phép đọc file hoặc chạy lệnh khác?* — ví dụ trình xem `less`/`man`/`vi` có lệnh con, ngôn ngữ script có hàm đọc file, hay biến môi trường chưa bị khoá. Đây là chủ đề "jail" trong mảng Misc.

## Ghi chép và tự động hoá

- `script session.log` ghi lại toàn bộ phiên terminal.
- Lặp đi lặp lại? Viết Bash/Python ngay (bài *Bash scripting*).
- Dùng `tmux` chia nhiều khung: một khung ghi chú, một khung shell.

> [!TIP]
> Bộ **OverTheWire Bandit** (34 level) là cách tốt nhất để biến các bài Linux ở đây thành phản xạ. Làm song song với **Linux Playground** trên trang này.
--- quiz
? Lệnh nào ghi lại toàn bộ phiên terminal vào file?
+ script session.log
- history > file
- tee session.log
? Cách nhanh để xem biến môi trường của tiến trình hiện tại với mỗi biến một dòng?
+ cat /proc/self/environ | tr '\0' '\n'
- cat /etc/environment
- echo $ENV
--- exercise
Lệnh `tr` nào thực hiện **ROT13**? (ghi đầy đủ hai tập ký tự, dùng nháy đơn)
answer: tr 'A-Za-z' 'N-ZA-Mn-za-m' || tr 'a-zA-Z' 'n-za-mN-ZA-M'
hint: A-Z biến thành N-Z rồi A-M; tương tự với chữ thường.
solution:
`tr 'A-Za-z' 'N-ZA-Mn-za-m'` — Bandit level 11.
--- exercise
Lệnh nào **đảo ngược một hexdump** (output của xxd) trở lại file nhị phân? (tên lệnh + tuỳ chọn)
answer: xxd -r
hint: r = revert.
solution:
`xxd -r dump.hex > out.bin` (Bandit level 12). Với hex thuần không có địa chỉ: `xxd -r -p`.
--- exercise
Lệnh `openssl` nào **kết nối tới dịch vụ TLS** ở `localhost` cổng `30001`? (dùng s_client)
answer: openssl s_client -connect localhost:30001 || openssl s_client -connect 127.0.0.1:30001 || openssl s_client localhost:30001
hint: openssl s_client -connect host:port
solution:
`openssl s_client -connect localhost:30001` — như `nc` nhưng có TLS (Bandit level 15).
--- practice
- [OverTheWire Bandit](https://overthewire.org/wargames/bandit/)
- [Linux Journey](https://linuxjourney.com/)
