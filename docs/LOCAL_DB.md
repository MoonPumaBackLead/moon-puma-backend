# Локальная БД для разработки

Файл `docker-compose-local-db.yml` поднимает PostgreSQL 16 в Docker, чтобы не ставить
базу на хост. Приложение при этом запускается локально (`yarn start:dev`) и ходит в БД
через `localhost:5432`.

## Что внутри

| Параметр              | Значение                                                 |
| --------------------- | -------------------------------------------------------- |
| Образ                 | `postgres:16-alpine`                                     |
| Контейнер             | `moon_puma_postgres`                                     |
| Пользователь          | `postgres`                                               |
| Пароль                | `postgres`                                               |
| База                  | `moon_pooma_db`                                          |
| Порт (host:container) | `5432:5432`                                              |
| Данные                | volume `postgres_data` (сохраняются между перезапусками) |

## Предварительные требования

- Установлен Docker (Docker Desktop / Docker Engine с плагином `compose`).
- В `.env` прописан `DATABASE_URL`:

  ```env
  DATABASE_URL="postgresql://postgres:postgres@localhost:5432/moon_pooma_db?schema=public"
  ```

## Запуск

```bash
# Поднять БД в фоне (-d = detached)
docker compose -f docker-compose-local-db.yml up -d
```

Проверить, что контейнер работает:

```bash
docker compose -f docker-compose-local-db.yml ps
```

## Применить схему и запустить приложение

После первого запуска БД пустая — нужно применить миграции Prisma:

```bash
yarn prisma:migrate           # создаёт/применяет миграции (dev)
yarn prisma:generate:client   # генерирует Prisma Client
yarn start:dev                # запуск приложения с hot-reload
```

> Подробнее о командах Prisma — см. [COMMANDS.md](./COMMANDS.md).

## Управление контейнером

| Команда                                                          | Описание                                               |
| ---------------------------------------------------------------- | ------------------------------------------------------ |
| `docker compose -f docker-compose-local-db.yml up -d`            | Поднять БД в фоне                                      |
| `docker compose -f docker-compose-local-db.yml stop`             | Остановить (данные сохраняются)                        |
| `docker compose -f docker-compose-local-db.yml start`            | Снова запустить остановленный контейнер                |
| `docker compose -f docker-compose-local-db.yml down`             | Остановить и удалить контейнер (volume остаётся)       |
| `docker compose -f docker-compose-local-db.yml down -v`          | Удалить контейнер **и данные** (volume) — чистый старт |
| `docker compose -f docker-compose-local-db.yml logs -f postgres` | Смотреть логи БД                                       |

## Подключиться к БД напрямую

Через `psql` внутри контейнера:

```bash
docker exec -it moon_puma_postgres psql -U postgres -d moon_pooma_db
```

Или визуально через Prisma Studio (с хоста):

```bash
yarn prisma:studio
```

## Частые проблемы

- **`port 5432 already in use`** — на хосте уже запущен другой PostgreSQL.
  Останови его или поменяй проброс порта в `docker-compose-local-db.yml` (например `'5433:5432'`)
  и обнови порт в `DATABASE_URL`.
- **Приложение не видит БД** — убедись, что в `DATABASE_URL` используется `localhost`
  (а не имя сервиса `postgres`), т.к. приложение запускается на хосте, а не в compose.
- **Нужен полностью чистый старт** — `down -v`, затем `up -d` и заново `yarn prisma:migrate`.
