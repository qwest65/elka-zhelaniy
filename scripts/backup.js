'use strict';
// Ручная резервная копия: npm run backup
// (Сервер и так делает копию раз в сутки сам, это — на всякий случай.)
const path = require('node:path');
const fs = require('node:fs');
const { DatabaseSync } = require('node:sqlite');

const dbPath = process.env.DB_PATH || path.join(__dirname, '..', 'data', 'elka.db');
const dir = process.env.BACKUP_DIR || path.join(__dirname, '..', 'backups');
if (!fs.existsSync(dbPath)) { console.error('База не найдена:', dbPath); process.exit(1); }
fs.mkdirSync(dir, { recursive: true });
const file = path.join(dir, `elka-manual-${new Date().toISOString().replace(/[:.]/g, '-')}.db`);
if (file.includes("'")) throw new Error('В пути не должно быть кавычек');
const db = new DatabaseSync(dbPath);
db.exec(`VACUUM INTO '${file}'`);
db.close();
console.log('Готово:', file);
