# Next.js starter

Next.js 15 (App Router) with a health route at `/api/health`. It needs no custom server: on Hostino Node.js hosting the app is built and started for you.

## Run locally

```bash
npm install
npm run dev        # http://localhost:3000
```

## Deploy

Ask your AI tool: **"Deploy this project to my Hostino Node.js hosting."** To deploy on every push, use [Hostino-ai/deploy-action](https://github.com/Hostino-ai/deploy-action).

| Topic | Note |
|---|---|
| Node.js version | 18, 20 or 22. The version is chosen on the app's first deploy |
| On a path | Set `BASE_PATH` (for example `/app`) before the build; `next.config.mjs` uses it as `basePath` |
| Environment variables | Ask your AI tool to set them; they are stored encrypted |
| `NEXT_PUBLIC_*` variables | They are built into the app, so deploy again after changing them |

## Files

| Path | Purpose |
|---|---|
| `app/page.jsx` | Home page |
| `app/layout.jsx` | Page layout and metadata |
| `app/api/health/route.js` | Health check (`{"ok": true}`) |
