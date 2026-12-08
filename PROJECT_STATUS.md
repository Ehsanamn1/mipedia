# وضعیت Frameban

**رابط:** نسخه alpha در GitHub Pages  
**Cloud API:** کد Worker و schema آماده است؛ تا زمان ساخت منابع و Deploy در حساب Cloudflare، اتصال ابری عملیاتی نیست.

## پیاده‌سازی‌شده در مخزن
- [x] کتابخانه مستقیم فارسی RTL با Vazirmatn
- [x] هویت بصری آبی Frameban و نشان فیلم‌استریپ M با برج میلاد
- [x] کتابخانه محلی IndexedDB برای حالت آفلاین
- [x] Worker API برای ساخت فضا، لینک بارگذاری و لینک مشاهده
- [x] D1 schema برای فضاها، لینک‌ها، نشست‌ها و رسانه‌ها
- [x] R2 multipart upload با قطعات ۸ MiB و retry در صفحه جاری
- [x] صفحه مستقل ارسال رسانه بدون نیاز به حساب
- [x] صفحه مشاهده/پخش/دریافت فایل با لینک اشتراک
- [x] پنل اپراتور برای ساخت فضا، ایجاد لینک ارسال و صدور مجدد لینک مشاهده
- [x] HTTP Range برای seek ویدئو
- [x] انقضای ۷۲ ساعته فایل از زمان تکمیل آپلود
- [x] رد دسترسی لینک پس از انقضا
- [x] حذف واقعی فایل منقضی از R2 با Cron ساعتی
- [x] امکان تمدید ۷۲ ساعته فقط توسط مدیر
- [x] پیکربندی Wrangler و مستندات provisioning

## هنوز نیازمند اقدام در حساب Cloudflare
- ساخت R2 bucket و D1 database
- قراردادن database_id واقعی در wrangler.toml
- تنظیم secret با نام ADMIN_TOKEN
- Deploy کردن Worker
- قراردادن آدرس واقعی Worker در site/config.js
- اجرای تست واقعی upload → R2 → share view روی دو دستگاه

## محدودیت‌ها و پیش از Release
- کلید اپراتور تک‌مدیره است؛ هنوز سیستم حساب و RBAC چندنقشی وجود ندارد.
- لینک‌ها bearer links هستند؛ هر دارنده لینک می‌تواند از سطح دسترسی آن استفاده کند.
- retry قطعات در همان صفحه فعال است؛ ادامه آپلود بعد از reload مرورگر هنوز کامل نیست.
- rate limiting، اسکن بدافزار، audit log، backup/restore و پاک‌سازی multipartهای رهاشده باقی است.
- ادیتور حرفه‌ای ویدئو هنوز ساخته نشده است.
- تست مرورگر واقعی و تست امنیتی روی سرویس provision شده اجرا نشده است.

## انتشار
- Repository: https://github.com/Ehsanamn1/mipedia
- Pages: https://ehsanamn1.github.io/mipedia/
- پنل فضای ابری: https://ehsanamn1.github.io/mipedia/cloud.html
- GitHub Actions، اعتبارسنجی صفحات و JavaScript را پیش از Deploy اجرا می‌کند.

هیچ قابلیت ابری را تا زمان تست end-to-end در محیط واقعی به‌عنوان live اعلام نکنید.
