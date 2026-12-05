# Express starter

Express 5 with a static page, a health check and a small JSON endpoint. Hostino Node.js hosting starts `server.js` (the `main` field in `package.json`) and passes the port in `PORT`.

## Run locally

```bash
npm install
npm run dev        # http://localhost:3000
```

## Deploy

Ask your AI tool: **"Deploy this project to my Hostino Node.js hosting."**

To publish it on a path instead of the domain root, ask for one, for example `api` gives `https://example.com/api/`.

## Endpoints

| Route | Returns |
|---|---|
| `/` | Static page from `public/index.html` |
| `/health` | `{"ok": true, "node": "…", "time": "…"}` |
| `/api/hello?name=…` | `{"message": "Hello, …!"}` |
