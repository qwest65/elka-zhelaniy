'use strict';
// Игрушки. Каждая нарисована в квадрате от -16 до 16 (центр — 0,0).
// Хотите новую игрушку? Добавьте её сюда И в список TOY_TYPES в server.js.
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
];
