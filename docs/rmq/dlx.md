# Настройка DLX (dead-letter exchange)

Практическое руководство: как настроить приём «похороненных» сообщений.
Теория (когда сообщения умирают, ретраи через TTL, poison-сообщения) —
в [`reliability.md`](./reliability.md), раздел «DLQ и политика ретраев».
Терминология — в [`glossary.md`](./glossary.md).

Коротко о словах: **DLX** — обычный exchange любого типа, в который брокер
сам перепубликует «похороненные» сообщения; **DLQ** — просто очередь,
забинженная на этот exchange. Никаких специальных типов сущностей нет.

## Шаг 1. Создать DLX, DLQ и биндинг

Три сущности: exchange-приёмник, очередь для похороненных сообщений и
биндинг между ними. CLI через `rabbitmqadmin` (идёт с management plugin,
скачивается с `http://<host>:15672/cli/rabbitmqadmin`):

```bash
rabbitmqadmin declare exchange name=orders.dlx type=direct
rabbitmqadmin declare queue  name=orders.dlq durable=true
rabbitmqadmin declare binding source=orders.dlx destination=orders.dlq routing_key=orders.dead
```

То же декларацией в коде (топология как код — надёжнее: сущности существуют
к моменту первого dead-lettering):

```js
// Node.js (amqplib)
await ch.assertExchange('orders.dlx', 'direct', { durable: true });
await ch.assertQueue('orders.dlq', { durable: true });
await ch.bindQueue('orders.dlq', 'orders.dlx', 'orders.dead');
```

## Шаг 2. Привязать DLX к рабочей очереди

Два способа; типовая ошибка — использовать оба сразу (приоритет у политики).

### Вариант A: политика (рекомендуется)

```bash
rabbitmqctl set_policy --apply-to queues dlx-orders "^orders$" \
  '{"dead-letter-exchange":"orders.dlx","dead-letter-routing-key":"orders.dead"}'
```

То же через HTTP API (vhost `/` экранируется как `%2F`):

```bash
curl -u admin:secret -X PUT \
  http://rmq1.example.com:15672/api/policies/%2F/dlx-orders \
  -H 'content-type: application/json' \
  -d '{"pattern":"^orders$","apply-to":"queues",
       "definition":{"dead-letter-exchange":"orders.dlx",
                     "dead-letter-routing-key":"orders.dead"}}'
```

Почему политика предпочтительна: применяется массово по шаблону (`^orders.`
— всем очередям префикса) и меняется без пересоздания очередей. Проверить
применение: `rabbitmqctl list_policies`.

### Вариант B: аргументы очереди

```js
// Node.js (amqplib)
await ch.assertQueue('orders', {
  durable: true,
  arguments: {
    'x-dead-letter-exchange': 'orders.dlx',
    'x-dead-letter-routing-key': 'orders.dead',
  },
});
```

```java
// Java-клиент 5.x
Queue orders = QueueBuilder.durable("orders")
    .deadLetterExchange("orders.dlx")
    .deadLetterRoutingKey("orders.dead")
    .build();
```

Минус: аргументы вшиты в объявление — изменить их можно только пересоздав
очередь. Подходит, когда топология целиком живёт в инфраструктурном коде и
пересоздание штатно.

`x-dead-letter-routing-key` можно опустить: тогда похороненное сообщение
публикуется в DLX с исходным routing key — удобно, когда один DLX обслуживает
несколько очередей.

## Шаг 3. Проверить, что работает

1. Положить тестовое сообщение в рабочую очередь:

```bash
rabbitmqadmin publish exchange="" routing_key="orders" payload="test"
```

2. Забрать его потребителем и отклонить с `requeue = false` — это штатная
   причина dead-lettering:

```js
// Node.js (amqplib): разово забрать и отклонить
ch.get('orders', { noAck: false }, (err, msg) => {
  if (msg) ch.reject(msg, false);   // requeue = false -> в DLX
});
```

3. Убедиться, что сообщение оказалось в DLQ:

```bash
rabbitmqctl list_queues name messages_ready
# orders.dlq  1
```

В management UI внутри сообщения видны нативные заголовки `x-death`
(причина, очередь-источник, время, счётчик `count`) — по ним потом считают
попытки ретрая.

## Варианты топологий

| Топология | Когда применять |
|---|---|
| DLX типа `direct` + фиксированный `x-dead-letter-routing-key` | стандарт: один поток, один DLQ (`orders.dlq`) |
| DLX без `x-dead-letter-routing-key` | общий DLX на несколько очередей: каждый похороненный сохраняет исходный routing key, DLQ разделяются биндингами |
| DLX типа `fanout` | похороненные нужны нескольким сторонам одновременно: в DLQ и в лог-очередь |
| Общий DLQ на все очереди | не рекомендуется: невозможно отличить потоки, черёд разборов смешивается, права у всех на одну очередь |

Имена — по соглашению из глоссария: `orders.dlx` / `orders.dlq` (или
`orders.dead`); брокер суффиксы не трактует, они для людей.

## Подводные камни

- **Нет DLX или нет маршрута — сообщение теряется молча.** Dead-lettering —
  внутренняя публикация без `mandatory`: если exchange не создан или биндинг
  не совпал, похороненное сообщение выбрасывается без предупреждений.
  Поэтому топологию создают кодом/CLI до выхода в прод и включают
  DLQ-очереди в мониторинг.
- **Цикл dead-lettering.** Если DLX возвращает сообщения в ту же очередь
  (паттерн ретрая) без лимита попыток, «плохое» сообщение крутится вечно:
  для quorum-очередей лимит включён по умолчанию (`delivery-limit`, в 4.0
  равен 20), для классических задайте его политикой явно.
- **Рост DLQ.** DLQ без TTL и без разбора растёт бесконечно и съедает диск.
  Решения: алерт на глубину, разбор с удалением, TTL на DLQ, если
  «похороненные» имеют срок жизни.
- **`x-dead-letter-strategy`.** По умолчанию `at-least-once`: если
  перепубликовать в DLX не удаётся, сообщение остаётся в исходной очереди
  (DLQ-недоступность тормозит поток). `at-most-once` — сообщение
  выбрасывается, очередь не блокируется. Выбор между «не терять» и «не
  тормозить».

## Права

Публикацию в DLX выполняет сам брокер — права на неё издателю рабочей
очереди не нужны. Реальные требования:

- потребителю рабочей очереди — `read`/`write` на неё (регулярное правило
  из security.md это покрывает префиксом `^orders\.`);
- процессу разбора DLQ — `read` на DLQ (и `write`, если он репаблишит
  отремонтированные сообщения).

Подробнее о permissions — в [`security.md`](./security.md), «Права и теги».

## Связанные материалы

- [`reliability.md`](./reliability.md): «DLQ и политика ретраев» — причины
  dead-lettering, отложенный ретрай через TTL+DLX, poison-сообщения и
  parking lot
- [`glossary.md`](./glossary.md): `x-dead-letter-*`, `x-death`,
  `x-overflow`, `delivery-limit` — уровни владения настройками
- [`security.md`](./security.md): права и изоляция vhost
