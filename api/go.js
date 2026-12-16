// /api/go: private short links (/word-and-word). Names and destinations are stored scrambled because this repo is public.
// vercel.json only sends a path here when no real page matches it. Unknown names get the normal 404 page.
import { scryptSync, createDecipheriv } from 'node:crypto';

const LINKS = {
  'c6a2cef746119ab67fa3029d68b56167':
    'XX3K4SS4UGxxEAeZKf7dzRXt46LJGJSwizUbAXbT5kzpVc7MnZHEPyE76vXi22L2x7UUZsUtOCQcidG6zUQZz91/1TQWiAz9kq9fozis6okK2QEJHb9bYXAHf/coTsdflNQ=',
};

export default async function handler(req, res) {
  res.setHeader('X-Robots-Tag', 'noindex, nofollow');
  const slug = String(req.query?.s || '').slice(0, 80).toLowerCase().replace(/[^a-z]/g, '');
  const d = scryptSync(slug, 'mks-go', 48);
  const entry = LINKS[d.subarray(32).toString('hex')];
  if (entry) {
    const b = Buffer.from(entry, 'base64');
    const c = createDecipheriv('aes-256-gcm', d.subarray(0, 32), b.subarray(0, 12));
    c.setAuthTag(b.subarray(12, 28));
    const url = Buffer.concat([c.update(b.subarray(28)), c.final()]).toString('utf8');
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('Location', url);
    return res.status(302).end();
  }
  const page = await fetch('https://www.makersquare.ai/404').then((r) => r.text()).catch(() => 'Page not found');
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  return res.status(404).send(page);
}
