// Linux Playground: a simulated shell over an in-memory filesystem, plus Bandit-style missions.
// Nothing here touches the real machine; every command is implemented in JavaScript.
'use strict';
(function (global) {
    const enc = new TextEncoder();
    const byteLen = s => enc.encode(s).length;
    const USER = 'ctf', GROUPS = ['ctf'], HOME = '/home/ctf', HOST = 'playground';

    // ---------- deterministic random ----------
    function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
    const pick = (r, arr) => arr[Math.floor(r() * arr.length)];
    const randStr = (r, n, chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789') => Array.from({ length: n }, () => chars[Math.floor(r() * chars.length)]).join('');

    // ---------- filesystem ----------
    const dir = (owner = 'root', group = 'root', mode = 0o755) => ({ type: 'dir', children: {}, owner, group, mode, mtime: '2026-11-20 08:00' });
    const fileNode = (content, owner = 'root', group = 'root', mode = 0o644, mtime = '2026-11-20 08:00') => ({ type: 'file', content, owner, group, mode, mtime });

    function baseFs() {
        const root = dir();
        const fs = { root };
        const put = (p, node) => {
            const parts = p.split('/').filter(Boolean), name = parts.pop();
            let cur = root;
            for (const part of parts) { if (!cur.children[part]) cur.children[part] = dir(); cur = cur.children[part]; }
            cur.children[name] = node;
            return node;
        };
        fs.put = put;
        fs.file = (p, content, o = {}) => put(p, fileNode(content, o.owner || 'root', o.group || o.owner || 'root', o.mode ?? 0o644, o.mtime));
        fs.dir = (p, o = {}) => put(p, dir(o.owner || 'root', o.group || o.owner || 'root', o.mode ?? 0o755));
        fs.dir('/home'); fs.dir(HOME, { owner: USER, mode: 0o750 }); fs.dir('/root', { mode: 0o700 });
        fs.dir('/tmp', { mode: 0o1777 }); fs.dir('/etc'); fs.dir('/var/log'); fs.dir('/usr/bin'); fs.dir('/usr/local/bin'); fs.dir('/opt'); fs.dir('/dev');
        fs.file('/dev/null', '', { mode: 0o666 });
        fs.file('/etc/hostname', HOST + '\n');
        fs.file('/etc/hosts', '127.0.0.1\tlocalhost\n127.0.1.1\tplayground\n10.0.0.5\tdb.internal\n');
        fs.file('/etc/os-release', 'PRETTY_NAME="Playground Linux (mô phỏng)"\nNAME="Playground"\nID=playground\n');
        fs.file('/etc/passwd', ['root:x:0:0:root:/root:/bin/bash', 'daemon:x:1:1:daemon:/usr/sbin:/usr/sbin/nologin', 'www-data:x:33:33:www-data:/var/www:/usr/sbin/nologin', 'ctf:x:1000:1000:CTF Player:/home/ctf:/bin/bash', 'bandit6:x:1006:1006::/home/bandit6:/bin/bash', 'bandit7:x:1007:1007::/home/bandit7:/bin/bash'].join('\n') + '\n');
        fs.file('/etc/shadow', 'root:$6$redacted:19700:0:99999:7:::\nctf:$6$redacted:19700:0:99999:7:::\n', { group: 'shadow', mode: 0o640 });
        fs.file('/etc/group', 'root:x:0:\nshadow:x:42:\nctf:x:1000:\nbandit6:x:1006:\nbandit7:x:1007:\n');
        fs.file('/root/.bashrc', '# root only\n', { mode: 0o600 });
        fs.file(HOME + '/.bashrc', 'alias ll="ls -la"\nexport PATH=/usr/local/bin:/usr/bin:/bin\n', { owner: USER });
        for (const b of ['ls', 'cat', 'grep', 'find', 'sort', 'uniq', 'cut', 'tr', 'sed', 'awk', 'base64', 'strings', 'file', 'wc', 'head', 'tail', 'passwd', 'sudo', 'su', 'mount'])
            fs.file('/usr/bin/' + b, '\x7fELF\x02\x01\x01' + '\x00'.repeat(9) + `binary:${b}`, { mode: ['passwd', 'sudo', 'su', 'mount'].includes(b) ? 0o4755 : 0o755 });
        return fs;
    }

    // ---------- missions ----------
    // Each mission: id, title, level, goal (markdown), hints[], answer(s), setup(fs, r), cmds (suggested commands)
    const fillerWords = ['alpha', 'bravo', 'charlie', 'delta', 'echo', 'foxtrot', 'golf', 'hotel', 'india', 'juliet', 'kilo', 'lima', 'mike', 'november', 'oscar', 'papa', 'quebec', 'romeo', 'sierra', 'tango', 'uniform', 'victor', 'whiskey', 'xray', 'yankee', 'zulu'];
    const missions = [
        {
            id: 'l00', title: 'Khởi động', level: 1, cmds: 'ls, cat',
            goal: 'Chào mừng tới Playground! Bạn đang ở thư mục home `~` (`/home/ctf`). Flag nằm trong một file ngay tại đây. Liệt kê file rồi đọc nó.',
            hints: ['Gõ `ls` để xem có những file gì.', 'Gõ `cat readme.txt`.'],
            answer: ['flag{w3lc0me_t0_th3_sh3ll}'],
            setup(fs) { fs.file(HOME + '/readme.txt', 'Chào bạn! Mỗi màn có một flag hoặc một đáp án.\nNộp vào ô "Nộp đáp án" phía dưới terminal.\n\nflag{w3lc0me_t0_th3_sh3ll}\n', { owner: USER }); }
        },
        {
            id: 'l01', title: 'File ẩn', level: 1, cmds: 'cd, ls -a, cat',
            goal: 'Thư mục `~/inhere` trông trống rỗng... nhưng file có tên bắt đầu bằng dấu chấm sẽ bị ẩn.',
            hints: ['`cd inhere` rồi `ls -la`.', 'File ẩn tên `.hidden`: `cat .hidden`.'],
            answer: ['flag{d0t_f1l3s_4r3_h1dd3n}'],
            setup(fs) { fs.dir(HOME + '/inhere', { owner: USER }); fs.file(HOME + '/inhere/.hidden', 'flag{d0t_f1l3s_4r3_h1dd3n}\n', { owner: USER }); fs.file(HOME + '/inhere/.notes', 'Không có gì ở đây cả :)\n', { owner: USER }); }
        },
        {
            id: 'l02', title: 'Tên file khó chịu', level: 1, cmds: 'cat ./-, cat "..."',
            goal: 'Trong home có hai file: một file tên là dấu gạch ngang `-` và một file có **dấu cách** trong tên. Flag được chia làm 2 phần — ghép phần 1 (trong file `-`) với phần 2 (file có dấu cách).',
            hints: ['`cat -` sẽ đợi bàn phím (đọc stdin). Hãy chỉ rõ đường dẫn: `cat ./-`.', 'Đặt tên có dấu cách trong nháy: `cat "spaces in this filename"`.'],
            answer: ['flag{d4sh_4nd_sp4c3s}'],
            setup(fs) { fs.file(HOME + '/-', 'phần 1: flag{d4sh_4nd\n', { owner: USER }); fs.file(HOME + '/spaces in this filename', 'phần 2: _sp4c3s}\n', { owner: USER }); }
        },
        {
            id: 'l03', title: 'Tìm theo kích thước', level: 1, cmds: 'find -size, -type',
            goal: 'Thư mục `~/maze` có rất nhiều thư mục con và file. File chứa flag có đặc điểm: **đúng 1033 byte**. Dùng `find` thay vì mở từng file.',
            hints: ['`find maze -type f -size 1033c` (c = byte).', 'Rồi `cat` đúng file đó.'],
            answer: ['flag{f1nd_by_s1z3_1033c}'],
            setup(fs, r) {
                const flag = 'flag{f1nd_by_s1z3_1033c}\n';
                const target = Math.floor(r() * 20);
                let n = 0;
                for (let d = 0; d < 10; d++) {
                    fs.dir(`${HOME}/maze/dir${String(d).padStart(2, '0')}`, { owner: USER });
                    for (let f = 0; f < 2; f++, n++) {
                        const p = `${HOME}/maze/dir${String(d).padStart(2, '0')}/-file${f}`;
                        if (n === target) fs.file(p, flag + 'x'.repeat(1033 - flag.length - 1) + '\n', { owner: USER });
                        else { let size; do { size = 200 + Math.floor(r() * 6000); } while (size === 1033); fs.file(p, randStr(r, size - 1) + '\n', { owner: USER }); }
                    }
                }
            }
        },
        {
            id: 'l04', title: 'Tìm theo chủ sở hữu', level: 2, cmds: 'find / -user -group -size 2>/dev/null',
            goal: 'Flag được cất **ở đâu đó trên toàn hệ thống**. Manh mối: thuộc user `bandit7`, group `bandit6`, kích thước **33 byte**. Sẽ có nhiều dòng `Permission denied` — hãy giấu chúng đi.',
            hints: ['`find / -user bandit7 -group bandit6 -size 33c`', 'Thêm `2>/dev/null` vào cuối để bỏ thông báo lỗi.'],
            answer: ['flag{0wn3r_4nd_gr0up_m4tt3r}'],
            setup(fs, r) {
                fs.dir('/var/lib/dpkg/info'); fs.dir('/srv/data', { owner: 'bandit7', group: 'bandit7' });
                fs.file('/var/lib/dpkg/info/bandit7.password', 'pw: flag{0wn3r_4nd_gr0up_m4tt3r}\n', { owner: 'bandit7', group: 'bandit6', mode: 0o640 }); // 33 bytes
                fs.file('/srv/data/notes.txt', 'flag{s4m3_0wn3r_but_s1z3_1s_d1ff3r3nt}\n', { owner: 'bandit7', group: 'bandit6', mode: 0o640 });
                fs.file('/srv/data/decoy.txt', 'flag{n0t_th1s_0n3_s1z3_w0ng}xxxxxxxxxx\n', { owner: 'bandit7', group: 'bandit7' });
                fs.file('/opt/bandit7.txt', 'flag{wr0ng_gr0up_tr1_4g41n}\n', { owner: 'bandit7', group: 'bandit7' });
                fs.dir('/root/secret', { mode: 0o700 }); fs.file('/root/secret/x', 'root\n', { mode: 0o600 });
                // make the target readable for the player via group membership simulation
                GROUPS_EXTRA.push('bandit6');
                void r;
            }
        },
        {
            id: 'l05', title: 'grep trong file lớn', level: 1, cmds: 'grep, wc -l',
            goal: '`~/data.txt` có hàng nghìn dòng dạng `từ<TAB>giá trị`. Flag nằm cạnh từ **millionth**.',
            hints: ['`wc -l data.txt` để thấy file lớn cỡ nào.', '`grep millionth data.txt`'],
            answer: ['flag{gr3p_f1nds_n33dl3s}'],
            setup(fs, r) {
                const lines = [];
                for (let i = 0; i < 3000; i++) lines.push(`${pick(r, fillerWords)}${randStr(r, 3, 'abcdefghijklmnopqrstuvwxyz')}\t${randStr(r, 24)}`);
                lines.splice(1000 + Math.floor(r() * 1500), 0, 'millionth\tflag{gr3p_f1nds_n33dl3s}');
                fs.file(HOME + '/data.txt', lines.join('\n') + '\n', { owner: USER });
            }
        },
        {
            id: 'l06', title: 'Dòng duy nhất', level: 2, cmds: 'sort | uniq -u',
            goal: 'Trong `~/data.txt`, mọi dòng đều lặp lại nhiều lần, **trừ một dòng**. Dòng đó là đáp án (dạng flag).',
            hints: ['`uniq` chỉ so dòng liền kề, nên cần `sort` trước.', '`sort data.txt | uniq -u`'],
            answer: ['flag{s0rt_uniq_u_1s_m4g1c}'],
            setup(fs, r) {
                const pool = Array.from({ length: 60 }, () => 'flag{' + randStr(r, 18, 'abcdefghijklmnopqrstuvwxyz0123456789_') + '}');
                const lines = [];
                for (const p of pool) for (let k = 0, c = 2 + Math.floor(r() * 8); k < c; k++) lines.push(p);
                lines.push('flag{s0rt_uniq_u_1s_m4g1c}');
                for (let i = lines.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [lines[i], lines[j]] = [lines[j], lines[i]]; }
                fs.file(HOME + '/data.txt', lines.join('\n') + '\n', { owner: USER });
            }
        },
        {
            id: 'l07', title: 'Chuỗi trong file nhị phân', level: 2, cmds: 'file, strings, grep',
            goal: '`~/data.bin` là dữ liệu nhị phân — `cat` chỉ ra ký tự rác. Flag nằm trên một dòng chữ đọc được, đi sau vài dấu `=`.',
            hints: ['`file data.bin` để biết đây là dữ liệu gì.', '`strings data.bin | grep ===`'],
            answer: ['flag{str1ngs_s33_thr0ugh_n01s3}'],
            setup(fs, r) {
                let s = '';
                const noise = n => { let t = ''; for (let i = 0; i < n; i++) { const c = Math.floor(r() * 256); t += String.fromCharCode(c < 32 || c > 126 ? c : (c % 2 ? 0 : c)); } return t; };
                s += noise(600) + '\x00===== the\x00' + noise(400) + '\x00===== flag is\x00' + noise(500) + '\x00===== flag{str1ngs_s33_thr0ugh_n01s3}\x00' + noise(700) + '\x00== decoy flag{n0p3}\x00' + noise(300);
                fs.file(HOME + '/data.bin', s, { owner: USER });
            }
        },
        {
            id: 'l08', title: 'Base64', level: 1, cmds: 'base64 -d',
            goal: 'Nội dung `~/data.txt` đã được mã hoá **Base64**. Giải mã để lấy flag.',
            hints: ['Chuỗi chỉ gồm A-Z a-z 0-9 + / và kết thúc bằng = → Base64.', '`base64 -d data.txt`'],
            answer: ['flag{b4s364_1s_n0t_3ncrypt10n}'],
            setup(fs) { fs.file(HOME + '/data.txt', btoa('The password is flag{b4s364_1s_n0t_3ncrypt10n}\n') + '\n', { owner: USER }); }
        },
        {
            id: 'l09', title: 'ROT13 với tr', level: 2, cmds: "tr 'A-Za-z' 'N-ZA-Mn-za-m'",
            goal: 'Mọi chữ cái trong `~/data.txt` đã bị **xoay 13 vị trí** (ROT13). Dùng `tr` để giải.',
            hints: ['A↔N, B↔O, ..., M↔Z.', "`cat data.txt | tr 'A-Za-z' 'N-ZA-Mn-za-m'`"],
            answer: ['flag{tr_r0t13_r0ck5}'],
            setup(fs) { const rot = s => s.replace(/[a-z]/gi, c => { const b = c <= 'Z' ? 65 : 97; return String.fromCharCode((c.charCodeAt(0) - b + 13) % 26 + b); }); fs.file(HOME + '/data.txt', rot('The password is flag{tr_r0t13_r0ck5}') + '\n', { owner: USER }); }
        },
        {
            id: 'l10', title: 'Điều tra access log', level: 2, cmds: 'grep, cut, sort, uniq -c, sort -nr',
            goal: '`/var/log/nginx/access.log` ghi lại request web. Một IP đã dò trang `/admin` **nhiều lần nhất**. Nộp **địa chỉ IP** đó.',
            hints: ['Lọc dòng có `/admin`: `grep /admin /var/log/nginx/access.log`', '`... | cut -d" " -f1 | sort | uniq -c | sort -nr | head -3`'],
            answer: ['203.0.113.77'],
            setup(fs, r) {
                const ips = ['192.168.1.10', '192.168.1.22', '10.0.0.8', '198.51.100.4', '203.0.113.77', '203.0.113.9', '172.16.5.3'];
                const paths = ['/', '/index.html', '/login', '/static/app.js', '/api/items', '/about', '/admin'];
                const lines = [];
                for (let i = 0; i < 400; i++) {
                    let ip = pick(r, ips), p = pick(r, paths);
                    if (p === '/admin' && ip === '203.0.113.77') p = '/login';
                    const code = p === '/admin' ? 403 : pick(r, [200, 200, 200, 304, 404]);
                    lines.push(`${ip} - - [27/Nov/2026:${String(10 + Math.floor(i / 60)).padStart(2, '0')}:${String(i % 60).padStart(2, '0')}:00 +0700] "GET ${p} HTTP/1.1" ${code} ${100 + Math.floor(r() * 4000)}`);
                }
                for (let i = 0; i < 45; i++) lines.splice(Math.floor(r() * lines.length), 0, `203.0.113.77 - - [27/Nov/2026:13:${String(i % 60).padStart(2, '0')}:30 +0700] "GET /admin${pick(r, ['', '/', '/login', '/config'])} HTTP/1.1" 403 162`);
                fs.dir('/var/log/nginx');
                fs.file('/var/log/nginx/access.log', lines.join('\n') + '\n', { owner: 'www-data', group: 'ctf', mode: 0o640 });
            }
        },
        {
            id: 'l11', title: 'Kiểm toán SUID', level: 3, cmds: 'find / -perm -4000 -type f 2>/dev/null, ls -l',
            goal: 'Bạn là quản trị viên đang kiểm tra máy. Các chương trình **SUID** chuẩn là `passwd`, `sudo`, `su`, `mount` trong `/usr/bin`. Có một chương trình SUID **bất thường** khác. Nộp **đường dẫn đầy đủ** của nó.',
            hints: ['`find / -perm -4000 -type f 2>/dev/null`', 'So danh sách với 4 chương trình chuẩn; cái còn lại là đáp án. Xem chi tiết: `ls -l <đường dẫn>`.'],
            answer: ['/usr/local/bin/backup-helper'],
            setup(fs) {
                fs.file('/usr/local/bin/backup-helper', '\x7fELF\x02\x01\x01\x00binary:backup-helper (runs tar as root)', { mode: 0o4755 });
                fs.file('/usr/local/bin/report', '#!/bin/sh\necho report\n', { mode: 0o755 });
                fs.file('/usr/local/bin/cleanup', '#!/bin/sh\nrm -rf /tmp/cache\n', { mode: 0o755 });
            }
        },
        {
            id: 'l12', title: 'Lần theo cron', level: 3, cmds: 'ls /etc/cron.d, cat',
            goal: 'Một tác vụ **cron** chạy định kỳ với quyền root và sao chép một bí mật ra chỗ khác. Đọc cấu hình cron, đọc script nó gọi, và tìm file đầu ra để lấy flag.',
            hints: ['`ls /etc/cron.d` rồi `cat` file trong đó.', 'Đọc script được gọi trong `/opt/scripts/` — xem nó ghi file vào đâu.'],
            answer: ['flag{cr0n_j0bs_l34v3_tr41ls}'],
            setup(fs) {
                fs.dir('/etc/cron.d');
                fs.file('/etc/cron.d/sync-report', '# m h dom mon dow user command\n*/5 * * * * root /opt/scripts/sync-report.sh >/dev/null 2>&1\n');
                fs.dir('/opt/scripts');
                fs.file('/opt/scripts/sync-report.sh', '#!/bin/bash\n# Sao chép báo cáo ra thư mục tạm để bên ngoài lấy\nmkdir -p /tmp/.sync-7f3a\ncp /root/report.txt /tmp/.sync-7f3a/report.txt\nchmod 644 /tmp/.sync-7f3a/report.txt\n', { mode: 0o755 });
                fs.file('/root/report.txt', 'flag{cr0n_j0bs_l34v3_tr41ls}\n', { mode: 0o600 });
                fs.dir('/tmp/.sync-7f3a', { mode: 0o755 });
                fs.file('/tmp/.sync-7f3a/report.txt', 'Báo cáo ngày 27/11\nflag{cr0n_j0bs_l34v3_tr41ls}\n');
            }
        },
        {
            id: 'l13', title: 'Tổng hợp: awk trên CSV', level: 3, cmds: "awk -F, '$3 == \"paid\" {s += $4} END {print s}'",
            goal: '`~/orders.csv` có các cột `id,customer,status,amount`. Tính **tổng amount** của các đơn có status là `paid`. Nộp con số.',
            hints: ['Bỏ dòng tiêu đề: `tail -n +2 orders.csv`.', "`tail -n +2 orders.csv | awk -F, '$3 == \"paid\" {s += $4} END {print s}'`"],
            answer: null, // computed in setup
            setup(fs, r, m) {
                const rows = ['id,customer,status,amount'];
                let total = 0;
                for (let i = 1; i <= 120; i++) {
                    const status = pick(r, ['paid', 'paid', 'pending', 'refunded', 'paid', 'cancelled']), amount = 10 + Math.floor(r() * 490);
                    if (status === 'paid') total += amount;
                    rows.push(`${1000 + i},${pick(r, fillerWords)},${status},${amount}`);
                }
                fs.file(HOME + '/orders.csv', rows.join('\n') + '\n', { owner: USER });
                m.answer = [String(total)];
            }
        }
    ];
    const GROUPS_EXTRA = [];

    function buildMission(m) {
        GROUPS_EXTRA.length = 0;
        const fs = baseFs();
        m.setup(fs, rng(0xC7F0 + missions.indexOf(m) * 7919), m);
        return fs;
    }

    // ---------- shell ----------
    class Shell {
        constructor(fs) {
            this.fs = fs; this.cwd = HOME; this.history = []; this.lastCode = 0;
            this.groups = [...GROUPS, ...GROUPS_EXTRA];
            this.env = { HOME, USER, PATH: '/usr/local/bin:/usr/bin:/bin', SHELL: '/bin/bash', PWD: HOME, HOSTNAME: HOST };
        }
        prompt() { const p = this.cwd === HOME ? '~' : this.cwd.startsWith(HOME + '/') ? '~' + this.cwd.slice(HOME.length) : this.cwd; return `${USER}@${HOST}:${p}$ `; }

        // --- path helpers ---
        resolve(p) {
            if (p === undefined || p === '') return this.cwd;
            if (p === '~' || p.startsWith('~/')) p = HOME + p.slice(1);
            const parts = (p.startsWith('/') ? p : this.cwd + '/' + p).split('/');
            const out = [];
            for (const part of parts) { if (!part || part === '.') continue; if (part === '..') out.pop(); else out.push(part); }
            return '/' + out.join('/');
        }
        node(abs) {
            if (abs === '/') return this.fs.root;
            let cur = this.fs.root;
            for (const part of abs.split('/').filter(Boolean)) { if (!cur || cur.type !== 'dir') return null; cur = cur.children[part]; }
            return cur || null;
        }
        perm(n, bit) { // bit: 4 read, 2 write, 1 exec
            if (n.owner === USER) return Boolean(n.mode & (bit << 6));
            if (this.groups.includes(n.group)) return Boolean(n.mode & (bit << 3));
            return Boolean(n.mode & bit);
        }
        canTraverse(abs) { // need x on every parent directory
            const parts = abs.split('/').filter(Boolean);
            let cur = this.fs.root, path = '';
            for (let i = 0; i < parts.length - 1; i++) {
                if (!this.perm(cur, 1)) return false;
                path += '/' + parts[i]; cur = cur.children[parts[i]];
                if (!cur || cur.type !== 'dir') return true;
            }
            return this.perm(cur, 1);
        }
        readFile(p, cmd) {
            const abs = this.resolve(p), n = this.node(abs);
            if (!n) throw new Err(`${cmd}: ${p}: No such file or directory`);
            if (n.type === 'dir') throw new Err(`${cmd}: ${p}: Is a directory`);
            if (!this.canTraverse(abs) || !this.perm(n, 4)) throw new Err(`${cmd}: ${p}: Permission denied`);
            return n.content;
        }
        writeFile(p, content, append, cmd = 'bash') {
            const abs = this.resolve(p);
            if (abs === '/dev/null') return;
            const parentPath = abs.slice(0, abs.lastIndexOf('/')) || '/', name = abs.slice(abs.lastIndexOf('/') + 1);
            const parent = this.node(parentPath);
            if (!parent || parent.type !== 'dir') throw new Err(`${cmd}: ${p}: No such file or directory`);
            const existing = parent.children[name];
            if (existing && existing.type === 'dir') throw new Err(`${cmd}: ${p}: Is a directory`);
            if (existing ? !this.perm(existing, 2) : !this.perm(parent, 2)) throw new Err(`${cmd}: ${p}: Permission denied`);
            if (existing) existing.content = append ? existing.content + content : content;
            else parent.children[name] = fileNode(content, USER, USER, 0o644, '2026-11-28 12:00');
        }

        // --- tokenizer ---
        tokenize(line) {
            const tokens = []; let cur = null, i = 0;
            const push = () => { if (cur) tokens.push(cur); cur = null; };
            const word = () => (cur ||= { t: 'w', v: '', glob: false, quoted: false });
            const expandVar = () => {
                let name = '';
                if (line[i + 1] === '{') { const end = line.indexOf('}', i); name = line.slice(i + 2, end); i = end; }
                else if (line[i + 1] === '?') { name = '?'; i++; }
                else { let j = i + 1; while (j < line.length && /\w/.test(line[j])) j++; name = line.slice(i + 1, j); i = j - 1; }
                if (!name) return '$';
                return name === '?' ? String(this.lastCode) : (this.env[name] ?? '');
            };
            while (i < line.length) {
                const c = line[i];
                if (c === "'") { word().quoted = true; const end = line.indexOf("'", i + 1); if (end < 0) throw new Err('bash: thiếu dấu nháy đơn đóng'); cur.v += line.slice(i + 1, end); i = end + 1; continue; }
                if (c === '"') {
                    word().quoted = true; i++;
                    while (i < line.length && line[i] !== '"') {
                        if (line[i] === '\\' && '"\\$`'.includes(line[i + 1])) { cur.v += line[i + 1]; i += 2; continue; }
                        if (line[i] === '$') { cur.v += expandVar(); i++; continue; }
                        cur.v += line[i++];
                    }
                    if (line[i] !== '"') throw new Err('bash: thiếu dấu nháy kép đóng');
                    i++; continue;
                }
                if (c === '\\') { word().v += line[i + 1] ?? ''; cur.quoted = true; i += 2; continue; }
                if (c === ' ' || c === '\t') { push(); i++; continue; }
                if (c === '$' && line[i + 1] === '(') throw new Err('bash (mô phỏng): chưa hỗ trợ $( ) — hãy dùng pipe |');
                if (c === '`') throw new Err('bash (mô phỏng): chưa hỗ trợ dấu ` — hãy dùng pipe |');
                if (c === '$') { word().v += expandVar(); i++; continue; }
                if (c === '|' && line[i + 1] === '|') { push(); tokens.push({ t: 'op', v: '||' }); i += 2; continue; }
                if (c === '&' && line[i + 1] === '&') { push(); tokens.push({ t: 'op', v: '&&' }); i += 2; continue; }
                if (c === '|' || c === ';') { push(); tokens.push({ t: 'op', v: c }); i++; continue; }
                if (c === '2' && line[i + 1] === '>' && !cur) {
                    if (line[i + 2] === '&' && line[i + 3] === '1') { tokens.push({ t: 'op', v: '2>&1' }); i += 4; continue; }
                    tokens.push({ t: 'op', v: line[i + 2] === '>' ? '2>>' : '2>' }); i += line[i + 2] === '>' ? 3 : 2; continue;
                }
                if (c === '&' && line[i + 1] === '>') { push(); tokens.push({ t: 'op', v: '&>' }); i += 2; continue; }
                if (c === '>') { push(); if (line[i + 1] === '>') { tokens.push({ t: 'op', v: '>>' }); i += 2; } else { tokens.push({ t: 'op', v: '>' }); i++; } continue; }
                if (c === '<') { push(); tokens.push({ t: 'op', v: '<' }); i++; continue; }
                if (c === '#' && !cur) break;
                if ('*?['.includes(c)) word().glob = true;
                word().v += c; i++;
            }
            push();
            return tokens;
        }
        glob(w) {
            if (!w.glob || w.quoted) return [w.v];
            const slash = w.v.lastIndexOf('/');
            const dirPart = slash >= 0 ? w.v.slice(0, slash + 1) : '', pat = w.v.slice(slash + 1);
            const base = this.node(this.resolve(dirPart || '.'));
            if (!base || base.type !== 'dir' || !this.perm(base, 4)) return [w.v];
            const re = new RegExp('^' + pat.replace(/[.+^${}()|\\]/g, '\\$&').replace(/\*/g, '.*').replace(/\?/g, '.') + '$');
            const matches = Object.keys(base.children).filter(n => (pat.startsWith('.') || !n.startsWith('.')) && re.test(n)).sort();
            return matches.length ? matches.map(n => dirPart + n) : [w.v];
        }

        // --- execution ---
        run(line) {
            const trimmed = line.trim();
            if (!trimmed) return { out: '' };
            this.history.push(trimmed);
            let tokens;
            try { tokens = this.tokenize(trimmed); } catch (e) { this.lastCode = 2; return { out: '', err: e.message }; }
            // split by ; && ||
            const chains = []; let cur = [], op = ';';
            for (const t of tokens) { if (t.t === 'op' && [';', '&&', '||'].includes(t.v)) { chains.push({ op, tokens: cur }); op = t.v; cur = []; } else cur.push(t); }
            chains.push({ op, tokens: cur });
            let out = '', err = '';
            for (const c of chains) {
                if (!c.tokens.length) continue;
                if (c.op === '&&' && this.lastCode !== 0) continue;
                if (c.op === '||' && this.lastCode === 0) continue;
                const r = this.runPipeline(c.tokens);
                out += r.out; err += r.err || '';
                if (r.clear) return { clear: true };
            }
            return { out, err };
        }
        runPipeline(tokens) {
            const stages = [[]];
            for (const t of tokens) { if (t.t === 'op' && t.v === '|') stages.push([]); else stages[stages.length - 1].push(t); }
            let input = null, errAll = '', code = 0;
            for (let s = 0; s < stages.length; s++) {
                const args = [], redir = [];
                const toks = stages[s];
                for (let k = 0; k < toks.length; k++) {
                    const t = toks[k];
                    if (t.t === 'op') { const target = toks[k + 1]; if (t.v !== '2>&1' && (!target || target.t !== 'w')) return { out: '', err: `bash: lỗi cú pháp gần "${t.v}"\n` }; redir.push({ op: t.v, target: t.v === '2>&1' ? null : target.v }); if (t.v !== '2>&1') k++; continue; }
                    args.push(...this.glob(t));
                }
                const inRedir = redir.find(r => r.op === '<');
                let stdin = input;
                try { if (inRedir) stdin = this.readFile(inRedir.target, 'bash'); }
                catch (e) { errAll += e.message + '\n'; this.lastCode = 1; return { out: '', err: errAll }; }
                const r = this.exec(args, stdin);
                if (r.clear) return { clear: true, out: '' };
                code = r.code ?? 0;
                let out = r.out ?? '', err = r.err ?? '';
                for (const rd of redir) {
                    try {
                        if (rd.op === '>' || rd.op === '>>') { this.writeFile(rd.target, out, rd.op === '>>'); out = ''; }
                        else if (rd.op === '2>' || rd.op === '2>>') { if (err) this.writeFile(rd.target, err, rd.op === '2>>'); err = ''; }
                        else if (rd.op === '&>') { this.writeFile(rd.target, out + err, false); out = ''; err = ''; }
                        else if (rd.op === '2>&1') { out += err; err = ''; }
                    } catch (e) { err += e.message + '\n'; code = 1; }
                }
                errAll += err;
                input = out;
            }
            this.lastCode = code;
            return { out: input ?? '', err: errAll };
        }
        exec(args, stdin) {
            if (!args.length) return { out: stdin ?? '' };
            let [name, ...rest] = args;
            if (name === 'll') { name = 'ls'; rest = ['-la', ...rest]; }
            if (name.includes('/') && name !== '/' ) {
                const n = this.node(this.resolve(name));
                if (!n) return { err: `bash: ${name}: No such file or directory\n`, code: 127 };
                return { err: `bash (mô phỏng): không chạy được chương trình ${name} trong Playground\n`, code: 126 };
            }
            const cmd = Commands[name];
            if (!cmd) return { err: `${name}: command not found (gõ help để xem các lệnh hỗ trợ)\n`, code: 127 };
            try {
                const r = cmd.call(this, rest, stdin);
                if (r && r.clear) return r;
                let out = r?.out ?? '';
                if (out.length > 200000) out = out.slice(0, 200000) + '\n[... output quá dài, đã cắt bớt ...]\n';
                return { out, err: r?.err ?? '', code: r?.code ?? (r?.err ? 1 : 0) };
            } catch (e) {
                if (e instanceof Err) return { err: e.message + '\n', code: 1 };
                return { err: `${name}: lỗi mô phỏng: ${e.message}\n`, code: 1 };
            }
        }
        complete(partial) {
            const words = partial.split(/\s+/), last = words[words.length - 1];
            if (words.length === 1) return Object.keys(Commands).filter(c => c.startsWith(last)).sort();
            const slash = last.lastIndexOf('/'), dirPart = slash >= 0 ? last.slice(0, slash + 1) : '', pre = last.slice(slash + 1);
            const base = this.node(this.resolve(dirPart || '.'));
            if (!base || base.type !== 'dir' || !this.perm(base, 4)) return [];
            return Object.entries(base.children).filter(([n]) => n.startsWith(pre) && (pre.startsWith('.') || !n.startsWith('.'))).map(([n, v]) => dirPart + n + (v.type === 'dir' ? '/' : '')).sort();
        }
    }
    class Err extends Error { }

    // ---------- option parsing ----------
    function opts(args, spec = {}) { // spec: { withValue: 'nd', long: {...} }
        const flags = new Set(), values = {}, pos = [];
        for (let i = 0; i < args.length; i++) {
            const a = args[i];
            if (a === '--') { pos.push(...args.slice(i + 1)); break; }
            if (a.startsWith('--') && a.length > 2) { const [k, v] = a.slice(2).split('='); const short = spec.long?.[k]; if (short) { if ((spec.withValue || '').includes(short)) values[short] = v ?? args[++i]; else flags.add(short); } else flags.add(k); continue; }
            if (a.startsWith('-') && a.length > 1 && !/^-\d/.test(a) || (/^-\d+$/.test(a) && spec.numeric)) {
                if (/^-\d+$/.test(a) && spec.numeric) { values[spec.numeric] = a.slice(1); continue; }
                for (let j = 1; j < a.length; j++) {
                    const ch = a[j];
                    if ((spec.withValue || '').includes(ch)) { values[ch] = a.slice(j + 1) || args[++i]; break; }
                    flags.add(ch);
                }
                continue;
            }
            pos.push(a);
        }
        return { flags, values, pos };
    }
    const lines = s => { const a = s.split('\n'); if (a.length && a[a.length - 1] === '') a.pop(); return a; };
    const out = arr => arr.length ? arr.join('\n') + '\n' : '';
    const modeStr = n => {
        const t = n.type === 'dir' ? 'd' : '-', m = n.mode;
        const b = (v, ch) => (m & v ? ch : '-');
        let s = t + b(0o400, 'r') + b(0o200, 'w') + (m & 0o4000 ? (m & 0o100 ? 's' : 'S') : b(0o100, 'x')) + b(0o40, 'r') + b(0o20, 'w') + (m & 0o2000 ? (m & 0o10 ? 's' : 'S') : b(0o10, 'x')) + b(0o4, 'r') + b(0o2, 'w') + (m & 0o1000 ? (m & 0o1 ? 't' : 'T') : b(0o1, 'x'));
        return s;
    };
    const sizeOf = n => n.type === 'dir' ? 4096 : byteLen(n.content);
    const human = b => b < 1024 ? String(b) : b < 1048576 ? (b / 1024).toFixed(1).replace(/\.0$/, '') + 'K' : (b / 1048576).toFixed(1).replace(/\.0$/, '') + 'M';
    const fmtDate = d => { const [date, time] = d.split(' '); const [, mo, day] = date.split('-'); return `${['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][Number(mo) - 1]} ${day.padStart(2)} ${time}`; };
    function inputs(sh, files, stdin, cmd) { // returns [{name, text}] or throws
        if (!files.length || (files.length === 1 && files[0] === '-')) { if (stdin === null || stdin === undefined) throw new Err(`${cmd}: (mô phỏng) cần tên file hoặc dữ liệu qua pipe — Playground không đọc bàn phím`); return [{ name: '(stdin)', text: stdin }]; }
        return files.map(f => ({ name: f, text: f === '-' ? (stdin ?? '') : sh.readFile(f, cmd) }));
    }
    function runEach(sh, files, stdin, cmd, fn) { // continue on per-file errors like real tools
        let o = '', e = '';
        const list = !files.length ? [null] : files;
        for (const f of list) {
            try { const [inp] = inputs(sh, f === null ? [] : [f], stdin, cmd); o += fn(inp.text, inp.name); }
            catch (err) { if (err instanceof Err) e += err.message + '\n'; else throw err; }
        }
        return { out: o, err: e, code: e ? 1 : 0 };
    }
    function grepRegex(pattern, f) {
        let src = pattern;
        if (f.has('F')) src = pattern.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        else if (!f.has('E') && !f.has('P')) {
            // Basic regex: + ? | ( ) { } are literal unless escaped
            src = pattern.replace(/\\([+?|(){}])|([+?|(){}])/g, (m, esc, lit) => esc ? esc : '\\' + lit);
        }
        if (f.has('w')) src = `\\b(?:${src})\\b`;
        if (f.has('x')) src = `^(?:${src})$`;
        try { return new RegExp(src, f.has('i') ? 'gi' : 'g'); } catch { throw new Err(`grep: biểu thức không hợp lệ: ${pattern}`); }
    }
    function expandSet(s) { // for tr: ranges and escapes
        const outArr = [];
        const t = s.replace(/\\n/g, '\n').replace(/\\t/g, '\t').replace(/\\\\/g, '\\').replace(/\[:upper:\]/g, 'A-Z').replace(/\[:lower:\]/g, 'a-z').replace(/\[:digit:\]/g, '0-9').replace(/\[:space:\]/g, ' \t\n');
        for (let i = 0; i < t.length; i++) {
            if (t[i + 1] === '-' && i + 2 < t.length) { for (let c = t.charCodeAt(i); c <= t.charCodeAt(i + 2); c++) outArr.push(String.fromCharCode(c)); i += 2; }
            else outArr.push(t[i]);
        }
        return outArr;
    }
    function fieldList(spec) { // "1,3-5,7-"
        return spec.split(',').map(p => { const m = p.match(/^(\d*)-(\d*)$/); if (m) return [Number(m[1] || 1), m[2] ? Number(m[2]) : Infinity]; const n = Number(p); if (!n) throw new Err(`cut: danh sách trường không hợp lệ: ${spec}`); return [n, n]; });
    }
    const inRanges = (i, ranges) => ranges.some(([a, b]) => i >= a && i <= b);

    // ---------- commands ----------
    const help = {
        help: 'help — danh sách lệnh', ls: 'ls [-l -a -h -R -t -S -1] [đường dẫn]', cd: 'cd [thư mục]', pwd: 'pwd', cat: 'cat [-n] file...', head: 'head [-n N] file', tail: 'tail [-n N | -n +N] file', wc: 'wc [-l -w -c] file',
        grep: 'grep [-i -v -n -c -r -l -o -E -F -w -x -h] mẫu [file...]', find: 'find [đường dẫn] [-name -iname -type f|d -size [+-]N[c|k|M] -user -group -perm -empty -maxdepth N -newer f -exec lệnh {} \\;]',
        sort: 'sort [-n -r -u -t , -k N] file', uniq: 'uniq [-c -u -d -i] file', cut: 'cut -d DELIM -f LIST | -c LIST file', tr: 'tr [-d -s] SET1 [SET2]', sed: "sed [-n -E] 's/a/b/g' | 'N,Mp' | '/re/d' file",
        awk: "awk [-F sep] '{print $1, $NF}' | 'COND {print ...}' | '{s += $N} END {print s}' file", echo: 'echo [-n -e] chữ...', base64: 'base64 [-d] file', strings: 'strings [-n N] file', file: 'file đường_dẫn...', xxd: 'xxd [-r -p] file',
        rev: 'rev file', tac: 'tac file', nl: 'nl file', tee: 'tee [-a] file', touch: 'touch file', mkdir: 'mkdir [-p] dir', rm: 'rm [-r -f] path', cp: 'cp [-r] nguồn đích', mv: 'mv nguồn đích', chmod: 'chmod MODE file (số, ví dụ 755, hoặc u+x)',
        stat: 'stat file', whoami: 'whoami', id: 'id', hostname: 'hostname', uname: 'uname [-a]', date: 'date', env: 'env', export: 'export TEN=giatri', which: 'which lệnh', history: 'history', clear: 'clear', man: 'man lệnh',
        md5sum: 'md5sum file', sha256sum: 'sha256sum file', du: 'du [-h] path', diff: 'diff file1 file2', sudo: 'sudo lệnh', ps: 'ps aux', true: 'true', false: 'false', type: 'type lệnh', basename: 'basename path', dirname: 'dirname path', seq: 'seq [đầu] cuối', printf: 'printf định_dạng args'
    };
    const Commands = {
        help() { return { out: 'Linux Playground — shell mô phỏng. Các lệnh hỗ trợ:\n\n' + Object.keys(help).sort().map(k => '  ' + help[k]).join('\n') + '\n\nHỗ trợ: pipe |, ; && ||, chuyển hướng > >> 2> 2>/dev/null &> <, biến $VAR, ký tự đại diện * ? [ ], phím Tab, ↑ ↓, Ctrl+L.\n' }; },
        man(a) { if (!a[0]) return { err: 'man: bạn muốn xem lệnh nào? ví dụ: man grep\n', code: 1 }; return help[a[0]] ? { out: `${a[0].toUpperCase()}(1)  (Playground)\n\n  ${help[a[0]]}\n\nTrên Linux thật, man có tài liệu đầy đủ hơn nhiều.\n` } : { err: `No manual entry for ${a[0]}\n`, code: 16 }; },
        clear() { return { clear: true }; },
        pwd() { return { out: this.cwd + '\n' }; },
        whoami() { return { out: USER + '\n' }; },
        id() { return { out: `uid=1000(${USER}) gid=1000(${USER}) groups=1000(${USER})${this.groups.slice(1).map(g => `,${g === 'bandit6' ? 1006 : 1100}(${g})`).join('')}\n` }; },
        hostname() { return { out: HOST + '\n' }; },
        uname(a) { return { out: a.includes('-a') ? `Linux ${HOST} 6.8.0-playground #1 SMP x86_64 GNU/Linux\n` : 'Linux\n' }; },
        date() { return { out: new Date().toString() + '\n' }; },
        true() { return { code: 0 }; },
        false() { return { code: 1 }; },
        env() { return { out: Object.entries(this.env).map(([k, v]) => `${k}=${v}`).join('\n') + '\n' }; },
        export(a) { for (const kv of a) { const i = kv.indexOf('='); if (i > 0) this.env[kv.slice(0, i)] = kv.slice(i + 1); } return {}; },
        history() { return { out: this.history.map((h, i) => `${String(i + 1).padStart(5)}  ${h}`).join('\n') + '\n' }; },
        which(a) { return { out: a.filter(c => Commands[c]).map(c => (['cd', 'export', 'history', 'help', 'pwd', 'echo', 'type'].includes(c) ? `${c}: shell builtin` : `/usr/bin/${c}`)).join('\n') + (a.some(c => Commands[c]) ? '\n' : ''), code: a.every(c => Commands[c]) ? 0 : 1 }; },
        type(a) { return { out: a.map(c => Commands[c] ? `${c} is ${['cd', 'export', 'history', 'help', 'pwd', 'echo', 'type'].includes(c) ? 'a shell builtin' : '/usr/bin/' + c}` : `bash: type: ${c}: not found`).join('\n') + '\n' }; },
        sudo() { return { err: `[sudo] password for ${USER}: \n${USER} is not in the sudoers file. This incident will be reported.\n`, code: 1 }; },
        ps() { return { out: 'USER       PID %CPU %MEM COMMAND\nroot         1  0.0  0.1 /sbin/init\nroot       412  0.0  0.2 /usr/sbin/cron -f\nroot       530  0.0  0.3 /usr/sbin/sshd -D\nwww-data   812  0.1  0.5 nginx: worker process\nctf       1337  0.0  0.1 -bash\nctf       1400  0.0  0.1 ps aux\n' }; },
        echo(a) { const o = opts(a); let s = o.pos.join(' '); if (o.flags.has('e')) s = s.replace(/\\n/g, '\n').replace(/\\t/g, '\t'); return { out: s + (o.flags.has('n') ? '' : '\n') }; },
        printf(a) { if (!a.length) return {}; let i = 1; const s = a[0].replace(/%[sd]/g, () => a[i++] ?? '').replace(/\\n/g, '\n').replace(/\\t/g, '\t'); return { out: s }; },
        seq(a) { const n = a.map(Number); const [s, e] = n.length > 1 ? n : [1, n[0]]; if (!Number.isFinite(s) || !Number.isFinite(e) || e - s > 100000) throw new Err('seq: tham số không hợp lệ'); const r = []; for (let x = s; x <= e; x++) r.push(x); return { out: out(r) }; },
        basename(a) { return { out: (a[0] || '').replace(/\/+$/, '').split('/').pop() + '\n' }; },
        dirname(a) { const p = (a[0] || '').replace(/\/+$/, ''); return { out: (p.includes('/') ? p.slice(0, p.lastIndexOf('/')) || '/' : '.') + '\n' }; },
        cd(a) {
            const target = a[0] === '-' ? (this.env.OLDPWD || this.cwd) : (a[0] ?? HOME);
            const abs = this.resolve(target), n = this.node(abs);
            if (!n) throw new Err(`bash: cd: ${target}: No such file or directory`);
            if (n.type !== 'dir') throw new Err(`bash: cd: ${target}: Not a directory`);
            if (!this.canTraverse(abs) || !this.perm(n, 1)) throw new Err(`bash: cd: ${target}: Permission denied`);
            this.env.OLDPWD = this.cwd; this.cwd = abs; this.env.PWD = abs;
            return { out: a[0] === '-' ? abs + '\n' : '' };
        },
        ls(a) {
            const o = opts(a);
            const showAll = o.flags.has('a') || o.flags.has('A'), long = o.flags.has('l'), h = o.flags.has('h');
            const targets = o.pos.length ? o.pos : ['.'];
            let res = '', err = '';
            const entryLine = (name, n) => long ? `${modeStr(n)} ${n.type === 'dir' ? 2 : 1} ${n.owner.padEnd(8)} ${n.group.padEnd(8)} ${(h ? human(sizeOf(n)) : String(sizeOf(n))).padStart(6)} ${fmtDate(n.mtime)} ${name}` : name;
            const listDir = (abs, label, n) => {
                if (!this.canTraverse(abs) || !this.perm(n, 4)) { err += `ls: cannot open directory '${label}': Permission denied\n`; return; }
                let names = Object.keys(n.children).filter(x => showAll || !x.startsWith('.'));
                if (o.flags.has('t')) names.sort((x, y) => n.children[y].mtime.localeCompare(n.children[x].mtime));
                else if (o.flags.has('S')) names.sort((x, y) => sizeOf(n.children[y]) - sizeOf(n.children[x]));
                else names.sort((x, y) => x.replace(/^\./, '').localeCompare(y.replace(/^\./, '')));
                if (o.flags.has('r')) names.reverse();
                const items = [];
                if (showAll && !o.flags.has('A')) { items.push(entryLine('.', n)); items.push(entryLine('..', this.node(abs.slice(0, abs.lastIndexOf('/')) || '/') || n)); }
                for (const x of names) items.push(entryLine(x.includes(' ') && !long ? `'${x}'` : x, n.children[x]));
                if (long) res += `total ${names.length * 4}\n`;
                res += (long || o.flags.has('1') ? items.join('\n') : items.join('  ')) + (items.length ? '\n' : '');
                if (o.flags.has('R')) for (const x of names) if (n.children[x].type === 'dir') { res += `\n${label === '.' ? '.' : label}/${x}:\n`; listDir(abs === '/' ? '/' + x : abs + '/' + x, `${label}/${x}`, n.children[x]); }
            };
            targets.forEach((t, idx) => {
                const abs = this.resolve(t), n = this.node(abs);
                if (!n) { err += `ls: cannot access '${t}': No such file or directory\n`; return; }
                if (n.type === 'file') { if (!this.canTraverse(abs)) { err += `ls: cannot access '${t}': Permission denied\n`; return; } res += entryLine(t, n) + '\n'; return; }
                if (targets.length > 1 || o.flags.has('R')) res += (idx ? '\n' : '') + `${t}:\n`;
                listDir(abs, t, n);
            });
            return { out: res, err, code: err ? 2 : 0 };
        },
        cat(a, stdin) { const o = opts(a); let n = 0; return runEach(this, o.pos, stdin, 'cat', t => o.flags.has('n') ? out(lines(t).map(l => `${String(++n).padStart(6)}\t${l}`)) : t); },
        tac(a, stdin) { return runEach(this, a, stdin, 'tac', t => out(lines(t).reverse())); },
        nl(a, stdin) { let n = 0; return runEach(this, a, stdin, 'nl', t => out(lines(t).map(l => l ? `${String(++n).padStart(6)}\t${l}` : ''))); },
        rev(a, stdin) { return runEach(this, a, stdin, 'rev', t => out(lines(t).map(l => [...l].reverse().join('')))); },
        head(a, stdin) { const o = opts(a, { withValue: 'nc', numeric: 'n' }); const n = Number(o.values.n ?? 10); return runEach(this, o.pos, stdin, 'head', t => o.values.c ? t.slice(0, Number(o.values.c)) : out(lines(t).slice(0, n))); },
        tail(a, stdin) {
            const o = opts(a, { withValue: 'nc', numeric: 'n' }); const v = String(o.values.n ?? '10');
            return runEach(this, o.pos, stdin, 'tail', t => { const L = lines(t); if (v.startsWith('+')) return out(L.slice(Number(v.slice(1)) - 1)); return out(L.slice(Math.max(0, L.length - Number(v)))); });
        },
        wc(a, stdin) {
            const o = opts(a); const want = ['l', 'w', 'c', 'm'].filter(f => o.flags.has(f)); const show = want.length ? want : ['l', 'w', 'c'];
            return runEach(this, o.pos, stdin, 'wc', (t, name) => { const v = { l: (t.match(/\n/g) || []).length, w: (t.match(/\S+/g) || []).length, c: byteLen(t), m: [...t].length }; return show.map(k => String(v[k]).padStart(show.length > 1 ? 7 : 0)).join(' ') + (name !== '(stdin)' ? ' ' + name : '') + '\n'; });
        },
        grep(a, stdin) {
            const o = opts(a, { withValue: 'eABC', long: { count: 'c', 'ignore-case': 'i', recursive: 'r', 'invert-match': 'v' } });
            const f = o.flags; const pattern = o.values.e ?? o.pos.shift();
            if (pattern === undefined) throw new Err('Usage: grep [OPTION]... PATTERNS [FILE]...');
            const re = grepRegex(pattern, f);
            let files = o.pos; const recursive = f.has('r') || f.has('R');
            if (recursive && !files.length) files = ['.'];
            const expanded = [];
            let err = '';
            if (recursive) {
                const walk = (abs, label) => {
                    const n = this.node(abs);
                    if (!n) { err += `grep: ${label}: No such file or directory\n`; return; }
                    if (n.type === 'file') { expanded.push(label); return; }
                    if (!this.canTraverse(abs) || !this.perm(n, 4) || !this.perm(n, 1)) { err += `grep: ${label}: Permission denied\n`; return; }
                    for (const k of Object.keys(n.children).sort()) walk(abs === '/' ? '/' + k : abs + '/' + k, label.endsWith('/') ? label + k : label + '/' + k);
                };
                for (const fl of files) walk(this.resolve(fl), fl);
            } else expanded.push(...files);
            const multi = expanded.length > 1 && !f.has('h');
            const ctxA = Number(o.values.A ?? o.values.C ?? 0), ctxB = Number(o.values.B ?? o.values.C ?? 0);
            let res = '', any = false;
            const handle = (text, name) => {
                if (recursive && /[\x00-\x08]/.test(text) && !f.has('a')) { if (lines(text).some(l => { re.lastIndex = 0; return re.test(l); })) { res += `grep: ${name}: binary file matches\n`; any = true; } return; }
                const L = lines(text); let count = 0; const printed = new Set();
                L.forEach((line, i) => {
                    re.lastIndex = 0; let m = re.test(line); if (f.has('v')) m = !m;
                    if (!m) return;
                    count++; any = true;
                    if (f.has('c') || f.has('l') || f.has('q')) return;
                    const prefix = (ln, sep) => (multi ? name + sep : '') + (f.has('n') ? (ln + 1) + sep : '');
                    if (f.has('o') && !f.has('v')) { re.lastIndex = 0; for (const mm of line.matchAll(re)) res += prefix(i, ':') + mm[0] + '\n'; return; }
                    for (let k = Math.max(0, i - ctxB); k < i; k++) if (!printed.has(k)) { printed.add(k); res += prefix(k, '-') + L[k] + '\n'; }
                    if (!printed.has(i)) { printed.add(i); res += prefix(i, ':') + line + '\n'; }
                    for (let k = i + 1; k <= Math.min(L.length - 1, i + ctxA); k++) if (!printed.has(k)) { printed.add(k); res += prefix(k, '-') + L[k] + '\n'; }
                });
                if (f.has('c')) res += (multi ? name + ':' : '') + count + '\n';
                if (f.has('l') && count) res += name + '\n';
            };
            if (!expanded.length) { if (stdin == null) throw new Err('grep: (mô phỏng) cần tên file hoặc dữ liệu qua pipe'); handle(stdin, '(standard input)'); }
            else for (const fl of expanded) { try { handle(this.readFile(fl, 'grep'), fl); } catch (e) { if (e instanceof Err) err += e.message + '\n'; else throw e; } }
            if (f.has('q')) return { code: any ? 0 : 1 };
            return { out: res, err: f.has('s') ? '' : err, code: err ? 2 : any ? 0 : 1 };
        },
        find(a) {
            let i = 0; const roots = [];
            while (i < a.length && !a[i].startsWith('-')) roots.push(a[i++]);
            if (!roots.length) roots.push('.');
            const tests = []; let maxdepth = Infinity, mindepth = 0, exec = null;
            while (i < a.length) {
                const t = a[i++], v = a[i];
                switch (t) {
                    case '-name': case '-iname': { const re = new RegExp('^' + v.replace(/[.+^${}()|\\]/g, '\\$&').replace(/\*/g, '.*').replace(/\?/g, '.') + '$', t === '-iname' ? 'i' : ''); tests.push((n, name) => re.test(name)); i++; break; }
                    case '-path': { const re = new RegExp('^' + v.replace(/[.+^${}()|\\]/g, '\\$&').replace(/\*/g, '.*').replace(/\?/g, '.') + '$'); tests.push((n, name, p) => re.test(p)); i++; break; }
                    case '-type': tests.push(n => (v === 'f' ? n.type === 'file' : v === 'd' ? n.type === 'dir' : false)); i++; break;
                    case '-user': tests.push(n => n.owner === v); i++; break;
                    case '-group': tests.push(n => n.group === v); i++; break;
                    case '-empty': tests.push(n => (n.type === 'dir' ? !Object.keys(n.children).length : n.content.length === 0)); break;
                    case '-readable': tests.push(n => this.perm(n, 4)); break;
                    case '-executable': tests.push(n => this.perm(n, 1)); break;
                    case '-size': {
                        const m = /^([+-]?)(\d+)([ckMG]?)$/.exec(v || ''); if (!m) throw new Err(`find: kích thước không hợp lệ: ${v}`);
                        const unit = { c: 1, k: 1024, M: 1048576, G: 1073741824, '': 512 }[m[3]], want = Number(m[2]);
                        tests.push(n => { if (n.type !== 'file') return false; const units = m[3] === 'c' ? byteLen(n.content) : Math.ceil(byteLen(n.content) / unit); return m[1] === '+' ? units > want : m[1] === '-' ? units < want : units === want; }); i++; break;
                    }
                    case '-perm': {
                        let mode; const sym = { 'u=s': 0o4000, 'g=s': 0o2000, 'u+s': 0o4000, 'g+s': 0o2000, 'o+w': 0o2, 'o=w': 0o2, 'u=x': 0o100 };
                        const raw = v.replace(/^[-/]/, ''); mode = sym[raw] ?? parseInt(raw, 8);
                        if (Number.isNaN(mode)) throw new Err(`find: quyền không hợp lệ: ${v}`);
                        if (v.startsWith('-')) tests.push(n => (n.mode & mode) === mode);
                        else if (v.startsWith('/')) tests.push(n => (n.mode & mode) !== 0);
                        else tests.push(n => (n.mode & 0o7777) === mode);
                        i++; break;
                    }
                    case '-newer': { const ref = this.node(this.resolve(v)); if (!ref) throw new Err(`find: '${v}': No such file or directory`); tests.push(n => n.mtime > ref.mtime); i++; break; }
                    case '-maxdepth': maxdepth = Number(v); i++; break;
                    case '-mindepth': mindepth = Number(v); i++; break;
                    case '-print': break;
                    case '-exec': { const end = a.indexOf(';', i) >= 0 ? a.indexOf(';', i) : a.indexOf('+', i); if (end < 0) throw new Err("find: thiếu tham số cho '-exec' (kết thúc bằng \\; hoặc +)"); exec = { cmd: a.slice(i, end), batch: a[end] === '+' }; i = end + 1; break; }
                    case '-mtime': case '-mmin': i++; break;
                    default: throw new Err(`find: điều kiện chưa được mô phỏng: ${t}`);
                }
            }
            const found = []; let err = '';
            const walk = (abs, label, n, depth) => {
                const name = depth === 0 ? label.split('/').filter(Boolean).pop() || label : abs.split('/').pop();
                if (depth >= mindepth && tests.every(fn => fn(n, name, label))) found.push(label);
                if (n.type !== 'dir' || depth >= maxdepth) return;
                if (!this.perm(n, 4) || !this.perm(n, 1)) { err += `find: '${label}': Permission denied\n`; return; }
                for (const k of Object.keys(n.children).sort()) walk(abs === '/' ? '/' + k : abs + '/' + k, label === '/' ? '/' + k : label + '/' + k, n.children[k], depth + 1);
            };
            for (const r of roots) { const abs = this.resolve(r), n = this.node(abs); if (!n) { err += `find: '${r}': No such file or directory\n`; continue; } walk(abs, r.replace(/(.)\/$/, '$1'), n, 0); }
            if (exec) {
                let res = '';
                const runOne = files => { const args = exec.cmd.flatMap(x => (x === '{}' ? files : [x])); const r = this.exec(args, null); res += r.out || ''; err += r.err || ''; };
                if (exec.batch) { if (found.length) runOne(found); } else found.forEach(f => runOne([f]));
                return { out: res, err, code: err ? 1 : 0 };
            }
            return { out: out(found), err, code: err ? 1 : 0 };
        },
        sort(a, stdin) {
            const o = opts(a, { withValue: 'tk' });
            const all = []; let err = '';
            const r = runEach(this, o.pos, stdin, 'sort', t => { all.push(...lines(t)); return ''; }); err = r.err;
            const key = l => { if (!o.values.k) return l; const k = Number(String(o.values.k).split(',')[0]); const parts = o.values.t ? l.split(o.values.t) : l.trim().split(/\s+/); return parts[k - 1] ?? ''; };
            let res = all.slice();
            if (o.flags.has('n')) res.sort((x, y) => (parseFloat(key(x)) || 0) - (parseFloat(key(y)) || 0) || key(x).localeCompare(key(y)));
            else res.sort((x, y) => { const kx = o.flags.has('f') ? key(x).toLowerCase() : key(x), ky = o.flags.has('f') ? key(y).toLowerCase() : key(y); return kx < ky ? -1 : kx > ky ? 1 : 0; });
            if (o.flags.has('r')) res.reverse();
            if (o.flags.has('u')) res = res.filter((l, i) => i === 0 || l !== res[i - 1]);
            return { out: out(res), err, code: err ? 2 : 0 };
        },
        uniq(a, stdin) {
            const o = opts(a);
            return runEach(this, o.pos.slice(0, 1), stdin, 'uniq', t => {
                const L = lines(t), groups = [];
                for (const l of L) { const last = groups[groups.length - 1]; if (last && (o.flags.has('i') ? last.l.toLowerCase() === l.toLowerCase() : last.l === l)) last.c++; else groups.push({ l, c: 1 }); }
                return out(groups.filter(g => (o.flags.has('u') ? g.c === 1 : o.flags.has('d') ? g.c > 1 : true)).map(g => (o.flags.has('c') ? `${String(g.c).padStart(7)} ${g.l}` : g.l)));
            });
        },
        cut(a, stdin) {
            const o = opts(a, { withValue: 'dfc' });
            if (!o.values.f && !o.values.c) throw new Err('cut: bạn phải chỉ định -f (trường) hoặc -c (ký tự)');
            const d = o.values.d ?? '\t';
            if (d.length !== 1) throw new Err('cut: dấu phân cách phải là một ký tự');
            const ranges = fieldList(o.values.f || o.values.c);
            return runEach(this, o.pos, stdin, 'cut', t => out(lines(t).map(l => {
                if (o.values.c) return [...l].filter((_, i) => inRanges(i + 1, ranges)).join('');
                if (!l.includes(d)) return o.flags.has('s') ? null : l;
                return l.split(d).filter((_, i) => inRanges(i + 1, ranges)).join(d);
            }).filter(x => x !== null)));
        },
        tr(a, stdin) {
            const o = opts(a);
            if (stdin == null) throw new Err('tr: tr chỉ đọc dữ liệu qua pipe hoặc <, ví dụ: cat file | tr a-z A-Z');
            const s1 = expandSet(o.pos[0] ?? ''), s2 = expandSet(o.pos[1] ?? '');
            if (o.flags.has('d')) { const del = new Set(s1); return { out: [...stdin].filter(c => !del.has(c)).join('') }; }
            if (!s2.length && !o.flags.has('s')) throw new Err('tr: thiếu SET2');
            const map = new Map(); s1.forEach((c, i) => map.set(c, s2[Math.min(i, s2.length - 1)] ?? c));
            let res = [...stdin].map(c => map.get(c) ?? c).join('');
            if (o.flags.has('s')) { const sq = new Set(s2.length ? s2 : s1); res = res.replace(/(.)\1+/gs, (m, c) => (sq.has(c) ? c : m)); }
            return { out: res };
        },
        sed(a, stdin) {
            const o = opts(a, { withValue: 'e' });
            const script = o.values.e ?? o.pos.shift();
            if (!script) throw new Err('sed: thiếu script, ví dụ: sed \'s/a/b/g\' file');
            const quiet = o.flags.has('n');
            let m;
            return runEach(this, o.pos, stdin, 'sed', t => {
                const L = lines(t);
                if ((m = /^s(.)(.*?)\1(.*?)\1([gip]*)$/.exec(script))) {
                    const flags = m[4]; let src = m[2];
                    if (!o.flags.has('E') && !o.flags.has('r')) src = src.replace(/\\([+?|(){}])|([+?|(){}])/g, (x, esc, lit) => esc ? esc : '\\' + lit);
                    const re = new RegExp(src, (flags.includes('g') ? 'g' : '') + (flags.includes('i') ? 'i' : ''));
                    const repl = m[3].replace(/\\(\d)/g, '$$$1').replace(/&/g, '$$&');
                    return out(L.map(l => { const n = l.replace(re, repl); return quiet ? (flags.includes('p') && n !== l ? n : null) : n; }).filter(x => x !== null));
                }
                if ((m = /^(\d+)(?:,(\d+|\$))?p$/.exec(script))) { const s = Number(m[1]), e = m[2] === '$' ? L.length : Number(m[2] ?? m[1]); return quiet ? out(L.slice(s - 1, e)) : out(L.flatMap((l, i) => (i + 1 >= s && i + 1 <= e ? [l, l] : [l]))); }
                if ((m = /^\/(.*)\/([dp])$/.exec(script))) { const re = new RegExp(m[1]); return out(L.flatMap(l => (m[2] === 'd' ? (re.test(l) ? [] : [l]) : re.test(l) ? (quiet ? [l] : [l, l]) : quiet ? [] : [l]))); }
                if ((m = /^(\d+)(?:,(\d+|\$))?d$/.exec(script))) { const s = Number(m[1]), e = m[2] === '$' ? L.length : Number(m[2] ?? m[1]); return out(L.filter((_, i) => i + 1 < s || i + 1 > e)); }
                throw new Err("sed (mô phỏng): chỉ hỗ trợ 's/a/b/[g]', 'N,Mp', 'Nd', '/regex/d', '/regex/p'");
            });
        },
        awk(a, stdin) {
            const o = opts(a, { withValue: 'F' });
            const prog = o.pos.shift();
            if (!prog) throw new Err("awk: thiếu chương trình, ví dụ: awk '{print $1}' file");
            const sep = o.values.F;
            const split = l => (sep ? l.split(sep === '\\t' ? '\t' : sep) : l.trim() ? l.trim().split(/\s+/) : []);
            // Parse: [BEGIN{...}] [PATTERN] {ACTION} [END{ACTION}]
            const m = /^\s*(?:BEGIN\s*\{([^}]*)\}\s*)?([^{]*?)\s*(?:\{([^}]*)\})?\s*(?:END\s*\{([^}]*)\})?\s*$/.exec(prog);
            if (!m) throw new Err('awk (mô phỏng): cú pháp chưa hỗ trợ');
            const [, beginAct, pattern, action, endAct] = m;
            const vars = {}; let res = '';
            const val = (tok, f, nr) => {
                tok = tok.trim();
                if (/^".*"$/.test(tok)) return tok.slice(1, -1).replace(/\\t/g, '\t').replace(/\\n/g, '\n');
                if (/^-?\d+(\.\d+)?$/.test(tok)) return Number(tok);
                if (tok === 'NR') return nr; if (tok === 'NF') return f.length;
                if (tok === '$0') return f.line;
                if (tok === '$NF') return f[f.length - 1] ?? '';
                const fm = /^\$(\d+)$/.exec(tok); if (fm) return f[Number(fm[1]) - 1] ?? '';
                const lm = /^length\((.*)\)$/.exec(tok); if (lm) return String(val(lm[1] || '$0', f, nr)).length;
                const tl = /^(toupper|tolower)\((.*)\)$/.exec(tok); if (tl) { const s = String(val(tl[2], f, nr)); return tl[1] === 'toupper' ? s.toUpperCase() : s.toLowerCase(); }
                if (/^[A-Za-z_]\w*$/.test(tok)) return vars[tok] ?? '';
                const ar = /^(.+?)\s*([+\-*/%])\s*(.+)$/.exec(tok); if (ar) { const x = Number(val(ar[1], f, nr)) || 0, y = Number(val(ar[3], f, nr)) || 0; return { '+': x + y, '-': x - y, '*': x * y, '/': x / y, '%': x % y }[ar[2]]; }
                throw new Err(`awk (mô phỏng): chưa hiểu biểu thức "${tok}"`);
            };
            const cond = (p, f, nr) => {
                p = p.trim(); if (!p) return true;
                const parts = p.split(/\s*&&\s*/); if (parts.length > 1) return parts.every(x => cond(x, f, nr));
                const ors = p.split(/\s*\|\|\s*/); if (ors.length > 1) return ors.some(x => cond(x, f, nr));
                if (p.startsWith('!')) return !cond(p.slice(1), f, nr);
                let mm;
                if ((mm = /^\/(.*)\/$/.exec(p))) return new RegExp(mm[1]).test(f.line);
                if ((mm = /^(.+?)\s*(!?~)\s*\/(.*)\/$/.exec(p))) { const r = new RegExp(mm[3]).test(String(val(mm[1], f, nr))); return mm[2] === '~' ? r : !r; }
                if ((mm = /^(.+?)\s*(==|!=|>=|<=|>|<)\s*(.+)$/.exec(p))) {
                    let x = val(mm[1], f, nr), y = val(mm[3], f, nr);
                    const num = v => typeof v === 'number' || (/^\s*-?\d+(\.\d+)?\s*$/.test(String(v)));
                    if (num(x) && num(y)) { x = Number(x); y = Number(y); } else { x = String(x); y = String(y); }
                    return { '==': x === y, '!=': x !== y, '>=': x >= y, '<=': x <= y, '>': x > y, '<': x < y }[mm[2]];
                }
                return Boolean(val(p, f, nr));
            };
            const doAction = (act, f, nr) => {
                for (let stmt of act.split(';')) {
                    stmt = stmt.trim(); if (!stmt) continue; let mm;
                    if (stmt === 'print') { res += f.line + '\n'; continue; }
                    if ((mm = /^print\s+(.*)$/.exec(stmt))) { const items = []; let cur2 = '', q = false; for (const ch of mm[1]) { if (ch === '"') q = !q; if (ch === ',' && !q) { items.push(cur2); cur2 = ''; } else cur2 += ch; } items.push(cur2); res += items.map(it => { const toks = it.trim().match(/"[^"]*"|\S+/g) || []; return toks.map(tk => val(tk, f, nr)).join(''); }).join(' ') + '\n'; continue; }
                    if ((mm = /^printf\s+"([^"]*)"\s*(?:,(.*))?$/.exec(stmt))) { const vals = (mm[2] || '').split(',').filter(x => x.trim()).map(x => val(x, f, nr)); let k = 0; res += mm[1].replace(/%-?\d*(\.\d+)?[sdf]/g, spec => { const v = vals[k++]; return spec.endsWith('f') ? Number(v).toFixed(spec.match(/\.(\d+)/)?.[1] ?? 6) : String(v ?? ''); }).replace(/\\n/g, '\n').replace(/\\t/g, '\t'); continue; }
                    if ((mm = /^([A-Za-z_]\w*)(\[[^\]]+\])?\s*(\+\+|--|\+=|-=|=)\s*(.*)$/.exec(stmt))) {
                        const key = mm[2] ? mm[1] + '[' + val(mm[2].slice(1, -1), f, nr) + ']' : mm[1];
                        const cur0 = Number(vars[key]) || 0, rhs = mm[4] ? val(mm[4], f, nr) : 0;
                        vars[key] = mm[3] === '++' ? cur0 + 1 : mm[3] === '--' ? cur0 - 1 : mm[3] === '+=' ? cur0 + (Number(rhs) || 0) : mm[3] === '-=' ? cur0 - (Number(rhs) || 0) : rhs;
                        continue;
                    }
                    throw new Err(`awk (mô phỏng): chưa hỗ trợ câu lệnh "${stmt}" — hỗ trợ print, printf, biến +=, ++`);
                }
            };
            const empty = Object.assign([], { line: '' });
            if (beginAct) doAction(beginAct, empty, 0);
            let nr = 0;
            if (pattern || action !== undefined) {
                const r = runEach(this, o.pos, stdin, 'awk', t => { for (const l of lines(t)) { nr++; const f = Object.assign(split(l), { line: l }); if (cond(pattern || '', f, nr)) doAction(action ?? 'print', f, nr); } return ''; });
                if (r.err) return { out: res, err: r.err, code: 2 };
            }
            if (endAct) { const f = Object.assign([], { line: '' }); doAction(endAct, f, nr); }
            return { out: res };
        },
        base64(a, stdin) {
            const o = opts(a);
            return runEach(this, o.pos, stdin, 'base64', t => {
                if (o.flags.has('d')) { try { return atob(t.replace(/\s+/g, '')); } catch { throw new Err('base64: invalid input'); } }
                return btoa(Array.from(enc.encode(t), b => String.fromCharCode(b)).join('')).replace(/(.{76})/g, '$1\n') + '\n';
            });
        },
        strings(a, stdin) { const o = opts(a, { withValue: 'n' }); const min = Number(o.values.n ?? 4); return runEach(this, o.pos, stdin, 'strings', t => { const res = []; let cur = ''; for (const ch of t) { const c = ch.charCodeAt(0); if (c >= 32 && c < 127) cur += ch; else { if (cur.length >= min) res.push(cur); cur = ''; } } if (cur.length >= min) res.push(cur); return out(res); }); },
        file(a) {
            if (!a.length) throw new Err('Usage: file FILE...');
            return { out: a.map(p => {
                const abs = this.resolve(p), n = this.node(abs);
                if (!n) return `${p}: cannot open '${p}' (No such file or directory)`;
                if (n.type === 'dir') return `${p}: directory`;
                if (!this.perm(n, 4)) return `${p}: regular file, no read permission`;
                const c = n.content;
                if (!c.length) return `${p}: empty`;
                if (c.startsWith('\x7fELF')) return `${p}: ELF 64-bit LSB pie executable, x86-64${n.mode & 0o4000 ? ', setuid' : ''}`;
                if (c.startsWith('#!')) return `${p}: ${c.slice(2, c.indexOf('\n')).trim().split('/').pop()} script, ASCII text executable`;
                if (/[\x00-\x08\x0e-\x1f\x7f-\xff]/.test(c)) return `${p}: data`;
                if (/^[A-Za-z0-9+/=\n]+$/.test(c) && c.length > 16 && c.trim().length % 4 === 0) return `${p}: ASCII text (có thể là Base64)`;
                if (/^[\x00-\x7f]*$/.test(c)) return `${p}: ASCII text`;
                return `${p}: Unicode text, UTF-8 text`;
            }).join('\n') + '\n' };
        },
        xxd(a, stdin) {
            const o = opts(a);
            return runEach(this, o.pos, stdin, 'xxd', t => {
                if (o.flags.has('r')) { const hex = o.flags.has('p') ? t.replace(/\s+/g, '') : lines(t).map(l => l.replace(/^[0-9a-f]+:\s*/i, '').split('  ')[0].replace(/\s+/g, '')).join(''); return hex.match(/../g)?.map(h => String.fromCharCode(parseInt(h, 16))).join('') ?? ''; }
                const bytes = Array.from(t, ch => ch.charCodeAt(0) & 0xff);
                if (o.flags.has('p')) return (bytes.map(b => b.toString(16).padStart(2, '0')).join('').match(/.{1,60}/g) || []).join('\n') + '\n';
                const res = [];
                for (let i = 0; i < bytes.length && i < 4096; i += 16) { const ch = bytes.slice(i, i + 16); const hx = ch.map(b => b.toString(16).padStart(2, '0')).join('').replace(/(.{4})/g, '$1 ').trim(); res.push(`${i.toString(16).padStart(8, '0')}: ${hx.padEnd(39)}  ${ch.map(b => (b >= 32 && b < 127 ? String.fromCharCode(b) : '.')).join('')}`); }
                return out(res);
            });
        },
        tee(a, stdin) { const o = opts(a); for (const f of o.pos) this.writeFile(f, stdin ?? '', o.flags.has('a'), 'tee'); return { out: stdin ?? '' }; },
        touch(a) { for (const f of a) { const n = this.node(this.resolve(f)); if (n) n.mtime = '2026-11-28 12:00'; else this.writeFile(f, '', false, 'touch'); } return {}; },
        mkdir(a) {
            const o = opts(a);
            for (const p of o.pos) {
                const abs = this.resolve(p); const parts = abs.split('/').filter(Boolean); let cur = this.fs.root, path = '';
                for (let i = 0; i < parts.length; i++) {
                    path += '/' + parts[i]; const next = cur.children[parts[i]];
                    if (next) { if (next.type !== 'dir') throw new Err(`mkdir: cannot create directory '${p}': File exists`); if (i === parts.length - 1 && !o.flags.has('p')) throw new Err(`mkdir: cannot create directory '${p}': File exists`); cur = next; continue; }
                    if (i < parts.length - 1 && !o.flags.has('p')) throw new Err(`mkdir: cannot create directory '${p}': No such file or directory`);
                    if (!this.perm(cur, 2)) throw new Err(`mkdir: cannot create directory '${p}': Permission denied`);
                    cur.children[parts[i]] = dir(USER, USER, 0o755); cur = cur.children[parts[i]];
                }
            }
            return {};
        },
        rm(a) {
            const o = opts(a); let err = '';
            for (const p of o.pos) {
                const abs = this.resolve(p), n = this.node(abs);
                if (abs === '/' || abs === HOME) { err += `rm: từ chối xoá '${p}' (Playground bảo vệ bạn khỏi thảm hoạ 😅)\n`; continue; }
                if (!n) { if (!o.flags.has('f')) err += `rm: cannot remove '${p}': No such file or directory\n`; continue; }
                if (n.type === 'dir' && !o.flags.has('r') && !o.flags.has('R')) { err += `rm: cannot remove '${p}': Is a directory\n`; continue; }
                const parent = this.node(abs.slice(0, abs.lastIndexOf('/')) || '/');
                if (!this.perm(parent, 2) || (parent.mode & 0o1000 && n.owner !== USER)) { err += `rm: cannot remove '${p}': Permission denied\n`; continue; }
                delete parent.children[abs.slice(abs.lastIndexOf('/') + 1)];
            }
            return { err, code: err ? 1 : 0 };
        },
        cp(a) {
            const o = opts(a); if (o.pos.length < 2) throw new Err('cp: thiếu đích');
            const dest = o.pos.pop(), destNode = this.node(this.resolve(dest));
            for (const src of o.pos) {
                const s = this.node(this.resolve(src)); if (!s) throw new Err(`cp: cannot stat '${src}': No such file or directory`);
                if (s.type === 'dir' && !o.flags.has('r') && !o.flags.has('R') && !o.flags.has('a')) throw new Err(`cp: -r not specified; omitting directory '${src}'`);
                if (s.type === 'file' && !this.perm(s, 4)) throw new Err(`cp: cannot open '${src}' for reading: Permission denied`);
                const target = destNode && destNode.type === 'dir' ? `${dest.replace(/\/$/, '')}/${src.replace(/\/$/, '').split('/').pop()}` : dest;
                if (s.type === 'file') this.writeFile(target, s.content, false, 'cp');
                else { const clone = JSON.parse(JSON.stringify(s)); const abs = this.resolve(target); const parent = this.node(abs.slice(0, abs.lastIndexOf('/')) || '/'); if (!parent || !this.perm(parent, 2)) throw new Err(`cp: cannot create directory '${target}': Permission denied`); parent.children[abs.slice(abs.lastIndexOf('/') + 1)] = clone; }
            }
            return {};
        },
        mv(a) {
            if (a.length < 2) throw new Err('mv: thiếu đích');
            const [src, dest] = a, sabs = this.resolve(src), s = this.node(sabs);
            if (!s) throw new Err(`mv: cannot stat '${src}': No such file or directory`);
            const sp = this.node(sabs.slice(0, sabs.lastIndexOf('/')) || '/');
            if (!this.perm(sp, 2)) throw new Err(`mv: cannot move '${src}': Permission denied`);
            const dn = this.node(this.resolve(dest)); const dabs = this.resolve(dn && dn.type === 'dir' ? dest + '/' + sabs.split('/').pop() : dest);
            const dp = this.node(dabs.slice(0, dabs.lastIndexOf('/')) || '/');
            if (!dp || dp.type !== 'dir') throw new Err(`mv: cannot move '${src}' to '${dest}': No such file or directory`);
            if (!this.perm(dp, 2)) throw new Err(`mv: cannot move '${src}' to '${dest}': Permission denied`);
            delete sp.children[sabs.split('/').pop()]; dp.children[dabs.split('/').pop()] = s;
            return {};
        },
        chmod(a) {
            const o = opts(a.filter(x => !/^[ugoa]*[+-=][rwxst]+$/.test(x) || x.startsWith('-') && /^-[rwx]+$/.test(x) === false));
            const modeArg = a.find(x => /^[0-7]{3,4}$/.test(x) || /^[ugoa]*[+-=][rwxst]+$/.test(x));
            if (!modeArg) throw new Err('chmod: thiếu MODE, ví dụ chmod 755 file hoặc chmod u+x file');
            for (const f of a.filter(x => x !== modeArg && !x.startsWith('-'))) {
                const n = this.node(this.resolve(f)); if (!n) throw new Err(`chmod: cannot access '${f}': No such file or directory`);
                if (n.owner !== USER) throw new Err(`chmod: changing permissions of '${f}': Operation not permitted`);
                if (/^[0-7]+$/.test(modeArg)) n.mode = parseInt(modeArg, 8);
                else { const m = /^([ugoa]*)([+-=])([rwxst]+)$/.exec(modeArg); const who = m[1] || 'a'; let bits = 0; for (const w of who.replace('a', 'ugo')) for (const p of m[3]) bits |= ({ u: { r: 0o400, w: 0o200, x: 0o100, s: 0o4000 }, g: { r: 0o40, w: 0o20, x: 0o10, s: 0o2000 }, o: { r: 0o4, w: 0o2, x: 0o1, t: 0o1000 } }[w][p] || 0); n.mode = m[2] === '+' ? n.mode | bits : m[2] === '-' ? n.mode & ~bits : bits; }
            }
            void o; return {};
        },
        stat(a) { return { out: a.map(f => { const abs = this.resolve(f), n = this.node(abs); if (!n) throw new Err(`stat: cannot statx '${f}': No such file or directory`); return `  File: ${f}\n  Size: ${sizeOf(n)}\t${n.type === 'dir' ? 'directory' : 'regular file'}\nAccess: (${(n.mode & 0o7777).toString(8).padStart(4, '0')}/${modeStr(n)})  Uid: ${n.owner}  Gid: ${n.group}\nModify: ${n.mtime}:00 +0700`; }).join('\n') + '\n' }; },
        du(a) { const o = opts(a); const total = n => n.type === 'file' ? sizeOf(n) : Object.values(n.children).reduce((s, c) => s + total(c), 4096); return { out: (o.pos.length ? o.pos : ['.']).map(p => { const n = this.node(this.resolve(p)); if (!n) throw new Err(`du: cannot access '${p}': No such file or directory`); const b = total(n); return `${o.flags.has('h') ? human(b) : Math.ceil(b / 1024)}\t${p}`; }).join('\n') + '\n' }; },
        md5sum(a, stdin) { return runEach(this, a, stdin, 'md5sum', (t, n) => `${global.Hash.md5(Uint8Array.from(t, c => c.charCodeAt(0) & 0xff))}  ${n === '(stdin)' ? '-' : n}\n`); },
        sha256sum(a, stdin) { return runEach(this, a, stdin, 'sha256sum', (t, n) => `${global.Hash.sha256(Uint8Array.from(t, c => c.charCodeAt(0) & 0xff))}  ${n === '(stdin)' ? '-' : n}\n`); },
        diff(a) {
            if (a.length < 2) throw new Err('diff: cần hai file');
            const x = lines(this.readFile(a[0], 'diff')), y = lines(this.readFile(a[1], 'diff'));
            const res = []; const max = Math.max(x.length, y.length);
            for (let i = 0; i < max; i++) if (x[i] !== y[i]) { if (x[i] !== undefined && y[i] !== undefined) res.push(`${i + 1}c${i + 1}`, `< ${x[i]}`, '---', `> ${y[i]}`); else if (x[i] !== undefined) res.push(`${i + 1}d${y.length}`, `< ${x[i]}`); else res.push(`${x.length}a${i + 1}`, `> ${y[i]}`); }
            return { out: out(res), code: res.length ? 1 : 0 };
        }
    };

    global.Playground = { missions, buildMission, Shell, commandNames: Object.keys(Commands) };
})(window);
