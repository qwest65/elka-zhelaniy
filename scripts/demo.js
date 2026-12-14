'use strict';
// Демо «новогодней ночи»: часы сервера переводятся на 31 декабря 23:59 (Москва),
// через минуту пожелания откроются. Отдельная база data/demo.db — настоящие ёлки не трогаем.
process.env.FAKE_NOW = process.env.FAKE_NOW || '2026-12-31T23:59:00+03:00';
process.env.DB_PATH = process.env.DB_PATH || require('node:path').join(__dirname, '..', 'data', 'demo.db');
process.env.BACKUP_DIR = process.env.BACKUP_DIR || require('node:path').join(__dirname, '..', 'data', 'demo-backups');
require('../server.js').main();
