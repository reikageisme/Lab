#!/usr/bin/env node
// Local preview server for dist/ with the same security headers as nginx.conf.
'use strict';
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, 'dist');
const port = Number(process.env.PORT || 8080);
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.json': 'application/json', '.png': 'image/png', '.ico': 'image/x-icon' };
const headers = {
    'Content-Security-Policy': "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; connect-src 'self'; font-src 'self'; object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'",
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'no-referrer',
    'X-Frame-Options': 'DENY',
    'Permissions-Policy': 'camera=(), microphone=(), geolocation=()'
};

http.createServer((req, res) => {
    let url;
    try { url = decodeURIComponent(new URL(req.url, 'http://x').pathname); } catch { res.writeHead(400); return res.end(); }
    if (req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(405, headers); return res.end(); }
    if (url === '/healthz') { res.writeHead(200, { ...headers, 'Content-Type': 'text/plain' }); return res.end('ok'); }
    const file = path.normalize(path.join(root, url === '/' ? 'index.html' : url));
    if (!file.startsWith(root + path.sep)) { res.writeHead(403, headers); return res.end(); }
    fs.readFile(file, (err, data) => {
        if (err) { res.writeHead(404, { ...headers, 'Content-Type': 'text/plain; charset=utf-8' }); return res.end('Không tìm thấy'); }
        const ext = path.extname(file);
        res.writeHead(200, { ...headers, 'Content-Type': types[ext] || 'application/octet-stream', 'Cache-Control': ext === '.html' ? 'no-cache' : 'public, max-age=31536000, immutable' });
        res.end(req.method === 'HEAD' ? undefined : data);
    });
}).listen(port, () => console.log(`CTF Academy preview: http://localhost:${port}`));
