#!/usr/bin/env node
// Builds public/data.js from content/*.md.
// Content format (see content/README.md):
//   @track id / @title / @icon / @color / @summary  — track header
//   === lesson-id | Title | level(1-3) | minutes      — lesson start
//   --- quiz | --- exercise | --- practice            — lesson sections
// Exercise answers are stored only as SHA-256 hashes of the normalized answer.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const root = __dirname;
const contentDir = path.join(root, 'content');
const publicDir = path.join(root, 'public');
const dist = path.join(root, 'dist');
const normalize = s => String(s).trim().toLowerCase().replace(/\s+/g, ' ');
const hash = s => crypto.createHash('sha256').update(normalize(s), 'utf8').digest('hex');

function fail(file, line, msg) { throw new Error(`${path.basename(file)}:${line}: ${msg}`); }

function parseQuiz(lines, file, start) {
    const items = [];
    let cur = null;
    lines.forEach((raw, i) => {
        const line = raw.trimEnd();
        if (!line.trim()) return;
        if (line.startsWith('? ')) { cur = { q: line.slice(2).trim(), options: [], answer: -1, explain: '' }; items.push(cur); return; }
        if (!cur) fail(file, start + i, 'quiz content before "? question"');
        if (line.startsWith('+ ') || line.startsWith('- ')) {
            if (line[0] === '+') { if (cur.answer !== -1) fail(file, start + i, 'two correct options'); cur.answer = cur.options.length; }
            cur.options.push(line.slice(2).trim());
        } else if (line.startsWith('> ')) cur.explain += (cur.explain ? ' ' : '') + line.slice(2).trim();
        else fail(file, start + i, `unexpected quiz line: ${line}`);
    });
    for (const q of items) if (q.answer < 0 || q.options.length < 2) fail(file, start, `quiz "${q.q}" needs >=2 options and one "+" answer`);
    return items;
}

function parseExercise(lines, file, start) {
    const ex = { prompt: '', answers: [], hint: '', solution: '' };
    let mode = 'prompt';
    const prompt = [], solution = [];
    lines.forEach((line, i) => {
        if (mode === 'solution') { solution.push(line); return; }
        let m;
        if ((m = line.match(/^answer:\s*(.+)$/))) { ex.answers = m[1].split('||').map(s => s.trim()).filter(Boolean); mode = 'keys'; }
        else if ((m = line.match(/^hint:\s*(.+)$/))) { ex.hint = m[1].trim(); mode = 'keys'; }
        else if (/^solution:\s*$/.test(line)) mode = 'solution';
        else if (mode === 'prompt') prompt.push(line);
        else if (line.trim()) fail(file, start + i, `unexpected exercise line: ${line}`);
    });
    if (!ex.answers.length) fail(file, start, 'exercise needs "answer:"');
    ex.prompt = prompt.join('\n').trim();
    ex.solution = solution.join('\n').trim();
    return { prompt: ex.prompt, hint: ex.hint, solution: ex.solution, answerHashes: ex.answers.map(hash) };
}

function parseFile(file) {
    const lines = fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n').split('\n');
    const meta = {}, lessons = [];
    let lesson = null, section = 'body', buf = [], bufStart = 0;
    const flush = () => {
        if (!lesson) return;
        if (section === 'body') lesson.body = buf.join('\n').trim();
        else if (section === 'quiz') lesson.quiz = parseQuiz(buf, file, bufStart);
        else if (section === 'exercise') lesson.exercises.push(parseExercise(buf, file, bufStart));
        else if (section === 'practice') lesson.practice = buf.join('\n').trim();
        buf = [];
    };
    lines.forEach((line, i) => {
        let m;
        if (!lesson && (m = line.match(/^@(\w+)\s+(.+)$/))) { meta[m[1]] = m[2].trim(); return; }
        if ((m = line.match(/^===\s*(.+)$/))) {
            flush();
            const [id, title, level, minutes] = m[1].split('|').map(s => s.trim());
            if (!/^[a-z0-9-]+$/.test(id || '')) fail(file, i + 1, `bad lesson id "${id}"`);
            lesson = { id, title, level: Number(level || 1), minutes: Number(minutes || 15), body: '', quiz: [], exercises: [], practice: '' };
            if (!title || ![1, 2, 3].includes(lesson.level)) fail(file, i + 1, 'lesson needs title and level 1-3');
            lessons.push(lesson); section = 'body'; bufStart = i + 2; return;
        }
        if (lesson && (m = line.match(/^---\s*(quiz|exercise|practice)\s*$/))) { flush(); section = m[1]; bufStart = i + 2; return; }
        if (lesson) buf.push(line);
    });
    flush();
    return { meta, lessons };
}

