'use strict';
(() => {
  const app = document.getElementById('app');
  const modal = document.getElementById('modal');
  const TOYS = window.ELKA_TOYS;
  const TOY = Object.fromEntries(TOYS.map((t) => [t.id, t]));
  const SVGNS = 'http://www.w3.org/2000/svg';
  const WISH_MAX = 200;
  // Если сайт живёт не в корне домена (например, /elka), сервер подставит сюда этот путь.
  const BASE = (document.querySelector('meta[name="elka-base"]') || {}).content || '';

  // ---------- Помощники для создания элементов ----------
  // Важно: тексты от пользователей вставляем только как текст (textContent),
  // поэтому никакой «вредный код» в пожелании не выполнится.
  function h(tag, attrs, ...children) {
    const el = document.createElement(tag);
    setAttrs(el, attrs);
    for (const c of children.flat(Infinity)) {
      if (c == null || c === false) continue;
      el.append(c instanceof Node ? c : document.createTextNode(String(c)));
    }
    return el;
  }
  function svg(tag, attrs, ...children) {
    const el = document.createElementNS(SVGNS, tag);
    setAttrs(el, attrs);
    for (const c of children.flat()) if (c) el.append(c);
    return el;
  }
  function setAttrs(el, attrs) {
    for (const [k, v] of Object.entries(attrs || {})) {
      if (v == null || v === false) continue;
      if (k === 'class') el.setAttribute('class', v);
      else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
      else el.setAttribute(k, v === true ? '' : v);
    }
  }
  // Рисунок игрушки — это наша собственная константа из toys.js, не ввод пользователя.
  function toyArt(type, size = 48) {
    const el = svg('svg', { viewBox: '-18 -18 36 36', width: size, height: size, 'aria-hidden': 'true', class: 'toy-art' });
    el.innerHTML = (TOY[type] || TOY.ball).svg;
    return el;
  }
  function render(...nodes) {
    app.replaceChildren(...nodes.filter(Boolean));
    window.scrollTo({ top: 0 });
  }

  async function api(method, url, body, key) {
    const headers = {};
    if (body) headers['Content-Type'] = 'application/json';
    if (key) headers['X-Owner-Key'] = key;
    let res;
    try {
      res = await fetch(url, { method, headers, body: body ? JSON.stringify(body) : undefined });
    } catch {
      throw new Error('Связь пропала, как Wi‑Fi на даче. Попробуйте ещё раз.');
    }
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const e = new Error(data.error || 'Что-то пошло не так. Дед Мороз уже разбирается.');
      e.status = res.status;
      throw e;
    }
    return data;
  }

  function plural(n, forms) {
    const a = Math.abs(n) % 100, b = a % 10;
    if (a > 10 && a < 20) return forms[2];
    if (b > 1 && b < 5) return forms[1];
    if (b === 1) return forms[0];
    return forms[2];
  }
  const toysWord = (n) => `${n} ${plural(n, ['игрушка', 'игрушки', 'игрушек'])}`;

  function formatOpen(openAt, tz) {
    try {
      return new Intl.DateTimeFormat('ru-RU', { timeZone: tz, day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' }).format(openAt);
    } catch { return new Date(openAt).toLocaleString('ru-RU'); }
  }

  function countdownText(ms) {
    if (ms <= 0) return 'Пора!';
    const s = Math.floor(ms / 1000);
    const d = Math.floor(s / 86400);
    const hh = String(Math.floor((s % 86400) / 3600)).padStart(2, '0');
    const mm = String(Math.floor((s % 3600) / 60)).padStart(2, '0');
    const ss = String(s % 60).padStart(2, '0');
    return (d ? `${d} ${plural(d, ['день', 'дня', 'дней'])} ` : '') + `${hh}:${mm}:${ss}`;
  }

  async function copy(text, btn) {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = h('textarea', { class: 'sr-only' }, text);
      document.body.append(ta); ta.select(); document.execCommand('copy'); ta.remove();
    }
    const old = btn.textContent;
    btn.textContent = 'Скопировано! ✨';
    setTimeout(() => { btn.textContent = old; }, 1600);
  }

  function errorBox(message) {
    return h('div', { class: 'card error' }, h('p', null, message), h('a', { href: BASE + '/', class: 'btn' }, 'На главную'));
  }

  // ---------- «Мои ёлки» хранятся только на этом устройстве ----------
  const STORE = 'elka:my';
  const myTrees = () => { try { return JSON.parse(localStorage.getItem(STORE)) || []; } catch { return []; } };
  function rememberTree(t) {
    try {
      const list = myTrees().filter((x) => x.id !== t.id);
      list.unshift(t);
      localStorage.setItem(STORE, JSON.stringify(list.slice(0, 10)));
    } catch { /* приватный режим — ничего страшного */ }
  }
  function forgetTree(id) {
    try { localStorage.setItem(STORE, JSON.stringify(myTrees().filter((x) => x.id !== id))); } catch {}
  }

  // ---------- Ёлка (картинка) ----------
  // Места для игрушек: ряды внутри треугольника, перемешанные,
  // чтобы ёлка наряжалась равномерно, а не сверху вниз.
  const SLOTS = (() => {
    const pts = [];
    for (let r = 0; r < 10; r++) {
      const y = 134 + r * 31;
      const hw = (y - 50) / 400 * 170 - 26;
      const n = Math.max(1, Math.floor((hw * 2) / 30) + 1);
      for (let i = 0; i < n; i++) {
        const x = n === 1 ? 200 : 200 - hw + (2 * hw * i) / (n - 1);
        pts.push({ x: x + (r % 2 ? 5 : -5), y: y + (i % 2 ? 5 : 0) });
      }
    }
    let seed = 20261231;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let i = pts.length - 1; i > 0; i--) {
      const j = Math.floor(rnd() * (i + 1));
      [pts[i], pts[j]] = [pts[j], pts[i]];
    }
    return pts;
  })();

  function treeSvg(toys, { onToy, highlight } = {}) {
    const root = svg('svg', { viewBox: '0 0 400 500', class: 'tree', role: 'img', 'aria-label': `Ёлка, на ней ${toysWord(toys.length)}` });
    const scene = svg('g');
    scene.innerHTML = `
      <defs>
        <radialGradient id="glow" cx="50%" cy="50%" r="50%">
          <stop offset="0" stop-color="#fff6c2" stop-opacity=".9"/><stop offset="1" stop-color="#ffd36b" stop-opacity="0"/>
        </radialGradient>
        <linearGradient id="needles" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stop-color="#3fbf6f"/><stop offset="1" stop-color="#1d7a46"/>
        </linearGradient>
      </defs>
      <ellipse cx="200" cy="482" rx="150" ry="14" fill="#ffffff" opacity=".18"/>
      <rect x="182" y="440" width="36" height="44" rx="5" fill="#7a4a2a"/>
      <path d="M200 70 L120 185 Q160 175 200 182 Q240 175 280 185 Z" fill="url(#needles)"/>
      <path d="M200 120 L80 300 Q140 285 200 292 Q260 285 320 300 Z" fill="url(#needles)"/>
      <path d="M200 205 L30 450 Q115 432 200 440 Q285 432 370 450 Z" fill="url(#needles)"/>
      <path d="M150 165 Q200 190 255 160 M110 270 Q200 300 300 262 M65 415 Q200 452 345 405"
            stroke="#ffd36b" stroke-width="2" fill="none" opacity=".55" stroke-dasharray="1 7" stroke-linecap="round"/>
      <circle cx="200" cy="58" r="34" fill="url(#glow)" class="star-glow"/>
      <path d="M200 34 l7 15 16 2 -12 11 3 16 -14 -8 -14 8 3 -16 -12 -11 16 -2 Z" fill="#ffd36b" stroke="#f5a524" stroke-width="2"/>`;
    root.append(scene);

    // Огоньки гирлянды
    const lights = svg('g', { class: 'lights' });
    const garland = [[150, 165, 255, 160, 6], [110, 270, 300, 262, 9], [65, 415, 345, 405, 12]];
    const colors = ['#ff5d6c', '#ffd36b', '#5ad1ff', '#9cff8a'];
    let k = 0;
    for (const [x1, y1, x2, y2, n] of garland) {
      for (let i = 0; i <= n; i++) {
        const t = i / n;
        const x = x1 + (x2 - x1) * t;
        const y = y1 + (y2 - y1) * t + Math.sin(t * Math.PI) * 14;
        lights.append(svg('circle', { cx: x.toFixed(1), cy: y.toFixed(1), r: 3.6, fill: colors[k % 4], class: `light l${k % 3}` }));
        k++;
      }
    }
    root.append(lights);

    // Игрушки
    for (const toy of toys) {
      const p = SLOTS[toy.slot % SLOTS.length];
      const g = svg('g', { transform: `translate(${p.x} ${p.y})`, class: 'toy' + (toy.id === highlight ? ' toy-new' : '') });
      const inner = svg('g', { class: 'toy-swing' });
      inner.append(svg('line', { x1: 0, y1: -24, x2: 0, y2: -13, stroke: '#e8e1c9', 'stroke-width': 1 }));
      const art = svg('g', { transform: 'scale(.95)' });
      art.innerHTML = (TOY[toy.type] || TOY.ball).svg;
      inner.append(art);
      g.append(inner);
      if (onToy) {
        g.setAttribute('tabindex', '0');
        g.setAttribute('role', 'button');
        g.setAttribute('aria-label', `${(TOY[toy.type] || TOY.ball).title}${toy.author ? ' от ' + toy.author : ''}`);
        g.classList.add('clickable');
        g.addEventListener('click', () => onToy(toy));
        g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onToy(toy); } });
      }
      root.append(g);
    }
    return root;
  }

  // ---------- Окошко (модальное) ----------
  function openModal(...content) {
    modal.replaceChildren(
      h('button', { class: 'modal-close', 'aria-label': 'Закрыть', onclick: () => modal.close() }, '×'),
      ...content,
    );
    if (typeof modal.showModal === 'function') modal.showModal(); else modal.setAttribute('open', '');
  }
  modal.addEventListener('click', (e) => { if (e.target === modal) modal.close(); });

  // =====================================================================
  //  Главная: создать ёлку
  // =====================================================================
  function viewHome() {
    document.title = 'Ёлка желаний 🎄';
    const nameInput = h('input', { id: 'tree-name', name: 'name', maxlength: 40, required: true, autocomplete: 'given-name', placeholder: 'Например, Маша' });
    const trap = h('input', { name: 'website', tabindex: '-1', autocomplete: 'off', class: 'trap', 'aria-hidden': 'true' });
    const status = h('p', { class: 'form-status', role: 'status' });
    const btn = h('button', { class: 'btn btn-big', type: 'submit' }, 'Нарядить ёлку');

    const form = h('form', { class: 'card', novalidate: true, onsubmit: async (e) => {
      e.preventDefault();
      status.textContent = '';
      const name = nameInput.value.trim();
      if (!name) { status.textContent = 'Ёлке нужен хозяин! Напишите имя.'; nameInput.focus(); return; }
      btn.disabled = true; btn.textContent = 'Сажаем ёлочку…';
      try {
        const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
        const data = await api('POST', BASE + '/api/trees', { name, tz, website: trap.value });
        rememberTree({ id: data.id, key: data.ownerKey, name });
        viewCreated({ id: data.id, key: data.ownerKey, name });
      } catch (err) {
        status.textContent = err.message;
        btn.disabled = false; btn.textContent = 'Нарядить ёлку';
      }
    } },
    h('label', { for: 'tree-name' }, 'Чья будет ёлка?'),
    nameInput, trap, btn, status,
    h('p', { class: 'hint' }, 'Без регистрации. Нужно только имя — можно даже «Котик».'));

    const mine = myTrees();
    render(
      h('section', { class: 'hero' },
        h('h1', null, 'Ёлка желаний'),
        h('p', { class: 'lead' }, 'Наряди ёлку и позови друзей. Каждый повесит игрушку с пожеланием, а прочитать их можно только в новогоднюю ночь.'),
        h('p', { class: 'lead small' }, 'Подглядывать нельзя. Мы проверяли — даже кот не смог.')),
      h('div', { class: 'tree-wrap' }, treeSvg([
        { id: 'a', type: 'olivier', slot: 3 }, { id: 'b', type: 'mandarin', slot: 7 }, { id: 'c', type: 'cat', slot: 12 },
        { id: 'd', type: 'ball', slot: 1 }, { id: 'e', type: 'pelmen', slot: 20 }, { id: 'f', type: 'sock', slot: 15 },
      ])),
      form,
      h('ol', { class: 'card steps' },
        h('li', null, h('b', null, 'Создаёте ёлку'), ' и получаете две ссылки: одну для друзей, другую — секретную, для себя.'),
        h('li', null, h('b', null, 'Друзья вешают игрушки'), ': оливье, мандарин, сонного кота… и пишут пожелание.'),
        h('li', null, h('b', null, 'В полночь на 1 января'), ' пожелания открываются. Раньше — никак, даже по большому блату.')),
      mine.length ? h('div', { class: 'card' },
        h('h2', null, 'Мои ёлки на этом устройстве'),
        h('ul', { class: 'my-list' }, mine.map((t) => h('li', null, h('a', { href: `${BASE}/my/${t.id}#${t.key}` }, `🎄 ${t.name}`))))) : null,
    );
  }

  // =====================================================================
  //  Ёлка создана: две ссылки
  // =====================================================================
  function viewCreated({ id, key, name }) {
    const friendUrl = `${location.origin}${BASE}/t/${id}`;
    const ownerUrl = `${location.origin}${BASE}/my/${id}#${key}`;
    history.replaceState(null, '', `${BASE}/my/${id}#${key}`);

    const friendCopy = h('button', { class: 'btn', type: 'button', onclick: (e) => copy(friendUrl, e.currentTarget) }, 'Скопировать');
    const ownerCopy = h('button', { class: 'btn btn-ghost', type: 'button', onclick: (e) => copy(ownerUrl, e.currentTarget) }, 'Скопировать');
    const share = navigator.share
      ? h('button', { class: 'btn', type: 'button', onclick: () => navigator.share({ title: `Ёлка желаний: ${name}`, text: 'Повесь мне игрушку с пожеланием! 🎄', url: friendUrl }).catch(() => {}) }, 'Отправить друзьям')
      : null;

    render(
      h('section', { class: 'hero' },
        h('h1', null, 'Ёлка выросла! 🎉'),
        h('p', { class: 'lead' }, `${name}, теперь у вас есть две ссылки. Не перепутайте — это как ключ от дома и адрес дома.`)),
      h('div', { class: 'card link-card' },
        h('h2', null, '🎁 Для друзей'),
        h('p', null, 'Отправьте её в чаты. По ней вешают игрушки, но пожелания не видны никому.'),
        h('input', { class: 'link', readonly: true, value: friendUrl, onfocus: (e) => e.target.select() }),
        h('div', { class: 'row' }, friendCopy, share)),
      h('div', { class: 'card link-card secret' },
        h('h2', null, '🔑 Секретная, только для вас'),
        h('p', null, 'По ней вы увидите, кто что повесил, а в новогоднюю ночь — прочитаете пожелания. Никому её не показывайте и сохраните в заметки: потеряется — как второй носок, навсегда.'),
        h('input', { class: 'link', readonly: true, value: ownerUrl, onfocus: (e) => e.target.select() }),
        h('div', { class: 'row' }, ownerCopy)),
      h('a', { class: 'btn btn-big', href: `${BASE}/my/${id}#${key}`, onclick: (e) => { e.preventDefault(); viewOwner(id, key); } }, 'Посмотреть на мою ёлку'),
    );
  }

  // =====================================================================
  //  Страница друга: повесить игрушку
  // =====================================================================
  async function viewFriend(id) {
    let tree;
    try { tree = await api('GET', `${BASE}/api/trees/${id}`); } catch (err) { return render(errorBox(err.message)); }
    document.title = `Ёлка желаний: ${tree.name} 🎄`;
    const full = tree.toys.length >= tree.max;

    render(
      h('section', { class: 'hero' },
        h('p', { class: 'kicker' }, 'Вас позвали наряжать ёлку'),
        h('h1', null, `Ёлка: ${tree.name}`),
        h('p', { class: 'lead' }, tree.toys.length
          ? `Уже висит ${toysWord(tree.toys.length)}. Пожелания спрятаны до полуночи на 1 января.`
          : 'Пока ни одной игрушки. Станьте первым — это почётно!')),
      h('div', { class: 'tree-wrap' }, treeSvg(tree.toys)),
      full
        ? h('div', { class: 'card' }, h('p', null, 'Ёлка полностью наряжена — веток не осталось! Можно сделать свою.'), h('a', { class: 'btn btn-big', href: BASE + '/' }, 'Хочу свою ёлку'))
        : toyForm(tree),
    );
  }

  function toyForm(tree) {
    const openedAt = Date.now();
    let chosen = null;
    const picker = h('div', { class: 'picker', role: 'radiogroup', 'aria-label': 'Выберите игрушку' },
      TOYS.map((t) => {
        const input = h('input', { type: 'radio', name: 'type', value: t.id, id: `toy-${t.id}`, class: 'sr-only', onchange: () => {
          chosen = t.id; jokeLine.textContent = `${t.title}: ${t.joke}`;
        } });
        return h('label', { class: 'pick', for: `toy-${t.id}` }, input, toyArt(t.id, 52), h('span', null, t.title));
      }));
    const jokeLine = h('p', { class: 'joke' }, 'Выберите игрушку — у каждой свой характер.');
    const author = h('input', { id: 'author', maxlength: 40, autocomplete: 'nickname', placeholder: 'Как вас подписать?' });
    const wish = h('textarea', { id: 'wish', rows: 4, maxlength: WISH_MAX, placeholder: 'Желаю, чтобы оливье не заканчивалось, а мандарины чистились с первого раза…' });
    const counter = h('span', { class: 'counter' }, `${WISH_MAX}`);
    wish.addEventListener('input', () => {
      const left = WISH_MAX - [...wish.value].length;
      counter.textContent = String(left);
      counter.classList.toggle('low', left < 20);
    });
    const trap = h('input', { name: 'website', tabindex: '-1', autocomplete: 'off', class: 'trap', 'aria-hidden': 'true' });
    const status = h('p', { class: 'form-status', role: 'status' });
    const btn = h('button', { class: 'btn btn-big', type: 'submit' }, 'Повесить на ёлку');

    return h('form', { class: 'card', novalidate: true, onsubmit: async (e) => {
      e.preventDefault();
      status.textContent = '';
      if (!chosen) { status.textContent = 'Сначала выберите игрушку. Оливье, например.'; return; }
      if (!author.value.trim()) { status.textContent = 'Подпишитесь, чтобы хозяин знал, кого благодарить.'; author.focus(); return; }
      if (!wish.value.trim()) { status.textContent = 'А пожелание? Хоть одно тёплое слово!'; wish.focus(); return; }
      btn.disabled = true; btn.textContent = 'Вешаем аккуратно…';
      try {
        const res = await api('POST', `${BASE}/api/trees/${tree.id}/toys`, {
          type: chosen, author: author.value, wish: wish.value, website: trap.value, elapsed: Date.now() - openedAt,
        });
        viewThanks(tree, res.toy);
      } catch (err) {
        status.textContent = err.message;
        btn.disabled = false; btn.textContent = 'Повесить на ёлку';
      }
    } },
    h('h2', null, '1. Выберите игрушку'), picker, jokeLine,
    h('h2', null, h('label', { for: 'author' }, '2. Ваше имя')), author,
    h('h2', null, h('label', { for: 'wish' }, '3. Пожелание')), wish,
    h('div', { class: 'wish-meta' }, h('span', null, '🔒 Откроется в полночь на 1 января'), counter),
    trap, btn, status);
  }

  async function viewThanks(tree, newToy) {
    let toys = tree.toys;
    try { toys = (await api('GET', `${BASE}/api/trees/${tree.id}`)).toys; } catch { if (newToy) toys = [...toys, newToy]; }
    render(
      h('section', { class: 'hero' },
        h('h1', null, 'Игрушка висит! ✨'),
        h('p', { class: 'lead' }, `${tree.name} прочитает ваше пожелание в новогоднюю ночь. До тех пор — тссс, это секрет.`)),
      h('div', { class: 'cta' },
        h('a', { class: 'btn btn-huge', href: BASE + '/' }, 'Хочу свою ёлку'),
        h('p', { class: 'hint' }, 'Это бесплатно и займёт 10 секунд. Быстрее, чем найти пульт.')),
      h('div', { class: 'tree-wrap' }, treeSvg(toys, { highlight: newToy && newToy.id })),
    );
  }

  // =====================================================================
  //  Страница хозяина
  // =====================================================================
  let ownerTimer = null;
  async function viewOwner(id, key) {
    clearInterval(ownerTimer);
    if (!key) return render(errorBox('В ссылке нет секретного ключа. Откройте ссылку хозяина целиком — вместе с частью после «#».'));
    let tree;
    try { tree = await api('GET', `${BASE}/api/trees/${id}/owner`, null, key); } catch (err) { return render(errorBox(err.message)); }
    rememberTree({ id, key, name: tree.name });
    document.title = `Моя ёлка: ${tree.name} 🎄`;

    const skew = tree.now - Date.now(); // разница между часами сервера и телефона
    const serverNow = () => Date.now() + skew;
    const friendUrl = `${location.origin}${BASE}/t/${id}`;

    const showWish = (toy) => {
      const t = TOY[toy.type] || TOY.ball;
      openModal(
        h('div', { class: 'modal-toy' }, toyArt(toy.type, 96)),
        h('p', { class: 'modal-title' }, `${t.title} от ${toy.author}`),
        tree.opened
          ? h('p', { class: 'wish-text' }, toy.wish)
          : h('p', { class: 'wish-locked' }, `🔒 Пожелание откроется ${formatOpen(tree.openAt, tree.tz)}. Потерпите — оливье тоже настаивается.`),
      );
    };

    const removeToy = async (toy, li) => {
      if (!confirm(`Снять игрушку «${(TOY[toy.type] || TOY.ball).title}» от ${toy.author}? Вернуть не получится.`)) return;
      try {
        await api('DELETE', `${BASE}/api/trees/${id}/toys/${toy.id}`, null, key);
        li.remove();
        viewOwner(id, key);
      } catch (err) { alert(err.message); }
    };

    const countdown = h('p', { class: 'countdown', 'aria-live': 'off' });
    const tick = () => {
      const left = tree.openAt - serverNow();
      countdown.textContent = countdownText(left);
      if (left <= 0) { clearInterval(ownerTimer); setTimeout(() => viewOwner(id, key), 1200); }
    };

    const list = h('ul', { class: 'toy-list' }, tree.toys.slice().reverse().map((toy) => {
      const t = TOY[toy.type] || TOY.ball;
      const li = h('li', { class: 'toy-item' });
      li.append(
        h('button', { class: 'toy-item-art', type: 'button', 'aria-label': 'Открыть', onclick: () => showWish(toy) }, toyArt(toy.type, 44)),
        h('div', { class: 'toy-item-body' },
          h('p', { class: 'toy-item-who' }, h('b', null, toy.author), ` · ${t.title}`),
          tree.opened ? h('p', { class: 'wish-text' }, toy.wish) : h('p', { class: 'wish-locked' }, '🔒 Пожелание спит до Нового года')),
        h('button', { class: 'icon-btn', type: 'button', title: 'Снять игрушку', 'aria-label': `Снять игрушку от ${toy.author}`, onclick: () => removeToy(toy, li) }, '🗑'),
      );
      return li;
    }));

    render(
      h('section', { class: 'hero' },
        h('p', { class: 'kicker' }, 'Ваша ёлка'),
        h('h1', null, tree.name),
        tree.opened
          ? h('p', { class: 'lead' }, `С Новым годом! 🎆 На ёлке ${toysWord(tree.toys.length)}. Нажмите на игрушку, чтобы прочитать пожелание.`)
          : h('div', null,
            h('p', { class: 'lead' }, `На ёлке ${toysWord(tree.toys.length)}. Пожелания откроются ${formatOpen(tree.openAt, tree.tz)} (${tree.tz}).`),
            countdown)),
      h('div', { class: 'tree-wrap' }, treeSvg(tree.toys, { onToy: showWish })),
      h('div', { class: 'card link-card' },
        h('h2', null, '🎁 Позвать ещё друзей'),
        h('input', { class: 'link', readonly: true, value: friendUrl, onfocus: (e) => e.target.select() }),
        h('div', { class: 'row' },
          h('button', { class: 'btn', type: 'button', onclick: (e) => copy(friendUrl, e.currentTarget) }, 'Скопировать'),
          navigator.share ? h('button', { class: 'btn', type: 'button', onclick: () => navigator.share({ title: `Ёлка желаний: ${tree.name}`, text: 'Повесь мне игрушку с пожеланием! 🎄', url: friendUrl }).catch(() => {}) }, 'Отправить') : null)),
      h('div', { class: 'card' },
        h('h2', null, tree.toys.length ? 'Кто что повесил' : 'Пока пусто'),
        tree.toys.length ? list : h('p', { class: 'hint' }, 'Отправьте ссылку друзьям — и ёлка начнёт наряжаться. Можно намекнуть, что вы любите мандарины.')),
      h('details', { class: 'card danger' },
        h('summary', null, 'Удалить ёлку целиком'),
        h('p', null, 'Ёлка и все пожелания исчезнут навсегда. Даже Дед Мороз не восстановит.'),
        h('button', { class: 'btn btn-danger', type: 'button', onclick: async () => {
          if (!confirm('Точно удалить ёлку со всеми игрушками?')) return;
          try { await api('DELETE', `${BASE}/api/trees/${id}`, null, key); forgetTree(id); location.href = BASE + '/'; } catch (err) { alert(err.message); }
        } }, 'Удалить навсегда')),
    );
    if (!tree.opened) { tick(); ownerTimer = setInterval(tick, 1000); }
  }

  // ---------- Снег ----------
  function snow() {
    const canvas = document.getElementById('snow');
    if (!canvas || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const ctx = canvas.getContext('2d');
    let w, hgt, flakes;
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth; hgt = window.innerHeight;
      canvas.width = w * dpr; canvas.height = hgt * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.round(Math.min(90, (w * hgt) / 9000));
      flakes = Array.from({ length: n }, () => ({ x: Math.random() * w, y: Math.random() * hgt, r: 0.8 + Math.random() * 2.4, s: 0.3 + Math.random() * 0.9, d: Math.random() * Math.PI * 2 }));
    };
    resize();
    window.addEventListener('resize', resize);
    const step = () => {
      if (!document.hidden) {
        ctx.clearRect(0, 0, w, hgt);
        ctx.fillStyle = 'rgba(255,255,255,0.85)';
        ctx.beginPath();
        for (const f of flakes) {
          f.y += f.s; f.d += 0.01; f.x += Math.sin(f.d) * 0.4;
          if (f.y > hgt + 5) { f.y = -5; f.x = Math.random() * w; }
          ctx.moveTo(f.x, f.y); ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        }
        ctx.fill();
      }
      requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  // ---------- Маршруты ----------
  function route() {
    let p = location.pathname;
    if (BASE && p.startsWith(BASE)) p = p.slice(BASE.length) || '/';
    let m = p.match(/^\/t\/([A-Za-z0-9_-]{8,16})\/?$/);
    if (m) return viewFriend(m[1]);
    m = p.match(/^\/my\/([A-Za-z0-9_-]{8,16})\/?$/);
    if (m) return viewOwner(m[1], decodeURIComponent(location.hash.slice(1)));
    if (p === '/') return viewHome();
    return render(errorBox('Такой страницы нет. Наверное, её съели вместе с оливье.'));
  }

  snow();
  route();
})();
