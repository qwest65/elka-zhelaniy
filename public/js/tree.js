'use strict';
// Ёлка: рисуется целиком из кода (SVG), без картинок.
// ElkaTree.build(toys, { intro, onToy, highlight }) → готовый <svg>.
// Используется на сайте (app.js) и для картинки-превью (tools/og.html).
(() => {
  const NS = 'http://www.w3.org/2000/svg';
  const CX = 200;

  // Ярусы ёлки сверху вниз: верх, низ, половина ширины внизу.
  const TIERS = [
    { yt: 58, yb: 152, w: 74 },
    { yt: 98, yb: 226, w: 110 },
    { yt: 146, yb: 302, w: 142 },
    { yt: 202, yb: 378, w: 170 },
    { yt: 256, yb: 452, w: 196 },
  ];
  const BULB_COLORS = ['#ff5d6c', '#ffd36b', '#5ad1ff', '#9cff8a', '#ff9ff3'];

  function el(tag, attrs, parent) {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) if (attrs[k] != null) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function seeded(seed) {
    let s = seed;
    return () => (s = (s * 16807) % 2147483647) / 2147483647;
  }

  // Полуширина яруса на высоте y (бока чуть вогнутые, как у настоящей ели).
  function tierHalf(t, y) {
    const f = (y - t.yt) / (t.yb - t.yt);
    if (f < 0 || f > 1) return 0;
    return t.w * (0.84 * f * (1 - f) + f * f);
  }
  function treeHalf(y) {
    return Math.max(...TIERS.map((t) => (y > t.yb - 20 ? 0 : tierHalf(t, y))));
  }

  // Места для игрушек: ряды внутри силуэта, перемешанные,
  // чтобы ёлка наряжалась равномерно, а не сверху вниз.
  const SLOTS = (() => {
    const pts = [];
    for (let r = 0; r < 10; r++) {
      const y = 132 + r * 31;
      const hw = treeHalf(y) - 24;
      const n = hw < 8 ? 1 : Math.floor((2 * hw) / 30) + 1;
      for (let i = 0; i < n; i++) {
        const x = n === 1 ? CX : CX - hw + (2 * hw * i) / (n - 1);
        pts.push({ x: x + (r % 2 ? 4 : -4), y: y + (i % 2 ? 5 : 0) });
      }
    }
    const rnd = seeded(20261231);
    for (let i = pts.length - 1; i > 0; i--) {
      const j = Math.floor(rnd() * (i + 1));
      [pts[i], pts[j]] = [pts[j], pts[i]];
    }
    return pts;
  })();

  // Контур яруса: вершина → правый бок → «лапы» по низу → левый бок.
  function tierPath(t, rnd) {
    const n = Math.max(4, Math.round(t.w / 16));
    const tips = [];
    let d = `M${CX} ${t.yt} Q${CX + t.w * 0.42} ${(t.yt + t.yb) / 2} ${CX + t.w} ${t.yb}`;
    for (let i = 1; i <= n; i++) {
      const x0 = CX + t.w - (2 * t.w * (i - 1)) / n;
      const x1 = CX + t.w - (2 * t.w * i) / n;
      const lift = 13 + rnd() * 9;
      const tipY = i === n ? t.yb : t.yb + (rnd() * 6 - 2);
      d += ` Q${((x0 + x1) / 2).toFixed(1)} ${(t.yb - lift).toFixed(1)} ${x1.toFixed(1)} ${tipY.toFixed(1)}`;
      tips.push([x1, tipY]);
    }
    d += ` Q${CX - t.w * 0.42} ${(t.yt + t.yb) / 2} ${CX} ${t.yt} Z`;
    tips.unshift([CX + t.w, t.yb]);
    return { d, tips };
  }

  function defs(svg) {
    const d = el('defs', {}, svg);
    d.innerHTML = `
      <linearGradient id="et-tier" x1="0" x2="1" y1="0" y2="0">
        <stop offset="0" stop-color="#4fc27c"/><stop offset=".45" stop-color="#2b9a58"/><stop offset="1" stop-color="#13663a"/>
      </linearGradient>
      <linearGradient id="et-shade" x1="0" x2="0" y1="0" y2="1">
        <stop offset=".55" stop-color="#062a17" stop-opacity="0"/><stop offset="1" stop-color="#062a17" stop-opacity=".35"/>
      </linearGradient>
      <linearGradient id="et-trunk" x1="0" x2="1">
        <stop offset="0" stop-color="#8a5a35"/><stop offset="1" stop-color="#5a3519"/>
      </linearGradient>
      <linearGradient id="et-snow" x1="0" x2="0" y1="0" y2="1">
        <stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#c9dcff"/>
      </linearGradient>
      <radialGradient id="et-warm" cx="50%" cy="55%" r="50%">
        <stop offset="0" stop-color="#ffcf6b" stop-opacity=".28"/><stop offset="1" stop-color="#ffcf6b" stop-opacity="0"/>
      </radialGradient>
      <radialGradient id="et-starglow" cx="50%" cy="50%" r="50%">
        <stop offset="0" stop-color="#fff8d6" stop-opacity=".95"/><stop offset=".35" stop-color="#ffd36b" stop-opacity=".45"/><stop offset="1" stop-color="#ffd36b" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="et-star" x1="0" x2="0" y1="0" y2="1">
        <stop offset="0" stop-color="#fff6c4"/><stop offset=".5" stop-color="#ffd040"/><stop offset="1" stop-color="#f59e0b"/>
      </linearGradient>
      ${BULB_COLORS.map((c, i) => `
      <radialGradient id="et-halo${i}" cx="50%" cy="50%" r="50%">
        <stop offset="0" stop-color="${c}" stop-opacity=".85"/><stop offset=".4" stop-color="${c}" stop-opacity=".3"/><stop offset="1" stop-color="${c}" stop-opacity="0"/>
      </radialGradient>`).join('')}`;
  }

  function star(svg) {
    const outer = el('g', { class: 'et-star', transform: `translate(${CX} 44)` }, svg);
    const g = el('g', { class: 'et-star-inner' }, outer);
    el('circle', { r: 46, fill: 'url(#et-starglow)', class: 'et-starglow' }, g);
    // Блик-крестик, как у звезды на фотографии
    const flare = el('g', { class: 'et-flare' }, g);
    el('ellipse', { rx: 34, ry: 1.3, fill: '#fffbe6', opacity: '.75' }, flare);
    el('ellipse', { rx: 1.3, ry: 30, fill: '#fffbe6', opacity: '.75' }, flare);
    el('ellipse', { rx: 17, ry: 0.9, fill: '#fffbe6', opacity: '.5', transform: 'rotate(45)' }, flare);
    el('ellipse', { rx: 17, ry: 0.9, fill: '#fffbe6', opacity: '.5', transform: 'rotate(-45)' }, flare);
    const pts = [];
    for (let i = 0; i < 10; i++) {
      const r = i % 2 ? 8.5 : 20;
      const a = (Math.PI / 5) * i - Math.PI / 2;
      pts.push(`${(r * Math.cos(a)).toFixed(2)},${(r * Math.sin(a)).toFixed(2)}`);
    }
    el('polygon', { points: pts.join(' '), fill: 'url(#et-star)', stroke: '#f2a900', 'stroke-width': 1.5, 'stroke-linejoin': 'round', class: 'et-starbody' }, g);
    el('path', { d: 'M-3 -10 L0 -16 L2 -9', fill: 'none', stroke: '#fff', 'stroke-width': 1.6, 'stroke-linecap': 'round', opacity: '.8' }, g);
    return outer;
  }

  function gifts(svg) {
    const g = el('g', { class: 'et-gifts' }, svg);
    g.innerHTML = `
      <g transform="translate(96 446)">
        <rect width="50" height="38" rx="3" fill="#d8343c"/><rect x="0" y="0" width="50" height="9" rx="2" fill="#e5484d"/>
        <rect x="21" width="8" height="38" fill="#ffd36b"/><rect y="12" width="50" height="6" fill="#ffd36b" opacity=".0"/>
        <ellipse cx="18" cy="-3" rx="9" ry="5" fill="none" stroke="#ffd36b" stroke-width="3" transform="rotate(-20 18 -3)"/>
        <ellipse cx="32" cy="-3" rx="9" ry="5" fill="none" stroke="#ffd36b" stroke-width="3" transform="rotate(20 32 -3)"/>
      </g>
      <g transform="translate(140 466)">
        <rect width="34" height="24" rx="3" fill="#3a6fd9"/><rect x="13" width="8" height="24" fill="#e8f0ff"/>
        <circle cx="17" cy="-1" r="4" fill="#e8f0ff"/>
      </g>
      <g transform="translate(254 450)">
        <rect width="46" height="34" rx="3" fill="#f2b632"/><rect x="0" y="0" width="46" height="8" rx="2" fill="#ffc94d"/>
        <rect x="19" width="8" height="34" fill="#c8323a"/>
        <ellipse cx="17" cy="-3" rx="8" ry="4.5" fill="none" stroke="#c8323a" stroke-width="3" transform="rotate(-20 17 -3)"/>
        <ellipse cx="29" cy="-3" rx="8" ry="4.5" fill="none" stroke="#c8323a" stroke-width="3" transform="rotate(20 29 -3)"/>
      </g>
      <g transform="translate(296 468)">
        <rect width="30" height="22" rx="3" fill="#2f9e5b"/><rect x="11" width="7" height="22" fill="#ff8fa3"/>
        <circle cx="14.5" cy="-1" r="3.5" fill="#ff8fa3"/>
      </g>`;
  }

  function build(toys = [], opts = {}) {
    const rnd = seeded(7);
    const svg = el('svg', {
      viewBox: '0 0 400 500', class: 'tree' + (opts.intro ? ' grow' : ''), role: 'img',
      'aria-label': opts.label || 'Новогодняя ёлка',
    });
    defs(svg);

    // Тёплое свечение вокруг ёлки и огоньки «вдалеке»
    el('ellipse', { cx: CX, cy: 290, rx: 230, ry: 230, fill: 'url(#et-warm)', class: 'et-warm' }, svg);
    const bokeh = el('g', { class: 'et-bokeh' }, svg);
    for (let i = 0; i < 9; i++) {
      const c = el('circle', {
        cx: (20 + rnd() * 360).toFixed(0), cy: (60 + rnd() * 380).toFixed(0), r: (4 + rnd() * 9).toFixed(1),
        fill: BULB_COLORS[i % BULB_COLORS.length], opacity: '.12',
      }, bokeh);
      c.style.setProperty('--d', `${(rnd() * 6).toFixed(2)}s`);
    }

    // Сугроб и ствол
    el('ellipse', { cx: CX, cy: 482, rx: 190, ry: 22, fill: 'url(#et-snow)', opacity: '.95' }, svg);
    el('ellipse', { cx: CX, cy: 478, rx: 120, ry: 10, fill: '#ffcf6b', opacity: '.18' }, svg);
    el('rect', { x: 184, y: 430, width: 32, height: 50, rx: 4, fill: 'url(#et-trunk)' }, svg);

    // Ярусы: рисуем снизу вверх, чтобы верхние лапы ложились на нижние с тенью
    const tiersG = el('g', { class: 'et-tiers' }, svg);
    for (let k = TIERS.length - 1; k >= 0; k--) {
      const t = TIERS[k];
      const g = el('g', { class: 'et-tier' }, tiersG);
      g.style.setProperty('--i', TIERS.length - 1 - k);
      const { d, tips } = tierPath(t, rnd);
      el('path', { d, fill: '#0a3d22', opacity: '.3', transform: 'translate(0 5)' }, g);
      el('path', { d, fill: 'url(#et-tier)' }, g);
      el('path', { d, fill: 'url(#et-shade)' }, g);
      // Иголки: светлые и тёмные штрихи
      let light = '', dark = '';
      const count = Math.round(t.w / 3);
      for (let i = 0; i < count; i++) {
        const y = t.yt + 10 + rnd() * (t.yb - t.yt - 26);
        const hw = tierHalf(t, y) * 0.92;
        const x = CX - hw + rnd() * 2 * hw;
        const dir = x >= CX ? 1 : -1;
        const seg = `M${x.toFixed(1)} ${y.toFixed(1)}l${(dir * (4 + rnd() * 4)).toFixed(1)} ${(4 + rnd() * 3).toFixed(1)}`;
        if (rnd() < 0.55) light += seg; else dark += seg;
      }
      el('path', { d: light, stroke: '#7be3a2', 'stroke-width': 1.3, 'stroke-linecap': 'round', opacity: '.38', fill: 'none' }, g);
      el('path', { d: dark, stroke: '#0b4a28', 'stroke-width': 1.3, 'stroke-linecap': 'round', opacity: '.4', fill: 'none' }, g);
      // Снег на кончиках лап
      for (const [x, y] of tips) {
        if (rnd() < 0.75) {
          const r = 3.6 + rnd() * 2.6;
          el('path', { d: `M${(x - r - 1).toFixed(1)} ${(y - 1).toFixed(1)} q${(r + 1).toFixed(1)} ${(-r * 1.3).toFixed(1)} ${(2 * r + 2).toFixed(1)} 0 z`, fill: '#f6faff' }, g);
        }
      }
      el('path', {
        d: `M${CX - 6} ${t.yt + 8} Q${CX} ${t.yt + 2} ${CX + 7} ${t.yt + 9}`, stroke: '#f4f8ff', 'stroke-width': 3, 'stroke-linecap': 'round', fill: 'none', opacity: '.85',
      }, g);
    }

    gifts(svg);

    // Гирлянда: провод и лампочки, загораются по очереди и мерцают вразнобой
    const lights = el('g', { class: 'et-lights' }, svg);
    let bulbIndex = 0;
    TIERS.forEach((t, k) => {
      const yMid = t.yt + (t.yb - t.yt) * 0.66;
      const hw = tierHalf(t, yMid) - 8;
      const tilt = k % 2 ? 12 : -12;
      const sag = 12 + k * 2;
      const xl = CX - hw, xr = CX + hw;
      const yl = yMid - tilt, yr = yMid + tilt;
      const at = (s) => [xl + (xr - xl) * s, yl + (yr - yl) * s + Math.sin(Math.PI * s) * sag];
      let wire = '';
      for (let s = 0; s <= 1.0001; s += 0.05) { const [x, y] = at(s); wire += `${s === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)}`; }
      el('path', { d: wire, stroke: '#1d2b1f', 'stroke-width': 1.1, fill: 'none', opacity: '.55' }, lights);
      const n = Math.max(4, Math.round((xr - xl) / 19));
      for (let i = 0; i <= n; i++) {
        const [x, y] = at(i / n);
        const ci = bulbIndex % BULB_COLORS.length;
        const b = el('g', { class: 'et-bulb', transform: `translate(${x.toFixed(1)} ${(y + 3).toFixed(1)})` }, lights);
        el('circle', { r: 12, fill: `url(#et-halo${ci})`, class: 'et-halo' }, b);
        el('rect', { x: -1.6, y: -5.5, width: 3.2, height: 3, rx: 0.6, fill: '#3b4a3e' }, b);
        el('ellipse', { rx: 3.1, ry: 3.8, fill: BULB_COLORS[ci] }, b);
        el('circle', { cx: -1, cy: -1.2, r: 0.9, fill: '#fff', opacity: '.85' }, b);
        b.style.setProperty('--on', `${(0.9 + bulbIndex * 0.035).toFixed(2)}s`);
        b.style.setProperty('--dur', `${(1.8 + rnd() * 2).toFixed(2)}s`);
        b.style.setProperty('--tw', `${(rnd() * 3).toFixed(2)}s`);
        b.style.setProperty('--x', Math.round(x));
        bulbIndex++;
      }
    });

    // Искорки вокруг
    const sparkles = el('g', { class: 'et-sparkles' }, svg);
    for (let i = 0; i < 14; i++) {
      const y = 70 + rnd() * 380;
      const side = rnd() < 0.5 ? -1 : 1;
      const x = CX + side * (treeHalf(y) * (0.4 + rnd() * 0.75) + 6);
      const s = el('path', {
        d: 'M0 -6 Q0.8 -0.8 6 0 Q0.8 0.8 0 6 Q-0.8 0.8 -6 0 Q-0.8 -0.8 0 -6 Z',
        fill: i % 3 ? '#fff' : '#ffe08a', transform: `translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${(0.6 + rnd() * 0.7).toFixed(2)})`,
      }, sparkles);
      s.style.setProperty('--d', `${(rnd() * 4).toFixed(2)}s`);
    }

    // Игрушки
    const toysG = el('g', { class: 'et-toys' }, svg);
    for (const toy of toys) {
      const p = SLOTS[toy.slot % SLOTS.length];
      const g = el('g', { transform: `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)})`, class: 'toy' + (toy.id === opts.highlight ? ' toy-new' : '') }, toysG);
      const inner = el('g', { class: 'toy-swing' }, g);
      inner.style.setProperty('--sw', `${(3.6 + ((toy.slot * 37) % 17) / 10).toFixed(1)}s`);
      inner.style.setProperty('--sd', `${(-((toy.slot * 53) % 40) / 10).toFixed(1)}s`);
      el('line', { x1: 0, y1: -24, x2: 0, y2: -13, stroke: '#f1e6c2', 'stroke-width': 1 }, inner);
      el('ellipse', { cx: 3, cy: 16, rx: 11, ry: 3, fill: '#04210f', opacity: '.25' }, inner);
      const art = el('g', { transform: 'scale(.95)' }, inner);
      art.innerHTML = (window.ELKA_TOYS.find((t) => t.id === toy.type) || window.ELKA_TOYS[3]).svg;
      if (opts.onToy) {
        const t = window.ELKA_TOYS.find((x) => x.id === toy.type);
        g.setAttribute('tabindex', '0');
        g.setAttribute('role', 'button');
        g.setAttribute('aria-label', `${t ? t.title : 'Игрушка'}${toy.author ? ' от ' + toy.author : ''}`);
        g.classList.add('clickable');
        g.addEventListener('click', () => opts.onToy(toy));
        g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); opts.onToy(toy); } });
      }
    }

    // Звезда — последней, поверх всего. Нажмите на неё: по гирлянде пробежит волна.
    const st = star(svg);
    st.addEventListener('click', () => {
      svg.classList.remove('wave');
      void svg.getBoundingClientRect();
      svg.classList.add('wave');
      setTimeout(() => svg.classList.remove('wave'), 2600);
    });

    return svg;
  }

  window.ElkaTree = { build, SLOTS };
})();
