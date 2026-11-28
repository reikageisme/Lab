@docs linux-ref
@title Lệnh Linux A–Z
@icon 🐧
@summary Sổ tay tra cứu lệnh Linux theo chủ đề, từ cơ bản tới nâng cao, kèm ví dụ dùng được ngay.

=== lr-dieu-huong | Điều hướng và file
| Lệnh | Tác dụng | Ví dụ |
|---|---|---|
| `pwd` | In thư mục hiện tại | `pwd` |
| `ls` | Liệt kê | `ls -lah`, `ls -lt`, `ls -R` |
| `cd` | Đổi thư mục | `cd /etc`, `cd ..`, `cd ~`, `cd -` |
| `tree` | Cây thư mục | `tree -L 2 -a` |
| `touch` | Tạo file rỗng / cập nhật thời gian | `touch a.txt` |
| `mkdir` | Tạo thư mục | `mkdir -p a/b/c` |
| `cp` | Sao chép | `cp a b`, `cp -r src dst`, `cp -a` (giữ quyền) |
| `mv` | Di chuyển / đổi tên | `mv old new` |
| `rm` | Xoá | `rm f`, `rm -r dir`, `rm -i` (hỏi trước) |
| `rmdir` | Xoá thư mục rỗng | `rmdir empty` |
| `ln` | Tạo liên kết | `ln -s target linkname` |
| `file` | Kiểu file thật | `file mystery.bin` |
| `stat` | Chi tiết file | `stat -c '%a %U %n' f` |
| `du` | Dung lượng thư mục | `du -sh *`, `du -ah . \| sort -rh \| head` |
| `df` | Dung lượng ổ đĩa | `df -h` |
| `realpath` | Đường dẫn tuyệt đối | `realpath ../x` |
| `basename` / `dirname` | Tách tên / thư mục | `basename /a/b.txt` → `b.txt` |

**Ký tự đại diện**: `*` mọi chuỗi · `?` một ký tự · `[a-z]` một ký tự trong khoảng · `{a,b}` mở rộng nhiều từ.

=== lr-xem-tim | Xem nội dung và tìm kiếm
| Lệnh | Tác dụng | Ví dụ |
|---|---|---|
| `cat` | In file | `cat -n f` (đánh số dòng) |
| `less` | Xem từng trang | `/từ` tìm, `n` tiếp, `G` cuối, `q` thoát |
| `head` / `tail` | Đầu / cuối file | `head -n 20 f`, `tail -n +2 f`, `tail -f log` |
| `wc` | Đếm | `wc -l f` |
| `grep` | Tìm theo mẫu | `grep -rniE "pass(word)?" .` |
| `find` | Tìm file theo thuộc tính | `find / -type f -name "*.conf" 2>/dev/null` |
| `locate` | Tìm nhanh theo CSDL | `sudo updatedb; locate sshd_config` |
| `which` / `whereis` / `type` | Vị trí lệnh | `which python3` |
| `strings` | Chuỗi in được trong file | `strings -n 8 bin \| grep -i flag` |
| `xxd` / `hexdump` | Xem hex | `xxd f \| head`, `hexdump -C f` |
| `diff` | So sánh file | `diff -u a b` |
| `cmp` | So sánh nhị phân | `cmp a b` |
| `md5sum` / `sha256sum` | Băm | `sha256sum f` |

### grep — tuỳ chọn hay dùng

`-i` không phân biệt hoa thường · `-v` đảo · `-n` số dòng · `-c` đếm · `-r` đệ quy · `-l` chỉ tên file · `-o` chỉ phần khớp · `-w` nguyên từ · `-E` regex mở rộng · `-P` regex Perl · `-A/-B/-C N` ngữ cảnh · `-a` coi file nhị phân như văn bản

### find — điều kiện hay dùng

| Điều kiện | Ý nghĩa |
|---|---|
| `-name "*.txt"` / `-iname` | Theo tên |
| `-type f` / `-type d` / `-type l` | File / thư mục / link |
| `-size +10M` / `-size 1033c` | Kích thước (c = byte) |
| `-user u` / `-group g` | Chủ / nhóm |
| `-perm -4000` | Có bit SUID |
| `-mtime -1` / `-mmin -30` | Sửa trong 1 ngày / 30 phút |
| `-newer ref` | Mới hơn file ref |
| `-empty` | Rỗng |
| `-maxdepth 2` | Giới hạn độ sâu |
| `-exec cmd {} \;` / `{} +` | Chạy lệnh trên kết quả |

