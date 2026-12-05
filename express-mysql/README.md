# Express + MySQL starter

Express 5 with `mysql2`, a health check that pings the database, and a small notes API. The `notes` table is created when the app starts.

## Deploy

1. **Deploy:** ask your AI tool, **"Deploy this project to my Hostino Node.js hosting."**
2. **Database:** ask, **"Create a database for this app."**
   - A MySQL database is created in your hosting account.
   - `DATABASE_URL` is set on the app; it is stored encrypted and the password is never shown.
   - The app restarts.
3. **Check:** open `/health`; it should return `{"ok": true, "database": "up"}`.

## Run locally

```bash
npm install
DATABASE_URL="mysql://user:password@localhost:3306/dbname" npm run dev
```

Published on a path such as `https://example.com/api/`? Set `BASE_PATH=/api` so `server.js` removes the prefix.

Without `DATABASE_URL` the app still starts; `/health` then answers `503` with `"database": "not_configured"`.

## Endpoints

| Route | Returns |
|---|---|
| `GET /health` | `{"ok": true, "database": "up"}`, or `503` when the database is missing or down |
| `GET /notes` | The latest 50 notes |
| `POST /notes` | Adds a note; body `{"body": "…"}` (up to 500 characters), returns `201` |
