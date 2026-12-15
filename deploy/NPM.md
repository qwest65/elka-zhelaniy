# Установка на h2nexus (как «Маленький караван», но с контейнером)

Схема: GitHub `qwest65/elka-zhelaniy` → cron каждые 2 мин `elka-update` → `docker compose up -d --build`
→ контейнер `elka` в сети `npm_default` → прокси-хост NPM `http://elka:3000` → интернет.

## Один раз на сервере

    sudo mkdir -p /srv/elka/data /srv/elka/backups
    sudo chown 1000:1000 /srv/elka/data /srv/elka/backups

    sudo curl -fsSL https://raw.githubusercontent.com/qwest65/elka-zhelaniy/main/scripts/elka-update -o /usr/local/bin/elka-update
    sudo chmod +x /usr/local/bin/elka-update
    sudo /usr/local/bin/elka-update

    docker logs elka      # «🎄 Ёлка желаний работает»

Добавить в `crontab -e` (root):

    */2 * * * * /usr/local/bin/elka-update >/dev/null 2>&1

## Панель NPM
Хосты → Прокси-хосты → «Добавить»: домен; схема `http`; хост `elka`; порт `3000`;
«Блокировать известные эксплойты». SSL: «Получить новый сертификат», «Всегда SSL», HTTP/2.

Проверка до сертификата:

    curl -s -o /dev/null -w "%{http_code}\n" -H "Host: elka.zhelaniy.mooo.com" http://127.0.0.1/

## Обновлять сайт
Просто изменения в `main` на GitHub — через 2–3 минуты они на сервере. База не трогается.

## Резервные копии
`/srv/elka/backups` — раз в сутки, 14 последних. Восстановить: `docker stop elka`, скопировать копию в
`/srv/elka/data/elka.db`, удалить `elka.db-wal` и `elka.db-shm`, `docker start elka`.

## Статистика

Сайт сам считает, сколько людей заходит, сколько создано ёлок и повешено игрушек.
Хранятся только цифры по дням — без IP-адресов, имён и cookie.

Ключ к странице статистики создаётся сам при первом запуске. Посмотреть его:

    sudo cat /srv/elka/data/stats-key.txt

Открыть статистику (вместо КЛЮЧ — то, что показала команда):

    https://elka.zhelaniy.mooo.com/stats#КЛЮЧ

Один раз открыли — дальше этот телефон помнит ключ, хватит адреса без «#…».
