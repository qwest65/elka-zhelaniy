'use strict';
// Ёлка: картинка-сцена (img/scene.webp) + живые огоньки, звезда и игрушки поверх (SVG).
// ElkaTree.build(toys, { intro, onToy, highlight, label }) → готовый <svg>.
// Используется на сайте (app.js) и для картинки-превью (tools/og.html).
(() => {
  const NS = 'http://www.w3.org/2000/svg';
  // Размер сцены в «единицах» (картинка 1100×1440 рисуется как 550×720).
  const W = 550, H = 720;
  // Широкая сцена (как в превью): картинка 1280×720, ёлка в её середине
  const X0 = -361, FULLW = 1280;
  const CX = 277;           // ось ёлки
  const TIP = 28;           // макушка
  // Полуширина ёлки на высоте y — снято с картинки.
  const OUTLINE = [[18, 0], [60, 16], [100, 32], [150, 58], [200, 84], [250, 106], [300, 128],
    [350, 146], [400, 163], [450, 179], [500, 196], [550, 212], [600, 226]];
  const COLORS = ['#ff5d6c', '#ffd36b', '#6fd6ff', '#a6ff8f', '#ff9ff3', '#fff1c9'];

  function treeHalf(y) {
    if (y <= OUTLINE[0][0]) return 0;
    for (let i = 1; i < OUTLINE.length; i++) {
      const [y1, w1] = OUTLINE[i];
      const [y0, w0] = OUTLINE[i - 1];
      if (y <= y1) return w0 + ((w1 - w0) * (y - y0)) / (y1 - y0);
    }
    return 0;
  }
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
  const f1 = (n) => n.toFixed(1);

  // Места для игрушек: ряды внутри силуэта, перемешанные,
  // чтобы ёлка наряжалась равномерно, а не сверху вниз.
  const SLOTS = (() => {
    const pts = [];
    for (let r = 0; r < 14; r++) {
      const y = 108 + r * 33;
      const hw = treeHalf(y) - 30;
      const n = hw < 12 ? 1 : Math.floor((2 * hw) / 42) + 1;
      for (let i = 0; i < n; i++) {
        const x = n === 1 ? CX : CX - hw + (2 * hw * i) / (n - 1);
        pts.push({ x: x + (r % 2 ? 8 : -8), y: y + (i % 2 ? 7 : 0) });
      }
    }
    const rnd = seeded(20261231);
    for (let i = pts.length - 1; i > 0; i--) {
      const j = Math.floor(rnd() * (i + 1));
      [pts[i], pts[j]] = [pts[j], pts[i]];
    }
    return pts;
  })();

  function defs(svg) {
    const d = el('defs', {}, svg);
    d.innerHTML = `
      <radialGradient id="et-starglow" cx="50%" cy="50%" r="50%">
        <stop offset="0" stop-color="#fff8d6" stop-opacity=".95"/><stop offset=".35" stop-color="#ffd36b" stop-opacity=".45"/><stop offset="1" stop-color="#ffd36b" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="et-star" x1="0" x2="0" y1="0" y2="1">
        <stop offset="0" stop-color="#fff6c4"/><stop offset=".5" stop-color="#ffd040"/><stop offset="1" stop-color="#f59e0b"/>
      </linearGradient>
      <radialGradient id="et-glass" cx="35%" cy="30%" r="70%">
        <stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset=".35" stop-color="#fff" stop-opacity="0"/>
      </radialGradient>
      ${COLORS.map((c, i) => `
      <radialGradient id="et-halo${i}" cx="50%" cy="50%" r="50%">
        <stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset=".12" stop-color="${c}" stop-opacity=".9"/>
        <stop offset=".4" stop-color="${c}" stop-opacity=".28"/><stop offset="1" stop-color="${c}" stop-opacity="0"/>
      </radialGradient>`).join('')}`;
  }

  function star(svg) {
    const outer = el('g', { class: 'et-star', transform: `translate(${CX + 1} ${TIP + 4}) scale(1.25)` }, svg);
    const g = el('g', { class: 'et-star-inner' }, outer);
    el('circle', { r: 48, fill: 'url(#et-starglow)', class: 'et-starglow' }, g);
    // Блик-крестик, как у звезды на фотографии
    const flare = el('g', { class: 'et-flare' }, g);
    el('ellipse', { rx: 36, ry: 1.3, fill: '#fffbe6', opacity: '.8' }, flare);
    el('ellipse', { rx: 1.3, ry: 32, fill: '#fffbe6', opacity: '.8' }, flare);
    el('ellipse', { rx: 18, ry: 0.9, fill: '#fffbe6', opacity: '.5', transform: 'rotate(45)' }, flare);
    el('ellipse', { rx: 18, ry: 0.9, fill: '#fffbe6', opacity: '.5', transform: 'rotate(-45)' }, flare);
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

  // Одна лампочка: мягкое свечение + яркая сердцевина
  function bulb(parent, x, y, ci, rnd, idx, size = 1) {
    const b = el('g', { class: 'et-bulb', transform: `translate(${f1(x)} ${f1(y)})` }, parent);
    el('circle', { r: 17 * size, fill: `url(#et-halo${ci})`, class: 'et-halo' }, b);
    el('circle', { r: 2.6 * size, fill: '#fff', opacity: '.95' }, b);
    b.style.setProperty('--on', `${(1.1 + idx * 0.03).toFixed(2)}s`);
    b.style.setProperty('--dur', `${(1.6 + rnd() * 2.2).toFixed(2)}s`);
    b.style.setProperty('--tw', `${(rnd() * 3).toFixed(2)}s`);
    b.style.setProperty('--x', Math.round(x));
    return b;
  }

  function build(toys = [], opts = {}) {
    const rnd = seeded(7);
    const base = (document.querySelector('meta[name="elka-base"]') || {}).content || '';
    const svg = el('svg', {
      viewBox: `${X0} 0 ${FULLW} ${H}`, class: 'tree' + (opts.intro ? ' grow' : ''), role: 'img',
      'aria-label': opts.label || 'Новогодняя ёлка',
    });
    defs(svg);

    // Сцена: зимний вечер, ёлка, подарки. Сверху лёгкое затемнение — при появлении оно «гаснет».
    el('image', { href: opts.scene || `${base}/img/scene-wide.webp?v=3`, x: X0, y: 0, width: FULLW, height: H, preserveAspectRatio: 'xMidYMid slice' }, svg);
    el('rect', { x: X0, y: 0, width: FULLW, height: H, fill: '#050b1f', class: 'et-dim' }, svg);

    // Гирлянда: тонкий провод и лампочки, загораются по очереди и мерцают вразнобой
    const lights = el('g', { class: 'et-lights' }, svg);
    let idx = 0;
    [92, 158, 228, 302, 380, 460, 540].forEach((yMid, k) => {
      const hw = treeHalf(yMid) - 10;
      const tilt = k % 2 ? 16 : -16;
      const sag = 10 + k * 2.2;
      const xl = CX - hw, xr = CX + hw, yl = yMid - tilt, yr = yMid + tilt;
      const at = (s) => [xl + (xr - xl) * s, yl + (yr - yl) * s + Math.sin(Math.PI * s) * sag];
      let wire = '';
      for (let s = 0; s <= 1.0001; s += 0.04) { const [x, y] = at(s); wire += `${s === 0 ? 'M' : 'L'}${f1(x)} ${f1(y)}`; }
      el('path', { d: wire, stroke: '#0b1a0f', 'stroke-width': 1, fill: 'none', opacity: '.55' }, lights);
      const n = Math.max(3, Math.round((xr - xl) / 26));
      for (let i = 0; i <= n; i++) {
        const [x, y] = at(i / n);
        bulb(lights, x, y + 2, idx % COLORS.length, rnd, idx);
        idx++;
      }
    });

    // Мерцающие огоньки-искры по всей ёлке (как крошечные звёздочки)
    const fairy = el('g', { class: 'et-fairy' }, svg);
    for (let i = 0; i < 34; i++) {
      const y = 60 + rnd() * 520;
      const hw = treeHalf(y) * 0.85;
      const x = CX - hw + rnd() * 2 * hw;
      const ci = [5, 1, 5, 2, 4, 3][i % 6];
      const b = bulb(fairy, x, y, ci, rnd, idx + i * 0.6, 0.75);
      el('path', {
        d: 'M0 -9 Q0.7 -0.7 9 0 Q0.7 0.7 0 9 Q-0.7 0.7 -9 0 Q-0.7 -0.7 0 -9 Z', fill: '#fff', opacity: '.85', class: 'et-cross',
      }, b);
    }

    // Игрушки — как стеклянные: блик, лёгкая тень, золотая петелька
    const toysG = el('g', { class: 'et-toys' }, svg);
    for (const toy of toys) {
      const p = SLOTS[toy.slot % SLOTS.length];
      const g = el('g', { transform: `translate(${f1(p.x)} ${f1(p.y)}) scale(1.3)`, class: 'toy' + (toy.id === opts.highlight ? ' toy-new' : '') }, toysG);
      const inner = el('g', { class: 'toy-swing' }, g);
      inner.style.setProperty('--sw', `${(3.6 + ((toy.slot * 37) % 17) / 10).toFixed(1)}s`);
      inner.style.setProperty('--sd', `${(-((toy.slot * 53) % 40) / 10).toFixed(1)}s`);
      el('line', { x1: 0, y1: -24, x2: 0, y2: -15, stroke: '#f1e6c2', 'stroke-width': 0.8 }, inner);
      el('circle', { cx: 0, cy: -14, r: 1.8, fill: 'none', stroke: '#e8c26a', 'stroke-width': 1 }, inner);
      el('ellipse', { cx: 3, cy: 17, rx: 11, ry: 3, fill: '#020d06', opacity: '.35' }, inner);
      const art = el('g', { transform: 'scale(.95)' }, inner);
      art.innerHTML = (window.ELKA_TOYS.find((t) => t.id === toy.type) || window.ELKA_TOYS[3]).svg;
      el('circle', { cx: -5, cy: -4, r: 9, fill: 'url(#et-glass)' }, inner);
      if (opts.onToy) {
        el('circle', { cx: 0, cy: 0, r: 20, fill: 'transparent' }, g); // палец легче попадает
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
