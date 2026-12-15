'use strict';
// «Ёлка желаний» — весь сервер в одном файле.
// Никаких внешних библиотек: нужен только Node.js 22.13+ (в нём есть SQLite).

const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { DatabaseSync } = require('node:sqlite');
const { isValidTz, computeOpenAt } = require('./lib/time');

// ---------- Настройки (можно менять через переменные окружения) ----------
const CONFIG = {
  port: Number(process.env.PORT || 3000),
  host: process.env.HOST || '127.0.0.1',
  publicUrl: (process.env.PUBLIC_URL || 'http://localhost:3000').replace(/\/+$/, ''), // вместе с BASE_PATH, если он есть
  basePath: (process.env.BASE_PATH || '').replace(/\/+$/, ''), // например /elka — если сайт живёт не в корне домена
  dbPath: process.env.DB_PATH || path.join(__dirname, 'data', 'elka.db'),
  backupDir: process.env.BACKUP_DIR || path.join(__dirname, 'backups'),
  backupKeep: Number(process.env.BACKUP_KEEP || 14),
  trustProxy: process.env.TRUST_PROXY === '1', // включить, когда стоит за Caddy
  fakeNow: process.env.FAKE_NOW || '',         // для проверки: «представим, что сейчас…»
  deleteAfterDays: Number(process.env.DELETE_AFTER_DAYS || 60),
  statsKey: process.env.STATS_KEY || '',       // ключ к странице статистики (если пусто — создаётся сам)
  statsTz: process.env.STATS_TZ || 'Asia/Yekaterinburg', // по какому времени считать «сегодня»
};

const MAX_TOYS = 50;
const TOY_TYPES = ['olivier', 'mandarin', 'cat', 'ball', 'sock', 'pelmen', 'snowman', 'herring', 'remote',
  'champagne', 'gingerbread', 'santa', 'deer', 'bell', 'icicle', 'candy', 'cucumber', 'mitten', 'holodets', 'cracker', 'bunny', 'clock', 'penguin', 'cone'];
const LIMITS = { treeName: 40, author: 40, wish: 200 };
const PUBLIC_DIR = path.join(__dirname, 'public');
if (CONFIG.basePath && !/^(\/[a-z0-9-]+)+$/.test(CONFIG.basePath)) throw new Error('BASE_PATH: только вида /elka');
const ID_RE = /^[A-Za-z0-9_-]{8,16}$/;

// ---------- Часы (с возможностью «перемотать» для проверки) ----------
const bootReal = Date.now();
const fakeStart = CONFIG.fakeNow ? Date.parse(CONFIG.fakeNow) : NaN;
if (CONFIG.fakeNow && Number.isNaN(fakeStart)) throw new Error('FAKE_NOW: непонятная дата');
let clock = () => (Number.isNaN(fakeStart) ? Date.now() : fakeStart + (Date.now() - bootReal));

