# Swagger / OpenAPI

API документируется через [`@nestjs/swagger`](https://docs.nestjs.com/openapi/introduction).
Документация генерируется автоматически из кода и доступна как интерактивный UI.

| Что          | Где                                            |
| ------------ | ---------------------------------------------- |
| Swagger UI   | `http://localhost:3001/api/v1/docs`            |
| OpenAPI JSON | `http://localhost:3001/api/v1/docs-json`       |
| Настройка    | `apps/api/src/main.ts` (`SwaggerModule.setup`) |
| CLI-плагин   | `nest-cli.json` → `compilerOptions.plugins`    |

> Путь `api/v1` — это глобальный префикс (`app.setGlobalPrefix` в `main.ts`).

## CLI-плагин: зачем он нужен

`@nestjs/swagger` имеет **CLI-плагин** — это трансформер TypeScript, который на этапе
компиляции (`nest build` / `nest start`) сам проставляет `@ApiProperty()` во все поля DTO.
Без него каждое поле пришлось бы аннотировать вручную.

Плагин подключён в `nest-cli.json`:

```jsonc
"compilerOptions": {
  "plugins": [
    {
      "name": "@nestjs/swagger",
      "options": {
        "introspectComments": true,   // JSDoc → description / example
        "classValidatorShim": true,   // правила class-validator → схема
        "dtoFileNameSuffix": [".dto.ts"] // какие файлы обрабатывать
      }
    }
  ]
}
```

## Что плагин выводит автоматически

| Источник в коде                              | Что попадает в OpenAPI-схему |
| -------------------------------------------- | ---------------------------- |
| TS-тип (`string`, `number`, `boolean`, enum) | `type`, `enum`               |
| Массив (`string[]`)                          | `isArray: true`              |
| `prop?:` / `prop!:`                          | поле `optional` / `required` |
| Инициализатор (`status = 'active'`)          | `default`                    |
| `@MinLength(6)` / `@MaxLength(30)`           | `minLength` / `maxLength`    |
| `@Min(0)` / `@Max(100)`                      | `minimum` / `maximum`        |
| `@IsEmail()`                                 | `format: email`              |
| `@IsEnum(MyEnum)`                            | `enum: [...]`                |
| Первая строка JSDoc                          | `description`                |
| `@example value` в JSDoc                     | `example`                    |
| Тип, возвращаемый методом контроллера        | схема ответа                 |

### Живой пример из проекта

`apps/api/src/auth/dto/login.dto.ts` — пишем минимум:

```ts
export class LoginDto {
  /**
   * Email пользователя
   * @example user@example.com
   */
  @IsEmail()
  email!: string;

  @IsString()
  @MinLength(6)
  password!: string;

  @IsString()
  recaptchaValue!: string;
}
```

Плагин превращает это в:

```json
{
  "type": "object",
  "properties": {
    "email": {
      "type": "string",
      "format": "email",
      "description": "Email пользователя",
      "example": "user@example.com"
    },
    "password": { "type": "string", "minLength": 6 },
    "recaptchaValue": { "type": "string" }
  },
  "required": ["email", "password", "recaptchaValue"]
}
```

## Что всё равно пишется руками

Плагин закрывает рутину по полям DTO. **Семантику эндпоинта** описываешь сам — декораторами
на контроллере (пример — `apps/api/src/auth/auth.controller.ts`):

```ts
@ApiTags('auth') // группа в UI
@Controller('auth')
export class AuthController {
  @ApiOperation({ summary: 'Логин по email и паролю', description: '...' })
  @ApiOkResponse({ description: 'Успешный вход. Set-Cookie: access_token, refresh_token.' })
  @ApiBadRequestResponse({ description: 'Ошибка валидации.' })
  @ApiUnauthorizedResponse({ description: 'Неверный email или пароль.' })
  @ApiForbiddenResponse({ description: 'Не пройдена reCAPTCHA / лимит запросов.' })
  @Post('login')
  login(@Body() dto: LoginDto) {
    /* ... */
  }
}
```

| Декоратор                          | Зачем                                                    |
| ---------------------------------- | -------------------------------------------------------- |
| `@ApiTags('auth')`                 | Группировка эндпоинтов в UI                              |
| `@ApiOperation(...)`               | Заголовок и описание операции                            |
| `@ApiOkResponse` / `@Api*Response` | Коды ответов и их описания                               |
| `@ApiCookieAuth('access_token')`   | Пометить роут как защищённый (схема описана в `main.ts`) |
| `@ApiProperty({ ... })` (явный)    | **Переопределить** автогенерацию поля — явный побеждает  |

## Защищённые роуты

Схема авторизации — **cookie** `access_token` (объявлена в `main.ts` через `addCookieAuth`).
Чтобы пометить роут как требующий авторизации и включить «замок» в UI, добавь
`@ApiCookieAuth('access_token')` на метод (имя должно совпадать с тем, что в `main.ts`):

```ts
@ApiCookieAuth('access_token')
@Auth()
@Get('me')
me(@CurrentUser() user: AuthUser) { return user; }
```

## Как добавить документацию новому эндпоинту

1. DTO положить в файл с суффиксом **`.dto.ts`** — иначе плагин его не обработает.
2. Поля DTO: типы + `class-validator` плагин подхватит сам; добавь JSDoc с `@example`
   только там, где это полезно для читаемости.
3. На метод контроллера повесь `@ApiOperation` и нужные `@Api*Response`.
4. Если роут защищён — добавь `@ApiCookieAuth('access_token')`.
5. Проверь результат (см. ниже).

## Проверка

```bash
yarn start:dev                 # или start:prod после build
```

Открыть UI: `http://localhost:3001/api/v1/docs`.

Или проверить итоговую схему из консоли:

```bash
curl -s http://localhost:3001/api/v1/docs-json | jq '.components.schemas.LoginDto'
curl -s http://localhost:3001/api/v1/docs-json | jq '.paths."/api/v1/auth/login".post'
```

## Частые проблемы

- **Поля DTO не попали в схему** — файл назван не по маске. Плагин обрабатывает только
  `*.dto.ts` (и по умолчанию `*.entity.ts`). Переименуй файл или добавь суффикс в
  `dtoFileNameSuffix`.
- **Плагин «не работает» в тестах** — он подключается только через Nest CLI
  (`nest build` / `nest start`). При запуске `jest` или `tsc` напрямую трансформер не
  применяется; для тестов нужна отдельная настройка компилятора.
- **JSDoc-описания не появились** — проверь, что в `nest-cli.json` стоит
  `introspectComments: true`, и что комментарий — это блочный `/** ... */` прямо над полем.
- **Изменения в декораторах не видны** — пересобери (`nest build`) или перезапусти
  `start:dev`; UI отдаёт схему, собранную на момент старта приложения.
- **UI открывается, но эндпоинта нет** — на методе/контроллере отсутствуют декораторы
  маршрута, либо контроллер не подключён в модуль.
