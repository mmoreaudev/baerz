// Outils partagés par les fonctions /api (les fichiers commençant par _ ne sont pas des routes sur Vercel).
import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';

export const PLATFORMS = ['youtube', 'tiktok', 'spotify', 'instagram', 'discord', 'pinterest', 'x', 'telegram', 'link'];
export const MAX_LINKS = 20;

const DEFAULT_LINKS = [
  { platform: 'youtube', url: 'https://youtube.com' },
  { platform: 'tiktok', url: 'https://tiktok.com' },
  { platform: 'spotify', url: 'https://open.spotify.com' },
  { platform: 'instagram', url: 'https://instagram.com' },
  { platform: 'discord', url: 'https://discord.com' }
];

const KEY = 'baerz:links';
const COOKIE = 'baerz_admin';
const SESSION_MS = 12 * 60 * 60 * 1000;

// Stockage : Upstash Redis (intégration Vercel Marketplace) si configuré, sinon fichier local en dev.
const redisUrl = () => process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const redisToken = () => process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
const isHostedVercel = () => process.env.VERCEL === '1' && process.env.VERCEL_ENV && process.env.VERCEL_ENV !== 'development';
const LOCAL_FILE = path.join(process.cwd(), '.data', 'links.json');

async function redis(command) {
  const r = await fetch(redisUrl(), {
    method: 'POST',
    headers: { Authorization: `Bearer ${redisToken()}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(command)
  });
  if (!r.ok) throw new Error(`Redis ${r.status}`);
  return (await r.json()).result;
}

export async function readLinks() {
  try {
    if (redisUrl() && redisToken()) {
      const v = await redis(['GET', KEY]);
      if (v) return JSON.parse(v);
    } else if (!isHostedVercel()) {
      return JSON.parse(await fs.readFile(LOCAL_FILE, 'utf8'));
    }
  } catch (e) {
    if (e.code !== 'ENOENT') console.error('readLinks', e);
  }
  return DEFAULT_LINKS;
}

export async function writeLinks(links) {
  if (redisUrl() && redisToken()) {
    await redis(['SET', KEY, JSON.stringify(links)]);
    return;
  }
  if (isHostedVercel()) {
    const err = new Error("Aucun stockage configuré : ajoute l'intégration Upstash Redis au projet Vercel.");
    err.status = 503;
    throw err;
  }
  await fs.mkdir(path.dirname(LOCAL_FILE), { recursive: true });
  await fs.writeFile(LOCAL_FILE, JSON.stringify(links, null, 2));
}

export function validateLinks(input) {
  if (!Array.isArray(input) || input.length > MAX_LINKS) return null;
  const out = [];
  for (const item of input) {
    if (!item || !PLATFORMS.includes(item.platform) || typeof item.url !== 'string') return null;
    const url = item.url.trim();
    if (!url || url.length > 500) return null;
    let u;
    try { u = new URL(url); } catch { return null; }
    if (u.protocol !== 'https:' && u.protocol !== 'http:') return null;
    out.push({ platform: item.platform, url: u.href });
  }
  return out;
}

// Authentification : mot de passe dans ADMIN_PASSWORD, session signée en cookie HttpOnly.
const secret = () => process.env.ADMIN_SECRET || process.env.ADMIN_PASSWORD || '';
const sign = (exp) => crypto.createHmac('sha256', secret()).update(String(exp)).digest('hex');
const hash = (s) => crypto.createHash('sha256').update(String(s)).digest();

export function checkPassword(pw) {
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected || typeof pw !== 'string') return false;
  return crypto.timingSafeEqual(hash(pw), hash(expected));
}

export function isAuthed(req) {
  if (!secret()) return false;
  const m = (req.headers.cookie || '').match(new RegExp(`(?:^|;\\s*)${COOKIE}=([^;]+)`));
  if (!m) return false;
  const [exp, sig] = decodeURIComponent(m[1]).split('.');
  if (!exp || !sig || Date.now() > Number(exp)) return false;
  const a = Buffer.from(sig), b = Buffer.from(sign(exp));
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

const secureFlag = () => (isHostedVercel() ? '; Secure' : '');

export function sessionCookie() {
  const exp = Date.now() + SESSION_MS;
  return `${COOKIE}=${exp}.${sign(exp)}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${SESSION_MS / 1000}${secureFlag()}`;
}

export const clearCookie = () => `${COOKIE}=; Path=/; HttpOnly; SameSite=Strict; Max-Age=0${secureFlag()}`;

// Petits utilitaires HTTP indépendants du runtime.
export async function readJson(req) {
  if (req.body !== undefined) return typeof req.body === 'string' ? JSON.parse(req.body || 'null') : req.body;
  let raw = '';
  for await (const chunk of req) {
    raw += chunk;
    if (raw.length > 50_000) throw new Error('Body too large');
  }
  return raw ? JSON.parse(raw) : null;
}

export function send(res, status, data, headers = {}) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  for (const [k, v] of Object.entries(headers)) res.setHeader(k, v);
  res.end(JSON.stringify(data));
}