=== lr-quyen | Quyền, user và group
| Lệnh | Tác dụng | Ví dụ |
|---|---|---|
| `chmod` | Đổi quyền | `chmod 640 f`, `chmod u+x,go-w f`, `chmod -R 755 dir` |
| `chown` | Đổi chủ | `sudo chown an:dev f` |
| `chgrp` | Đổi nhóm | `chgrp dev f` |
| `umask` | Quyền mặc định | `umask 027` |
| `whoami` / `id` / `groups` | Danh tính | `id an` |
| `sudo` | Chạy với quyền root | `sudo -l` (xem quyền), `sudo -i` |
| `su` | Chuyển user | `su - an` |
| `passwd` | Đổi mật khẩu | `passwd` |
| `useradd` / `usermod` / `userdel` | Quản lý user | `sudo useradd -m -s /bin/bash an` |
| `groupadd` | Tạo nhóm | `sudo usermod -aG docker an` |
| `getfacl` / `setfacl` | ACL chi tiết | `setfacl -m u:bob:r f` |
| `lsattr` / `chattr` | Thuộc tính đặc biệt | `sudo chattr +i f` (không thể sửa/xoá) |

**Bảng quyền số**: `r=4 w=2 x=1` · 755 `rwxr-xr-x` · 644 `rw-r--r--` · 600 `rw-------` · 700 `rwx------` · bit đặc biệt: 4000 SUID · 2000 SGID · 1000 sticky.

**File quan trọng**: `/etc/passwd` (tài khoản) · `/etc/shadow` (hash mật khẩu, chỉ root) · `/etc/group` · `/etc/sudoers` (sửa bằng `visudo`).

=== lr-van-ban | Xử lý văn bản
| Lệnh | Tác dụng | Ví dụ |
|---|---|---|
| `cut` | Lấy cột/ký tự | `cut -d, -f2,4 f.csv`, `cut -c1-10` |
| `sort` | Sắp xếp | `sort -n`, `-r`, `-u`, `-k3 -t,`, `-h` (1K 2M) |
| `uniq` | Gộp dòng trùng liền kề | `sort f \| uniq -c \| sort -nr` |
| `tr` | Thay/xoá ký tự | `tr -d '\r'`, `tr -s ' '`, `tr 'a-z' 'A-Z'` |
| `sed` | Sửa luồng | `sed -n '10,20p'`, `sed 's/a/b/g'`, `sed -i.bak '/^#/d' f` |
| `awk` | Xử lý cột, tính toán | `awk -F: '$3>=1000{print $1}' /etc/passwd` |
| `paste` | Ghép cột | `paste -d, a b` |
| `join` | Ghép theo khoá | `join -t, a.csv b.csv` |
| `column` | Căn bảng | `column -t -s,` |
| `rev` / `tac` | Đảo dòng / đảo thứ tự dòng | |
| `fold` / `fmt` | Ngắt dòng | `fold -w 80` |
| `nl` | Đánh số dòng | |
| `split` | Chia file | `split -l 1000 big.txt part_` |
| `iconv` | Đổi bảng mã | `iconv -f UTF-16LE -t UTF-8 a.txt` |
| `base64` / `base32` | Mã hoá | `base64 -d` |
| `jq` | Xử lý JSON | `jq '.items[].name' data.json` |

### Một dòng lệnh đáng nhớ

```bash
# top 10 IP truy cập
awk '{print $1}' access.log | sort | uniq -c | sort -nr | head
# đếm số lần mỗi mã trạng thái HTTP
awk '{print $9}' access.log | sort | uniq -c
# dòng trùng nhau giữa 2 file
comm -12 <(sort a) <(sort b)
# bỏ dòng trống và comment
grep -vE '^\s*(#|$)' config.conf
# đổi CRLF (Windows) sang LF
sed -i 's/\r$//' script.sh
```

