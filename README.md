# 🎄 Ёлка желаний

https://elka.zhelaniy.mooo.com

Друзья вешают на вашу ёлку игрушки с пожеланиями. Прочитать их можно только в полночь на 1 января.
Без регистрации, рекламы и слежки. Node.js 22.13+ и SQLite, без сторонних библиотек.

## Запуск

    npm start     # http://localhost:3000
    npm test

## Сервер (h2nexus)

GitHub → cron `elka-update` каждые 2 мин → `docker compose up -d --build` → контейнер `elka`
в сети `npm_default` → прокси-хост в NPM на `http://elka:3000` (SSL, «Всегда SSL»).

Первая установка:

    sudo mkdir -p /srv/elka/data /srv/elka/backups && sudo chown 1000:1000 /srv/elka/data /srv/elka/backups
    sudo curl -fsSL https://raw.githubusercontent.com/qwest65/elka-zhelaniy/main/scripts/elka-update -o /usr/local/bin/elka-update
    sudo chmod +x /usr/local/bin/elka-update && sudo elka-update

и в `sudo crontab -e` строку:

    */2 * * * * /usr/local/bin/elka-update >/dev/null 2>&1

Обновить сайт — запушить в `main`, через 2–3 минуты изменения на сервере.

## Данные

- База: `/srv/elka/data/elka.db`. Копии: `/srv/elka/backups`, раз в сутки, 14 последних.
- Восстановить: `docker stop elka`, положить копию на место `elka.db`, удалить `elka.db-wal` и `elka.db-shm`, `docker start elka`.
- Ёлки удаляются сами через 60 дней после Нового года.
- Статистика (только цифры, открыта всем): `/stats`.

## Файлы

- `server.js` — весь сервер; `lib/time.js` — полночь в поясе хозяина
- `public/` — страница, стили, скрипты, картинки
- `scripts/elka-update` — автообновление на сервере
