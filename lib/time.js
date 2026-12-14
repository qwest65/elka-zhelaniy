'use strict';
// Всё про время: когда открывать пожелания.
// Правило: пожелания открываются в полночь на 1 января (00:00)
// по часовому поясу хозяина ёлки.

function isValidTz(tz) {
  if (typeof tz !== 'string' || tz.length < 1 || tz.length > 64) return false;
  try {
    new Intl.DateTimeFormat('en-US', { timeZone: tz });
    return true;
  } catch {
    return false;
  }
}

// Какие год/месяц/день/час сейчас «на часах» в этом поясе.
function partsInTz(ms, tz) {
  const fmt = new Intl.DateTimeFormat('en-US', {
    timeZone: tz, hourCycle: 'h23',
    year: 'numeric', month: 'numeric', day: 'numeric',
    hour: 'numeric', minute: 'numeric', second: 'numeric',
  });
  const out = {};
  for (const p of fmt.formatToParts(new Date(ms))) {
    if (p.type !== 'literal') out[p.type] = Number(p.value);
  }
  return out;
}

// На сколько миллисекунд этот пояс впереди UTC в момент ms.
function offsetMs(ms, tz) {
  const p = partsInTz(ms, tz);
  const asUtc = Date.UTC(p.year, p.month - 1, p.day, p.hour % 24, p.minute, p.second);
  return asUtc - Math.floor(ms / 1000) * 1000;
}

// Момент (в мс UTC), когда в поясе tz наступает 1 января year, 00:00.
function localNewYear(year, tz) {
  const guess = Date.UTC(year, 0, 1, 0, 0, 0);
  const first = guess - offsetMs(guess, tz);
  return guess - offsetMs(first, tz); // второй проход — на случай смены смещения
}

// Ближайший будущий Новый год для хозяина.
function computeOpenAt(nowMs, tz) {
  const { year } = partsInTz(nowMs, tz);
  return localNewYear(year + 1, tz);
}

module.exports = { isValidTz, computeOpenAt, localNewYear };
