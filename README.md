# EnglishWords

Веб-приложение для изучения английских слов по уровням CEFR (A1–C2).

На главной — 5 слов выбранного уровня с транскрипцией и переводом. Нажатие «следующие» помечает их как выученные и подгружает новые. Прогресс хранится в аккаунте пользователя.

## Стек

- **Frontend:** React 18 + TypeScript + Vite + SCSS Modules + React Router + TanStack Query
- **Backend:** Node.js + Express + TypeScript + Prisma + PostgreSQL
- **Auth:** JWT (access/refresh) + bcrypt + Google OAuth
- **Монорепо:** pnpm workspaces

## Локальный запуск

Требуется: **Node.js 20+**, **pnpm 9+**, **Docker** (для PostgreSQL).

```bash
# 1. Клонировать репозиторий и установить зависимости
pnpm install

# 2. Скопировать env-файл
cp .env.example .env
# (Заполнить JWT_*_SECRET и GOOGLE_CLIENT_ID)

# 3. Поднять PostgreSQL
pnpm db:up

# 4. Применить миграции и засидить словарь
pnpm db:migrate
pnpm db:seed

# 5. Запустить client + server параллельно
pnpm dev
```

- Frontend: http://localhost:5173
- API:      http://localhost:3000/api/health

## Структура

```
client/   — React SPA (Vite, SCSS Modules, React Router, TanStack Query)
server/   — Express API (Prisma, PostgreSQL, JWT + Google OAuth)
```

## Словарь

В БД ~2700 слов: до 500 на каждый уровень A1–C1 и ~175 кураторских слов C2.
Готовый датасет лежит в `server/data/cefr-words.json` и заливается командой `pnpm db:seed`.

Датасет собирается скриптом `server/scripts/build-dictionary.mjs` из открытых источников:

| Источник | Что даёт | Откуда |
| --- | --- | --- |
| Oxford 3000/5000 | слово, CEFR-уровень (A1–C1), IPA-транскрипция, часть речи | [tyypgzl/Oxford-5000-words](https://github.com/tyypgzl/Oxford-5000-words) |
| FreeDict eng-rus | русские переводы (данные Викисловаря, свободная лицензия) | [freedict.org](https://freedict.org/) |
| `server/data/c2-extra.json` | кураторский список C2 (в Oxford-списках уровня C2 нет) | вручную |

Пересборка (если захочется изменить лимит `MAX_PER_LEVEL` или обновить источники):

```bash
# скачать full-word.json и распакованный eng-rus.tei, затем:
node server/scripts/build-dictionary.mjs <путь к oxford.json> <путь к eng-rus.tei>
pnpm db:seed
```

## Скрипты

| Команда             | Что делает                                       |
| ------------------- | ------------------------------------------------ |
| `pnpm dev`          | client + server параллельно                      |
| `pnpm build`        | продакшен-сборка обоих пакетов                   |
| `pnpm db:up`        | поднять PostgreSQL в Docker                      |
| `pnpm db:down`      | остановить PostgreSQL                            |
| `pnpm db:migrate`   | применить Prisma миграции                        |
| `pnpm db:seed`      | засидить CEFR-датасет                            |
| `pnpm db:studio`    | открыть Prisma Studio (GUI для БД)               |
