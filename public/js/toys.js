'use strict';
// Игрушки. Каждая нарисована в квадрате от -16 до 16 (центр — 0,0).
// Хотите новую игрушку? Добавьте её сюда, в список TOY_TYPES в server.js и в ORDER в app.js.
window.ELKA_TOYS = [
  {
    id: 'olivier',
    title: 'Тазик оливье',
    joke: 'Классика. Не есть до курантов!',
    svg: `
      <path d="M-15 -1 Q0 -14 15 -1 Z" fill="#f6e7a6"/>
      <circle cx="-7" cy="-4" r="1.8" fill="#6bbf59"/><circle cx="2" cy="-7" r="1.8" fill="#6bbf59"/>
      <circle cx="8" cy="-3" r="1.8" fill="#6bbf59"/><rect x="-3" y="-5" width="3" height="3" rx=".6" fill="#ff9f43"/>
      <rect x="4" y="-6" width="3" height="3" rx=".6" fill="#fff"/><rect x="-11" y="-3" width="3" height="3" rx=".6" fill="#f3c6c6"/>
      <path d="M-16 -1 H16 Q14 13 0 13 Q-14 13 -16 -1 Z" fill="#dbe8ff" stroke="#5b7fd6" stroke-width="1.4"/>
      <path d="M-12 4 Q-8 6 -4 4 M2 6 Q6 8 10 5" stroke="#5b7fd6" stroke-width="1" fill="none"/>
      <path d="M9 -12 L13 -1" stroke="#b8c2d6" stroke-width="2" stroke-linecap="round"/>`,
  },
  {
    id: 'mandarin',
    title: 'Мандарин-оптимист',
    joke: 'Пахнет детством и витамином С.',
    svg: `
      <circle cx="0" cy="2" r="13" fill="#ff9a1f"/>
      <circle cx="-5" cy="-3" r="3.2" fill="#ffc36b" opacity=".8"/>
      <path d="M0 -11 Q7 -17 12 -12 Q6 -8 0 -11 Z" fill="#3fa34d"/>
      <circle cx="-4.5" cy="2" r="1.4" fill="#4a2b0f"/><circle cx="4.5" cy="2" r="1.4" fill="#4a2b0f"/>
      <path d="M-4 6 Q0 10 4 6" stroke="#4a2b0f" stroke-width="1.4" fill="none" stroke-linecap="round"/>
      <circle cx="-8" cy="6" r="2" fill="#ff6b6b" opacity=".5"/><circle cx="8" cy="6" r="2" fill="#ff6b6b" opacity=".5"/>`,
  },
  {
    id: 'cat',
    title: 'Сонный кот',
    joke: 'Спит с прошлого Нового года. Не будить.',
    svg: `
      <ellipse cx="0" cy="5" rx="15" ry="9" fill="#9aa3b5"/>
      <path d="M-13 9 Q-18 -2 -9 -2" stroke="#9aa3b5" stroke-width="4" fill="none" stroke-linecap="round"/>
      <circle cx="4" cy="1" r="8" fill="#aab3c4"/>
      <path d="M-2 -4 L-1 -12 L4 -6 Z M10 -4 L10 -12 L5 -6 Z" fill="#aab3c4"/>
      <path d="M-1 -6 L-0.5 -10 L2 -7 Z M8.5 -6 L8.6 -10 L6 -7 Z" fill="#f2b5c0"/>
      <path d="M0 1 Q1.5 3 3 1 M5.5 1 Q7 3 8.5 1" stroke="#3b4252" stroke-width="1.2" fill="none" stroke-linecap="round"/>
      <circle cx="4.2" cy="4.2" r="1" fill="#f28ba0"/>
      <text x="9" y="-9" font-size="7" font-weight="700" fill="#cfe3ff" font-family="sans-serif">z</text>
      <text x="13" y="-14" font-size="5" font-weight="700" fill="#cfe3ff" font-family="sans-serif">z</text>`,
  },
  {
    id: 'ball',
    title: 'Стойкий шарик',
    joke: 'Падал трижды. Держится.',
    svg: `
      <rect x="-4" y="-15" width="8" height="5" rx="1" fill="#e2b33c"/>
      <circle cx="0" cy="2" r="13" fill="#e5484d"/>
      <path d="M-13 2 Q0 8 13 2" stroke="#fff" stroke-width="1.4" fill="none" opacity=".7"/>
      <circle cx="-5" cy="-4" r="3" fill="#fff" opacity=".45"/>
      <path d="M3 -5 L6 -1 L4 2 L8 6" stroke="#7a1d22" stroke-width="1" fill="none"/>
      <g transform="rotate(35 6 1)"><rect x="0" y="-1.5" width="12" height="5" rx="1.5" fill="#f7d9b5"/>
      <rect x="4" y="-1.5" width="4" height="5" fill="#eac39a"/></g>`,
  },
  {
    id: 'sock',
    title: 'Одинокий носок',
    joke: 'Ищет пару. Согласен и на подарки.',
    svg: `
      <rect x="-8" y="-15" width="13" height="6" rx="2" fill="#fff"/>
      <path d="M-7 -9 H4 V4 Q4 7 7 8 L12 9 Q15 10 14 13 Q13 16 9 16 H-2 Q-8 16 -8 9 Z" fill="#d8343c"/>
      <path d="M-7 -3 H4 M-7 2 H4" stroke="#fff" stroke-width="1.6" stroke-dasharray="2 2"/>
      <circle cx="10" cy="12.5" r="1.8" fill="#ffd9c4"/>`,
  },
  {
    id: 'pelmen',
    title: 'Пельмень удачи',
    joke: 'Слеплен с любовью и щепоткой перца.',
    svg: `
      <path d="M-15 6 Q-15 -11 0 -11 Q15 -11 15 6 Q0 11 -15 6 Z" fill="#fbf0d9" stroke="#e0c99a" stroke-width="1.2"/>
      <path d="M-11 -4 Q-9 -8 -6 -5 Q-4 -10 -1 -6 Q1 -11 4 -6 Q7 -10 8 -5 Q11 -8 12 -3" stroke="#e0c99a" stroke-width="1.2" fill="none"/>
      <circle cx="-4" cy="1" r="1.3" fill="#4a3b2a"/><circle cx="4" cy="1" r="1.3" fill="#4a3b2a"/>
      <path d="M-2.5 4 Q0 6.5 2.5 4" stroke="#4a3b2a" stroke-width="1.2" fill="none" stroke-linecap="round"/>
      <circle cx="-8" cy="4" r="1.8" fill="#ffb3a7" opacity=".6"/><circle cx="8" cy="4" r="1.8" fill="#ffb3a7" opacity=".6"/>`,
  },
  {
    id: 'snowman',
    title: 'Снеговик на удалёнке',
    joke: 'Работает из сугроба. Не тает от комплиментов.',
    svg: `
      <circle cx="0" cy="7" r="9" fill="#f4f8ff"/>
      <circle cx="0" cy="-6" r="6.5" fill="#f4f8ff"/>
      <path d="M-7 -8 Q-7 -15 0 -15 Q7 -15 7 -8" stroke="#3a5bd9" stroke-width="2.2" fill="none"/>
      <rect x="-9" y="-10" width="4" height="6" rx="2" fill="#3a5bd9"/><rect x="5" y="-10" width="4" height="6" rx="2" fill="#3a5bd9"/>
      <circle cx="-2.2" cy="-7" r="1" fill="#222"/><circle cx="2.2" cy="-7" r="1" fill="#222"/>
      <path d="M0 -5 L6 -4 L0 -3.2 Z" fill="#ff8a2a"/>
      <path d="M-6 -1 H6 V2 H-6 Z M3 1 V8 H6 V1 Z" fill="#e5484d"/>
      <circle cx="0" cy="6" r="1" fill="#222"/><circle cx="0" cy="10" r="1" fill="#222"/>`,
  },
  {
    id: 'herring',
    title: 'Селёдка в шубе',
    joke: 'Модница. Шуба натуральная, свекольная.',
    svg: `
      <path d="M-14 2 Q-2 -10 10 2 Q-2 12 -14 2 Z" fill="#9fb3c8"/>
      <path d="M10 2 L16 -4 L16 8 Z" fill="#8aa0b8"/>
      <circle cx="-9" cy="0" r="1.4" fill="#1f2937"/>
      <path d="M-6 -6 Q2 -12 10 -2 L9 6 Q2 1 -6 4 Q-9 -1 -6 -6 Z" fill="#8e2a5a"/>
      <path d="M-6 -6 Q-9 -1 -6 4" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-dasharray="0.1 3"/>
      <circle cx="3" cy="-2" r="1" fill="#f6d36b"/><circle cx="6" cy="1" r="1" fill="#f6d36b"/>`,
  },
  {
    id: 'remote',
    title: 'Пульт от телевизора',
    joke: 'Нашёлся! Новогоднее чудо.',
    svg: `
      <rect x="-7" y="-15" width="14" height="30" rx="4" fill="#2b2f3a"/>
      <circle cx="0" cy="-10" r="2.4" fill="#ff4d4f"/>
      <circle cx="-3" cy="-3" r="1.6" fill="#7dd3fc"/><circle cx="3" cy="-3" r="1.6" fill="#7dd3fc"/>
      <circle cx="-3" cy="2" r="1.6" fill="#a3e635"/><circle cx="3" cy="2" r="1.6" fill="#fde047"/>
      <rect x="-4" y="6" width="8" height="2" rx="1" fill="#6b7280"/><rect x="-4" y="10" width="8" height="2" rx="1" fill="#6b7280"/>
      <path d="M10 -14 l1.2 2.6 2.8 .3 -2.1 1.9 .6 2.8 -2.5 -1.4 -2.5 1.4 .6 -2.8 -2.1 -1.9 2.8 -.3 Z" fill="#ffd36b"/>`,
  },
  {
    id: 'champagne',
    title: 'Шампанское-шипучка',
    joke: 'Открывается ровно под бой курантов. Иногда раньше.',
    svg: `
      <path d="M-5 -6 Q-5 -9 -3 -10 V-14 H3 V-10 Q5 -9 5 -6 V13 Q5 15 3 15 H-3 Q-5 15 -5 13 Z" fill="#1f6b45"/>
      <path d="M-3.2 -15 H3.2 V-8 Q0 -6 -3.2 -8 Z" fill="#e8c26a"/>
      <rect x="-5" y="0" width="10" height="7" rx="1" fill="#f6eedc"/><path d="M-3 3.5 H3" stroke="#b8902c" stroke-width="1.2"/>
      <path d="M-3.5 -4 V12" stroke="#fff" stroke-width="1.2" opacity=".35" stroke-linecap="round"/>
      <circle cx="9" cy="-10" r="1.6" fill="#fff6c9"/><circle cx="11" cy="-4" r="1.1" fill="#fff6c9"/><circle cx="8" cy="-15" r="1" fill="#fff6c9"/>`,
  },
  {
    id: 'gingerbread',
    title: 'Пряничный человечек',
    joke: 'Убегал от всех. От вас не убежит.',
    svg: `
      <circle cx="0" cy="-8" r="6.5" fill="#c27a3d"/>
      <path d="M-5 -2 H5 L13 2 Q14 5 11 5 L6 4 L8 13 Q8 16 4.5 15 L0 9 L-4.5 15 Q-8 16 -8 13 L-6 4 L-11 5 Q-14 5 -13 2 Z" fill="#c27a3d"/>
      <circle cx="-2.4" cy="-9" r="1.1" fill="#fff"/><circle cx="2.4" cy="-9" r="1.1" fill="#fff"/>
      <path d="M-2.5 -5.5 Q0 -3.5 2.5 -5.5" stroke="#fff" stroke-width="1.1" fill="none" stroke-linecap="round"/>
      <circle cx="0" cy="1" r="1.2" fill="#e5484d"/><circle cx="0" cy="5" r="1.2" fill="#3fa34d"/>
      <path d="M-11 2.5 h2 M9 2.5 h2 M-6.5 12.5 h2 M4.5 12.5 h2" stroke="#fff" stroke-width="1" stroke-linecap="round"/>`,
  },
  {
    id: 'santa',
    title: 'Дед Мороз в отпуске',
    joke: 'Подарки разносит, но сначала — кофе и пляж.',
    svg: `
      <path d="M-11 -4 Q-4 -18 8 -14 Q12 -12 13 -7 L9 -6 Q4 -12 -9 -4 Z" fill="#e5484d"/><circle cx="13" cy="-6" r="2.6" fill="#fff"/>
      <rect x="-12" y="-6" width="23" height="4.5" rx="2.2" fill="#fff"/>
      <circle cx="0" cy="2" r="8" fill="#f8d2b4"/>
      <path d="M-10 3 Q-11 15 0 16 Q11 15 10 3 Q6 9 0 9 Q-6 9 -10 3 Z" fill="#fff"/>
      <rect x="-8" y="-1" width="6.5" height="3.6" rx="1.6" fill="#1f2937"/><rect x="1.5" y="-1" width="6.5" height="3.6" rx="1.6" fill="#1f2937"/>
      <path d="M-1.5 0.5 H1.5" stroke="#1f2937" stroke-width="1"/><circle cx="0" cy="5" r="1.8" fill="#f28ba0"/>`,
  },
  {
    id: 'deer',
    title: 'Олень-позитив',
    joke: 'Рогами не бодается, только обнимается.',
    svg: `
      <path d="M-6 -6 L-10 -13 L-13 -12 M-10 -13 L-9 -16 M-8.5 -9.5 L-13 -8" stroke="#8a5a2b" stroke-width="2" fill="none" stroke-linecap="round"/>
      <path d="M6 -6 L10 -13 L13 -12 M10 -13 L9 -16 M8.5 -9.5 L13 -8" stroke="#8a5a2b" stroke-width="2" fill="none" stroke-linecap="round"/>
      <ellipse cx="-9" cy="-3" rx="3.5" ry="2" fill="#b7793f" transform="rotate(-25 -9 -3)"/><ellipse cx="9" cy="-3" rx="3.5" ry="2" fill="#b7793f" transform="rotate(25 9 -3)"/>
      <path d="M-7 -5 Q0 -9 7 -5 Q9 4 5 11 Q0 15 -5 11 Q-9 4 -7 -5 Z" fill="#b7793f"/>
      <ellipse cx="0" cy="9" rx="5" ry="4" fill="#e9c9a1"/><circle cx="0" cy="8.5" r="2.6" fill="#e5484d"/><circle cx="-0.8" cy="7.8" r=".8" fill="#fff" opacity=".7"/>
      <circle cx="-3" cy="0" r="1.3" fill="#2b1a0c"/><circle cx="3" cy="0" r="1.3" fill="#2b1a0c"/>`,
  },
  {
    id: 'bell',
    title: 'Колокольчик-будильник',
    joke: 'Звенит 1 января в 7 утра. Шутка. Наверное.',
    svg: `
      <path d="M-3 -14 Q0 -17 3 -14" stroke="#e8c26a" stroke-width="2" fill="none"/>
      <path d="M0 -13 Q-9 -13 -10 0 Q-10 7 -14 10 H14 Q10 7 10 0 Q9 -13 0 -13 Z" fill="#f5c542"/>
      <path d="M-5 -9 Q-7 -3 -7 4" stroke="#fff6c9" stroke-width="1.8" fill="none" stroke-linecap="round" opacity=".8"/>
      <rect x="-14" y="9" width="28" height="3" rx="1.5" fill="#d9a520"/><circle cx="0" cy="14" r="2.6" fill="#d9a520"/>
      <path d="M-4 -1 Q0 2 4 -1" stroke="#7a5600" stroke-width="1.2" fill="none" stroke-linecap="round"/>
      <circle cx="-4" cy="-4" r="1.1" fill="#7a5600"/><circle cx="4" cy="-4" r="1.1" fill="#7a5600"/>
      <path d="M-16 -4 l-2 -2 M-16 1 h-3 M16 -4 l2 -2 M16 1 h3" stroke="#fff6c9" stroke-width="1.2" stroke-linecap="round"/>`,
  },
  {
    id: 'icicle',
    title: 'Сосулька-оптимистка',
    joke: 'Не тает от комплиментов. Почти.',
    svg: `
      <path d="M-11 -13 H11 Q11 -10 8 -8 L1 15 Q0 17 -1 15 L-8 -8 Q-11 -10 -11 -13 Z" fill="#bfe6ff"/>
      <path d="M-11 -13 H11 Q10 -10 6 -10 Q3 -8 0 -10 Q-3 -8 -6 -10 Q-10 -10 -11 -13 Z" fill="#fff"/>
      <path d="M-5 -6 L-1 10" stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity=".7"/><circle cx="-3.5" cy="-3" r="1.3" fill="#2a5c85"/><circle cx="3.5" cy="-3" r="1.3" fill="#2a5c85"/>
      <path d="M-3 0.5 Q0 3.5 3 0.5" stroke="#2a5c85" stroke-width="1.3" fill="none" stroke-linecap="round"/>`,
  },
  {
    id: 'candy',
    title: 'Леденец-трость',
    joke: 'Сладкая, но с характером.',
    svg: `
      <path d="M4 15 V-5 Q4 -13 -3 -13 Q-10 -13 -10 -6" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round"/>
      <path d="M4 15 V-5 Q4 -13 -3 -13 Q-10 -13 -10 -6" stroke="#e5484d" stroke-width="7" fill="none" stroke-linecap="round" stroke-dasharray="3.2 3.2"/>
      <path d="M2.2 13 V-4" stroke="#fff" stroke-width="1.2" opacity=".6" stroke-linecap="round"/>
      <path d="M2 2 q3 -3 6 0 q-3 3 -6 0 Z" fill="#3fa34d"/>`,
  },
  {
    id: 'cucumber',
    title: 'Солёный огурчик',
    joke: 'Главный гость утром второго января.',
    svg: `
      <path d="M-4 -14 Q6 -15 6 -4 L5 10 Q4 16 -1 15 Q-6 14 -6 8 L-7 -6 Q-8 -13 -4 -14 Z" fill="#4f8f3a"/>
      <path d="M-3 -11 Q2 -12 3 -6" stroke="#8cc56a" stroke-width="1.6" fill="none" stroke-linecap="round"/>
      <circle cx="-5" cy="-1" r=".9" fill="#2f5d22"/><circle cx="4" cy="3" r=".9" fill="#2f5d22"/><circle cx="-4" cy="9" r=".9" fill="#2f5d22"/><circle cx="3" cy="11" r=".9" fill="#2f5d22"/>
      <path d="M7 -12 l4 -3 M9 -9 l5 -1" stroke="#3fa34d" stroke-width="1.6" stroke-linecap="round"/><circle cx="-3.5" cy="0" r="1.3" fill="#1c3a14"/><circle cx="3.5" cy="0" r="1.3" fill="#1c3a14"/>
      <path d="M-3 3.5 Q0 6.5 3 3.5" stroke="#1c3a14" stroke-width="1.3" fill="none" stroke-linecap="round"/>`,
  },
  {
    id: 'mitten',
    title: 'Варежка-потеряшка',
    joke: 'Вторую ищут с 2019 года.',
    svg: `
      <path d="M-8 9 V-6 Q-8 -14 1 -14 Q9 -14 9 -6 V9 Z" fill="#e5484d"/>
      <path d="M-8 -2 Q-15 -4 -14 2 Q-13 6 -8 5" fill="#e5484d"/>
      <path d="M-6 -7 h13 M-6 -2 h13" stroke="#fff" stroke-width="1.6" stroke-dasharray="2 2"/>
      <path d="M-3 1 l2 3 2 -3 2 3 2 -3" stroke="#fff" stroke-width="1.3" fill="none"/>
      <rect x="-10" y="8" width="21" height="7" rx="3.5" fill="#fff"/>
      <circle cx="-6" cy="11.5" r="1.3" fill="#e9e3d5"/><circle cx="0" cy="11.5" r="1.3" fill="#e9e3d5"/><circle cx="6" cy="11.5" r="1.3" fill="#e9e3d5"/>`,
  },
  {
    id: 'holodets',
    title: 'Холодец-дрожалка',
    joke: 'Дрожит от волнения перед праздником.',
    svg: `
      <ellipse cx="0" cy="11" rx="15" ry="4" fill="#e8ecf6" stroke="#9aa9c9" stroke-width="1"/>
      <path d="M-10 10 Q-11 -6 -8 -9 Q0 -13 8 -9 Q11 -6 10 10 Z" fill="#f3d38a" opacity=".85"/>
      <path d="M-8 -9 Q0 -5 8 -9" stroke="#e2b85d" stroke-width="1.2" fill="none"/>
      <circle cx="-5" cy="4" r="1.6" fill="#ff9f43"/><path d="M4 6 l2 -2" stroke="#3fa34d" stroke-width="1.4" stroke-linecap="round"/><circle cx="6" cy="0" r="1.2" fill="#ff9f43"/>
      <path d="M-14 -3 q-2 2 0 4 M14 -3 q2 2 0 4" stroke="#fff6c9" stroke-width="1.2" fill="none" stroke-linecap="round"/><circle cx="-3.5" cy="-3" r="1.3" fill="#7a4f12"/><circle cx="3.5" cy="-3" r="1.3" fill="#7a4f12"/>
      <path d="M-3 0.5 Q0 3.5 3 0.5" stroke="#7a4f12" stroke-width="1.3" fill="none" stroke-linecap="round"/>`,
  },
  {
    id: 'cracker',
    title: 'Хлопушка',
    joke: 'Бах! — и всё в конфетти. Убирать будете сами.',
    svg: `
      <g transform="rotate(-30)">
      <rect x="-5" y="-6" width="10" height="20" rx="1.5" fill="#7c5cff"/>
      <path d="M-5 -1 L5 3 M-5 5 L5 9" stroke="#ffd36b" stroke-width="2"/>
      <ellipse cx="0" cy="-6" rx="5" ry="1.8" fill="#5b3fd6"/></g>
      <rect x="2" y="-15" width="3" height="3" fill="#ff6b6b" transform="rotate(20 3 -13)"/>
      <rect x="8" y="-10" width="3" height="2.4" fill="#4ade80" transform="rotate(-25 9 -9)"/>
      <circle cx="11" cy="-15" r="1.6" fill="#ffd36b"/><circle cx="-2" cy="-14" r="1.3" fill="#6fd6ff"/>
      <rect x="13" y="-5" width="2.6" height="2.6" fill="#ff9ff3"/>`,
  },
  {
    id: 'bunny',
    title: 'Зайчик с утренника',
    joke: 'Выучил стишок. Расскажет за конфету.',
    svg: `
      <ellipse cx="-5" cy="-9" rx="3" ry="7.5" fill="#f4f4f7" transform="rotate(-12 -5 -9)"/><ellipse cx="5" cy="-9" rx="3" ry="7.5" fill="#f4f4f7" transform="rotate(12 5 -9)"/>
      <ellipse cx="-5" cy="-9" rx="1.4" ry="5" fill="#f7b6c6" transform="rotate(-12 -5 -9)"/><ellipse cx="5" cy="-9" rx="1.4" ry="5" fill="#f7b6c6" transform="rotate(12 5 -9)"/>
      <circle cx="0" cy="5" r="10" fill="#f4f4f7"/>
      <circle cx="-3.5" cy="3" r="1.3" fill="#2b2b3a"/><circle cx="3.5" cy="3" r="1.3" fill="#2b2b3a"/>
      <path d="M-1 6.5 h2 l-1 1.2 Z" fill="#f28ba0"/><path d="M0 7.7 V9 M-2.5 10 Q0 11.5 2.5 10" stroke="#2b2b3a" stroke-width="1" fill="none" stroke-linecap="round"/>
      <circle cx="-7" cy="7" r="1.8" fill="#ff9fb0" opacity=".6"/><circle cx="7" cy="7" r="1.8" fill="#ff9fb0" opacity=".6"/>
      <path d="M-4 -2.5 L0 -0.5 L4 -2.5 L4 1.5 L0 -0.5 L-4 1.5 Z" fill="#e5484d" transform="translate(0 13) scale(.9)"/>`,
  },
  {
    id: 'clock',
    title: 'Куранты',
    joke: 'Без пяти двенадцать. Загадывайте!',
    svg: `
      <circle cx="0" cy="1" r="14" fill="#f5c542"/><circle cx="0" cy="1" r="11.5" fill="#fffaf0"/>
      <path d="M0 -9 V-7 M0 9 V11 M-10 1 H-8 M8 1 H10" stroke="#3b2412" stroke-width="1.6" stroke-linecap="round"/>
      <path d="M0 1 V-7" stroke="#3b2412" stroke-width="2" stroke-linecap="round"/>
      <path d="M0 1 L-3 -6" stroke="#e5484d" stroke-width="1.4" stroke-linecap="round"/>
      <circle cx="0" cy="1" r="1.6" fill="#3b2412"/>
      <path d="M-6 -15 l3 3 M6 -15 l-3 3" stroke="#d9a520" stroke-width="2" stroke-linecap="round"/>`,
  },
  {
    id: 'penguin',
    title: 'Пингвин-морж',
    joke: 'Купается в проруби и вам советует.',
    svg: `
      <ellipse cx="0" cy="2" rx="11" ry="13" fill="#1c2540" stroke="#7d90bd" stroke-width="1.2"/>
      <ellipse cx="0" cy="6" rx="7.5" ry="9" fill="#fff"/>
      <path d="M-10 0 Q-15 6 -11 10 M10 0 Q15 6 11 10" stroke="#3a4a75" stroke-width="3" fill="none" stroke-linecap="round"/>
      <circle cx="-3.2" cy="-3.5" r="2" fill="#fff"/><circle cx="3.2" cy="-3.5" r="2" fill="#fff"/>
      <circle cx="-2.8" cy="-3.3" r="1" fill="#111827"/><circle cx="3.6" cy="-3.3" r="1" fill="#111827"/>
      <path d="M-2.5 -0.5 L0 2.5 L2.5 -0.5 Z" fill="#ff9f1f"/>
      <ellipse cx="-4" cy="14.5" rx="3.5" ry="1.6" fill="#ff9f1f"/><ellipse cx="4" cy="14.5" rx="3.5" ry="1.6" fill="#ff9f1f"/>
      <path d="M-8 -8 Q0 -16 8 -8 Z" fill="#e5484d"/><rect x="-9" y="-9" width="18" height="2.6" rx="1.3" fill="#fff"/><circle cx="0" cy="-13.5" r="2.2" fill="#fff"/>`,
  },
  {
    id: 'cone',
    title: 'Шишка-важная',
    joke: 'Самая важная шишка на ёлке. Так и знайте.',
    svg: `
      <path d="M0 -14 Q11 -9 11 2 Q10 13 0 15 Q-10 13 -11 2 Q-11 -9 0 -14 Z" fill="#8a5a2b"/>
      <path d="M-9 -4 Q0 0 9 -4 M-10 4 Q0 8 10 4 M-7 11 Q0 13 7 11 M-4 -10 Q0 -8 4 -10" stroke="#5e3a17" stroke-width="1.4" fill="none"/>
      <path d="M-3 -14 Q0 -18 3 -14" fill="#3fa34d"/>
      <rect x="-6" y="-2.5" width="4.5" height="2.8" rx="1.2" fill="#1f2937"/><rect x="1.5" y="-2.5" width="4.5" height="2.8" rx="1.2" fill="#1f2937"/>
      <path d="M-1.5 -1 H1.5" stroke="#1f2937" stroke-width=".9"/>
      <path d="M-3 4 H3" stroke="#3b2412" stroke-width="1.3" stroke-linecap="round"/>`,
  },
];
