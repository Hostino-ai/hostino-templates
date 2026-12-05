# Hostino templates

Starter projects that deploy as they are to **Hostino Node.js hosting**. Deploy them with your AI tool (AI Deploy), or upload them yourself.

| Template | What it is | Node.js |
|---|---|---|
| [`nextjs`](nextjs) | Next.js 15 (App Router) with a health route | 18, 20 or 22 |
| [`express`](express) | Express 5 API with a static page | 18, 20 or 22 |
| [`express-mysql`](express-mysql) | Express 5 and MySQL through `DATABASE_URL` | 18, 20 or 22 |

## Deploy with your AI tool

1. Connect Hostino MCP to Claude Code, Cursor, Codex or another tool. See [Hostino-ai/hostino-mcp](https://github.com/Hostino-ai/hostino-mcp#connect).
2. Copy a template into a new folder and open the folder in the tool.
3. Ask: **"Deploy this project to my Hostino Node.js hosting."**

The tool:
1. picks your Node.js hosting service;
2. uploads the project (without `node_modules` or `.env` files);
3. installs, builds and health-checks it;
4. gives you the URL.

The previous version keeps serving until the new one is healthy.

## What every template follows

- **`package.json` at the root, with `package-lock.json` committed:** installs are faster, and later deploys skip installing when the lock file has not changed.
- **Port:** the app listens on `process.env.PORT`.
- **No secrets in the code:** ask your AI tool to set them as environment variables. `.env` files are never uploaded.

## Publishing on a path

To publish an app on a path such as `https://example.com/api/`, deploy it with an app path (`app_uri`). The app then receives the **full** path (`/api/…`).

The templates read `BASE_PATH` (for example `/api`) and handle the prefix. The [Hostino deploy action](https://github.com/Hostino-ai/deploy-action) sets it for you; with an AI tool, ask it to set `BASE_PATH` too.

## Deploy from GitHub

To deploy on every push, use [Hostino-ai/deploy-action](https://github.com/Hostino-ai/deploy-action).

More in the [AI Deploy documentation](https://docs.hostino.ai/en/ai-mcp/ai-deploy/).

## Run locally

```bash
cd express        # or nextjs, express-mysql
npm install
npm run dev
```

## License

[MIT](LICENSE). Use them as the start of your own project.