// ---------- База данных ----------
let db;
function openDb(file) {
  if (file !== ':memory:') fs.mkdirSync(path.dirname(file), { recursive: true });
  db = new DatabaseSync(file);
  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;
    PRAGMA busy_timeout = 3000;
    CREATE TABLE IF NOT EXISTS trees (
      id         TEXT PRIMARY KEY,
      name       TEXT NOT NULL,
      owner_hash TEXT NOT NULL,
      tz         TEXT NOT NULL,
      open_at    INTEGER NOT NULL,
      created_at INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS toys (
      id         TEXT PRIMARY KEY,
      tree_id    TEXT NOT NULL REFERENCES trees(id) ON DELETE CASCADE,
      type       TEXT NOT NULL,
      author     TEXT NOT NULL,
      wish       TEXT NOT NULL,
      slot       INTEGER NOT NULL,
      created_at INTEGER NOT NULL
    );
    CREATE INDEX IF NOT EXISTS toys_by_tree ON toys(tree_id);
    -- Статистика: только счётчики по дням, без IP, имён и cookie
    CREATE TABLE IF NOT EXISTS stats (
      day TEXT NOT NULL,
      key TEXT NOT NULL,
      n   INTEGER NOT NULL DEFAULT 0,
      PRIMARY KEY (day, key)
    );
  `);
}

const q = {}; // подготовленные запросы
function prepare() {
  q.insertTree = db.prepare('INSERT INTO trees (id,name,owner_hash,tz,open_at,created_at) VALUES (?,?,?,?,?,?)');
  q.getTree = db.prepare('SELECT * FROM trees WHERE id = ?');
  q.deleteTree = db.prepare('DELETE FROM trees WHERE id = ?');
  q.toysPublic = db.prepare('SELECT id, type, slot FROM toys WHERE tree_id = ? ORDER BY created_at');
  q.toysOwner = db.prepare('SELECT id, type, slot, author, wish, created_at FROM toys WHERE tree_id = ? ORDER BY created_at');
  q.slots = db.prepare('SELECT slot FROM toys WHERE tree_id = ?');
  q.insertToy = db.prepare('INSERT INTO toys (id,tree_id,type,author,wish,slot,created_at) VALUES (?,?,?,?,?,?,?)');
  q.deleteToy = db.prepare('DELETE FROM toys WHERE id = ? AND tree_id = ?');
  q.cleanup = db.prepare('DELETE FROM trees WHERE open_at < ?');
  q.statInc = db.prepare('INSERT INTO stats (day, key, n) VALUES (?, ?, 1) ON CONFLICT(day, key) DO UPDATE SET n = n + 1');
  q.statDays = db.prepare('SELECT day, key, n FROM stats WHERE day >= ? ORDER BY day');
  q.statTotals = db.prepare('SELECT key, SUM(n) AS n FROM stats GROUP BY key');
  q.countTrees = db.prepare('SELECT COUNT(*) AS n FROM trees');
  q.countToys = db.prepare('SELECT COUNT(*) AS n FROM toys');
  q.countTreesWithToys = db.prepare('SELECT COUNT(DISTINCT tree_id) AS n FROM toys');
}

// ---------- Статистика (свой простой счётчик) ----------
// Считаем только количество: сколько раз открыли страницу, создали ёлку, повесили игрушку.
// Ничего о людях не храним. Роботы мессенджеров (превью ссылок) не считаются.
const BOT_RE = /bot|crawl|spider|preview|slurp|facebookexternalhit|vkshare|whatsapp|telegram|discord|slack|curl|wget|python|headless|lighthouse|okhttp|go-http|yandex|google|bing/i;
const isBot = (req) => BOT_RE.test(String(req.headers['user-agent'] || '')) || !req.headers['user-agent'];
function statDay(ms = clock()) {
  try { return new Intl.DateTimeFormat('sv-SE', { timeZone: CONFIG.statsTz }).format(ms); } catch { return new Date(ms).toISOString().slice(0, 10); }
}
let seenDay = '';
let seen = new Set(); // кто уже был сегодня (хэш с солью, живёт только в памяти до полуночи)
function track(key, req) {
  try {
    if (req && isBot(req)) return;
    const day = statDay();
    q.statInc.run(day, key);
    if (req) {
      if (day !== seenDay) { seenDay = day; seen = new Set(); }
      const who = clientKey(req) + sha256(String(req.headers['user-agent'] || '')).slice(0, 8);
      if (!seen.has(who)) { seen.add(who); q.statInc.run(day, 'visitors'); }
    }
  } catch (err) { console.error('Статистика:', err.message); }
}
function statsKey() {
  if (CONFIG.statsKey) return CONFIG.statsKey;
  if (CONFIG.dbPath === ':memory:') return (CONFIG.statsKey = randomId(18));
  const file = path.join(path.dirname(CONFIG.dbPath), 'stats-key.txt');
  try { CONFIG.statsKey = fs.readFileSync(file, 'utf8').trim(); } catch {}
  if (!CONFIG.statsKey) {
    CONFIG.statsKey = randomId(18);
    try { fs.writeFileSync(file, CONFIG.statsKey + '\n', { mode: 0o600 }); } catch (err) { console.error('Не удалось сохранить ключ статистики:', err.message); }
  }
  return CONFIG.statsKey;
}
function statsOk(key) {
  const real = statsKey();
  if (typeof key !== 'string' || key.length !== real.length) return false;
  return crypto.timingSafeEqual(Buffer.from(key), Buffer.from(real));
}

// ---------- Мелкие помощники ----------
const randomId = (bytes) => crypto.randomBytes(bytes).toString('base64url');
const sha256 = (s) => crypto.createHash('sha256').update(s).digest('hex');

function ownerOk(tree, key) {
  if (typeof key !== 'string' || key.length < 20 || key.length > 64) return false;
  const a = Buffer.from(sha256(key), 'hex');
  const b = Buffer.from(tree.owner_hash, 'hex');
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

// Чистим текст: убираем невидимые/управляющие символы, лишние пробелы.
function cleanText(value, max, { multiline = false } = {}) {
  if (typeof value !== 'string') return null;
  let s = value.normalize('NFC')
    .replace(/\r\n?/g, '\n')
    .replace(/[\u0000-\u0009\u000B-\u001F\u007F-\u009F​-‏‪-‮⁠-⁩﻿]/g, '');
  s = multiline ? s.replace(/[ \t]+/g, ' ').replace(/\n{3,}/g, '\n\n') : s.replace(/\s+/g, ' ');
  s = s.trim();
  if (!s || [...s].length > max) return null;
  return s;
}

const LINK_RE = /(https?:\/\/|www\.|t\.me\/|\b[a-z0-9-]+\.(ru|com|net|org|xyz|io|me|su|рф|top|info)\b)/i;

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

// ---------- Защита от спама: простые счётчики в памяти ----------
// IP-адреса НЕ сохраняются в базу, а в памяти хранятся только как хэш с солью.
const ipSalt = randomId(16);
const hits = new Map();
function allow(key, limit, windowMs) {
  const now = Date.now();
  let e = hits.get(key);
  if (!e || now > e.reset) { e = { n: 0, reset: now + windowMs }; hits.set(key, e); }
  e.n += 1;
  return e.n <= limit;
}
setInterval(() => { const now = Date.now(); for (const [k, e] of hits) if (now > e.reset) hits.delete(k); }, 60_000).unref();

function clientKey(req) {
  let ip = req.socket.remoteAddress || '';
  if (CONFIG.trustProxy && req.headers['x-forwarded-for']) {
    const parts = String(req.headers['x-forwarded-for']).split(',');
    ip = parts[parts.length - 1].trim();
  }
  return sha256(ipSalt + ip).slice(0, 24);
}

// ---------- HTTP ----------
const SECURITY_HEADERS = {
  'Content-Security-Policy': "default-src 'self'; img-src 'self' data:; style-src 'self'; script-src 'self'; connect-src 'self'; font-src 'self'; object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'",
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'no-referrer',
  'X-Frame-Options': 'DENY',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), interest-cohort=()',
  'Cross-Origin-Opener-Policy': 'same-origin',
};

function send(res, status, body, headers = {}) {
  res.writeHead(status, { ...SECURITY_HEADERS, ...headers });
  res.end(body);
}
function json(res, status, data) {
  send(res, status, JSON.stringify(data), { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
}
const fail = (res, status, error) => json(res, status, { error });

function readJson(req, maxBytes = 4096) {
  return new Promise((resolve, reject) => {
    const type = String(req.headers['content-type'] || '');
    if (!type.startsWith('application/json')) return reject(Object.assign(new Error('bad type'), { status: 415 }));
    let size = 0; const chunks = [];
    req.on('data', (c) => {
      size += c.length;
      if (size > maxBytes) { reject(Object.assign(new Error('too big'), { status: 413 })); req.destroy(); return; }
      chunks.push(c);
    });
    req.on('end', () => {
      try { const v = JSON.parse(Buffer.concat(chunks).toString('utf8')); if (v && typeof v === 'object') resolve(v); else throw 0; }
      catch { reject(Object.assign(new Error('bad json'), { status: 400 })); }
    });
    req.on('error', reject);
  });
}

// ---------- Страница с превью для мессенджеров ----------
const TEMPLATE = fs.readFileSync(path.join(PUBLIC_DIR, 'index.html'), 'utf8');
// Версия файлов сайта: меняется при каждом обновлении, чтобы телефоны сразу брали свежие
const ASSET_V = crypto.createHash('sha1')
  .update(['css/style.css', 'js/toys.js', 'js/tree.js', 'js/app.js'].map((f) => fs.readFileSync(path.join(PUBLIC_DIR, f))).join('\n'))
  .digest('hex').slice(0, 10);
function renderPage(res, { title, description, url, noindex = false, status = 200 }) {
  const html = TEMPLATE
    .replaceAll('{{TITLE}}', escapeHtml(title))
    .replaceAll('{{DESCRIPTION}}', escapeHtml(description))
    .replaceAll('{{URL}}', escapeHtml(url))
    .replaceAll('{{IMAGE}}', escapeHtml(CONFIG.publicUrl + '/img/og.jpg?v=5'))
    .replaceAll('{{BASE}}', CONFIG.basePath)
    .replaceAll('{{V}}', ASSET_V)
    .replaceAll('{{ROBOTS}}', noindex ? 'noindex, nofollow' : 'index, follow');
  send(res, status, html, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-cache' });
}

const DEFAULT_META = {
  title: 'Ёлка желаний 🎄',
  description: 'Наряди ёлку, позови друзей — пусть повесят игрушки с пожеланиями. Читать можно только в новогоднюю ночь. Подглядывать нельзя, мы проверяли.',
};

// ---------- Статика (css, js, картинки) ----------
const MIME = {
  '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8', '.webmanifest': 'application/manifest+json',
};
function serveStatic(req, res, pathname) {
  const ext = path.extname(pathname);
  if (!MIME[ext] || pathname.includes('..')) return false;
  const file = path.join(PUBLIC_DIR, pathname);
  if (!file.startsWith(PUBLIC_DIR + path.sep)) return false;
  let data;
  try { data = fs.readFileSync(file); } catch { return false; }
  send(res, 200, data, { 'Content-Type': MIME[ext], 'Cache-Control': ['.png', '.jpg', '.webp'].includes(ext) ? 'public, max-age=86400' : 'public, max-age=300' });
  return true;
}

// ---------- API ----------
function treePublic(tree) {
  const now = clock();
  return { id: tree.id, name: tree.name, tz: tree.tz, openAt: tree.open_at, now, opened: now >= tree.open_at };
}

async function handleApi(req, res, pathname) {
  const who = clientKey(req);
  if (!allow('api:' + who, 120, 60_000)) return fail(res, 429, 'Помедленнее, Снегурочка! Передохните минутку.');

  // Создать ёлку
  if (pathname === '/api/trees' && req.method === 'POST') {
    const body = await readJson(req);
    if (body.website) return json(res, 200, { id: randomId(8), ownerKey: randomId(24) }); // ловушка для ботов
    if (!allow('tree:' + who, 5, 3600_000)) return fail(res, 429, 'Вы уже вырастили целый лес! Новую ёлку можно будет посадить через час.');
    const name = cleanText(body.name, LIMITS.treeName);
    if (!name) return fail(res, 400, `Как зовут хозяина ёлки? До ${LIMITS.treeName} знаков.`);
    if (LINK_RE.test(name)) return fail(res, 400, 'Ссылки в имени не растут. Только имя, пожалуйста.');
    const tz = isValidTz(body.tz) ? body.tz : 'Europe/Moscow';
    const id = randomId(8);
    const ownerKey = randomId(24);
    const now = clock();
    q.insertTree.run(id, name, sha256(ownerKey), tz, computeOpenAt(now, tz), now);
    track('tree_created');
    return json(res, 201, { id, ownerKey });
  }

  if (pathname === '/api/stats' && req.method === 'GET') {
    if (!allow('stats:' + clientKey(req), 20, 60_000)) return fail(res, 429, 'Слишком часто. Подождите минутку.');
    if (!statsOk(req.headers['x-stats-key'])) return fail(res, 403, 'Неверный ключ статистики.');
    const from = statDay(clock() - 29 * 86400_000);
    const days = {};
    for (const r of q.statDays.all(from)) (days[r.day] ||= {})[r.key] = r.n;
    const totals = {};
    for (const r of q.statTotals.all()) totals[r.key] = r.n;
    return json(res, 200, {
      today: statDay(), tz: CONFIG.statsTz, days, totals,
      now: { trees: q.countTrees.get().n, toys: q.countToys.get().n, treesWithToys: q.countTreesWithToys.get().n },
    });
  }

  const m = pathname.match(/^\/api\/trees\/([^/]+)(\/owner|\/toys(?:\/([^/]+))?)?$/);
  if (!m || !ID_RE.test(m[1])) return fail(res, 404, 'Тут ничего не растёт.');
  const tree = q.getTree.get(m[1]);
  if (!tree) return fail(res, 404, 'Такой ёлки нет. Может, её унёс Гринч, а может, в ссылке опечатка.');
  const sub = m[2] || '';
  const key = req.headers['x-owner-key'];

  // Посмотреть ёлку (друзьям): только игрушки, без имён и текстов
  if (sub === '' && req.method === 'GET') {
    return json(res, 200, { ...treePublic(tree), toys: q.toysPublic.all(tree.id), max: MAX_TOYS });
  }

  // Удалить ёлку целиком (хозяин)
  if (sub === '' && req.method === 'DELETE') {
    if (!ownerOk(tree, key)) return fail(res, 403, 'Ключ не подошёл.');
    q.deleteTree.run(tree.id);
    return json(res, 200, { ok: true });
  }

  // Посмотреть ёлку (хозяину): имена есть, тексты — только после полуночи
  if (sub === '/owner' && req.method === 'GET') {
    if (!ownerOk(tree, key)) return fail(res, 403, 'Ключ не подошёл. Проверьте, что ссылка скопирована целиком.');
    const info = treePublic(tree);
    const toys = q.toysOwner.all(tree.id).map((t) => ({
      id: t.id, type: t.type, slot: t.slot, author: t.author, createdAt: t.created_at,
      wish: info.opened ? t.wish : null, // ← главное правило: до срока текст не уходит с сервера
    }));
    return json(res, 200, { ...info, toys, max: MAX_TOYS });
  }

  // Повесить игрушку (друг)
  if (sub === '/toys' && req.method === 'POST') {
    const body = await readJson(req);
    if (body.website) return json(res, 201, { ok: true }); // ловушка для ботов: делаем вид, что всё хорошо
    if (typeof body.elapsed === 'number' && body.elapsed < 2500) {
      return fail(res, 429, 'Ого, вы быстрее Деда Мороза на оленях! Подождите пару секунд.');
    }
    if (!allow('toy:' + who, 15, 600_000) || !allow('toytree:' + who + tree.id, 5, 3600_000)) {
      return fail(res, 429, 'Вы повесили уже много игрушек — ветки гнутся! Попробуйте позже.');
    }
    if (!TOY_TYPES.includes(body.type)) return fail(res, 400, 'Выберите игрушку.');
    const author = cleanText(body.author, LIMITS.author);
    if (!author) return fail(res, 400, `Подпишитесь, чтобы хозяин знал, кого благодарить (до ${LIMITS.author} знаков).`);
    const wish = cleanText(body.wish, LIMITS.wish, { multiline: true });
    if (!wish) return fail(res, 400, `Напишите пожелание — от 1 до ${LIMITS.wish} знаков.`);
    if (LINK_RE.test(wish) || LINK_RE.test(author)) return fail(res, 400, 'Ссылки на ёлку не вешаем — только тёплые слова.');

    const used = new Set(q.slots.all(tree.id).map((r) => r.slot));
    if (used.size >= MAX_TOYS) return fail(res, 409, 'Ёлка полностью наряжена! Свободных веток не осталось.');
    let slot = 0; while (used.has(slot)) slot += 1;
    const id = randomId(9);
    q.insertToy.run(id, tree.id, body.type, author, wish, slot, clock());
    track('toy_added');
    return json(res, 201, { ok: true, toy: { id, type: body.type, slot } });
  }

  // Снять игрушку (хозяин)
  if (m[3] && req.method === 'DELETE') {
    if (!ownerOk(tree, key)) return fail(res, 403, 'Ключ не подошёл.');
    const r = q.deleteToy.run(m[3], tree.id);
    return r.changes ? json(res, 200, { ok: true }) : fail(res, 404, 'Игрушка уже снята.');
  }

  return fail(res, 405, 'Так нельзя.');
}

// ---------- Главный обработчик ----------
async function handle(req, res) {
  const url = new URL(req.url, 'http://x');
  let p = url.pathname;
  const B = CONFIG.basePath;
  if (B) {
    if (p === B) return send(res, 301, '', { Location: B + '/' });
    if (!p.startsWith(B + '/')) return send(res, 404, 'Not found', { 'Content-Type': 'text/plain; charset=utf-8' });
    p = p.slice(B.length);
  }
  try {
    if (p.startsWith('/api/')) return await handleApi(req, res, p);
    if (req.method !== 'GET' && req.method !== 'HEAD') return send(res, 405, 'Method not allowed');

    if (p === '/') {
      track(url.searchParams.get('from') === 'thanks' ? 'view_home_from_thanks' : 'view_home', req);
      return renderPage(res, { ...DEFAULT_META, url: CONFIG.publicUrl + '/' });
    }
    if (p === '/stats' || p === '/stats/') {
      return renderPage(res, { title: 'Статистика 🎄', description: 'Статистика', url: CONFIG.publicUrl + '/', noindex: true });
    }

    let m = p.match(/^\/t\/([^/]+)\/?$/);
    if (m) {
      const tree = ID_RE.test(m[1]) ? q.getTree.get(m[1]) : null;
      if (!tree) return renderPage(res, { ...DEFAULT_META, url: CONFIG.publicUrl + '/', noindex: true, status: 404 });
      track('view_friend', req);
      return renderPage(res, {
        title: `Ёлка желаний: ${tree.name} 🎄`,
        description: `Повесь игрушку с пожеланием — ${tree.name} прочитает его в новогоднюю ночь. Оливье, мандарин и сонный кот уже ждут.`,
        url: `${CONFIG.publicUrl}/t/${tree.id}`,
        noindex: true,
      });
    }
    m = p.match(/^\/my\/([^/]+)\/?$/);
    if (m) {
      track('view_owner', req);
      return renderPage(res, { title: 'Моя ёлка желаний 🎄', description: 'Личная страница хозяина ёлки.', url: CONFIG.publicUrl + '/', noindex: true });
    }

    if (serveStatic(req, res, p)) return;
    return renderPage(res, { ...DEFAULT_META, url: CONFIG.publicUrl + '/', noindex: true, status: 404 });
  } catch (err) {
    if (err.status) return fail(res, err.status, err.status === 413 ? 'Слишком длинно — даже для новогоднего тоста.' : 'Странный запрос.');
    console.error(new Date().toISOString(), err);
    return fail(res, 500, 'Что-то сломалось. Эльфы уже чинят.');
  }
}

// ---------- Резервные копии и уборка ----------
function backupNow() {
  if (CONFIG.dbPath === ':memory:') return null;
  fs.mkdirSync(CONFIG.backupDir, { recursive: true });
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  const file = path.join(CONFIG.backupDir, `elka-${stamp}.db`);
  if (file.includes("'")) throw new Error('В пути к резервным копиям не должно быть кавычек');
  db.exec(`VACUUM INTO '${file}'`);
  const old = fs.readdirSync(CONFIG.backupDir).filter((f) => /^elka-.*\.db$/.test(f)).sort();
  for (const f of old.slice(0, Math.max(0, old.length - CONFIG.backupKeep))) fs.unlinkSync(path.join(CONFIG.backupDir, f));
  return file;
}

function dailyChores() {
  try {
    // Минимум данных: ёлки удаляются через DELETE_AFTER_DAYS дней после Нового года.
    const r = q.cleanup.run(clock() - CONFIG.deleteAfterDays * 86400_000);
    if (r.changes) console.log(`Уборка: удалено старых ёлок — ${r.changes}`);
    const file = backupNow();
    if (file) console.log('Резервная копия:', file);
  } catch (err) {
    console.error('Ошибка ежедневных дел:', err);
  }
}

// ---------- Запуск ----------
function start({ port = CONFIG.port, host = CONFIG.host, dbPath = CONFIG.dbPath, now } = {}) {
  if (now) clock = now;
  CONFIG.dbPath = dbPath;
  openDb(dbPath);
  prepare();
  const server = http.createServer((req, res) => { handle(req, res); });
  server.headersTimeout = 10_000;
  server.requestTimeout = 15_000;
  return new Promise((resolve) => server.listen(port, host, () => resolve(server)));
}

function main() {
  start().then((server) => {
    const { port } = server.address();
    console.log(`🎄 Ёлка желаний работает: http://localhost:${port}`);
    if (CONFIG.fakeNow) console.log(`⏰ Часы «перемотаны»: сейчас ${new Date(clock()).toISOString()}`);
    dailyChores();
    setInterval(dailyChores, 24 * 3600_000).unref();
    if (CONFIG.dbPath !== ':memory:' && !process.env.STATS_KEY) {
      statsKey();
      console.log('📊 Ключ статистики лежит в файле:', path.join(path.dirname(CONFIG.dbPath), 'stats-key.txt'));
    }
  });
  const stop = () => { try { db.close(); } catch {} process.exit(0); };
  process.on('SIGINT', stop);
  process.on('SIGTERM', stop);
}

if (require.main === module) main();

module.exports = { start, main, backupNow, MAX_TOYS, TOY_TYPES };