function build() {
    const files = fs.readdirSync(contentDir).filter(f => f.endsWith('.md') && f !== 'README.md').sort();
    const tracks = [], docs = [];
    const seen = new Set();
    for (const f of files) {
        const file = path.join(contentDir, f);
        const { meta, lessons } = parseFile(file);
        for (const l of lessons) { if (seen.has(l.id)) throw new Error(`duplicate id ${l.id} in ${f}`); seen.add(l.id); }
        if (meta.docs) {
            docs.push({ id: meta.docs, title: meta.title, icon: meta.icon || '📄', summary: meta.summary || '', pages: lessons.map(({ id, title, body }) => ({ id, title, body })) });
        } else if (meta.track) {
            for (const k of ['title', 'icon', 'color', 'summary']) if (!meta[k]) throw new Error(`${f}: missing @${k}`);
            tracks.push({ id: meta.track, title: meta.title, icon: meta.icon, color: meta.color, summary: meta.summary, tools: meta.tools || '', lessons });
        } else throw new Error(`${f}: needs @track or @docs header`);
    }
    const stages = [
        { id: 'stage-0', title: 'Giai đoạn 0 · Nền tảng', summary: 'Linux, mạng, mã hoá dữ liệu, Python — hành trang bắt buộc trước khi chơi CTF.', filter: l => l.track === 'nen-tang' || (l.track === 'linux' && l.level === 1) },
        { id: 'stage-1', title: 'Giai đoạn 1 · Nhập môn từng mảng', summary: 'Mỗi mảng một vòng cơ bản: hiểu khái niệm, biết công cụ, giải được bài Easy.', filter: l => l.track !== 'nen-tang' && l.track !== 'linux' && l.level === 1 },
        { id: 'stage-2', title: 'Giai đoạn 2 · Trung cấp', summary: 'Kỹ thuật phổ biến ở bài Medium: phân tích sâu hơn, viết script tự động.', filter: l => l.track !== 'nen-tang' && l.level === 2 },
        { id: 'stage-3', title: 'Giai đoạn 3 · Nâng cao', summary: 'Chủ đề chuyên sâu, ghép nhiều kỹ thuật, chuẩn bị thi đấu thật.', filter: l => l.track !== 'nen-tang' && l.level === 3 }
    ];
    const all = tracks.flatMap(t => t.lessons.map(l => ({ id: l.id, track: t.id, level: l.level })));
    const data = {
        builtAt: new Date().toISOString(),
        tracks,
        docs,
        stages: stages.map(s => ({ id: s.id, title: s.title, summary: s.summary, lessons: all.filter(s.filter).map(l => l.id) }))
    };
    const lessonCount = all.length, exCount = tracks.reduce((n, t) => n + t.lessons.reduce((m, l) => m + l.exercises.length, 0), 0);
    const quizCount = tracks.reduce((n, t) => n + t.lessons.reduce((m, l) => m + l.quiz.length, 0), 0);
    fs.rmSync(dist, { recursive: true, force: true });
    fs.cpSync(publicDir, dist, { recursive: true });
    const dataJs = `// Generated by build.js — do not edit.
window.ACADEMY=${JSON.stringify(data)};
`;
    fs.writeFileSync(path.join(dist, 'js', 'data.js'), dataJs);
    // Version all asset URLs by content so browsers never mix old and new files.
    const assets = ['css/style.css', 'js/theme.js', 'js/data.js', 'js/hash.js', 'js/md.js', 'js/tools.js', 'js/shell.js', 'js/app.js'];
    const version = crypto.createHash('sha256').update(assets.map(f => fs.readFileSync(path.join(dist, f))).join('')).digest('hex').slice(0, 12);
    const indexFile = path.join(dist, 'index.html');
    fs.writeFileSync(indexFile, fs.readFileSync(indexFile, 'utf8').replaceAll('__V__', version));
    console.log(`Built ${tracks.length} tracks, ${lessonCount} lessons, ${quizCount} quiz questions, ${exCount} exercises, ${docs.reduce((n, d) => n + d.pages.length, 0)} doc pages → dist/ (v${version})`);
    return data;
}

if (require.main === module) build();
module.exports = { build, parseFile, hash, normalize };
