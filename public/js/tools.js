// Toolbox operations. Each op: { id, group, name, desc, params?: [{id,label,placeholder,default}], run(input, params) -> string }
'use strict';
(function (global) {
    const enc = new TextEncoder(), dec = new TextDecoder('utf-8', { fatal: false });
    const bytesToHex = b => Array.from(b, x => x.toString(16).padStart(2, '0')).join('');
    const hexToBytes = h => {
        const s = h.replace(/^0x/i, '').replace(/[\s:,]|0x/gi, '');
        if (!/^[0-9a-f]*$/i.test(s) || s.length % 2) throw Error('Chuỗi hex không hợp lệ (chỉ 0-9 a-f, số ký tự chẵn).');
        return Uint8Array.from(s.match(/../g) || [], x => parseInt(x, 16));
    };
    const printable = b => Array.from(b, x => (x >= 32 && x < 127) ? String.fromCharCode(x) : (x === 10 ? '\n' : '·')).join('');
    const isPrintable = b => b.length > 0 && Array.from(b).every(x => (x >= 32 && x < 127) || x === 10 || x === 9 || x === 13);
    const showBytes = b => isPrintable(b) ? dec.decode(b) : `${dec.decode(b)}\n\n[hex] ${bytesToHex(b)}`;
    const b64ToBytes = s => {
        let t = s.replace(/\s+/g, '').replace(/-/g, '+').replace(/_/g, '/');
        while (t.length % 4) t += '=';
        const bin = atob(t);
        return Uint8Array.from(bin, c => c.charCodeAt(0));
    };
    const bytesToB64 = b => { let s = ''; b.forEach(x => { s += String.fromCharCode(x); }); return btoa(s); };
    const shift = (s, n) => s.replace(/[a-z]/gi, c => { const base = c <= 'Z' ? 65 : 97; return String.fromCharCode(((c.charCodeAt(0) - base + n) % 26 + 26) % 26 + base); });
    const keyBytes = (k, mode) => mode === 'hex' ? hexToBytes(k) : enc.encode(k);
    const MORSE = { A: '.-', B: '-...', C: '-.-.', D: '-..', E: '.', F: '..-.', G: '--.', H: '....', I: '..', J: '.---', K: '-.-', L: '.-..', M: '--', N: '-.', O: '---', P: '.--.', Q: '--.-', R: '.-.', S: '...', T: '-', U: '..-', V: '...-', W: '.--', X: '-..-', Y: '-.--', Z: '--..', 0: '-----', 1: '.----', 2: '..---', 3: '...--', 4: '....-', 5: '.....', 6: '-....', 7: '--...', 8: '---..', 9: '----.', '.': '.-.-.-', ',': '--..--', '?': '..--..', '!': '-.-.--', '/': '-..-.', '(': '-.--.', ')': '-.--.-', '&': '.-...', ':': '---...', '=': '-...-', '+': '.-.-.', '-': '-....-', '_': '..--.-', '"': '.-..-.', '@': '.--.-.', '{': '-.--.', '}': '-.--.-' };
    const MORSE_REV = Object.fromEntries(Object.entries(MORSE).filter(([k]) => !'{}'.includes(k)).map(([k, v]) => [v, k]));
    const B32 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
    const big = s => { const t = String(s).trim(); if (!/^-?(0x[0-9a-f]+|\d+)$/i.test(t)) throw Error(`"${t}" không phải số nguyên.`); return t.startsWith('-') ? -BigInt(t.slice(1)) : BigInt(t); };
    const modpow = (b, e, m) => { if (m === 1n) return 0n; let r = 1n; b = ((b % m) + m) % m; while (e > 0n) { if (e & 1n) r = r * b % m; e >>= 1n; b = b * b % m; } return r; };
    const egcd = (a, b) => { let [r0, r1, s0, s1, t0, t1] = [a, b, 1n, 0n, 0n, 1n]; while (r1 !== 0n) { const q = r0 / r1;[r0, r1] = [r1, r0 - q * r1];[s0, s1] = [s1, s0 - q * s1];[t0, t1] = [t1, t0 - q * t1]; } return [r0, s0, t0]; };
    const nums = s => s.trim().split(/[\s,;]+/).filter(Boolean).map(big);

    const ops = [
        { id: 'b64d', group: 'Encoding', name: 'Base64 decode', desc: 'Giải Base64 (cả base64url).', run: s => showBytes(b64ToBytes(s)) },
        { id: 'b64e', group: 'Encoding', name: 'Base64 encode', desc: 'Mã hoá văn bản (UTF-8) sang Base64.', run: s => bytesToB64(enc.encode(s)) },
        { id: 'hexd', group: 'Encoding', name: 'Hex decode', desc: 'Hex → văn bản. Chấp nhận dấu cách, 0x, dấu hai chấm.', run: s => showBytes(hexToBytes(s)) },
        { id: 'hexe', group: 'Encoding', name: 'Hex encode', desc: 'Văn bản → hex.', run: s => bytesToHex(enc.encode(s)) },
        { id: 'b32d', group: 'Encoding', name: 'Base32 decode', desc: 'Bảng chữ A-Z 2-7.', run: s => { let bits = ''; for (const c of s.toUpperCase().replace(/[=\s]/g, '')) { const v = B32.indexOf(c); if (v < 0) throw Error(`Ký tự không hợp lệ: ${c}`); bits += v.toString(2).padStart(5, '0'); } return showBytes(Uint8Array.from(bits.match(/.{8}/g) || [], b => parseInt(b, 2))); } },
        { id: 'b32e', group: 'Encoding', name: 'Base32 encode', desc: 'Văn bản → Base32.', run: s => { const bits = Array.from(enc.encode(s), b => b.toString(2).padStart(8, '0')).join(''); let out = (bits.match(/.{1,5}/g) || []).map(c => B32[parseInt(c.padEnd(5, '0'), 2)]).join(''); while (out.length % 8) out += '='; return out; } },
        { id: 'urld', group: 'Encoding', name: 'URL decode', desc: '%66%6c → fl', run: s => decodeURIComponent(s.replace(/\+/g, ' ')) },
        { id: 'urle', group: 'Encoding', name: 'URL encode (mọi ký tự)', desc: 'Mã hoá mọi byte thành %xx.', run: s => Array.from(enc.encode(s), b => '%' + b.toString(16).padStart(2, '0')).join('') },
        { id: 'bind', group: 'Encoding', name: 'Nhị phân → văn bản', desc: 'Nhóm 8 bit, cách nhau bởi dấu cách hoặc liền.', run: s => { const t = s.replace(/[^01]/g, ''); if (t.length % 8) throw Error('Số bit không chia hết cho 8.'); return showBytes(Uint8Array.from(t.match(/.{8}/g) || [], b => parseInt(b, 2))); } },
        { id: 'bine', group: 'Encoding', name: 'Văn bản → nhị phân', desc: '', run: s => Array.from(enc.encode(s), b => b.toString(2).padStart(8, '0')).join(' ') },
        { id: 'decd', group: 'Encoding', name: 'Thập phân → văn bản', desc: 'Ví dụ: 102 108 97 103', run: s => showBytes(Uint8Array.from(s.trim().split(/[\s,]+/).filter(Boolean), x => { const n = Number(x); if (!Number.isInteger(n) || n < 0 || n > 255) throw Error(`${x} không phải byte 0-255`); return n; })) },
        { id: 'dece', group: 'Encoding', name: 'Văn bản → thập phân', desc: '', run: s => Array.from(enc.encode(s)).join(' ') },
        { id: 'base', group: 'Encoding', name: 'Đổi hệ cơ số', desc: 'Nhập số: 255, 0xff, 0b1111, 0o17.', run: s => { const t = s.trim().toLowerCase(); let n; if (/^0b[01]+$/.test(t)) n = BigInt(t); else if (/^0o[0-7]+$/.test(t)) n = BigInt(t); else n = big(t); return `DEC  ${n}\nHEX  0x${n.toString(16)}\nOCT  0o${n.toString(8)}\nBIN  0b${n.toString(2)}`; } },

        { id: 'rot13', group: 'Cổ điển', name: 'ROT13', desc: 'Dịch 13 — áp dụng 2 lần ra bản gốc.', run: s => shift(s, 13) },
        { id: 'caesar', group: 'Cổ điển', name: 'Caesar (dịch k)', desc: 'k dương = dịch tới, âm = dịch lùi.', params: [{ id: 'k', label: 'k', default: '3' }], run: (s, p) => shift(s, Number(p.k) || 0) },
        { id: 'caesarbf', group: 'Cổ điển', name: 'Caesar brute-force', desc: 'In cả 25 khả năng (dịch lùi k).', run: s => Array.from({ length: 25 }, (_, i) => `${String(i + 1).padStart(2, ' ')}: ${shift(s, -(i + 1))}`).join('\n') },
        { id: 'atbash', group: 'Cổ điển', name: 'Atbash', desc: 'A↔Z, B↔Y…', run: s => s.replace(/[a-z]/gi, c => { const base = c <= 'Z' ? 65 : 97; return String.fromCharCode(base + 25 - (c.charCodeAt(0) - base)); }) },
        { id: 'vigd', group: 'Cổ điển', name: 'Vigenère decode', desc: 'Ký tự ngoài a-z giữ nguyên, không tiêu thụ khoá.', params: [{ id: 'key', label: 'Khoá', default: 'KEY' }], run: (s, p) => { const k = (p.key || '').toLowerCase().replace(/[^a-z]/g, ''); if (!k) throw Error('Khoá phải có chữ cái.'); let j = 0; return s.replace(/[a-z]/gi, c => shift(c, -(k.charCodeAt(j++ % k.length) - 97))); } },
        { id: 'vige', group: 'Cổ điển', name: 'Vigenère encode', desc: '', params: [{ id: 'key', label: 'Khoá', default: 'KEY' }], run: (s, p) => { const k = (p.key || '').toLowerCase().replace(/[^a-z]/g, ''); if (!k) throw Error('Khoá phải có chữ cái.'); let j = 0; return s.replace(/[a-z]/gi, c => shift(c, k.charCodeAt(j++ % k.length) - 97)); } },
        { id: 'morsed', group: 'Cổ điển', name: 'Morse decode', desc: 'Chữ cách nhau bởi dấu cách, từ cách nhau bởi /.', run: s => s.trim().split(/\s*\/\s*|\s{3,}/).map(w => w.split(/\s+/).map(c => MORSE_REV[c] ?? (c ? '?' : '')).join('')).join(' ') },
        { id: 'morsee', group: 'Cổ điển', name: 'Morse encode', desc: '', run: s => s.toUpperCase().split(/\s+/).map(w => [...w].map(c => MORSE[c] || '?').join(' ')).join(' / ') },

        { id: 'xor', group: 'XOR', name: 'XOR với khoá', desc: 'Input dạng hex hoặc văn bản; khoá lặp lại.', params: [{ id: 'inmode', label: 'Input là', type: 'select', options: ['hex', 'text'], default: 'hex' }, { id: 'key', label: 'Khoá', default: '42' }, { id: 'keymode', label: 'Khoá là', type: 'select', options: ['hex', 'text'], default: 'hex' }], run: (s, p) => { const d = p.inmode === 'text' ? enc.encode(s) : hexToBytes(s), k = keyBytes(p.key || '', p.keymode); if (!k.length) throw Error('Khoá rỗng.'); const r = d.map((b, i) => b ^ k[i % k.length]); return `${printable(r)}\n\n[hex] ${bytesToHex(r)}`; } },
        { id: 'xorbf', group: 'XOR', name: 'XOR 1 byte brute-force', desc: 'Input hex; liệt kê khoá cho kết quả in được.', run: s => { const d = hexToBytes(s), res = []; for (let k = 0; k < 256; k++) { const r = d.map(b => b ^ k); if (isPrintable(r)) res.push(`0x${k.toString(16).padStart(2, '0')}: ${dec.decode(r)}`); } return res.join('\n') || 'Không có khoá nào cho kết quả toàn ký tự in được.'; } },

        { id: 'md5', group: 'Hash', name: 'MD5', desc: 'Băm văn bản (UTF-8). Mỗi dòng một chuỗi nếu bật.', params: [{ id: 'lines', label: 'Mỗi dòng riêng', type: 'select', options: ['không', 'có'], default: 'không' }], run: (s, p) => p.lines === 'có' ? s.split('\n').filter(Boolean).map(l => `${Hash.md5(l)}  ${l}`).join('\n') : Hash.md5(s) },
        { id: 'sha1', group: 'Hash', name: 'SHA-1', desc: '', run: s => Hash.sha1(s) },
        { id: 'sha256', group: 'Hash', name: 'SHA-256', desc: '', run: s => Hash.sha256(s) },
        { id: 'hashid', group: 'Hash', name: 'Nhận diện hash', desc: 'Đoán thuật toán theo độ dài/định dạng.', run: s => { const t = s.trim(); if (/^\$2[aby]\$/.test(t)) return 'bcrypt'; if (/^\$6\$/.test(t)) return 'sha512crypt (Linux /etc/shadow)'; if (/^\$5\$/.test(t)) return 'sha256crypt'; if (/^\$1\$/.test(t)) return 'md5crypt'; if (/^\$argon2/.test(t)) return 'Argon2'; if (!/^[0-9a-f]+$/i.test(t)) return 'Không phải chuỗi hex — có thể là Base64 của hash, hoặc định dạng khác.'; return ({ 32: 'MD5 (hoặc NTLM, MD4)', 40: 'SHA-1', 56: 'SHA-224', 64: 'SHA-256 (hoặc SHA3-256)', 96: 'SHA-384', 128: 'SHA-512 (hoặc SHA3-512)' })[t.length] || `Hex dài ${t.length} — không khớp hash phổ biến.`; } },

        { id: 'jwt', group: 'Web', name: 'JWT decode', desc: 'Giải header và payload (không xác minh chữ ký).', run: s => { const parts = s.trim().split('.'); if (parts.length < 2) throw Error('JWT cần dạng header.payload.signature'); const j = p => JSON.stringify(JSON.parse(dec.decode(b64ToBytes(p))), null, 2); let out = `HEADER\n${j(parts[0])}\n\nPAYLOAD\n${j(parts[1])}`; const pl = JSON.parse(dec.decode(b64ToBytes(parts[1]))); for (const k of ['exp', 'iat', 'nbf']) if (typeof pl[k] === 'number') out += `\n${k} = ${new Date(pl[k] * 1000).toISOString()}`; return out + `\n\nSIGNATURE (base64url)\n${parts[2] || '(trống)'}`; } },
        { id: 'html', group: 'Web', name: 'HTML entities decode', desc: '&#65; &lt; &amp;…', run: s => { const t = document.createElement('textarea'); t.innerHTML = s.replace(/</g, '&lt;'); return t.value; } },
        { id: 'ts', group: 'Web', name: 'Unix timestamp → ngày', desc: 'Giây hoặc mili-giây.', run: s => s.trim().split(/\s+/).map(x => { let n = Number(x); if (!Number.isFinite(n)) return `${x}: không hợp lệ`; if (n > 1e12) n /= 1000; const d = new Date(n * 1000); return `${x}: ${d.toISOString()}  (giờ VN: ${d.toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' })})`; }).join('\n') },

        { id: 'powmod', group: 'Số học', name: 'Luỹ thừa modulo a^e mod n', desc: 'Nhập: a e n', run: s => { const [a, e, n] = nums(s); if (n === undefined) throw Error('Cần 3 số: a e n'); if (e < 0n) throw Error('e phải ≥ 0'); return String(modpow(a, e, n)); } },
        { id: 'modinv', group: 'Số học', name: 'Nghịch đảo modulo', desc: 'Nhập: a m → a⁻¹ mod m', run: s => { const [a, m] = nums(s); if (m === undefined) throw Error('Cần 2 số: a m'); const [g, x] = egcd(((a % m) + m) % m, m); if (g !== 1n) throw Error(`Không tồn tại (gcd = ${g}).`); return String(((x % m) + m) % m); } },
        { id: 'gcd', group: 'Số học', name: 'GCD', desc: 'Nhập nhiều số.', run: s => { const v = nums(s); if (v.length < 2) throw Error('Cần ít nhất 2 số'); return String(v.reduce((a, b) => egcd(a < 0n ? -a : a, b < 0n ? -b : b)[0])); } },
        { id: 'rsa', group: 'Số học', name: 'RSA giải mã (biết p, q)', desc: 'Nhập: p q e c', run: s => { const [p, q, e, c] = nums(s); if (c === undefined) throw Error('Cần 4 số: p q e c'); const n = p * q, phi = (p - 1n) * (q - 1n); const [g, x] = egcd(e % phi, phi); if (g !== 1n) throw Error('gcd(e, φ) ≠ 1'); const d = ((x % phi) + phi) % phi, m = modpow(c, d, n); let h = m.toString(16); if (h.length % 2) h = '0' + h; const b = hexToBytes(h); return `n = ${n}\nφ = ${phi}\nd = ${d}\nm = ${m}\nm (văn bản) = ${printable(b)}`; } },
        { id: 'int2txt', group: 'Số học', name: 'Số nguyên lớn → văn bản', desc: 'long_to_bytes (big-endian).', run: s => { let h = big(s).toString(16); if (h.length % 2) h = '0' + h; return showBytes(hexToBytes(h)); } },
        { id: 'txt2int', group: 'Số học', name: 'Văn bản → số nguyên lớn', desc: 'bytes_to_long (big-endian).', run: s => String(BigInt('0x' + (bytesToHex(enc.encode(s)) || '0'))) },

        { id: 'bf', group: 'Khác', name: 'Brainfuck', desc: 'Chạy chương trình Brainfuck (giới hạn 2 triệu bước).', run: s => { const code = s.replace(/[^+\-<>[\].,]/g, ''), tape = new Uint8Array(30000), jump = {}, st = []; for (let i = 0; i < code.length; i++) { if (code[i] === '[') st.push(i); else if (code[i] === ']') { if (!st.length) throw Error('Thiếu ['); const j = st.pop(); jump[i] = j; jump[j] = i; } } if (st.length) throw Error('Thiếu ]'); let p = 0, out = '', steps = 0; for (let i = 0; i < code.length; i++) { if (++steps > 2e6) { out += '\n[dừng: quá 2 triệu bước]'; break; } const c = code[i]; if (c === '>') p = (p + 1) % 30000; else if (c === '<') p = (p + 29999) % 30000; else if (c === '+') tape[p]++; else if (c === '-') tape[p]--; else if (c === '.') out += String.fromCharCode(tape[p]); else if (c === '[' && !tape[p]) i = jump[i]; else if (c === ']' && tape[p]) i = jump[i]; } return out; } },
        { id: 'reverse', group: 'Khác', name: 'Đảo ngược chuỗi', desc: '', run: s => [...s].reverse().join('') },
        { id: 'freq', group: 'Khác', name: 'Tần suất chữ cái', desc: 'Hữu ích cho mật mã thay thế.', run: s => { const c = {}; let n = 0; for (const ch of s.toLowerCase()) if (/[a-z]/.test(ch)) { c[ch] = (c[ch] || 0) + 1; n++; } if (!n) return 'Không có chữ cái a-z.'; return Object.entries(c).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k}  ${String(v).padStart(4)}  ${(v / n * 100).toFixed(1).padStart(5)}%  ${'█'.repeat(Math.round(v / n * 60))}`).join('\n') + '\n\nTiếng Anh: e t a o i n s h r d l u'; } },
        { id: 'strings', group: 'Khác', name: 'Strings từ hex', desc: 'Trích chuỗi in được dài ≥ 4 từ dữ liệu hex.', run: s => { const b = hexToBytes(s), out = []; let cur = ''; for (const x of b) { if (x >= 32 && x < 127) cur += String.fromCharCode(x); else { if (cur.length >= 4) out.push(cur); cur = ''; } } if (cur.length >= 4) out.push(cur); return out.join('\n') || '(không có chuỗi ≥ 4 ký tự)'; } },
        { id: 'count', group: 'Khác', name: 'Đếm ký tự / byte', desc: '', run: s => `Ký tự: ${[...s].length}\nByte (UTF-8): ${enc.encode(s).length}\nDòng: ${s.split('\n').length}\nTừ: ${s.trim() ? s.trim().split(/\s+/).length : 0}` }
    ];

    global.Tools = { ops };
})(window);
