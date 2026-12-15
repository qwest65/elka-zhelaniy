'use strict';
// Автопроверки: npm test
const test = require('node:test');
const assert = require('node:assert');
const { computeOpenAt } = require('../lib/time');
const { start } = require('../server');

test('полночь на 1 января считается по поясу хозяина', () => {
  const now = Date.parse('2026-12-14T12:00:00Z');
  assert.strictEqual(new Date(computeOpenAt(now, 'Europe/Moscow')).toISOString(), '2026-12-31T21:00:00.000Z');
  assert.strictEqual(new Date(computeOpenAt(now, 'Asia/Vladivostok')).toISOString(), '2026-12-31T14:00:00.000Z');
  assert.strictEqual(new Date(computeOpenAt(now, 'America/New_York')).toISOString(), '2027-01-01T05:00:00.000Z');
  // 1 января уже наступил — значит, ждём следующий Новый год
  assert.strictEqual(new Date(computeOpenAt(Date.parse('2027-01-01T10:00:00Z'), 'Europe/Moscow')).toISOString(), '2027-12-31T21:00:00.000Z');
});

test('сервер прячет пожелания до полуночи и защищает ёлку', async (t) => {
  let fakeNow = Date.parse('2026-12-20T12:00:00Z');
  const server = await start({ port: 0, dbPath: ':memory:', now: () => fakeNow });
  t.after(() => server.close());
  const base = `http://127.0.0.1:${server.address().port}`;
  const call = async (method, url, body, key) => {
    const headers = {};
    if (body) headers['Content-Type'] = 'application/json';
    if (key) headers['X-Owner-Key'] = key;
    const r = await fetch(base + url, { method, headers, body: body && JSON.stringify(body) });
    return { status: r.status, data: await r.json().catch(() => null), headers: r.headers };
  };

  const created = await call('POST', '/api/trees', { name: 'Маша <script>', tz: 'Europe/Moscow' });
  assert.strictEqual(created.status, 201);
  const { id, ownerKey } = created.data;

  const secret = 'Желаю <img src=x onerror=alert(1)> счастья';
  const toy = await call('POST', `/api/trees/${id}/toys`, { type: 'cat', author: 'Петя', wish: secret, elapsed: 5000 });
  assert.strictEqual(toy.status, 201);

  // Друг не видит ни текстов, ни имён
  const pub = await call('GET', `/api/trees/${id}`);
  assert.strictEqual(pub.data.toys.length, 1);
  assert.ok(!JSON.stringify(pub.data).includes('Желаю'));
  assert.ok(!JSON.stringify(pub.data).includes('Петя'));

  // Хозяин до полуночи видит имя, но не текст
  let own = await call('GET', `/api/trees/${id}/owner`, null, ownerKey);
  assert.strictEqual(own.data.toys[0].author, 'Петя');
  assert.strictEqual(own.data.toys[0].wish, null);
  assert.strictEqual(own.data.opened, false);

  // Чужой ключ не подходит
  assert.strictEqual((await call('GET', `/api/trees/${id}/owner`, null, 'x'.repeat(32))).status, 403);

  // За секунду до полуночи — всё ещё закрыто, в полночь — открыто
  fakeNow = Date.parse('2026-12-31T20:59:59Z');
  own = await call('GET', `/api/trees/${id}/owner`, null, ownerKey);
  assert.strictEqual(own.data.toys[0].wish, null);
  fakeNow = Date.parse('2026-12-31T21:00:00Z');
  own = await call('GET', `/api/trees/${id}/owner`, null, ownerKey);
  assert.strictEqual(own.data.toys[0].wish, secret); // текст хранится как есть, на странице выводится как обычный текст

  // Ограничения
  assert.strictEqual((await call('POST', `/api/trees/${id}/toys`, { type: 'cat', author: 'А', wish: 'я'.repeat(201), elapsed: 5000 })).status, 400);
  assert.strictEqual((await call('POST', `/api/trees/${id}/toys`, { type: 'bomb', author: 'А', wish: 'ok', elapsed: 5000 })).status, 400);
  assert.strictEqual((await call('POST', `/api/trees/${id}/toys`, { type: 'cat', author: 'А', wish: 'заходи на https://spam.example', elapsed: 5000 })).status, 400);
  assert.strictEqual((await call('POST', `/api/trees/${id}/toys`, { type: 'cat', author: 'А', wish: 'быстро', elapsed: 100 })).status, 429);

  // Хозяин снимает игрушку
  const toyId = own.data.toys[0].id;
  assert.strictEqual((await call('DELETE', `/api/trees/${id}/toys/${toyId}`, null, 'x'.repeat(32))).status, 403);
  assert.strictEqual((await call('DELETE', `/api/trees/${id}/toys/${toyId}`, null, ownerKey)).status, 200);
  own = await call('GET', `/api/trees/${id}/owner`, null, ownerKey);
  assert.strictEqual(own.data.toys.length, 0);

  // Превью ссылки: имя экранировано
  const page = await fetch(`${base}/t/${id}`).then((r) => r.text());
  assert.ok(page.includes('og:title" content="Ёлка желаний: Маша &lt;script&gt;'));
  assert.ok(!page.includes('<script>'));

  // Статистика открыта всем, но в ней только цифры — ни имён, ни текстов
  const st = await fetch(`${base}/api/stats`);
  assert.strictEqual(st.status, 200);
  const stText = await st.text();
  assert.ok(!stText.includes('Маша') && !stText.includes('Петя') && !stText.includes(secret));
  assert.ok(JSON.parse(stText).now.trees >= 1);
});
