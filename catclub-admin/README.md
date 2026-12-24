# CatClub Admin

Административная панель КэтКлуб на Vue 3 (Composition API), Vite, Pinia,
Vue Router и Chart.js. Работает с REST API публичного проекта
`сat-club-frontend` (PHP + PostgreSQL).

## Возможности

- вход по логину или e-mail, JWT + refresh-токен;
- дашборд: пользователи, посты, темы, события, просмотры, блокировки, графики;
- посты: список с поиском, фильтрами, сортировкой и пагинацией, создание,
  редактирование, загрузка изображения, скрытие/восстановление, удаление;
- темы: CRUD, запрет удаления темы с постами;
- события: CRUD, календарные даты/время, статусы «скоро / сейчас / прошло»;
- пользователи (только администратор): создание, смена роли, бан/разбан,
  удаление, защита от блокировки/удаления себя и последнего администратора;
- модератор не видит раздел «Пользователи»; API дополнительно возвращает 403;
- адаптивная вёрстка (боковое меню перестраивается в верхнее на узких экранах).

## Требования

- Node.js 22.18+ или 24.12+
- запущенный API `сat-club-frontend` (по умолчанию `http://localhost:8080`)

## Настройка

```bash
npm install
cp .env.example .env
```

`.env`:

```env
VITE_API_URL=http://localhost:8080/api/admin
VITE_PUBLIC_URL=http://localhost:8080/
```

Для production-сборки задайте адреса до сборки.

## Запуск

```bash
npm run dev
```

Открыть: `http://localhost:5173`.

Демо-аккаунты (из `seed.sql`/`seed_demo.sql`):

| Логин | Пароль | Роль |
|---|---|---|
| `admin` | `Admin12345` | администратор |
| `moderator` | `Moder12345` | модератор |

## Сборка

```bash
npm run build
```

Результат в `dist/`, размещается как SPA (history mode, fallback на `index.html`).
Подробная инструкция по развёртыванию — в
`../сat-club-frontend/docs/DEPLOY.md`.

## Railway

В репозитории есть `Dockerfile` (Node-сборка + nginx) и `railway.toml`.
Nginx слушает порт из `$PORT` (переменная Railway), поэтому отдельно порт
настраивать не нужно. Если Railway смотрит на корень репозитория `cat-admin`,
используется корневой Dockerfile; иначе задайте Root Directory = `catclub-admin`.

В Variables сервиса задайте **до сборки**:

```env
VITE_API_URL=https://<домен-public>.up.railway.app/api/admin
VITE_PUBLIC_URL=https://<домен-public>.up.railway.app/
```

После изменения этих переменных нужен Redeploy. Домен public должен быть уже
сгенерирован, а его origin — добавлен в `CATCLUB_ADMIN_CORS` на public-сервисе.

## Структура

```
src/
  api/          HTTP-клиент, REST-модули, загрузка файлов
  stores/       Pinia: auth, stats, posts, topics, events, users
  router/       маршруты и guards по ролям
  components/   layout и UI (Modal, Pagination, ChartPanel, ToastHost)
  composables/  тосты
  utils/        mediaUrl — преобразование /uploads/... к публичному origin
  views/        Login, Dashboard, Posts, PostDetail, Topics, Events, Users, UserDetail
```

## Особенности реализации

- `api/http.js` подставляет access-токен, при 401 обновляет пару токенов и
  повторяет запрос; refresh-токен хранится в `localStorage`, access — в памяти;
- `stores/auth.js` восстанавливает сессию через `/auth/refresh`;
- `ChartPanel.vue` — обёртка над Chart.js (`chart.js/auto`);
- `ToastHost.vue` исправлен: используется `toasts` из `useToast()`, а не объект
  целиком (именно из-за этого в правом нижнем углу появлялись пустые полосы);
- мок-данные и журнал действий удалены: панель работает только с реальным API.
