// Content integrity tests: run with `npm test` (builds first).
'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { hash } = require('../build');

const root = path.join(__dirname, '..');
const ctx = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(root, 'dist/js/data.js'), 'utf8'), ctx);
const A = ctx.window.ACADEMY;
const lessons = A.tracks.flatMap(t => t.lessons);
const byId = Object.fromEntries(lessons.map(l => [l.id, l]));

// Independently computed answers (see the solution of each exercise).
const expected = {
    'ctf-la-gi': 'flag{hello_ctf_world}', 'moi-truong': 'file', 'linux-co-ban': 'uniq -c', 'he-dem-ma-hoa': 'flag{hex_is_easy}',
    'base64-binary': 'flag{layered_encoding}', 'mang-can-ban': '22', 'python-ctf': '9', 'phuong-phap': 'kiểm chứng nhỏ',
    'co-dien': 'flag{caesar_salad}', vigenere: 'flag{vigenere_is_poly}', xor: 'flag{xor_single_byte}', 'xor-lap': 'flag{repeating_key_xor}',
    hash: 'monkey', 'so-hoc-modulo': '2753', rsa: '42', 'aes-che-do': '12', 'rsa-nang-cao': '42',
    'dinh-dang-file': 'png', metadata: 'hunter2', steganography: 'A', 'mang-pcap': 'S3cur3Pass!', log: '203.0.113.50', 'bo-nho': '3390', 'o-dia': '1048576',
    'web-hoat-dong': 'Secure', 'devtools-burp': 'flag{url}', 'owasp-top10': 'Broken Access Control', 'access-control': 'IDOR', injection: 'statement',
    'xss-csp': 'Content-Security-Policy', 'jwt-token': 'editor', 'ssrf-file': '169.254.169.254', 'web-ctf-methodology': 'render_template_string',
    'bien-dich': 's3cr3t_k3y', assembly: '31', ghidra: 'r3v3rs3', gdb: 'x/8gx $rsp', bytecode: 'jadx', 'reverse-nang-cao': 'upx -d',
    'bo-nho-tien-trinh': 'heap', 'loi-bo-nho': 'UAF', 'co-che-bao-ve': 'canary', 'cong-cu-pwn': 'u64', 'pwn-nang-cao': 'AFL++',
    'osint-co-ban': 'Machine', 'tim-kiem-nang-cao': 'filetype:pdf', 'anh-dinh-vi': '21.0283', 'dau-vet-ky-thuat': 'TXT',
    'ma-hoa-la': 'CTF ROCKS', 'qr-barcode': '29', esolang: 'CD', scripting: '234168', 'git-jail': 'git reflog',
    'ai-security': '1.2', 'iot-firmware': 'squashfs', 'malware-analysis': 'YARA', 'blockchain-mobile': 'Ethernaut',
    // Linux track: one entry per exercise, in order.
    'linux-terminal': ['/etc', '/home/an/docs', 'pwd'],
    'linux-file': ['cat ./-secret', '2', 'cp -r src backup'],
    'linux-xem-tim': ['-c', 'find . -type f -size 1033c', '-f'],
    'linux-quyen': ['750', 'rw-r-----', '750', '1001'],
    'linux-nen-goi': ['tar xzf archive.tar.gz', 't', 'bzip2 -d data'],
    'linux-pipe': ['3 apple', '/home/an', 'HELLO WORLD', 'sort data.txt | uniq -u'],
    'linux-sed-awk': ['fox cat dog', '18', 'd', 'abc123'],
    'linux-tien-trinh': ['9', '4', 'journalctl -u nginx -f'],
    'linux-mang': ['ss -tulpn', 'ssh-keygen -t ed25519', 'scp user@server:/var/log/app.log .'],
    'linux-bash-script': ['16', '$#', '10', '1'],
    'linux-nang-cao': ['PATH', '2', '+'],
    'linux-bao-mat': ['-perm -4000', 'PasswordAuthentication no', 'backup2'],
    'linux-ctf': ["tr 'A-Za-z' 'N-ZA-Mn-za-m'", 'xxd -r', 'openssl s_client -connect localhost:30001']
};

test('every lesson has a body, a valid quiz and at least one exercise', () => {
    assert.ok(A.tracks.length >= 9);
    for (const l of lessons) {
        assert.ok(l.body.length > 400, `${l.id}: body too short`);
        assert.ok(l.quiz.length >= 1, `${l.id}: no quiz`);
        for (const q of l.quiz) assert.ok(q.answer >= 0 && q.answer < q.options.length, `${l.id}: bad quiz answer`);
        assert.ok(l.exercises.length >= 1, `${l.id}: no exercise`);
        for (const ex of l.exercises) { assert.ok(ex.answerHashes.length, `${l.id}: exercise without answer`); assert.ok(!/^answer:/m.test(ex.prompt), `${l.id}: answer leaked into prompt`); assert.ok(ex.solution, `${l.id}: exercise without solution`); }
    }
});

test('exercise answers match independently computed values', () => {
    assert.equal(JSON.stringify(Object.keys(expected).sort()), JSON.stringify(lessons.map(l => l.id).sort()));
    for (const [id, answer] of Object.entries(expected)) {
        const answers = Array.isArray(answer) ? answer : [answer];
        assert.equal(answers.length, byId[id].exercises.length, `${id}: expected ${byId[id].exercises.length} answers`);
        answers.forEach((a, i) => {
            assert.ok(byId[id].exercises[i].answerHashes.includes(hash(a)), `${id}#${i + 1}: "${a}" not accepted`);
            assert.ok(!byId[id].exercises[i].answerHashes.includes(hash('wrong-' + a)), `${id}#${i + 1}: accepts wrong answer`);
        });
    }
});

test('answers are case- and whitespace-insensitive like the browser check', () => {
    assert.ok(byId.xor.exercises[0].answerHashes.includes(hash('  FLAG{xor_single_byte}  ')));
});

test('stages cover every lesson exactly once', () => {
    const ids = A.stages.flatMap(s => s.lessons);
    assert.equal(ids.length, lessons.length);
    assert.equal(new Set(ids).size, lessons.length);
});

test('content has no raw HTML script tags and only http(s) links', () => {
    for (const l of lessons) {
        const all = [l.body, l.practice, ...l.exercises.flatMap(x => [x.prompt, x.solution])].join('\n');
        const prose = all.replace(/```[\s\S]*?```/g, '').replace(/`[^`]*`/g, '');
        assert.ok(!/<script/i.test(prose), `${l.id}: raw script tag outside code`);
        for (const m of all.matchAll(/\]\(([^)]+)\)/g)) assert.match(m[1], /^(https?:\/\/|#\/)/, `${l.id}: link ${m[1]}`);
    }
});

test('index.html references versioned assets that exist', () => {
    const html = fs.readFileSync(path.join(root, 'dist/index.html'), 'utf8');
    assert.ok(!html.includes('__V__'));
    for (const m of html.matchAll(/(?:src|href)="\/([^"?]+)(?:\?v=[0-9a-f]{12})?"/g)) assert.ok(fs.existsSync(path.join(root, 'dist', m[1])), m[1]);
});
