# RabbitMQ: Acknowledge (`@RabbitSubscribe` / `@RabbitRPC`)

Гайд по тому, как `@golevelup/nestjs-rabbitmq` подтверждает (ack/nack) сообщения в консьюмерах проекта — `apps/files/src/rabbitmq/files.rmq-controller.ts` (`uploadImages`, `uploadAvatar`, `deleteImagesForPost`).

См. также [`RABBITMQ.md`](RABBITMQ.md) (общая схема) и [`RABBITMQ_INTRO.md`](RABBITMQ_INTRO.md) (введение в концепции).

## Как работает по умолчанию

И `@RabbitSubscribe`, и `@RabbitRPC` используют **auto-ack на уровне библиотеки** — `channel.ack`/`channel.nack` дёргаются сами, вы этим не управляете напрямую, только через возвращаемое значение хендлера или опции декоратора.

| Событие в хендлере | Что происходит |
|---|---|
| Успешно завершился (без ошибки) | `channel.ack(msg)` автоматически. Для `@RabbitRPC` — перед ack ещё уходит ответ в `replyTo` (direct reply-to, `amq.rabbitmq.reply-to`) |
| Выбросил исключение | Срабатывает `errorHandler` / `errorBehavior`, **по умолчанию `REQUEUE`** (nack + вернуть в очередь) |
| Явно вернул `new Nack(requeue?: boolean)` | `channel.nack(msg, false, requeue)` — контроль без исключения |

Источник (для справки): `node_modules/@golevelup/nestjs-rabbitmq/lib/amqp/connection.js`, метод `setupRpcChannel` (RPC) и аналогичная обёртка для subscribe-хендлеров.

## ⚠️ Дефолт `REQUEUE` — источник бесконечных циклов

Если ошибка не временная (файла нет, невалидные данные и т.п.), `REQUEUE` будет пытаться доставить сообщение снова и снова — бесконечно.

Для `@RabbitRPC` это особенно вредно: пока сообщение крутится в `REQUEUE`, `replyTo` ни разу не вызывается — вызывающая сторона (`ApiRmqService.uploadImagesCommand` / `uploadAvatarCommand`, `apps/api/src/rabbitmq/messaging/api-rmq.service.ts`) висит на `amqpConnection.request()` до `timeout` (`RMQ_UPLOAD_IMAGES_REQUEST_TIMEOUT`) на **каждой** попытке доставки.

## Три способа управлять ack/nack

**1. Вернуть `Nack` из хендлера** (явный контроль без выброса исключения):
```ts
import { Nack } from '@golevelup/nestjs-rabbitmq';

@RabbitSubscribe({ name: 'deleteImagesForPost' })
public async deleteImagesForPost(msg: string[]) {
  try {
    await this.filesService.removeImagesForPost(msg);
  } catch (e) {
    return new Nack(false); // false = не requeue (без DLX сообщение будет удалено)
  }
}
```

**2. Задать `errorBehavior`** в опциях декоратора (срабатывает, когда исключение не поймано внутри хендлера):
```ts
import { MessageHandlerErrorBehavior } from '@golevelup/nestjs-rabbitmq';

@RabbitSubscribe({
  name: 'deleteImagesForPost',
  errorBehavior: MessageHandlerErrorBehavior.NACK, // ACK | NACK | REQUEUE (дефолт REQUEUE)
})
```
- `ACK` — подтвердить и проглотить ошибку (сообщение теряется молча)
- `NACK` — отклонить без requeue (уйдёт в DLX, если настроен, иначе будет удалено)
- `REQUEUE` — вернуть в очередь на повтор (дефолт, риск зацикливания)

**3. Свой `errorHandler`** (полный контроль + логирование):
```ts
@RabbitRPC({
  name: 'uploadImages',
  errorHandler: async (channel, msg, error) => {
    logger.error(error);
    channel.nack(msg, false, false);
  }
})
```

## Dead Letter Exchange (DLX)

`nack(msg, false, false)` без DLX = сообщение **безвозвратно теряется**. Чтобы не терять сообщения — нужно настроить Dead Letter Exchange:
```ts
channel.assertQueue('delete-images-queue', {
  arguments: { 'x-dead-letter-exchange': 'dlx-exchange' }
});
```
DLX — это **exchange, а не очередь**; на него дополнительно нужно забиндить реальную очередь (например `delete-images-queue.dead`), куда фактически будут складываться "мёртвые" сообщения для ручного разбора.

> Сейчас в проекте (`libs/rmq/rabbitmq.module.ts`) DLX не настроен ни для одной из очередей (`upload-images-queue`, `upload-avatar-queue`, `delete-images-queue`).

## Текущее состояние в проекте

`uploadImages` / `uploadAvatar` / `deleteImagesForPost` (`apps/files/src/rabbitmq/files.rmq-controller.ts`) уже оборачивают бизнес-логику в `try/catch` внутри самого хендлера → ack всегда штатный, ошибки бизнес-логики уходят как данные (`{ status: RmqResponseStatuses.ERROR, ... }`), а не как исключение наружу декоратора.

`errorBehavior`/`errorHandler` стоит добавить как страховку на случай ошибки **до** входа в `try` (например, битая десериализация входящего сообщения) — рекомендуется `NACK` без requeue + (по-хорошему) настроенный DLX, чтобы не зацикливать consumer и не вешать RPC-клиентов на таймаутах.
