// Minimal, safe Markdown renderer for lesson content. All text is HTML-escaped first;
// only a fixed set of tags is produced and links are limited to http(s), mailto and in-page hashes.
'use strict';
(function (global) {
    const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const slug = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60);

    function inline(text) {
        const codes = [];
        let s = esc(text).replace(/`([^`]+)`/g, (m, c) => { codes.push(c); return `\u0000${codes.length - 1}\u0000`; });
        s = s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (m, label, url) => {
            const raw = url.replace(/&amp;/g, '&');
            if (/^https?:\/\//i.test(raw)) return `<a href="${esc(raw)}" target="_blank" rel="noopener noreferrer">${label}<span class="ext" aria-hidden="true">↗</span></a>`;
            if (/^#\//.test(raw) || /^mailto:/i.test(raw)) return `<a href="${esc(raw)}">${label}</a>`;
            return label;
        });
        s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
        s = s.replace(/(^|[\s(“"])\*([^*\s][^*]*?)\*(?=[\s).,:;!?”"]|$)/g, '$1<em>$2</em>');
        s = s.replace(/\u0000(\d+)\u0000/g, (m, i) => `<code>${codes[Number(i)]}</code>`);
        return s;
    }

    const splitRow = line => {
        const cells = [];
        let cur = '', inCode = false;
        const body = line.trim().replace(/^\|/, '').replace(/\|$/, '');
        for (let i = 0; i < body.length; i++) {
            const ch = body[i];
            if (ch === '\\' && body[i + 1] === '|') { cur += '|'; i++; continue; }
            if (ch === '`') inCode = !inCode;
            if (ch === '|' && !inCode) { cells.push(cur.trim()); cur = ''; continue; }
            cur += ch;
        }
        cells.push(cur.trim());
        return cells;
    };

    const calloutNames = { TIP: 'Mẹo', NOTE: 'Ghi chú', WARNING: 'Cảnh báo', IMPORTANT: 'Quan trọng', CAUTION: 'Cẩn thận' };

    function render(md, opts = {}) {
        const lines = String(md || '').replace(/\r\n/g, '\n').split('\n');
        const out = [], toc = [];
        let i = 0;
        const isBlockStart = l => /^(#{1,4}\s|```|>\s?|\s*[-*]\s+|\s*\d+\.\s+|\|)/.test(l) || /^---+\s*$/.test(l);
        while (i < lines.length) {
            const line = lines[i];
            if (!line.trim()) { i++; continue; }
            let m;
            if ((m = line.match(/^```\s*([\w+-]*)\s*$/))) {
                const lang = m[1], buf = [];
                i++;
                while (i < lines.length && !/^```\s*$/.test(lines[i])) buf.push(lines[i++]);
                i++;
                out.push(`<div class="code-block"><div class="code-head"><span>${esc(lang || 'text')}</span><button type="button" class="copy-btn" data-copy>Sao chép</button></div><pre><code>${esc(buf.join('\n'))}</code></pre></div>`);
                continue;
            }
            if ((m = line.match(/^(#{1,4})\s+(.+)$/))) {
                const level = Math.min(4, m[1].length + (opts.shiftHeadings || 0));
                const id = slug(m[2]);
                if (level <= 3) toc.push({ id, text: m[2].replace(/[*`]/g, ''), level });
                out.push(`<h${level} id="h-${id}">${inline(m[2])}</h${level}>`);
                i++; continue;
            }
            if (/^---+\s*$/.test(line)) { out.push('<hr>'); i++; continue; }
            if (/^>\s?/.test(line)) {
                const buf = [];
                while (i < lines.length && /^>\s?/.test(lines[i])) buf.push(lines[i++].replace(/^>\s?/, ''));
                const c = buf[0] && buf[0].match(/^\[!(\w+)\]\s*$/);
                if (c && calloutNames[c[1].toUpperCase()]) {
                    const kind = c[1].toLowerCase();
                    out.push(`<div class="callout ${kind}"><div class="callout-title">${calloutNames[c[1].toUpperCase()]}</div>${render(buf.slice(1).join('\n')).html}</div>`);
                } else out.push(`<blockquote>${render(buf.join('\n')).html}</blockquote>`);
                continue;
            }
            if (/^\|/.test(line) && lines[i + 1] && /^\|?\s*:?-{2,}/.test(lines[i + 1])) {
                const head = splitRow(line);
                i += 2;
                const rows = [];
                while (i < lines.length && /^\|/.test(lines[i])) rows.push(splitRow(lines[i++]));
                out.push(`<div class="table-wrap"><table><thead><tr>${head.map(h => `<th>${inline(h)}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(c => `<td>${inline(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`);
                continue;
            }
            if (/^\s*([-*]|\d+\.)\s+/.test(line)) {
                const ordered = /^\s*\d+\./.test(line), items = [];
                while (i < lines.length && /^\s*([-*]|\d+\.)\s+/.test(lines[i])) {
                    let item = lines[i++].replace(/^\s*([-*]|\d+\.)\s+/, '');
                    while (i < lines.length && /^\s{2,}\S/.test(lines[i]) && !/^\s*([-*]|\d+\.)\s+/.test(lines[i])) item += ' ' + lines[i++].trim();
                    items.push(`<li>${inline(item)}</li>`);
                }
                out.push(ordered ? `<ol>${items.join('')}</ol>` : `<ul>${items.join('')}</ul>`);
                continue;
            }
            const buf = [line];
            i++;
            while (i < lines.length && lines[i].trim() && !isBlockStart(lines[i])) buf.push(lines[i++]);
            out.push(`<p>${inline(buf.join(' '))}</p>`);
        }
        return { html: out.join('\n'), toc };
    }

    global.MD = { render, esc, slug, inline };
})(window);
