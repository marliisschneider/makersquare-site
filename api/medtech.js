// /api/medtech: serves the password-gated /medtech pages (landing, assessment, stats).
// This repo is public, so the pages are stored encrypted (api/_medtech-pages.js, built from MakerSquare-Ops/medtech-site).
// The password unlocks a key; the key lives in an HttpOnly cookie and decrypts the page on each request.
import { scryptSync, createHash, createDecipheriv } from 'node:crypto';
import PAGES, { VERIFIER } from './_medtech-pages.js';

const COOKIE = 'mt';
const PATHS = { landing: '/medtech', assessment: '/medtech/assessment', stats: '/medtech/stats' };
const derive = (pw) => scryptSync(String(pw).trim().toLowerCase(), 'mks-medtech-2027', 32, { N: 32768, r: 8, p: 1, maxmem: 64 * 1024 * 1024 }).toString('hex');
const valid = (hex) => /^[0-9a-f]{64}$/.test(hex) && createHash('sha256').update(hex).digest('hex') === VERIFIER;
const cookieKey = (req) => (String(req.headers.cookie || '').match(/(?:^|;\s*)mt=([0-9a-f]{64})/) || [])[1] || '';

function decrypt(b64, hex) {
  const b = Buffer.from(b64, 'base64');
  const d = createDecipheriv('aes-256-gcm', Buffer.from(hex, 'hex'), b.subarray(0, 12));
  d.setAuthTag(b.subarray(12, 28));
  return Buffer.concat([d.update(b.subarray(28)), d.final()]).toString('utf8');
}

function gate(page, error) {
  return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow">
<title>Private page | MakerSquare</title><link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Fustat:wght@700;800&family=Inter:wght@400;600&display=swap">
<style>body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;background:#f7f7fb;font:16px/1.6 Inter,-apple-system,Arial,sans-serif;color:#1a1a2e;padding:20px;box-sizing:border-box}
form{background:#fff;border:1px solid rgba(24,24,73,.07);border-radius:20px;padding:32px;max-width:400px;width:100%;box-shadow:0 8px 30px rgba(24,24,73,.06)}
img{height:38px;display:block;margin-bottom:22px}h1{font:800 1.5rem Fustat,Arial,sans-serif;color:#181849;margin:0 0 6px}p{margin:0 0 18px;color:#6b6b8d;font-size:.95rem}
label{display:block;font-weight:600;color:#181849;margin-bottom:6px}input{width:100%;box-sizing:border-box;font:inherit;font-size:16px;min-height:52px;border:1.5px solid #c3cbe6;border-radius:12px;padding:12px 14px}
input:focus{outline:0;border-color:#403DD8;box-shadow:0 0 0 3px #ECF0FD}button{margin-top:16px;width:100%;min-height:52px;border:0;border-radius:12px;background:#403DD8;color:#fff;font:700 1rem Fustat,Arial,sans-serif;cursor:pointer}
.e{color:#8f2a2a;background:#fdf2f2;border-radius:10px;padding:10px 12px;font-size:.9rem;margin:0 0 14px}</style></head>
<body><form method="post" action="${PATHS[page]}"><img src="/images/makersquare-logo-on-light.png" alt="MakerSquare" width="1160" height="300"><h1>This page is private</h1><p>Enter the password you were given to continue.</p>
${error ? '<p class="e">That password didn\'t work. Please try again.</p>' : ''}<label for="pw">Password</label><input id="pw" name="password" type="password" autocomplete="current-password" autocapitalize="none" autofocus required><button>Continue</button></form></body></html>`;
}

export default function handler(req, res) {
  const page = PATHS[req.query?.p] ? req.query.p : 'landing';
  res.setHeader('X-Robots-Tag', 'noindex, nofollow');
  res.setHeader('Cache-Control', 'private, no-store');
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  if (req.method === 'POST') {
    let pw = req.body?.password;
    if (pw === undefined && typeof req.body === 'string') pw = new URLSearchParams(req.body).get('password');
    const hex = pw ? derive(String(pw).slice(0, 100)) : '';
    if (valid(hex)) {
      res.setHeader('Set-Cookie', `${COOKIE}=${hex}; Path=/; Max-Age=2592000; HttpOnly; Secure; SameSite=Lax`);
      res.setHeader('Location', PATHS[page]);
      return res.status(303).end();
    }
    return res.status(401).send(gate(page, true));
  }
  const hex = cookieKey(req);
  if (!valid(hex)) return res.status(200).send(gate(page, false));
  return res.status(200).send(decrypt(PAGES[page], hex).replace("'__MT_KEY__'", JSON.stringify(hex)));
}
