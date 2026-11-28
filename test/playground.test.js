// Solves every Linux Playground mission with real shell commands through the simulated shell.
'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const ctx = { window: {}, TextEncoder, TextDecoder, atob, btoa, console };
ctx.window = ctx;
for (const f of ['hash.js', 'shell.js']) vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../public/js', f), 'utf8'), ctx);
const PG = ctx.Playground;

function session(id) {
    const m = PG.missions.find(x => x.id === id);
    const sh = new PG.Shell(PG.buildMission(m));
    return { m, sh, run: line => sh.run(line) };
}
const accepts = (m, v) => m.answer.map(a => a.trim().toLowerCase()).includes(String(v).trim().toLowerCase());

const solutions = {
    l00: s => s.run('cat readme.txt').out.match(/flag\{[^}]+\}/)[0],
    l01: s => { s.run('cd inhere'); assert.ok(!s.run('ls').out.includes('.hidden')); assert.ok(s.run('ls -la').out.includes('.hidden')); return s.run('cat .hidden').out.trim(); },
    l02: s => { const a = s.run('cat ./-').out.split(': ')[1].trim(); const b = s.run('cat "spaces in this filename"').out.split(': ')[1].trim(); return a + b; },
    l03: s => { const r = s.run('find maze -type f -size 1033c').out.trim().split('\n'); assert.equal(r.length, 1); return s.run(`cat ${r[0]}`).out.split('\n')[0]; },
    l04: s => {
        const noisy = s.run('find / -user bandit7 -group bandit6 -size 33c');
        assert.match(noisy.err, /Permission denied/);
        const r = s.run('find / -user bandit7 -group bandit6 -size 33c 2>/dev/null');
        assert.equal(r.err, ''); const files = r.out.trim().split('\n'); assert.equal(files.length, 1);
        return s.run(`cat ${files[0]}`).out.match(/flag\{[^}]+\}/)[0];
    },
    l05: s => { assert.match(s.run('wc -l data.txt').out, /^3001 data.txt/); return s.run('grep millionth data.txt').out.split('\t')[1].trim(); },
    l06: s => { const r = s.run('sort data.txt | uniq -u').out.trim().split('\n'); assert.equal(r.length, 1); return r[0]; },
    l07: s => { assert.match(s.run('file data.bin').out, /data$/m); return s.run('strings data.bin | grep ===').out.match(/flag\{[^}]+\}/)[0]; },
    l08: s => s.run('base64 -d data.txt').out.match(/flag\{[^}]+\}/)[0],
    l09: s => s.run("cat data.txt | tr 'A-Za-z' 'N-ZA-Mn-za-m'").out.match(/flag\{[^}]+\}/)[0],
    l10: s => s.run('grep /admin /var/log/nginx/access.log | cut -d" " -f1 | sort | uniq -c | sort -nr | head -1').out.trim().split(/\s+/)[1],
    l11: s => {
        const r = s.run('find / -perm -4000 -type f 2>/dev/null').out.trim().split('\n');
        const std = ['/usr/bin/passwd', '/usr/bin/sudo', '/usr/bin/su', '/usr/bin/mount'];
        const odd = r.filter(x => !std.includes(x)); assert.equal(odd.length, 1);
        assert.match(s.run(`ls -l ${odd[0]}`).out, /^-rwsr-xr-x/);
        return odd[0];
    },
    l12: s => {
        const cron = s.run('cat /etc/cron.d/sync-report').out; const script = cron.match(/\/opt\/scripts\/\S+/)[0];
        const dest = s.run(`cat ${script}`).out.match(/cp \S+ (\S+)/)[1];
        assert.match(s.run('cat /root/report.txt').err, /Permission denied/);
        return s.run(`cat ${dest}`).out.match(/flag\{[^}]+\}/)[0];
    },
    l13: s => s.run("tail -n +2 orders.csv | awk -F, '$3 == \"paid\" {s += $4} END {print s}'").out.trim()
};

test('every mission is solvable with the hinted commands', () => {
    assert.equal(PG.missions.length, Object.keys(solutions).length);
    for (const m of PG.missions) {
        const s = session(m.id);
        const answer = solutions[m.id](s);
        assert.ok(accepts(s.m, answer), `${m.id}: got "${answer}", expected ${s.m.answer}`);
    }
});

test('shell basics: pipes, redirects, globbing, quoting, permissions', () => {
    const s = session('l00');
    assert.equal(s.run('pwd').out, '/home/ctf\n');
    assert.equal(s.run('echo "a b"  c | tr a-z A-Z').out, 'A B C\n');
    assert.equal(s.run("echo '$HOME' $HOME").out, '$HOME /home/ctf\n');
    s.run('echo one > t.txt; echo two >> t.txt');
    assert.equal(s.run('cat t.txt | wc -l').out.trim(), '2');
    assert.equal(s.run('ls *.txt').out.trim().split(/\s+/).sort().join(','), 'readme.txt,t.txt');
    assert.match(s.run('cat /etc/shadow').err, /Permission denied/);
    assert.match(s.run('cd /root').err, /Permission denied/);
    assert.equal(s.run('cat /etc/shadow 2>/dev/null').err, '');
    assert.equal(s.run('false && echo yes || echo no').out, 'no\n');
    assert.equal(s.run('echo $?').out, '0\n');
    assert.equal(s.run('seq 1 5 | awk \'{s += $1} END {print s}\'').out, '15\n');
    assert.equal(s.run("echo 'cat cat dog' | sed 's/cat/fox/'").out, 'fox cat dog\n');
    assert.equal(s.run("echo 'a,b,c,d' | awk -F, '{print $NF}'").out, 'd\n');
    assert.equal(s.run('echo an:x:1000:1000::/home/an:/bin/bash | cut -d: -f6').out, '/home/an\n');
    assert.equal(s.run("printf 'apple\\nbanana\\napple\\ncherry\\nbanana\\napple\\n' | sort | uniq -c | sort -nr | head -1").out.trim(), '3 apple');
    assert.equal(s.run('mkdir -p a/b/c && cd a/b/c && pwd').out, '/home/ctf/a/b/c\n');
    assert.match(s.run('nosuchcmd').err, /command not found/);
    assert.match(s.run('rm -rf /').err, /từ chối/);
    s.run('touch run.sh; chmod 750 run.sh');
    assert.match(s.run('ls -l run.sh').out, /^-rwxr-x---/);
    s.run('cd ~');
    assert.ok(s.sh.complete('ca').includes('cat'));
    assert.ok(s.sh.complete('cat rea').includes('readme.txt'));
});
