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

  // Когда повесили игрушку: «14 декабря, 22:15» (по часовому поясу хозяина)
  function formatHung(ms, tz) {
    if (!ms) return '';
    try {
      return new Intl.DateTimeFormat('ru-RU', { timeZone: tz, day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }).format(ms);
    } catch { return new Date(ms).toLocaleString('ru-RU'); }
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

  // Сообщение для друзей: уходит вместе со ссылкой, чтобы было понятно, что это и зачем
  function inviteText(url) {
    return 'Новогодняя ёлка желаний 🎄\nДелимся пожеланиями, наряжая ёлки друг другу. Пожелания откроются в полночь ✨\n' + url;
  }
  const shareInvite = (url) => navigator.share({ text: inviteText(url) }).catch(() => {});
  const invitePreview = (url) => h('textarea', { class: 'link invite-msg', readonly: true, rows: 6, onfocus: (e) => e.target.select() }, inviteText(url));

  // Готовые пожелания: кнопка «Подобрать» вставляет случайное, его можно поправить или написать своё
  const WISHES = [
    'Пусть в новом году будет больше поводов улыбаться, чем поводов вставать рано утром ☀️',
    'Желаю, чтобы оливье не заканчивалось, а мандарины чистились с первого раза 🍊',
    'Пусть все мечты сбываются быстрее, чем доставка пиццы 🍕',
    'Желаю здоровья, тёплых людей рядом и уютных вечеров под пледом ☕',
    'Пусть этот год будет добрым, спокойным и щедрым на хорошие новости ✨',
    'Желаю, чтобы зарплата росла, а вес — нет 😄',
    'Пусть рядом всегда будут те, с кем хорошо молчать и смешно разговаривать 💛',
    'Желаю много путешествий, красивых закатов и чемодан, который легко закрывается ✈️',
    'Пусть в новом году всё задуманное получится с первой попытки, а остальное — со второй 💪',
    'Желаю крепкого сна, вкусного кофе и понедельников, которые ощущаются как пятницы ☕',
    'Пусть удача ходит за тобой по пятам, как кот за хозяином на кухне 🐈',
    'Желаю, чтобы дома было тепло, на душе — светло, а в холодильнике — вкусно 🏡',
    'Пусть каждый день приносит маленькую радость, а раз в месяц — большую 🎁',
    'Желаю смелости начинать новое и сил доводить до конца 🚀',
    'Пусть все тревоги останутся в старом году, а в новый возьмём только хорошее 🎄',
    'Желаю побольше счастливых случайностей и поменьше пробок 🚗',
    'Пусть в новом году будет много смеха — до слёз и до боли в щеках 😂',
    'Желаю, чтобы близкие были здоровы, а планы — исполнимы 💫',
    'Пусть этот год подарит встречи, о которых потом будет приятно вспоминать 🤗',
    'Желаю денег столько, чтобы не считать, и времени столько, чтобы их тратить 💰',
    'Пусть каждое утро начинается с хорошего настроения, а не с будильника ⏰',
    'Желаю найти время на себя, на любимых и на любимое дело 💛',
    'Пусть новый год будет как мандарин: яркий, сладкий и без косточек 🍊',
    'Желаю, чтобы всё, что радует, умножалось, а всё, что огорчает, делилось на ноль ➗',
    'Пусть сбудется то самое желание, которое загадываешь под бой курантов 🕛',
    'Желаю уюта, тепла и чтобы гирлянда распутывалась с первого раза 🎄',
    'Пусть в новом году тебя окружают добрые люди и хорошие новости 📬',
    'Желаю вдохновения, лёгкости и уверенности в себе ✨',
    'Пусть каждый месяц будет чуточку лучше предыдущего 📈',
    'Желаю отпуска подлиннее, очередей покороче и солнца побольше 🌞',
    'Пусть всё плохое растает, как снег весной, а хорошее останется 🌷',
    'Желаю, чтобы мечты не откладывались на потом, а сбывались прямо сейчас 🌠',
    'Пусть в новом году будет больше объятий, тёплых слов и вкусной еды 🤗',
    'Желаю, чтобы работа радовала, а выходные — особенно 🎉',
    'Пусть год будет спокойным там, где нужно, и ярким там, где хочется 🎆',
    'Желаю сил, терпения и чтобы всё получалось легко 🍀',
    'Пусть рядом будет человек, который всегда скажет «я с тобой» 💞',
    'Желаю, чтобы холодильник был полон, а кошелёк — тяжёл 😄',
    'Спасибо, что ты есть! Пусть новый год вернёт тебе всё добро, которое ты даришь 💛',
    'Желаю, чтобы самые смелые планы стали самыми лучшими воспоминаниями 📸',
  ];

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

  // ---------- Ёлка (картинка) — рисует tree.js ----------
  // Красивое появление (ёлка растёт, огоньки зажигаются) — только при первом показе.
  let introDone = false;
  function treeSvg(toys, opts = {}) {
    const svg = window.ElkaTree.build(toys, { ...opts, intro: !introDone, label: `Ёлка, на ней ${toysWord(toys.length)}` });
    introDone = true;
    return svg;
  }

  // Баннер как в превью: зимняя картина, слева заголовок, текст и кнопка
  function banner({ title, text, gold, button, toys, treeOpts }) {
    return h('section', { class: 'banner' },
      treeSvg(toys, treeOpts),
      h('div', { class: 'banner-shade' }),
      h('div', { class: 'banner-txt' },
        fitTitle(h('h1', null, title), title),
        h('p', null, text, gold ? h('span', { class: 'gold' }, ' ' + gold) : null),
        button || null));
  }
  // Заголовок целиком, без переноса слов: чем длиннее слово, тем мельче шрифт
  function fitTitle(el, title) {
    const words = [title].flat().filter((x) => typeof x === 'string').join(' ').split(/[\s-]+/);
    const longest = Math.max(4, ...words.map((w) => [...w].length));
    const size = Math.min(7, 31 / (longest * 0.56));
    el.style.setProperty('--h1', size.toFixed(2) + 'cqw');
    return el;
  }
  function scrollBtn(label, target) {
    return h('button', { class: 'badge', type: 'button', onclick: () => {
      const el = typeof target === 'function' ? target() : target;
      if (el) { el.scrollIntoView({ behavior: 'smooth', block: 'center' }); const f = el.querySelector('input, textarea'); if (f) setTimeout(() => f.focus({ preventScroll: true }), 400); }
    } }, label);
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
    const btn = h('button', { class: 'btn btn-big', type: 'submit' }, 'Создать мою ёлку 🎄');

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
        btn.disabled = false; btn.textContent = 'Создать мою ёлку 🎄';
      }
    } },
    h('h2', null, h('label', { for: 'tree-name' }, 'Шаг 1. Как вас зовут?')),
    h('p', { class: 'hint form-hint' }, 'Так будет подписана ваша ёлка. Без регистрации — только имя.'),
    nameInput, trap, btn, status);

    const mine = myTrees();
    render(
      // Главная картинка — готовое изображение, без изменений
      h('a', { class: 'hero-img', href: '#tree-name', 'aria-label': 'Нарядить свою ёлку', onclick: (e) => {
        e.preventDefault(); form.scrollIntoView({ behavior: 'smooth', block: 'center' });
        setTimeout(() => nameInput.focus({ preventScroll: true }), 400);
      } }, h('img', { src: `${BASE}/img/hero.jpg?v=2`, width: 1200, height: 630, alt: 'Ёлка желаний. Друзья вешают игрушки с пожеланиями. Читать — только в новогоднюю ночь!' })),
      h('h2', { class: 'how-title' }, 'Как это работает'),
      h('ol', { class: 'how' },
        h('li', null, h('span', { class: 'how-ico' }, '🎄'), h('span', null, h('b', null, 'Вы создаёте ёлку'), ' — нужно только имя')),
        h('li', null, h('span', { class: 'how-ico' }, '🎁'), h('span', null, h('b', null, 'Друзья вешают игрушки'), ' с пожеланиями по вашей ссылке')),
        h('li', null, h('span', { class: 'how-ico' }, '🔒'), h('span', null, h('b', null, 'В новогоднюю ночь'), ' вы читаете все пожелания. Раньше — никак, даже кот не смог подсмотреть'))),
      form,
      mine.length ? h('div', { class: 'card' },
        h('h2', null, 'Ваши ёлки'),
        h('p', { class: 'hint' }, 'Нажмите, чтобы открыть свою ёлку. Этот список видите только вы: он хранится в вашем телефоне.'),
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

    // Сначала — сохранить ключ. Пока не сохранён, шаг «Позвать друзей» закрыт.
    let saved = false;
    const friendsCard = h('div', { class: 'card link-card locked' });
    const openBtn = h('a', { class: 'btn btn-big locked', href: `${BASE}/my/${id}#${key}`, 'aria-disabled': 'true', onclick: (e) => {
      e.preventDefault(); if (saved) viewOwner(id, key);
    } }, 'Открыть мою ёлку →');
    const savedNote = h('p', { class: 'saved-note', hidden: true }, '✅ Ключ сохранён. Теперь — зовите друзей!');
    const check = h('input', { type: 'checkbox', id: 'saved-check', onchange: (e) => { if (e.target.checked) unlock(); } });
    function unlock() {
      if (saved) return;
      saved = true; check.checked = true; savedNote.hidden = false;
      friendsCard.classList.remove('locked'); openBtn.classList.remove('locked'); openBtn.removeAttribute('aria-disabled');
      friendsCard.querySelectorAll('button').forEach((b) => { b.disabled = false; });
      setTimeout(() => friendsCard.scrollIntoView({ behavior: 'smooth', block: 'center' }), 500);
    }

    const ownerSend = navigator.share
      ? h('button', { class: 'btn', type: 'button', onclick: () => navigator.share({ title: `Моя ёлка желаний: ${name}`, text: 'Моя секретная ссылка на ёлку — не терять! 🔑', url: ownerUrl }).then(unlock).catch(() => {}) }, '📤 Отправить себе')
      : null;
    const ownerCopy = h('button', { class: navigator.share ? 'btn btn-ghost' : 'btn', type: 'button', onclick: async (e) => { await copy(ownerUrl, e.currentTarget); unlock(); } }, 'Скопировать');

    const share = navigator.share
      ? h('button', { class: 'btn', type: 'button', disabled: true, onclick: () => shareInvite(friendUrl) }, '📤 Отправить друзьям')
      : null;
    const friendCopy = h('button', { class: navigator.share ? 'btn btn-ghost' : 'btn', type: 'button', disabled: true, onclick: (e) => copy(inviteText(friendUrl), e.currentTarget) }, 'Скопировать');
    friendsCard.append(
      h('h2', null, 'Шаг 3. Позовите друзей 🎁'),
      h('p', { class: 'lock-hint' }, 'Сначала сохраните ключ выше ☝️'),
      h('p', null, 'Отправьте друзьям это сообщение со ссылкой. По ней они повесят на вашу ёлку игрушки с пожеланиями.'),
      invitePreview(friendUrl),
      h('div', { class: 'row' }, share, friendCopy));

    render(
      h('section', { class: 'hero' },
        h('h1', null, 'Ёлка готова! 🎉'),
        h('p', { class: 'lead' }, `${name}, осталось два шага. Начните с самого важного.`)),
      h('div', { class: 'card link-card secret' },
        h('h2', null, 'Шаг 2. Сохраните ключ от ёлки 🔑'),
        h('p', null, 'Это ваша личная ссылка — ', h('b', null, 'единственный способ'), ' открыть ёлку и в новогоднюю ночь прочитать пожелания. Регистрации нет, поэтому восстановить её нельзя.'),
        h('p', null, 'Отправьте её себе в «Избранное» Telegram или скопируйте в заметки. Никому не показывайте.'),
        h('div', { class: 'row' }, ownerSend, ownerCopy),
        h('input', { class: 'link', readonly: true, value: ownerUrl, onfocus: (e) => e.target.select() }),
        h('label', { class: 'check', for: 'saved-check' }, check, ' Я сохранил(а) ссылку'),
        savedNote),
      friendsCard,
      openBtn,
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
    const mineHere = myTrees().find((t) => t.id === id);

    render(
      banner({
        title: ['Ёлка', h('br'), tree.name],
        text: `${tree.name} зовёт вас повесить игрушку с пожеланием.`,
        gold: 'Прочитает — в новогоднюю ночь!',
        button: full ? null : scrollBtn('🎄 Повесить игрушку', () => document.querySelector('.toy-form')),
        toys: tree.toys,
      }),
      mineHere ? h('div', { class: 'card link-card secret' },
        h('h2', null, '🔑 Это ваша ёлка!'),
        h('p', null, 'Эта ссылка — для друзей. Свою ёлку с игрушками и таймером смотрите на личной странице.'),
        h('a', { class: 'btn btn-big', href: `${BASE}/my/${id}#${mineHere.key}` }, 'Открыть мою страницу →')) : null,
      full ? null : h('div', { class: 'card invite' },
        h('h2', null, `🎄 ${tree.name} зовёт вас на свою ёлку!`),
        h('p', null, 'Это новогодняя игра. Вы выбираете смешную игрушку и пишете тёплое пожелание. ',
          h('b', null, tree.name), ' сразу увидит вашу игрушку на ёлке, а прочитать пожелание сможет только в новогоднюю ночь — как подарок под ёлкой.'),
        h('p', { class: 'hint' }, tree.toys.length
          ? `На ёлке уже ${toysWord(tree.toys.length)}. Регистрация не нужна, займёт минуту.`
          : 'Ваша игрушка будет первой! Регистрация не нужна, займёт минуту.')),
      full
        ? h('div', { class: 'card' }, h('p', null, 'Ёлка полностью наряжена — веток не осталось! Можно сделать свою.'), h('a', { class: 'btn btn-big', href: BASE + '/?from=thanks' }, 'Хочу свою ёлку'))
        : toyForm(tree),
    );
  }

  function toyForm(tree) {
    const openedAt = Date.now();
    let chosen = null;
    // Игрушки листаются страницами по 6 штук
    const ORDER = ['olivier', 'mandarin', 'cat', 'santa', 'champagne', 'pelmen',
      'ball', 'sock', 'snowman', 'herring', 'remote', 'deer',
      'bell', 'icicle', 'candy', 'cucumber', 'mitten', 'holodets',
      'cracker', 'bunny', 'clock', 'penguin', 'cone', 'gingerbread'];
    const list = [...ORDER.map((id) => TOY[id]).filter(Boolean), ...TOYS.filter((t) => !ORDER.includes(t.id))];
    const pages = [];
    for (let i = 0; i < list.length; i += 6) pages.push(list.slice(i, i + 6));
    const track = h('div', { class: 'picker-track', role: 'radiogroup', 'aria-label': 'Выберите игрушку' },
      pages.map((page) => h('div', { class: 'picker' }, page.map((t) => {
        const input = h('input', { type: 'radio', name: 'type', value: t.id, id: `toy-${t.id}`, class: 'sr-only', onchange: () => {
          chosen = t.id; jokeLine.textContent = `${t.title}: ${t.joke}`;
        } });
        return h('label', { class: 'pick', for: `toy-${t.id}` }, input, toyArt(t.id, 52), h('span', null, t.title));
      }))));
    const dots = pages.map((_, i) => h('button', { class: 'dot', type: 'button', 'aria-label': `Страница ${i + 1}`, onclick: () => go(i) }));
    const prev = h('button', { class: 'pager-arrow', type: 'button', 'aria-label': 'Назад', onclick: () => go(cur - 1) }, '‹');
    const next = h('button', { class: 'pager-arrow', type: 'button', 'aria-label': 'Ещё игрушки', onclick: () => go(cur + 1) }, '›');
    let cur = 0;
    function go(i) { i = Math.max(0, Math.min(pages.length - 1, i)); track.scrollTo({ left: i * track.clientWidth, behavior: 'smooth' }); }
    function mark() {
      cur = Math.round(track.scrollLeft / Math.max(1, track.clientWidth));
      dots.forEach((d, i) => d.classList.toggle('on', i === cur));
      prev.disabled = cur === 0; next.disabled = cur === pages.length - 1;
    }
    track.addEventListener('scroll', () => requestAnimationFrame(mark), { passive: true });
    setTimeout(mark, 0);
    const picker = h('div', { class: 'picker-box' }, track,
      h('div', { class: 'pager' }, prev, h('div', { class: 'dots' }, dots), next),
      h('p', { class: 'hint center swipe-hint' }, `Листайте вбок — всего ${list.length} игрушки 👉`));
    const jokeLine = h('p', { class: 'joke' }, 'Выберите игрушку — у каждой свой характер.');
    const author = h('input', { id: 'author', maxlength: 40, autocomplete: 'nickname', placeholder: 'Как вас подписать?' });
    const wish = h('textarea', { id: 'wish', rows: 4, maxlength: WISH_MAX, placeholder: 'Желаю, чтобы оливье не заканчивалось, а мандарины чистились с первого раза…' });
    const counter = h('span', { class: 'counter' }, `${WISH_MAX}`);
    let lastWish = -1;
    const pickWish = h('button', { class: 'btn btn-ghost btn-small', type: 'button', onclick: () => {
      let i; do { i = Math.floor(Math.random() * WISHES.length); } while (i === lastWish);
      lastWish = i;
      wish.value = WISHES[i];
      wish.dispatchEvent(new Event('input'));
      pickWish.textContent = '🎲 Другое пожелание';
    } }, '🎲 Подобрать пожелание');
    wish.addEventListener('input', () => {
      const left = WISH_MAX - [...wish.value].length;
      counter.textContent = String(left);
      counter.classList.toggle('low', left < 20);
    });
    const trap = h('input', { name: 'website', tabindex: '-1', autocomplete: 'off', class: 'trap', 'aria-hidden': 'true' });
    const status = h('p', { class: 'form-status', role: 'status' });
    const btn = h('button', { class: 'btn btn-big', type: 'submit' }, '🎁 Повесить на ёлку');

    return h('form', { class: 'card toy-form', novalidate: true, onsubmit: async (e) => {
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
        btn.disabled = false; btn.textContent = '🎁 Повесить на ёлку';
      }
    } },
    h('h2', null, 'Шаг 1. Выберите игрушку'), picker, jokeLine,
    h('h2', null, h('label', { for: 'author' }, 'Шаг 2. Ваше имя')),
    h('p', { class: 'hint form-hint' }, `Чтобы ${tree.name} знал(а), от кого игрушка.`), author,
    h('h2', null, h('label', { for: 'wish' }, 'Шаг 3. Ваше пожелание')),
    h('p', { class: 'hint form-hint' }, 'Напишите своё или нажмите кнопку — подберём готовое, его можно поправить.'),
    pickWish, wish,
    h('div', { class: 'wish-meta' }, h('span', null, '🔒 Откроется в полночь на 1 января'), counter),
    trap, btn, status);
  }

  async function viewThanks(tree, newToy) {
    let toys = tree.toys;
    try { toys = (await api('GET', `${BASE}/api/trees/${tree.id}`)).toys; } catch { if (newToy) toys = [...toys, newToy]; }
    render(
      banner({
        title: ['Игрушка', h('br'), 'висит! ✨'],
        text: `${tree.name} прочитает ваше пожелание в новогоднюю ночь.`,
        gold: 'До тех пор — тссс!',
        toys, treeOpts: { highlight: newToy && newToy.id },
      }),
      h('div', { class: 'cta' },
        h('a', { class: 'btn btn-huge', href: BASE + '/?from=thanks' }, 'Хочу свою ёлку'),
        h('p', { class: 'hint' }, 'Это бесплатно и займёт 10 секунд. Быстрее, чем найти пульт.')),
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
    const ownerUrl = `${location.origin}${BASE}/my/${id}#${key}`;

    const showWish = (toy) => {
      const t = TOY[toy.type] || TOY.ball;
      openModal(
        h('div', { class: 'modal-toy' }, toyArt(toy.type, 96)),
        h('p', { class: 'modal-title' }, `${t.title} от ${toy.author}`),
        toy.createdAt ? h('p', { class: 'toy-time center' }, `🕒 Повесили ${formatHung(toy.createdAt, tree.tz)}`) : null,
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
          toy.createdAt ? h('p', { class: 'toy-time' }, `🕒 ${formatHung(toy.createdAt, tree.tz)}`) : null,
          tree.opened ? h('p', { class: 'wish-text' }, toy.wish) : h('p', { class: 'wish-locked' }, '🔒 Пожелание спит до Нового года')),
        h('button', { class: 'icon-btn remove-btn', type: 'button', title: 'Убрать игрушку', 'aria-label': `Убрать игрушку от ${toy.author}`, onclick: () => removeToy(toy, li) }, '🗑'),
      );
      return li;
    }));

    render(
      banner({
        title: ['Ёлка', h('br'), tree.name],
        text: tree.toys.length ? `На ёлке ${toysWord(tree.toys.length)}.` : 'Пока ни одной игрушки.',
        gold: tree.opened ? 'С Новым годом! Нажмите на игрушку 🎆' : 'Читать — только в новогоднюю ночь!',
        toys: tree.toys, treeOpts: { onToy: showWish },
      }),
      h('section', { class: 'hero' },
        tree.opened
          ? h('p', { class: 'lead' }, `С Новым годом! 🎆 На ёлке ${toysWord(tree.toys.length)}. Нажмите на игрушку, чтобы прочитать пожелание.`)
          : h('div', null,
            h('p', { class: 'lead' }, `Пожелания откроются ${formatOpen(tree.openAt, tree.tz)} (${tree.tz}).`),
            countdown)),
      h('div', { class: 'card link-card' },
        h('h2', null, '🎁 Позвать ещё друзей'),
        h('p', { class: 'hint' }, 'Отправьте друзьям это сообщение со ссылкой:'),
        invitePreview(friendUrl),
        h('div', { class: 'row' },
          navigator.share ? h('button', { class: 'btn', type: 'button', onclick: () => shareInvite(friendUrl) }, '📤 Отправить') : null,
          h('button', { class: navigator.share ? 'btn btn-ghost' : 'btn', type: 'button', onclick: (e) => copy(inviteText(friendUrl), e.currentTarget) }, 'Скопировать'))),
      h('div', { class: 'card' },
        h('h2', null, tree.toys.length ? 'Кто что повесил' : 'Пока пусто'),
        tree.toys.length && !tree.opened ? h('p', { class: 'hint' }, 'Повесил незнакомец или в имени грубость? Такую игрушку можно убрать корзинкой 🗑.') : null,
        tree.toys.length ? list : h('p', { class: 'hint' }, 'Отправьте ссылку друзьям — и ёлка начнёт наряжаться. Можно намекнуть, что вы любите мандарины.')),
      h('div', { class: 'card link-card secret' },
        h('h2', null, '🔑 Ваша секретная ссылка'),
        h('p', null, 'Только по ней можно открыть эту страницу и в новогоднюю ночь прочитать пожелания. Сохраните её себе — например, отправьте в «Избранное» Telegram или в заметки. Никому не показывайте.'),
        h('div', { class: 'row' },
          h('button', { class: 'btn btn-ghost', type: 'button', onclick: (e) => copy(ownerUrl, e.currentTarget) }, 'Скопировать'),
          navigator.share ? h('button', { class: 'btn btn-ghost', type: 'button', onclick: () => navigator.share({ title: `Моя ёлка желаний: ${tree.name}`, text: 'Моя секретная ссылка на ёлку — не терять! 🔑', url: ownerUrl }).catch(() => {}) }, 'Отправить себе') : null),
        h('p', { class: 'hint' }, 'На этом телефоне ёлка ещё есть на главной странице в списке «Ваши ёлки» — но только в этом браузере.')),
      h('details', { class: 'card danger' },
        h('summary', null, '🗑 Удалить мою ёлку'),
        h('p', null, 'Если передумали: ёлка, все игрушки и пожелания исчезнут навсегда, а ссылки перестанут открываться. Даже Дед Мороз не восстановит.'),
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

  // =====================================================================
  //  Статистика: открыта всем, только общие цифры
  // =====================================================================
  async function viewStats() {
    document.title = 'Статистика 🎄';
    let d;
    try { d = await api('GET', BASE + '/api/stats'); } catch (err) { return render(errorBox(err.message)); }
    const day = (k) => (d.days[d.today] || {})[k] || 0;
    const tile = (num, label) => h('div', { class: 'stat-tile' }, h('b', null, String(num)), h('span', null, label));
    const COLS = [['visitors', '👤'], ['tree_created', '🎄'], ['toy_added', '🎁'], ['view_friend', '🔗'], ['view_home_from_thanks', '✨']];
    const dayList = Object.keys(d.days).sort().reverse();
    const fmtDay = (s) => { const [y, m, dd] = s.split('-').map(Number); return new Date(y, m - 1, dd).toLocaleDateString('ru-RU', { day: 'numeric', month: 'short', weekday: 'short' }); };
    render(
      h('section', { class: 'hero' }, h('h1', null, '📊 Статистика'),
        h('p', { class: 'hint' }, `Сегодня — ${fmtDay(d.today)} (${d.tz}). Считаются только цифры, без данных о людях.`)),
      h('h2', null, 'Сегодня'),
      h('div', { class: 'stat-grid' },
        tile(day('visitors'), 'человек зашли'), tile(day('tree_created'), 'ёлок создано'), tile(day('toy_added'), 'игрушек повешено'),
        tile(day('view_friend'), 'раз открыли ссылку друга'), tile(day('view_home_from_thanks'), 'нажали «Хочу свою ёлку»'), tile(day('view_owner'), 'раз хозяева смотрели ёлки')),
      h('h2', null, 'Сейчас на сайте'),
      h('div', { class: 'stat-grid' },
        tile(d.now.trees, 'ёлок всего'), tile(d.now.toys, 'игрушек всего'), tile(d.now.treesWithToys, 'ёлок с игрушками')),
      h('h2', null, 'По дням'),
      dayList.length ? h('div', { class: 'card stat-table-wrap' }, h('table', { class: 'stat-table' },
        h('thead', null, h('tr', null, h('th', null, 'День'), COLS.map(([, t]) => h('th', null, t)))),
        h('tbody', null, dayList.map((k) => h('tr', null, h('td', null, fmtDay(k)), COLS.map(([c]) => h('td', null, String(d.days[k][c] || 0)))))))) : h('p', { class: 'hint' }, 'Пока пусто.'),
      h('p', { class: 'hint' }, '👤 людей зашло (примерно) · 🎄 ёлок создано · 🎁 игрушек повешено · 🔗 раз открыли ссылку друга · ✨ нажали «Хочу свою ёлку» после того, как повесили игрушку другу.'),
      h('button', { class: 'btn', type: 'button', onclick: () => viewStats() }, 'Обновить'),
    );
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
    if (p === '/stats' || p === '/stats/') return viewStats();
    return render(errorBox('Такой страницы нет. Наверное, её съели вместе с оливье.'));
  }

  snow();
  route();
})();
