<div dir="rtl">

# رزومه و نمونه‌کار شخصی

معرفی، نمونه‌کارها، سابقهٔ کار و فرم تماس، روی دامنهٔ خودتان.

<p align="center"><img src="screenshots/desktop.webp" alt="نمای دسکتاپ" width="72%">&nbsp;<img src="screenshots/mobile.webp" alt="نمای موبایل" width="22%"></p>

صفحهٔ شخصی برای طراح، برنامه‌نویس، عکاس یا مشاور: معرفی کوتاه، نمونه‌کارها با رنگ یا تصویر، سابقهٔ کار به ترتیب زمان، مهارت‌ها و فرم تماس. پیام‌ها در بخش مدیریت ذخیره می‌شوند و در صورت تنظیم، همان لحظه در بله یا تلگرام می‌رسند.

**مناسب برای:** طراحان و برنامه‌نویس‌ها، عکاسان و هنرمندان، مشاوران و فریلنسرها

## ویژگی‌ها

- **نمونه‌کارها:** کارت هر پروژه با تصویر یا رنگ اختصاصی، توضیح کوتاه و برچسب.
- **سابقه و مهارت‌ها:** خط زمانی سابقهٔ کار و فهرست مهارت‌ها.
- **فرم تماس:** پیام با ایمیل یا موبایل برای پاسخ؛ محافظت در برابر ربات‌ها.
- **نشان پذیرش پروژه:** با یک گزینه نشان دهید که پروژهٔ جدید می‌پذیرید.

## نماهای دیگر

**کل صفحه**

<img src="screenshots/full.webp" alt="کل صفحه" width="80%">

**بخش مدیریت**

<img src="screenshots/admin.webp" alt="بخش مدیریت" width="80%">

## راه‌اندازی روی هاست Node.js هاستینو

۱. اگر هاست ندارید، [هاست Node.js](https://www.hostino.ai/nodejs-hosting) بخرید.

۲. یکی از این دو راه:

- **با هوش مصنوعی:** [هاستینو را به Claude Code، Cursor یا ابزار دیگری وصل کنید](https://github.com/Hostino-ai/hostino-mcp#connect)، این پوشه را باز کنید و بنویسید: «این پروژه را روی هاست Node.js من دیپلوی کن.»
- **دستی در cPanel:**
  1. فایل `portfolio.zip` را از [آخرین انتشار](https://github.com/Hostino-ai/hostino-templates/releases/latest) بگیرید.
  2. در cPanel، **File Manager** را باز کنید، پوشه‌ای مثل `portfolio` بسازید، فایل ZIP را در آن بارگذاری و **Extract** کنید.
  3. در cPanel، **Setup Node.js App** و بعد **Create Application**: نسخهٔ Node.js را ۱۸ یا بالاتر، **Application root** را همان پوشه، **Application URL** را آدرس دلخواه و **Application startup file** را `server.js` بگذارید.
  4. متغیرهای محیطی (جدول پایین) را در همان صفحه اضافه کنید، **Run NPM Install** و بعد **Restart** را بزنید.

۳. محتوای خودتان را در `content.json` بنویسید، `ADMIN_PASSWORD` را تنظیم کنید و تمام.

## تنظیم محتوا: `content.json`

همهٔ متن‌ها و اطلاعات در این فایل است. بعد از ذخیره، تغییرها بدون راه‌اندازی دوباره دیده می‌شوند.

| کلید | توضیح |
|---|---|
| `name`، `role`، `intro`، `location` | معرفی |
| `available` | `true` نشان «پذیرش پروژهٔ جدید» را نشان می‌دهد |
| `links` | linkedin، dribbble، github و resume_pdf |
| `skills`، `experience` | مهارت‌ها و سابقهٔ کار |
| `projects` | نمونه‌کارها با `title`، `summary`، `tags`، `url`، `image` یا `color` |

## متغیرهای محیطی

| متغیر | کاربرد |
|---|---|
| `PORT` | پورت؛ روی هاست هاستینو خودکار تنظیم می‌شود |
| `BASE_PATH` | اگر برنامه روی مسیر منتشر شده، مثل `/menu` |
| `ADMIN_PASSWORD` | رمز بخش مدیریت (`/admin`)، حداقل ۸ نویسه؛ بدون آن مدیریت بسته می‌ماند |
| `BALE_BOT_TOKEN`، `BALE_CHAT_ID` | پیام فوری هر مورد جدید در بله (از داخل ایران کار می‌کند) |
| `TELEGRAM_BOT_TOKEN`، `TELEGRAM_CHAT_ID` | پیام فوری در تلگرام |
| `DATA_DIR` | محل ذخیرهٔ داده‌ها؛ پیش‌فرض `~/.hostino-data/portfolio` بیرون از پوشهٔ برنامه |

## داده‌ها

ثبت‌ها در فایل JSON در پوشهٔ `~/.hostino-data/portfolio` ذخیره می‌شوند؛ بیرون از پوشهٔ برنامه، پس با دیپلوی دوباره پاک نمی‌شوند. از بخش مدیریت (`/admin`) خروجی CSV برای اکسل هم می‌گیرید.

## اجرا روی کامپیوتر خودتان

```bash
npm install
ADMIN_PASSWORD=یک-رمز-قوی npm run dev        # http://localhost:3000
```

Node.js نسخهٔ ۱۸ یا بالاتر. پوشه‌های `lib` و `public/assets` از [`_shared`](../_shared) کپی شده‌اند.

</div>
