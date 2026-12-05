# Express starter

Express 5 with a static page, a health check and a small JSON endpoint. Hostino Node.js hosting starts `server.js` (the `main` field in `package.json`) and passes the port in `PORT`.

## Run locally

```bash
npm install
npm run dev        # http://localhost:3000
```

## Deploy

Ask your AI tool: **"Deploy this project to my Hostino Node.js hosting."**

To publish it on a path instead of the domain root, ask for one, for example `api` gives `https://example.com/api/`. On a path the app receives the full path; set `BASE_PATH=/api` and `server.js` removes the prefix. The [Hostino deploy action](https://github.com/Hostino-ai/deploy-action) sets it for you.

## Endpoints

| Route | Returns |
|---|---|
| `/` | Static page from `public/index.html` |
| `/health` | `{"ok": true, "node": "…", "time": "…"}` |
| `/api/hello?name=…` | `{"message": "Hello, …!"}` |
