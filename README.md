# Hostino templates

Ready-to-run projects for **Hostino Node.js hosting**: Persian templates for small businesses, and starters for developers.

[Browse the templates on hostino.ai](https://www.hostino.ai/templates) · [Hostino Node.js hosting](https://www.hostino.ai/nodejs-hosting)

<div dir="rtl">

## قالب‌های آمادهٔ فارسی

قالب‌های فارسی و راست‌به‌چپ برای کسب‌وکارهای کوچک: منو، نوبت‌دهی، ثبت‌نام، سفارش، فاکتور و صفحهٔ شخصی. بدون نیاز به برنامه‌نویسی، فقط متن‌ها را در `content.json` بنویسید.

<table dir="rtl">
<tr><td width="50%" valign="top"><a href="cafe-menu"><img src="cafe-menu/screenshots/desktop.webp" alt="منوی دیجیتال کافه و رستوران"></a><br><b><a href="cafe-menu">منوی دیجیتال کافه و رستوران</a></b><br>منوی آنلاین با جستجو و کد QR آمادهٔ چاپ برای روی میزها.</td><td width="50%" valign="top"><a href="link-in-bio"><img src="link-in-bio/screenshots/desktop.webp" alt="صفحهٔ لینک‌ها (لینک بایو اینستاگرام)"></a><br><b><a href="link-in-bio">صفحهٔ لینک‌ها (لینک بایو اینستاگرام)</a></b><br>یک صفحه برای همهٔ لینک‌های پیج، با آمار کلیک هر لینک.</td></tr>
<tr><td width="50%" valign="top"><a href="appointment-booking"><img src="appointment-booking/screenshots/desktop.webp" alt="رزرو آنلاین نوبت"></a><br><b><a href="appointment-booking">رزرو آنلاین نوبت</a></b><br>مشتری روز و ساعت خالی را با تقویم شمسی انتخاب می‌کند و نوبت می‌گیرد.</td><td width="50%" valign="top"><a href="event-registration"><img src="event-registration/screenshots/desktop.webp" alt="ثبت‌نام رویداد، کارگاه و دوره"></a><br><b><a href="event-registration">ثبت‌نام رویداد، کارگاه و دوره</a></b><br>صفحهٔ رویداد با ظرفیت زنده، فهرست انتظار و خروجی اکسل ثبت‌نام‌ها.</td></tr>
<tr><td width="50%" valign="top"><a href="home-orders"><img src="home-orders/screenshots/desktop.webp" alt="سفارش هفتگی محصولات خانگی"></a><br><b><a href="home-orders">سفارش هفتگی محصولات خانگی</a></b><br>پیش‌سفارش غذا و شیرینی خانگی با مهلت هفتگی، ظرفیت ارسال و پرداخت کارت‌به‌کارت.</td><td width="50%" valign="top"><a href="invoice-maker"><img src="invoice-maker/screenshots/desktop.webp" alt="پیش‌فاکتور و فاکتورساز"></a><br><b><a href="invoice-maker">پیش‌فاکتور و فاکتورساز</a></b><br>پیش‌فاکتور و فاکتور فروش با مالیات، مبلغ به حروف و خروجی PDF.</td></tr>
<tr><td width="50%" valign="top"><a href="coming-soon"><img src="coming-soon/screenshots/desktop.webp" alt="صفحهٔ «به‌زودی» با شمارش معکوس"></a><br><b><a href="coming-soon">صفحهٔ «به‌زودی» با شمارش معکوس</a></b><br>شمارش معکوس تا روز افتتاح و جمع‌کردن شماره یا ایمیل علاقه‌مندان.</td><td width="50%" valign="top"><a href="portfolio"><img src="portfolio/screenshots/desktop.webp" alt="رزومه و نمونه‌کار شخصی"></a><br><b><a href="portfolio">رزومه و نمونه‌کار شخصی</a></b><br>معرفی، نمونه‌کارها، سابقهٔ کار و فرم تماس، روی دامنهٔ خودتان.</td></tr>
</table>

### در همهٔ قالب‌ها

- **تقویم شمسی و اعداد فارسی:** تاریخ‌ها شمسی، ساعت‌ها به وقت تهران، قیمت‌ها به تومان و شمارهٔ موبایل ایرانی (با ارقام فارسی هم پذیرفته می‌شود).
- **ویرایش ساده:** همهٔ متن‌ها و قیمت‌ها در `content.json`؛ تغییرها بدون راه‌اندازی دوباره دیده می‌شوند.
- **بخش مدیریت:** فهرست ثبت‌ها با رمز (`ADMIN_PASSWORD`) و خروجی CSV برای اکسل.
- **پیام فوری در بله یا تلگرام:** با هر سفارش، نوبت یا ثبت‌نام جدید.
- **امن و سبک:** بدون پایگاه داده و بدون مرحلهٔ build؛ محافظت در برابر ربات‌ها، محدودیت تعداد درخواست و هدرهای امنیتی. داده‌ها بیرون از پوشهٔ برنامه ذخیره می‌شوند و با دیپلوی دوباره پاک نمی‌شوند.
- **موبایل‌محور:** همه برای گوشی طراحی شده‌اند و با Node.js ۱۸، ۲۰ و ۲۲ کار می‌کنند.

راهنمای راه‌اندازی هر قالب در پوشهٔ خودش است. فایل ZIP همهٔ قالب‌ها در [آخرین انتشار](https://github.com/Hostino-ai/hostino-templates/releases/latest) است.

</div>

## Starters for developers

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


## Repository layout

| Path | Purpose |
|---|---|
| `templates.json` | Catalog of every template; the pages on hostino.ai/templates are built from it |
| `_shared/` | Server helpers, fonts and base styles shared by the Persian templates |
| `scripts/sync-shared.mjs` | Copies `_shared` into each Persian template; run it after editing `_shared` |
| `<template>/screenshots/` | Desktop, mobile and admin screenshots |

The Persian templates use the [Vazirmatn](https://github.com/rastikerdar/vazirmatn) font (SIL Open Font License, see `_shared/public/assets/fonts/OFL.txt`).

## License

[MIT](LICENSE). Use them as the start of your own project.
