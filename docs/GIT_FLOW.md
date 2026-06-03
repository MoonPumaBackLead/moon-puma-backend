# Git Flow

## Структура веток

- `master` — продакшн
- `development` — основная ветка разработки, от неё создаются все рабочие ветки
- `tasks/IN-<номер>` — ветка конкретной задачи

---

## Разработка задачи

```bash
git checkout development
git pull origin development           # синхронизируемся перед ветвлением

git checkout -b tasks/IN-<номер>      # создаём ветку задачи

# ... работаем ...

git add <файлы>
git commit -m "tasks/IN-<номер>: описание изменений"
git push origin tasks/IN-<номер>
```

Затем создаём **MR (Merge Request)** из `tasks/IN-<номер>` → `development` и ждём ревью.

После аппрува — мёрж в `development`.

---

## Деплой на продакшн

1. После накопления задач в `development` создаём **MR** из `development` → `master`
2. В комментарии к этому MR **запускаем деплой** (триггер CI/CD)
3. Ждём результат:

**Деплой прошёл успешно:**

```
Ставим аппрув на MR → сливаем в master
```

**Деплой упал:**

```bash
# Переходим в development, чиним проблему
git checkout development
git pull origin development

# ... вносим исправления ...

git add <файлы>
git commit -m "fix: описание исправления"
git push origin development

# Повторяем деплой через комментарий к тому же MR
```

---

## Схема

```
tasks/IN-xxx  ──(MR + review)──►  development  ──(MR + deploy comment)──►  master
                                       ▲
                              fix при падении деплоя
```