=== lr-tien-trinh | Tiến trình và hệ thống
| Lệnh | Tác dụng | Ví dụ |
|---|---|---|
| `ps` | Danh sách tiến trình | `ps aux`, `ps -ef --forest` |
| `top` / `htop` | Theo dõi thời gian thực | |
| `pgrep` / `pkill` | Tìm / dừng theo tên | `pgrep -a nginx` |
| `kill` / `killall` | Gửi tín hiệu | `kill -15 PID`, `kill -9 PID` |
| `jobs` / `bg` / `fg` | Điều khiển tác vụ | `Ctrl+Z`, `bg %1` |
| `nohup` | Chạy tiếp khi thoát | `nohup cmd &> out.log &` |
| `tmux` / `screen` | Phiên lâu dài | `tmux new -s w`, `Ctrl+B d`, `tmux a` |
| `systemctl` | Quản lý dịch vụ | `systemctl status ssh`, `enable --now` |
| `journalctl` | Log systemd | `journalctl -u ssh -f`, `--since today` |
| `crontab` | Lập lịch | `crontab -l`, `crontab -e` |
| `uptime` / `free` / `vmstat` | Tải hệ thống, RAM | `free -h` |
| `lsof` | File / cổng đang mở | `lsof -i :80` |
| `strace` / `ltrace` | Theo dõi system call / thư viện | `strace -f ./prog` |
| `dmesg` | Log kernel | `dmesg -T \| tail` |
| `uname` / `hostnamectl` / `lsb_release` | Thông tin hệ thống | `uname -a`, `cat /etc/os-release` |
| `lscpu` / `lsblk` / `lsusb` / `lspci` | Phần cứng | |
| `mount` / `umount` | Gắn ổ | `sudo mount -o ro,loop disk.img /mnt` |
| `shutdown` / `reboot` | Tắt / khởi động lại | `sudo shutdown -h now` |

**Tín hiệu**: 1 HUP · 2 INT (Ctrl+C) · 9 KILL · 15 TERM · 20 TSTP (Ctrl+Z).

**Cron**: `phút giờ ngày tháng thứ lệnh` — `*/5 * * * *` mỗi 5 phút · `0 3 * * 0` 3h sáng Chủ nhật · `@reboot` khi khởi động.

=== lr-mang | Mạng
| Lệnh | Tác dụng | Ví dụ |
|---|---|---|
| `ip` | Địa chỉ, định tuyến | `ip a`, `ip r`, `ip link` |
| `ss` | Socket, cổng | `ss -tulpn`, `ss -tn` |
| `ping` | Kiểm tra kết nối | `ping -c 4 host` |
| `traceroute` / `mtr` | Đường đi gói tin | |
| `dig` / `nslookup` / `host` | Tra DNS | `dig +short A example.com`, `dig TXT x` |
| `curl` | HTTP client | `curl -i`, `-X POST -d`, `-H`, `-b`, `-L`, `-o` |
| `wget` | Tải file | `wget -r -np URL` |
| `nc` | Kết nối TCP/UDP thô | `nc host port`, `nc -lvnp 4444` |
| `openssl s_client` | Kết nối TLS | `openssl s_client -connect host:443` |
| `ssh` | Đăng nhập từ xa | `ssh -i key -p 22 user@host` |
| `scp` / `rsync` / `sftp` | Truyền file | `rsync -avz src/ user@host:dst/` |
| `ssh-keygen` / `ssh-copy-id` | Khoá SSH | `ssh-keygen -t ed25519` |
| `nmcli` | NetworkManager | `nmcli dev wifi` |
| `ufw` / `iptables` / `nft` | Tường lửa | `sudo ufw allow 22/tcp` |
| `tcpdump` | Bắt gói tin | `sudo tcpdump -i eth0 -w cap.pcap port 80` |
| `whois` | Thông tin tên miền | `whois example.com` |

File cấu hình: `/etc/hosts` · `/etc/resolv.conf` · `/etc/ssh/sshd_config` · `~/.ssh/config` · `~/.ssh/authorized_keys`.

