# RabbitMQ

Краткий гайд по тому, как сейчас (ветка `rmq`) устроена работа с RabbitMQ в проекте. Это пример/каркас — рабочей бизнес-логики поверх него пока нет.

Если вы впервые сталкиваетесь с RabbitMQ — начните с общего введения в концепции: [`RABBITMQ_INTRO.md`](./RABBITMQ_INTRO.md).

## Инфраструктура

- Брокер поднимается через `docker-compose-dev.yml`, образ `rabbitmq:4-management`.
- AMQP: `localhost:5673`, Management UI: `http://localhost:15673` (guest / guest).
- Библиотека: [`@golevelup/nestjs-rabbitmq`](https://github.com/golevelup/nestjs) поверх `amqplib`.
- Конфиг берётся из `.env`:
  ```
  RMQ_EXCHANGE_TYPE=topic
  RMQ_EXCHANGE_NAME=app-exchange
  RMQ_URL=amqp://guest:guest@localhost:5673
  ```

## Общий модуль подключения

`libs/rmq/rabbitmq.module.ts` — единая точка настройки соединения, переиспользуется всеми приложениями монорепы:

```ts
RabbitMQModule.forRootAsync({
  imports: [ConfigModule],
  inject: [ConfigService],
  useFactory: async (config) => ({
    exchanges: [{ name: config.getOrThrow('RMQ_EXCHANGE_NAME'), type: config.getOrThrow('RMQ_EXCHANGE_TYPE') }],
    uri: config.getOrThrow('RMQ_URL'),
    connectionInitOptions: { wait: false }
  })
})
```

Объявлен один exchange — `app-exchange`, тип `topic` (поддерживает и точное совпадение routing key, и wildcard-паттерны `*`/`#`).

> Модуль также регистрирует `MessagingController` внутри себя (см. ниже) — при подключении `AppRMQModule` в другое приложение он заодно принесёт с собой этот HTTP-контроллер.

## `apps/api` — публикация сообщений через HTTP

`apps/api/src/rabbitmq/messaging/messaging.controller.ts` — тестовый REST-эндпоинт для ручной отправки сообщений в очередь, подключается через `AppRMQModule` в `app.module.ts`.

| Route | Что делает |
|---|---|
| `POST /api/v1/messaging/publish` | Публикует событие (fire-and-forget) в `app-exchange` через `amqpConnection.publish()`. Тело: `{ routingKey?, payload }`, `routingKey` по умолчанию `route.a`. |
| `POST /api/v1/messaging/rpc` | Отправляет RPC-запрос (`amqpConnection.request()`) с routing key `body.routingKey ?? 'rpc-route'`, дожидается ответа синхронно и возвращает его в HTTP-ответе. |
| `POST /api/v1/messaging/test` | Просто возвращает тело запроса — для отладки. |

Тело запроса валидируется через `PublishMessageDto` (`routingKey?: string`, `payload: unknown`). Из-за глобального `ValidationPipe({ whitelist: true, forbidNonWhitelisted: true })` (`apps/api/src/main.ts`) у полей DTO обязательно должен быть хотя бы один decorator из `class-validator`, иначе поле считается "неизвестным" и запрос отклоняется 400-кой.

## `apps/files` — обработка сообщений (consumer)

`apps/files/src/rabbitmq/rabbitmq.module.ts` (`FilesRmqModule`) импортирует `AppRMQModule` и регистрирует `MessagingService` с двумя обработчиками:

```ts
@RabbitRPC({ exchange: 'app-exchange', routingKey: 'rpc-route', queue: 'rpc-queue' })
public async rpcHandler(msg: {}) {
  return { response: 42, msg };
}

@RabbitSubscribe({ queue: 'my-queue', bindings: [{ exchange: 'app-exchange', routingKey: 'route.a' }] })
public async multiExchangeHandler(msg: {}) {
  console.log(`Received message: ${JSON.stringify(msg)}`);
}
```

- `@RabbitRPC` — паттерн **Command**: слушает `rpc-route`, обязан вернуть значение — оно уйдёт обратно вызывающей стороне через reply-очередь/`correlationId`, которые под капотом создаёт `amqpConnection.request()`.
- `@RabbitSubscribe` — паттерн **Event**: слушает `route.a`, ничего не возвращает (fire-and-forget), просто логирует полученное сообщение.

## Сквозной флоу

```
apps/api                          app-exchange (topic)              apps/files
─────────                         ────────────────────              ──────────
POST /messaging/publish ─publish──► routing key "route.a" ──────────► @RabbitSubscribe('my-queue')
                                                                        multiExchangeHandler (без ответа)

POST /messaging/rpc ─────request─► routing key "rpc-route" ─────────► @RabbitRPC('rpc-queue')
        ◄──────────── ответ ◄──────────────────────────────────────── rpcHandler → { response: 42, msg }
```

## На что обратить внимание при развитии

- Масштабирование: несколько инстансов `apps/files` с одинаковым именем `queue` в декораторе автоматически становятся competing consumers — RabbitMQ сам распределит сообщения между репликами.
- Если у разных обработчиков будут разные `queue`, но одинаковые `exchange`+`routingKey` — сообщение получат **все** такие очереди (topic-exchange рассылает копию в каждую подходящую), это уже не масштабирование, а дублирование обработки — так делать не стоит, если не нужен именно fan-out.
- DLQ, retry-политики и outbox-паттерн пока не настроены — при переходе от примера к боевой логике это будет нужно добавить отдельно.
