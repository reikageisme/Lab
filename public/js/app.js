'use strict';
(function () {
    const A = window.ACADEMY, { esc, render } = window.MD;
    const $ = (sel, root = document) => root.querySelector(sel);
    const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
    const main = $('#main'), sidebar = $('#sidebar');
    const LEVELS = { 1: 'Cơ bản', 2: 'Trung cấp', 3: 'Nâng cao' };

    // ---------- Data indexes ----------
    const lessons = [], lessonById = {}, trackById = {};
    for (const t of A.tracks) {
        trackById[t.id] = t;
        t.lessons.forEach((l, i) => { const x = Object.assign(l, { track: t, index: i }); lessons.push(x); lessonById[l.id] = x; });
    }
    // Recommended study order: stage by stage.
    const studyOrder = A.stages.flatMap(s => s.lessons);
    const docsById = Object.fromEntries(A.docs.map(d => [d.id, d]));

    // ---------- Progress (per browser; storage may be unavailable) ----------
    const KEY = 'ctf-academy-progress-v1';
    const blank = () => ({ done: {}, quiz: {}, ex: {}, exs: {}, lab: {}, last: null });
    let P = blank();
    try { P = Object.assign(blank(), JSON.parse(localStorage.getItem(KEY) || '{}')); } catch { /* private mode */ }
    const save = () => { try { localStorage.setItem(KEY, JSON.stringify(P)); } catch { /* ignore */ } };
    const isDone = id => Boolean(P.done[id]);
    const exSolved = (id, i) => Boolean(P.exs[`${id}:${i}`] || (i === 0 && P.ex[id]));
    const exCount = l => l.exercises.filter((_, i) => exSolved(l.id, i)).length;
    const trackProgress = t => t.lessons.filter(l => isDone(l.id)).length;
    const nextLesson = () => studyOrder.find(id => !isDone(id)) || studyOrder[0];
    const pct = (a, b) => b ? Math.round(a / b * 100) : 0;
    const labDone = () => window.Playground.missions.filter(m => P.lab[m.id]).length;

    // ---------- Helpers ----------
    const statusIcon = id => isDone(id) ? '<span class="st done" title="Đã hoàn thành">✓</span>' : (P.quiz[id] || P.ex[id]) ? '<span class="st part" title="Đang học">◐</span>' : '<span class="st" title="Chưa học">○</span>';
    const levelBadge = l => `<span class="lvl lvl-${l}">${LEVELS[l]}</span>`;
    const trackChip = t => `<span class="chip" data-color="${esc(t.color)}">${t.icon} ${esc(t.title)}</span>`;
    function paint(root = document) { $$('[data-color]', root).forEach(el => el.style.setProperty('--c', el.dataset.color)); $$('[data-pct]', root).forEach(el => el.style.setProperty('--p', el.dataset.pct)); }
    function ring(p, size = 'lg') { return `<div class="ring ring-${size}" data-pct="${p}"><span>${p}%</span></div>`; }
    function setTitle(t) { document.title = t ? `${t} · CTF Academy` : '6h4T9pTpR0 · CTF Academy — Học CTF từ con số 0'; }
    const normalize = s => String(s).trim().toLowerCase().replace(/\s+/g, ' ');

    // ---------- Sidebar ----------
    function renderSidebar(route) {
        const active = (r) => route === r ? ' active' : '';
        sidebar.innerHTML = `
          <a class="nav-link${active('home')}" href="#/">🏠 Trang chủ</a>
          <a class="nav-link${active('roadmap')}" href="#/lo-trinh">🗺️ Lộ trình học</a>
          <div class="nav-head">Các mảng</div>
          ${A.tracks.map(t => `<a class="nav-link track-link${active('track:' + t.id)}" href="#/mang/${t.id}" data-color="${esc(t.color)}"><span>${t.icon} ${esc(t.title)}</span><small>${trackProgress(t)}/${t.lessons.length}</small></a>`).join('')}
          <div class="nav-head">Công cụ</div>
          <a class="nav-link${active('linux-lab')}" href="#/linux-lab"><span>💻 Linux Playground</span><small>${labDone()}/${window.Playground.missions.length}</small></a>
          <a class="nav-link${active('toolbox')}" href="#/toolbox">🧰 Toolbox</a>
          <div class="nav-head">Tài liệu</div>
          ${A.docs.map(d => `<a class="nav-link${active('doc:' + d.id)}" href="#/tai-lieu/${d.id}">${d.icon} ${esc(d.title)}</a>`).join('')}
        `;
        paint(sidebar);
    }

    // ---------- Home ----------
    function viewHome() {
        setTitle('');
        const done = lessons.filter(l => isDone(l.id)).length, total = lessons.length;
        const quizCount = lessons.reduce((n, l) => n + l.quiz.length, 0);
        const next = lessonById[nextLesson()];
        const started = done > 0 || Object.keys(P.quiz).length || Object.keys(P.ex).length;
        return `
        <section class="hero">
          <div class="hero-text">
            <span class="eyebrow">6h4T9pTpR0 · CTF ACADEMY</span>
            <h1>Học CTF từ <span class="grad">con số 0</span> tới thi đấu thật</h1>
            <p class="lead">Giáo án tự học bằng tiếng Việt: ${A.tracks.length} mảng, ${total} bài giảng có ví dụ, ${quizCount} câu hỏi kiểm tra, ${lessons.reduce((n, l) => n + l.exercises.length, 0)} bài tập tự chấm và bộ Toolbox chạy ngay trên trình duyệt. Không cần tài khoản.</p>
            <div class="cta">
              <a class="btn primary" href="#/bai/${next.id}">${started ? 'Tiếp tục học →' : 'Bắt đầu học ngay →'}</a>
              <a class="btn" href="#/lo-trinh">Xem lộ trình</a>
              <a class="btn" href="#/linux-lab">💻 Linux Playground</a>
              <a class="btn ghost" href="#/tai-lieu/huong-dan/bat-dau">Cách dùng trang</a>
            </div>
            ${started ? `<p class="small muted">Bài tiếp theo: <a href="#/bai/${next.id}">${next.track.icon} ${esc(next.title)}</a></p>` : ''}
          </div>
          <div class="hero-card">
            ${ring(pct(done, total))}
            <div><strong>${done} / ${total}</strong> bài đã hoàn thành</div>
            <div class="mini-stats">
              <span><b>${Object.keys(P.quiz).filter(k => lessonById[k]).length}</b> quiz đạt</span>
              <span><b>${lessons.reduce((n, l) => n + exCount(l), 0)}</b> bài tập đúng</span>
            </div>
            <div class="progress-tools">
              <button type="button" class="link-btn" data-action="export">Xuất tiến độ</button>
              <label class="link-btn">Nhập<input type="file" accept="application/json" data-action="import" hidden></label>
              <button type="button" class="link-btn danger" data-action="reset">Đặt lại</button>
            </div>
            <p class="tiny muted">Tiến độ lưu trên trình duyệt này.</p>
          </div>
        </section>

        <section class="block">
          <div class="block-head"><h2>Lộ trình 4 giai đoạn</h2><a href="#/lo-trinh">Chi tiết →</a></div>
          <div class="stages">
            ${A.stages.map((s, i) => { const d = s.lessons.filter(isDone).length; return `
              <a class="stage-card" href="#/lo-trinh#${s.id}">
                <span class="stage-num">${i}</span>
                <h3>${esc(s.title.split('·')[1] || s.title)}</h3>
                <p>${esc(s.summary)}</p>
                <div class="bar"><i data-pct="${pct(d, s.lessons.length)}"></i></div>
                <small>${d}/${s.lessons.length} bài</small>
              </a>`; }).join('')}
          </div>
        </section>

        <section class="block">
          <div class="block-head"><h2>Các mảng kiến thức</h2></div>
          <div class="track-grid">
            ${A.tracks.map(t => { const d = trackProgress(t); return `
              <a class="track-card" href="#/mang/${t.id}" data-color="${esc(t.color)}">
                <div class="track-icon">${t.icon}</div>
                <h3>${esc(t.title)}</h3>
                <p>${esc(t.summary)}</p>
                <div class="bar"><i data-pct="${pct(d, t.lessons.length)}"></i></div>
                <small>${t.lessons.length} bài · ${d} hoàn thành</small>
              </a>`; }).join('')}
          </div>
        </section>

        <section class="block how">
          <h2>Mỗi bài học gồm</h2>
          <div class="steps">
            <div><b>1. Bài giảng</b><p>Khái niệm, ví dụ code, bảng tra nhanh, mẹo từ thực chiến.</p></div>
            <div><b>2. Quiz</b><p>Câu hỏi trắc nghiệm có giải thích — biết ngay mình hiểu tới đâu.</p></div>
            <div><b>3. Bài tập</b><p>Tự giải và nhập đáp án, chấm ngay. Có gợi ý và lời giải chi tiết.</p></div>
            <div><b>4. Luyện thêm</b><p>Link tới nền tảng luyện tập hợp pháp: picoCTF, PortSwigger, pwn.college…</p></div>
          </div>
        </section>

        <section class="callout important">
          <div class="callout-title">Học để bảo vệ</div>
          <p>Mọi kỹ năng ở đây chỉ dùng cho bài CTF, lab của chính bạn và các nền tảng luyện tập hợp pháp. Không thử nghiệm trên hệ thống khi chưa được phép. Đọc thêm: <a href="#/tai-lieu/huong-dan/dao-duc">Đạo đức và pháp lý</a>.</p>
        </section>`;
    }

    // ---------- Roadmap ----------
    function viewRoadmap() {
        setTitle('Lộ trình học');
        return `
        <div class="page-head"><span class="eyebrow">LỘ TRÌNH</span><h1>Lộ trình học từ con số 0</h1>
        <p class="lead">Học theo thứ tự từ trên xuống. Mỗi giai đoạn đi qua tất cả các mảng ở một mức độ, để bạn có cái nhìn toàn cảnh trước khi đào sâu. Muốn học theo từng mảng? Chọn mảng ở thanh bên trái. Kế hoạch theo tuần: <a href="#/tai-lieu/huong-dan/lo-trinh-12-tuan">lộ trình 12 tuần</a>.</p></div>
        ${A.stages.map((s, i) => { const d = s.lessons.filter(isDone).length; return `
          <section class="stage" id="${s.id}">
            <div class="stage-head"><span class="stage-num big">${i}</span><div><h2>${esc(s.title)}</h2><p class="muted">${esc(s.summary)}</p></div><div class="stage-meta">${ring(pct(d, s.lessons.length), 'sm')}</div></div>
            <ol class="lesson-list">
              ${s.lessons.map(id => { const l = lessonById[id]; return `
                <li><a href="#/bai/${l.id}" class="lesson-row ${isDone(l.id) ? 'is-done' : ''}">${statusIcon(l.id)}<span class="lr-title">${esc(l.title)}</span>${trackChip(l.track)}${levelBadge(l.level)}<span class="lr-min">${l.minutes} phút</span></a></li>`; }).join('')}
            </ol>
          </section>`; }).join('')}`;
    }

    // ---------- Track ----------
    function viewTrack(id) {
        const t = trackById[id];
        if (!t) return viewNotFound();
        setTitle(t.title);
        const d = trackProgress(t), next = t.lessons.find(l => !isDone(l.id)) || t.lessons[0];
        const minutes = t.lessons.reduce((n, l) => n + l.minutes, 0);
        return `
        <div class="track-hero" data-color="${esc(t.color)}">
          <div class="track-icon big">${t.icon}</div>
          <div class="th-text">
            <span class="eyebrow">MẢNG KIẾN THỨC</span><h1>${esc(t.title)}</h1><p class="lead">${esc(t.summary)}</p>
            <p class="small muted">${t.lessons.length} bài · khoảng ${Math.round(minutes / 6) / 10} giờ · Công cụ: ${esc(t.tools)}</p>
            <a class="btn primary" href="#/bai/${next.id}">${d ? 'Tiếp tục' : 'Bắt đầu'}: ${esc(next.title)} →</a>
          </div>
          ${ring(pct(d, t.lessons.length))}
        </div>
        <ol class="lesson-list numbered">
          ${t.lessons.map((l, i) => `
            <li><a href="#/bai/${l.id}" class="lesson-row ${isDone(l.id) ? 'is-done' : ''}"><span class="lr-num">${String(i + 1).padStart(2, '0')}</span>${statusIcon(l.id)}<span class="lr-title">${esc(l.title)}</span>${levelBadge(l.level)}<span class="lr-flags">${P.quiz[l.id] ? '<span title="Quiz đạt">📝✓</span>' : ''}${l.exercises.length ? `<span title="Bài tập đã giải">🎯${exCount(l)}/${l.exercises.length}</span>` : ''}</span><span class="lr-min">${l.minutes} phút</span></a></li>`).join('')}
        </ol>`;
    }

    // ---------- Lesson ----------
    function viewLesson(id) {
        const l = lessonById[id];
        if (!l) return viewNotFound();
        setTitle(l.title);
        P.last = id; save();
        const { html, toc } = render(l.body);
        const pos = studyOrder.indexOf(id), inTrack = l.track.lessons;
        const prev = inTrack[l.index - 1], next = inTrack[l.index + 1];
        const practice = l.practice ? render(l.practice).html : '';
        return `
        <div class="lesson-layout">
          <article class="lesson">
            <nav class="crumbs"><a href="#/">Trang chủ</a><span>/</span><a href="#/mang/${l.track.id}">${l.track.icon} ${esc(l.track.title)}</a><span>/</span><span>Bài ${l.index + 1}</span></nav>
            <header class="lesson-head">
              <div class="lesson-meta">${trackChip(l.track)}${levelBadge(l.level)}<span class="muted small">⏱ ${l.minutes} phút</span><span class="muted small">Bước ${pos + 1}/${studyOrder.length} trong lộ trình</span></div>
              <h1>${esc(l.title)}</h1>
            </header>
            <div class="prose">${html}</div>
            ${l.quiz.length ? `<section class="panel" id="sec-quiz"><h2>📝 Kiểm tra nhanh</h2><p class="muted small">Chọn đáp án — giải thích hiện ngay sau khi chọn.</p><div id="quiz" data-lesson="${l.id}"></div></section>` : ''}
            ${l.exercises.length ? `<section class="panel" id="sec-ex"><h2>🎯 Bài tập thực hành${l.exercises.length > 1 ? ` (${l.exercises.length} bài)` : ''}</h2>${l.exercises.map((ex, i) => exerciseBlock(l, ex, i)).join('')}</section>` : ''}
            ${practice ? `<section class="panel" id="sec-practice"><h2>🏋️ Luyện thêm (nền tảng hợp pháp)</h2><div class="prose">${practice}</div></section>` : ''}
            <div class="complete-bar">
              <button type="button" class="btn ${isDone(id) ? 'done' : 'primary'}" data-action="toggle-done">${isDone(id) ? '✓ Đã hoàn thành — bấm để bỏ đánh dấu' : 'Đánh dấu hoàn thành bài này'}</button>
            </div>
            <nav class="pager">
              ${prev ? `<a href="#/bai/${prev.id}" class="pg prev"><small>← Bài trước</small><span>${esc(prev.title)}</span></a>` : '<span></span>'}
              ${next ? `<a href="#/bai/${next.id}" class="pg next"><small>Bài tiếp →</small><span>${esc(next.title)}</span></a>` : `<a href="#/lo-trinh" class="pg next"><small>Hết mảng này →</small><span>Quay lại lộ trình</span></a>`}
            </nav>
          </article>
          <aside class="toc">
            <div class="toc-inner">
              <div class="toc-title">Trong bài này</div>
              ${toc.filter(x => x.level === 2).map(x => `<button type="button" class="toc-link" data-scroll="h-${x.id}">${esc(x.text)}</button>`).join('')}
              ${l.quiz.length ? '<button type="button" class="toc-link accent" data-scroll="sec-quiz">📝 Kiểm tra nhanh</button>' : ''}
              ${l.exercises.length ? '<button type="button" class="toc-link accent" data-scroll="sec-ex">🎯 Bài tập</button>' : ''}
              <div class="toc-status">${P.quiz[id] ? '📝 Quiz: đạt' : '📝 Quiz: chưa đạt'}<br>${l.exercises.length ? `🎯 Bài tập: ${exCount(l)}/${l.exercises.length}` : ''}</div>
            </div>
          </aside>
        </div>`;
    }

    function exerciseBlock(l, ex, i) {
        const n = l.exercises.length > 1 ? `<div class="ex-num">Bài ${i + 1}/${l.exercises.length}${exSolved(l.id, i) ? ' · ✓ đã giải' : ''}</div>` : '';
        return `<div class="exercise ${exSolved(l.id, i) ? 'solved' : ''}" data-ex="${i}">${n}<div class="prose">${render(ex.prompt).html}</div>
          <form class="ex-form" autocomplete="off"><input class="ex-input" spellcheck="false" placeholder="Nhập đáp án…" aria-label="Đáp án bài ${i + 1}"><button class="btn primary" type="submit">Kiểm tra</button></form>
          <p class="ex-result" role="status" aria-live="polite"></p>
          <div class="ex-actions">${ex.hint ? '<button type="button" class="btn small" data-action="hint">💡 Gợi ý</button>' : ''}${ex.solution ? '<button type="button" class="btn small ghost" data-action="solution">📖 Xem lời giải</button>' : ''}<a class="btn small ghost" href="#/toolbox">🧰 Toolbox</a>${l.track.id === 'linux' ? '<a class="btn small ghost" href="#/linux-lab">💻 Linux Playground</a>' : ''}</div>
          <div class="callout tip ex-hint" hidden><div class="callout-title">Gợi ý</div><p>${esc(ex.hint)}</p></div>
          <div class="callout note ex-solution" hidden><div class="callout-title">Lời giải</div>${render(ex.solution).html}</div>
        </div>`;
    }

    function mountQuiz(l) {
        const box = $('#quiz');
        if (!box) return;
        const answers = new Array(l.quiz.length).fill(null);
        const draw = () => {
            const answered = answers.filter(a => a !== null).length, correct = answers.filter((a, i) => a === l.quiz[i].answer).length;
            box.innerHTML = l.quiz.map((q, qi) => `
              <div class="q ${answers[qi] === null ? '' : answers[qi] === q.answer ? 'ok' : 'bad'}">
                <div class="q-text"><b>Câu ${qi + 1}.</b> ${window.MD.inline(q.q)}</div>
                <div class="q-opts">${q.options.map((o, oi) => {
                    let cls = '';
                    if (answers[qi] !== null) { if (oi === q.answer) cls = 'correct'; else if (oi === answers[qi]) cls = 'wrong'; }
                    return `<button type="button" class="opt ${cls}" data-q="${qi}" data-o="${oi}" ${answers[qi] !== null ? 'disabled' : ''}><span class="opt-key">${'ABCD'[oi] || oi + 1}</span>${window.MD.inline(o)}</button>`;
                }).join('')}</div>
                ${answers[qi] !== null ? `<div class="q-explain">${answers[qi] === q.answer ? '✅ Chính xác.' : '❌ Chưa đúng.'} ${q.explain ? window.MD.inline(q.explain) : ''}</div>` : ''}
              </div>`).join('') +
                (answered === l.quiz.length ? `<div class="quiz-result ${correct === l.quiz.length ? 'ok' : ''}">Kết quả: <b>${correct}/${l.quiz.length}</b> ${correct === l.quiz.length ? '— xuất sắc! Quiz đã được ghi nhận.' : '— đọc lại phần liên quan rồi làm lại nhé.'} <button type="button" class="btn small" data-action="quiz-retry">Làm lại</button></div>` : '');
        };
        box.addEventListener('click', e => {
            const b = e.target.closest('.opt');
            if (b) {
                const qi = Number(b.dataset.q);
                if (answers[qi] !== null) return;
                answers[qi] = Number(b.dataset.o);
                if (answers.every((a, i) => a === l.quiz[i].answer)) { P.quiz[l.id] = Date.now(); save(); maybeAutoComplete(l); }
                draw();
            }
            if (e.target.closest('[data-action="quiz-retry"]')) { answers.fill(null); draw(); }
        });
        draw();
    }

    function maybeAutoComplete(l) {
        const quizOk = !l.quiz.length || P.quiz[l.id], exOk = exCount(l) === l.exercises.length;
        if (quizOk && exOk && !isDone(l.id)) {
            P.done[l.id] = Date.now(); save();
            toast('🎉 Hoàn thành bài: ' + l.title);
            const btn = $('[data-action="toggle-done"]');
            if (btn) { btn.className = 'btn done'; btn.textContent = '✓ Đã hoàn thành — bấm để bỏ đánh dấu'; }
            renderSidebar('lesson');
        }
    }

    function mountExercise(l) {
        $$('.exercise').forEach(box => {
            const i = Number(box.dataset.ex), ex = l.exercises[i], result = $('.ex-result', box);
            if (exSolved(l.id, i)) { result.className = 'ex-result ok'; result.textContent = '✅ Bạn đã giải đúng bài này trước đó.'; }
            $('form', box).addEventListener('submit', e => {
                e.preventDefault();
                const v = $('.ex-input', box).value;
                if (!v.trim()) { result.className = 'ex-result bad'; result.textContent = 'Hãy nhập đáp án.'; return; }
                if (ex.answerHashes.includes(Hash.sha256(normalize(v)))) {
                    result.className = 'ex-result ok'; result.textContent = '✅ Chính xác! Lời giải chi tiết đã mở bên dưới để bạn đối chiếu.';
                    P.exs[`${l.id}:${i}`] = Date.now();
                    if (exCount(l) === l.exercises.length) P.ex[l.id] = Date.now();
                    save();
                    box.classList.add('solved');
                    const st = $('.toc-status'); if (st) st.innerHTML = `${P.quiz[l.id] ? '📝 Quiz: đạt' : '📝 Quiz: chưa đạt'}<br>🎯 Bài tập: ${exCount(l)}/${l.exercises.length}`;
                    $('.ex-solution', box).hidden = false;
                    maybeAutoComplete(l);
                } else {
                    result.className = 'ex-result bad'; result.textContent = '❌ Chưa đúng. Kiểm tra lại định dạng và chính tả, hoặc mở gợi ý.';
                }
            });
        });
    }

    // ---------- Toolbox ----------
    function viewToolbox(opId) {
        setTitle('Toolbox');
        const ops = window.Tools.ops, op = ops.find(o => o.id === opId) || ops[0];
        const groups = [...new Set(ops.map(o => o.group))];
        return `
        <div class="page-head"><span class="eyebrow">TOOLBOX</span><h1>Toolbox</h1><p class="lead">Các công cụ hay dùng trong CTF, chạy 100% trên trình duyệt — dữ liệu không gửi đi đâu cả.</p></div>
        <div class="toolbox">
          <div class="tool-list">${groups.map(g => `<div class="tool-group"><div class="nav-head">${esc(g)}</div>${ops.filter(o => o.group === g).map(o => `<a href="#/toolbox/${o.id}" class="tool-link ${o.id === op.id ? 'active' : ''}">${esc(o.name)}</a>`).join('')}</div>`).join('')}</div>
          <div class="tool-panel" data-op="${op.id}">
            <h2>${esc(op.name)}</h2>${op.desc ? `<p class="muted">${esc(op.desc)}</p>` : ''}
            ${(op.params || []).length ? `<div class="tool-params">${op.params.map(p => p.type === 'select'
                ? `<label>${esc(p.label)}<select data-param="${p.id}">${p.options.map(o => `<option ${o === p.default ? 'selected' : ''}>${esc(o)}</option>`).join('')}</select></label>`
                : `<label>${esc(p.label)}<input data-param="${p.id}" value="${esc(p.default || '')}" spellcheck="false"></label>`).join('')}</div>` : ''}
            <label class="tool-label" for="tool-in">Input</label>
            <textarea id="tool-in" rows="6" spellcheck="false" placeholder="Dán dữ liệu vào đây…"></textarea>
            <div class="tool-actions"><button type="button" class="btn primary" data-action="tool-run">Chạy</button><button type="button" class="btn" data-action="tool-chain">⇅ Dùng kết quả làm input</button><button type="button" class="btn ghost" data-action="tool-copy">Sao chép kết quả</button><button type="button" class="btn ghost" data-action="tool-clear">Xoá</button></div>
            <label class="tool-label">Kết quả</label>
            <pre id="tool-out" class="tool-out" aria-live="polite"></pre>
          </div>
        </div>`;
    }
    let toolInputCache = '';
    function mountToolbox() {
        const panel = $('.tool-panel');
        if (!panel) return;
        const op = window.Tools.ops.find(o => o.id === panel.dataset.op);
        const input = $('#tool-in'), out = $('#tool-out');
        input.value = toolInputCache;
        let timer;
        const run = () => {
            const params = Object.fromEntries($$('[data-param]', panel).map(el => [el.dataset.param, el.value]));
            toolInputCache = input.value;
            if (!input.value) { out.textContent = ''; out.classList.remove('err'); return; }
            try { out.textContent = String(op.run(input.value, params)); out.classList.remove('err'); }
            catch (e) { out.textContent = '⚠ ' + (e.message || 'Lỗi xử lý'); out.classList.add('err'); }
        };
        const schedule = () => { clearTimeout(timer); timer = setTimeout(run, 200); };
        input.addEventListener('input', schedule);
        $$('[data-param]', panel).forEach(el => el.addEventListener('input', schedule));
        panel.addEventListener('click', e => {
            const a = e.target.closest('[data-action]');
            if (!a) return;
            if (a.dataset.action === 'tool-run') run();
            if (a.dataset.action === 'tool-chain') { const v = out.classList.contains('err') ? '' : out.textContent.replace(/\n\n\[hex\][\s\S]*$/, ''); input.value = v; run(); }
            if (a.dataset.action === 'tool-copy') copyText(out.textContent);
            if (a.dataset.action === 'tool-clear') { input.value = ''; run(); }
        });
        run();
    }

    // ---------- Linux Playground ----------
    const LAB_LEVELS = { 1: 'Dễ', 2: 'Vừa', 3: 'Khó' };
    function viewLinuxLab(id) {
        const ms = window.Playground.missions, m = ms.find(x => x.id === id) || ms.find(x => !P.lab[x.id]) || ms[0];
        const idx = ms.indexOf(m), prev = ms[idx - 1], next = ms[idx + 1];
        setTitle('Linux Playground · ' + m.title);
        return `
        <div class="page-head"><span class="eyebrow">LINUX PLAYGROUND</span><h1>Linux Playground</h1>
        <p class="lead">Terminal Linux mô phỏng ngay trên trình duyệt — gõ lệnh thật (ls, cd, grep, find, sort, uniq, awk, sed…), có pipe và chuyển hướng. ${ms.length} màn chơi từ dễ tới khó theo phong cách OverTheWire Bandit. An toàn tuyệt đối: không có lệnh nào chạy trên máy thật.</p></div>
        <div class="pg-layout">
          <aside class="pg-levels">
            <div class="toc-title">Màn chơi · ${labDone()}/${ms.length}</div>
            ${ms.map((x, i) => `<a href="#/linux-lab/${x.id}" class="pg-level ${x.id === m.id ? 'active' : ''} ${P.lab[x.id] ? 'is-done' : ''}">${P.lab[x.id] ? '<span class="st done">✓</span>' : `<span class="st">${i}</span>`}<span class="pg-lv-title">${esc(x.title)}</span><span class="lvl lvl-${x.level}">${LAB_LEVELS[x.level]}</span></a>`).join('')}
          </aside>
          <section class="pg-main">
            <div class="mission">
              <div class="mission-head"><span class="eyebrow">MÀN ${idx} · ${LAB_LEVELS[m.level].toUpperCase()}</span><button type="button" class="btn small ghost" data-action="lab-reset">↺ Làm lại màn này</button></div>
              <h2>${esc(m.title)}</h2>
              <div class="prose">${render(m.goal).html}</div>
              <p class="small muted">Lệnh hữu ích: <code>${esc(m.cmds)}</code></p>
              <div class="lab-hints">${m.hints.map((h, i) => `<div class="callout tip lab-hint" data-hint-i="${i}" hidden><div class="callout-title">Gợi ý ${i + 1}</div><p>${window.MD.inline(h)}</p></div>`).join('')}
                <button type="button" class="btn small" data-action="lab-hint">💡 Xem gợi ý (${m.hints.length})</button></div>
            </div>
            <div class="terminal" id="term" aria-label="Terminal mô phỏng">
              <div class="term-bar"><i></i><i></i><i></i><span>ctf@playground — bash (mô phỏng)</span></div>
              <div class="term-body" id="term-body">
                <div id="term-out" class="term-out" aria-live="polite"></div>
                <div class="term-line"><span id="term-prompt" class="term-prompt"></span><input id="term-in" class="term-in" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Nhập lệnh"></div>
              </div>
            </div>
            <form class="ex-form pg-answer" id="pg-answer" autocomplete="off"><input id="pg-answer-in" spellcheck="false" placeholder="Nộp flag hoặc đáp án của màn này…" aria-label="Đáp án"><button class="btn primary" type="submit">Nộp đáp án</button></form>
            <p id="pg-result" class="ex-result" role="status" aria-live="polite">${P.lab[m.id] ? '✅ Bạn đã hoàn thành màn này.' : ''}</p>
            <nav class="pager">
              ${prev ? `<a href="#/linux-lab/${prev.id}" class="pg prev"><small>← Màn trước</small><span>${esc(prev.title)}</span></a>` : '<span></span>'}
              ${next ? `<a href="#/linux-lab/${next.id}" class="pg next"><small>Màn tiếp →</small><span>${esc(next.title)}</span></a>` : '<a href="#/mang/linux" class="pg next"><small>Hết màn →</small><span>Ôn lại mảng Linux</span></a>'}
            </nav>
          </section>
        </div>`;
    }

    function mountLinuxLab(id) {
        const PGd = window.Playground, ms = PGd.missions;
        const m = ms.find(x => x.id === id) || ms.find(x => !P.lab[x.id]) || ms[0];
        const outEl = $('#term-out'), input = $('#term-in'), promptEl = $('#term-prompt'), body = $('#term-body');
        if (!outEl) return;
        let sh, histIdx = 0;
        const line = (text, cls) => { const d = document.createElement('div'); if (cls) d.className = cls; d.textContent = text; outEl.appendChild(d); };
        const trimOut = () => { while (outEl.childNodes.length > 1500) outEl.removeChild(outEl.firstChild); };
        const start = () => {
            sh = new PGd.Shell(PGd.buildMission(m)); histIdx = 0;
            outEl.textContent = '';
            line(`Linux Playground — màn ${ms.indexOf(m)}: ${m.title}`, 'term-info');
            line('Gõ help để xem các lệnh hỗ trợ. Tab: tự hoàn thành · ↑↓: lịch sử · Ctrl+L: xoá màn hình.', 'term-info');
            promptEl.textContent = sh.prompt(); input.value = '';
        };
        const exec = cmd => {
            line(sh.prompt() + cmd, 'term-cmd');
            const r = sh.run(cmd);
            if (r.clear) outEl.textContent = '';
            else {
                if (r.out) line(r.out.replace(/\n$/, ''), 'term-stdout');
                if (r.err) line(r.err.replace(/\n$/, ''), 'term-stderr');
            }
            trimOut();
            promptEl.textContent = sh.prompt();
            histIdx = sh.history.length;
            body.scrollTop = body.scrollHeight;
        };
        input.addEventListener('keydown', e => {
            if (e.key === 'Enter') { e.preventDefault(); const v = input.value; input.value = ''; exec(v); return; }
            if (e.key === 'ArrowUp') { e.preventDefault(); if (histIdx > 0) { histIdx--; input.value = sh.history[histIdx] || ''; } return; }
            if (e.key === 'ArrowDown') { e.preventDefault(); if (histIdx < sh.history.length) { histIdx++; input.value = sh.history[histIdx] || ''; } return; }
            if (e.key === 'Tab') {
                e.preventDefault();
                const v = input.value, opts = sh.complete(v);
                if (!opts.length) return;
                const words = v.split(/\s+/), last = words[words.length - 1];
                if (opts.length === 1) { words[words.length - 1] = opts[0].includes(' ') ? `"${opts[0]}"` : opts[0]; input.value = words.join(' ') + (opts[0].endsWith('/') ? '' : ' '); return; }
                let common = opts[0]; for (const o of opts) while (!o.startsWith(common)) common = common.slice(0, -1);
                if (common.length > last.length) { words[words.length - 1] = common; input.value = words.join(' '); return; }
                line(sh.prompt() + v, 'term-cmd'); line(opts.join('   '), 'term-stdout'); body.scrollTop = body.scrollHeight;
                return;
            }
            if (e.key === 'l' && e.ctrlKey) { e.preventDefault(); outEl.textContent = ''; return; }
            if (e.key === 'c' && e.ctrlKey && !window.getSelection().toString()) { e.preventDefault(); line(sh.prompt() + input.value + '^C', 'term-cmd'); input.value = ''; }
        });
        $('#term').addEventListener('click', () => { if (!window.getSelection().toString()) input.focus(); });
        $('#pg-answer').addEventListener('submit', e => {
            e.preventDefault();
            const v = normalize($('#pg-answer-in').value), res = $('#pg-result');
            if (!v) { res.className = 'ex-result bad'; res.textContent = 'Hãy nhập đáp án.'; return; }
            if (m.answer.some(a => normalize(a) === v)) {
                res.className = 'ex-result ok'; res.textContent = '✅ Chính xác! ' + (ms[ms.indexOf(m) + 1] ? 'Sang màn tiếp theo nào.' : 'Bạn đã phá đảo Linux Playground! 🎉');
                if (!P.lab[m.id]) { P.lab[m.id] = Date.now(); save(); toast('🎉 Hoàn thành màn: ' + m.title); }
                renderSidebar('linux-lab');
                const head = $('.pg-levels .toc-title'); if (head) head.textContent = `Màn chơi · ${labDone()}/${ms.length}`;
                const item = $(`.pg-level[href="#/linux-lab/${m.id}"]`); if (item) { item.classList.add('is-done'); item.querySelector('.st').className = 'st done'; item.querySelector('.st').textContent = '✓'; }
            } else { res.className = 'ex-result bad'; res.textContent = '❌ Chưa đúng. Kiểm tra lại — copy chính xác cả flag{...}.'; }
        });
        document.addEventListener('click', function onLab(e) {
            if (!document.body.contains(outEl)) { document.removeEventListener('click', onLab); return; }
            const a = e.target.closest('[data-action]'); if (!a) return;
            if (a.dataset.action === 'lab-reset') { start(); input.focus(); }
            if (a.dataset.action === 'lab-hint') { const hidden = $('.lab-hint[hidden]'); if (hidden.length) hidden[0].hidden = false; if (hidden.length <= 1) a.hidden = true; }
        });
        start();
        input.focus({ preventScroll: true });
    }

    // ---------- Docs ----------
    function viewDocs(docId, pageId) {
        if (!docId) {
            setTitle('Tài liệu');
            return `<div class="page-head"><span class="eyebrow">TÀI LIỆU</span><h1>Tài liệu</h1><p class="lead">Hướng dẫn, cheatsheet tra nhanh và tài nguyên luyện tập.</p></div>
            <div class="track-grid">${A.docs.map(d => `<a class="track-card" href="#/tai-lieu/${d.id}"><div class="track-icon">${d.icon}</div><h3>${esc(d.title)}</h3><p>${esc(d.summary)}</p><small>${d.pages.length} trang</small></a>`).join('')}</div>`;
        }
        const d = docsById[docId];
        if (!d) return viewNotFound();
        const page = d.pages.find(p => p.id === pageId) || d.pages[0];
        setTitle(page.title);
        const { html } = render(page.body);
        return `
        <div class="doc-layout">
          <aside class="doc-nav"><div class="toc-title">${d.icon} ${esc(d.title)}</div>${d.pages.map(p => `<a href="#/tai-lieu/${d.id}/${p.id}" class="tool-link ${p.id === page.id ? 'active' : ''}">${esc(p.title)}</a>`).join('')}</aside>
          <article class="lesson"><nav class="crumbs"><a href="#/tai-lieu">Tài liệu</a><span>/</span><a href="#/tai-lieu/${d.id}">${esc(d.title)}</a></nav><h1>${esc(page.title)}</h1><div class="prose">${html}</div></article>
        </div>`;
    }

    // ---------- Search ----------
    function viewSearch(q) {
        setTitle('Tìm kiếm');
        const query = normalize(q || '');
        const fold = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');
        const terms = fold(query).split(' ').filter(Boolean);
        const snippet = (body) => {
            const plain = body.replace(/```[\s\S]*?```/g, ' ').replace(/[#*`|>\[\]]/g, ' ').replace(/\s+/g, ' ');
            const idx = fold(plain).indexOf(terms[0] || '');
            const start = Math.max(0, idx - 60);
            return (start ? '…' : '') + plain.slice(start, start + 180) + '…';
        };
        const score = (title, body) => { const t = fold(title), b = fold(body); if (!terms.every(x => t.includes(x) || b.includes(x))) return 0; return terms.reduce((n, x) => n + (t.includes(x) ? 10 : 0) + (b.split(x).length - 1), 0); };
        const results = !terms.length ? [] : [
            ...lessons.map(l => ({ s: score(l.title, l.body + ' ' + l.exercises.map(x => x.prompt).join(' ')), href: `#/bai/${l.id}`, title: l.title, meta: `${l.track.icon} ${l.track.title} · ${LEVELS[l.level]}`, body: l.body })),
            ...A.docs.flatMap(d => d.pages.map(p => ({ s: score(p.title, p.body), href: `#/tai-lieu/${d.id}/${p.id}`, title: p.title, meta: `${d.icon} ${d.title}`, body: p.body })))
        ].filter(r => r.s > 0).sort((a, b) => b.s - a.s).slice(0, 40);
        return `<div class="page-head"><span class="eyebrow">TÌM KIẾM</span><h1>Kết quả cho “${esc(q || '')}”</h1><p class="muted">${results.length} kết quả</p></div>
        <div class="results">${results.map(r => `<a class="result" href="${r.href}"><small>${esc(r.meta)}</small><h3>${esc(r.title)}</h3><p>${esc(snippet(r.body))}</p></a>`).join('') || '<p class="muted">Không tìm thấy. Thử từ khoá khác, ví dụ: base64, rsa, wireshark, ghidra.</p>'}</div>`;
    }

    function viewNotFound() { setTitle('Không tìm thấy'); return '<div class="page-head"><h1>Không tìm thấy trang</h1><p><a href="#/">← Về trang chủ</a></p></div>'; }

    // ---------- Router ----------
    function route() {
        const hash = decodeURIComponent(location.hash.replace(/^#/, '') || '/');
        const [pathPart, anchor] = hash.split('#');
        const parts = pathPart.split('/').filter(Boolean);
        let html, nav = '', after = null;
        if (!parts.length) { html = viewHome(); nav = 'home'; }
        else if (parts[0] === 'lo-trinh') { html = viewRoadmap(); nav = 'roadmap'; }
        else if (parts[0] === 'mang') { html = viewTrack(parts[1]); nav = 'track:' + parts[1]; }
        else if (parts[0] === 'bai') { html = viewLesson(parts[1]); nav = lessonById[parts[1]] ? 'track:' + lessonById[parts[1]].track.id : ''; after = () => { const l = lessonById[parts[1]]; if (l) { mountQuiz(l); mountExercise(l); } }; }
        else if (parts[0] === 'linux-lab') { html = viewLinuxLab(parts[1]); nav = 'linux-lab'; after = () => mountLinuxLab(parts[1]); }
        else if (parts[0] === 'toolbox') { html = viewToolbox(parts[1]); nav = 'toolbox'; after = mountToolbox; }
        else if (parts[0] === 'tai-lieu') { html = viewDocs(parts[1], parts[2]); nav = parts[1] ? 'doc:' + parts[1] : ''; }
        else if (parts[0] === 'tim') { html = viewSearch(parts.slice(1).join('/')); }
        else html = viewNotFound();
        main.innerHTML = html;
        paint(main);
        renderSidebar(nav);
        document.body.classList.remove('nav-open');
        if (after) after();
        if (anchor) { const el = document.getElementById(anchor); if (el) { el.scrollIntoView(); return; } }
        window.scrollTo(0, 0);
        main.focus({ preventScroll: true });
    }

    // ---------- Global UI ----------
    function toast(msg) {
        const t = document.createElement('div');
        t.className = 'toast'; t.textContent = msg;
        document.body.appendChild(t);
        setTimeout(() => t.classList.add('show'), 10);
        setTimeout(() => { t.classList.remove('show'); setTimeout(() => t.remove(), 300); }, 2600);
    }
    function copyText(text) {
        const done = () => toast('Đã sao chép');
        if (navigator.clipboard && window.isSecureContext) { navigator.clipboard.writeText(text).then(done, () => fallback()); return; }
        fallback();
        function fallback() {
            const ta = document.createElement('textarea'); ta.value = text; ta.setAttribute('readonly', ''); ta.className = 'offscreen';
            document.body.appendChild(ta); ta.select();
            try { document.execCommand('copy'); done(); } catch { toast('Không sao chép được — hãy bôi đen và Ctrl+C'); }
            ta.remove();
        }
    }

    document.addEventListener('click', e => {
        const copy = e.target.closest('[data-copy]');
        if (copy) { copyText(copy.closest('.code-block').querySelector('code').textContent); return; }
        const sc = e.target.closest('[data-scroll]');
        if (sc) { document.getElementById(sc.dataset.scroll)?.scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }
        const a = e.target.closest('[data-action]');
        if (!a) return;
        const id = (location.hash.match(/^#\/bai\/([^/#]+)/) || [])[1];
        switch (a.dataset.action) {
            case 'hint': a.closest('.exercise').querySelector('.ex-hint').hidden = false; break;
            case 'solution':
                { const box = a.closest('.exercise'); if (exSolved(id, Number(box.dataset.ex)) || confirm('Xem lời giải ngay? Hãy thử tự làm thêm một chút nhé!')) box.querySelector('.ex-solution').hidden = false; }
                break;
            case 'toggle-done':
                if (isDone(id)) delete P.done[id]; else P.done[id] = Date.now();
                save(); route(); if (isDone(id)) toast('🎉 Đã đánh dấu hoàn thành');
                break;
            case 'export': {
                const blob = new Blob([JSON.stringify(P, null, 2)], { type: 'application/json' });
                const link = document.createElement('a'); link.href = URL.createObjectURL(blob); link.download = 'ctf-academy-tien-do.json'; link.click();
                setTimeout(() => URL.revokeObjectURL(link.href), 1000);
                break;
            }
            case 'reset':
                if (confirm('Xoá toàn bộ tiến độ học trên trình duyệt này?')) { P = blank(); save(); route(); toast('Đã đặt lại tiến độ'); }
                break;
            case 'theme': {
                const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
                document.documentElement.dataset.theme = next;
                try { localStorage.setItem('ctf-academy-theme', next); } catch { /* ignore */ }
                break;
            }
            case 'menu': document.body.classList.toggle('nav-open'); break;
        }
    });
    document.addEventListener('change', e => {
        if (e.target.matches('[data-action="import"]')) {
            const f = e.target.files[0];
            if (!f) return;
            f.text().then(t => {
                const data = JSON.parse(t);
                if (typeof data !== 'object' || !data.done) throw Error();
                P = Object.assign(blank(), { done: data.done || {}, quiz: data.quiz || {}, ex: data.ex || {}, exs: data.exs || {}, lab: data.lab || {}, last: data.last || null });
                save(); route(); toast('Đã nhập tiến độ');
            }).catch(() => toast('File tiến độ không hợp lệ'));
        }
    });
    const search = $('#search');
    search.addEventListener('keydown', e => { if (e.key === 'Enter' && search.value.trim()) location.hash = '#/tim/' + encodeURIComponent(search.value.trim()); });
    document.addEventListener('keydown', e => { if (e.key === '/' && !/input|textarea|select/i.test(document.activeElement.tagName)) { e.preventDefault(); search.focus(); } });

    // Keep several open tabs in sync so one tab never overwrites another's progress.
    window.addEventListener('storage', e => {
        if (e.key !== KEY) return;
        try { P = Object.assign(blank(), JSON.parse(e.newValue || '{}')); } catch { P = blank(); }
        if (document.querySelector('.tool-panel')) renderSidebar('toolbox'); else if (document.querySelector('#term')) renderSidebar('linux-lab'); else route();
    });
    window.addEventListener('hashchange', route);
    route();
})();