=== lr-nen-goi | Nén và quản lý gói
| Việc | Lệnh |
|---|---|
| Tạo tar.gz | `tar czf out.tar.gz dir/` |
| Giải nén tar.* | `tar xf file.tar.gz -C dest/` |
| Xem nội dung tar | `tar tf file.tar.gz` |
| gzip / gunzip | `gzip f`, `gunzip f.gz`, `zcat f.gz` |
| bzip2 / xz | `bzip2 -d f.bz2`, `xz -d f.xz` |
| zip / unzip | `zip -r out.zip dir/`, `unzip -l f.zip`, `unzip f.zip -d dest/` |
| 7-Zip | `7z x f.7z`, `7z l f.7z` |
| Debian/Ubuntu/Kali | `sudo apt update && sudo apt install pkg`, `apt search`, `apt remove`, `dpkg -i f.deb`, `dpkg -l` |
| Fedora/RHEL | `sudo dnf install pkg` |
| Arch | `sudo pacman -S pkg` |
| Alpine | `apk add pkg` |
| Python | `pip install --user pkg`, `python3 -m venv .venv` |
| Snap / Flatpak | `snap install`, `flatpak install` |

=== lr-bash | Bash scripting
```bash
#!/usr/bin/env bash
set -euo pipefail                       # dừng khi lỗi
name="${1:-world}"                      # tham số, có giá trị mặc định
readonly OUT_DIR="/tmp/out"
mkdir -p "$OUT_DIR"

count=$(wc -l < input.txt)              # thay thế lệnh
echo "Có $count dòng"
echo $(( count * 2 ))                   # số học

if [[ -f input.txt && $count -gt 0 ]]; then echo ok; fi
case "$name" in start) echo s;; stop) echo t;; *) echo "?";; esac

for f in *.log; do gzip "$f"; done
for i in {1..10}; do echo "$i"; done
while IFS=, read -r id user status; do echo "$user"; done < data.csv

log() { printf '[%s] %s\n' "$(date +%T)" "$*" >&2; }
log "xong"
trap 'echo "dọn dẹp"; rm -f "$tmp"' EXIT
tmp=$(mktemp)
```

| Ký hiệu | Ý nghĩa |
|---|---|
| `$0 $1 … $#  $@` | Tên script, tham số, số tham số, tất cả tham số |
| `$?` `$$` `$!` | Mã thoát gần nhất, PID shell, PID tác vụ nền gần nhất |
| `${var:-x}` | Giá trị mặc định nếu rỗng |
| `${var#pre}` `${var%suf}` | Cắt tiền tố / hậu tố (`${f%.txt}`) |
| `${var//a/b}` | Thay thế tất cả |
| `${#var}` | Độ dài |
| `[[ -f x ]] -d -e -s -r -w -x` | Kiểm tra file |
| `-eq -ne -lt -le -gt -ge` | So sánh số |
| `== != =~` | So sánh chuỗi / regex |

Kiểm tra script bằng **ShellCheck** trước khi chạy.

=== lr-phim-tat | Phím tắt và mẹo terminal
| Phím / cú pháp | Tác dụng |
|---|---|
| `Tab` / `Tab Tab` | Tự hoàn thành / liệt kê gợi ý |
| `Ctrl+R` | Tìm lịch sử lệnh |
| `Ctrl+A` / `Ctrl+E` | Về đầu / cuối dòng |
| `Ctrl+W` / `Ctrl+U` / `Ctrl+K` | Xoá từ trước / về đầu dòng / về cuối dòng |
| `Ctrl+C` / `Ctrl+Z` / `Ctrl+D` | Dừng / tạm dừng / kết thúc input |
| `Ctrl+L` | Xoá màn hình |
| `!!` / `sudo !!` | Lặp lệnh trước (thêm sudo) |
| `!$` / `Alt+.` | Tham số cuối của lệnh trước |
| `!grep` | Chạy lại lệnh gần nhất bắt đầu bằng grep |
| `cd -` | Quay lại thư mục trước |
| `cmd1 && cmd2` / `cmd1 \|\| cmd2` | Chạy cmd2 nếu cmd1 thành công / thất bại |
| `cmd &` | Chạy nền |
| `>` `>>` `2>` `&>` `2>&1` `<` | Chuyển hướng |
| `<(cmd)` | Process substitution |
| `\` cuối dòng | Viết tiếp dòng sau |

### Cấu hình cá nhân (`~/.bashrc`)

```bash
alias ll='ls -lah'
alias gs='git status'
export HISTSIZE=100000
export HISTTIMEFORMAT='%F %T '
shopt -s histappend
mkcd() { mkdir -p "$1" && cd "$1"; }
```

Nạp lại: `source ~/.bashrc`.
