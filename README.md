# CatClub Admin

Vue-админка проекта «КэтКлуб» находится в каталоге `catclub-admin`.

## Запуск

```bash
cd catclub-admin
npm install
npm run dev
```

## Railway

В корне репозитория лежит `Dockerfile` и `railway.toml`: Railway собирает
`catclub-admin`, запускает Node-сборку и отдаёт `dist/` через nginx.
Nginx слушает порт из `$PORT`.

В Variables сервиса задайте до сборки:

```env
VITE_API_URL=https://<домен-public>.up.railway.app/api/admin
VITE_PUBLIC_URL=https://<домен-public>.up.railway.app/
```

Подробнее — в `catclub-admin/README.md` и
`../сat-club-frontend/docs/DEPLOY.md`.
