# وضعیت PLAN

**نسخه فعلی:** Alpha محلی روی GitHub Pages  
**رابط اصلی:** https://ehsanamn1.github.io/mipedia/  
**مخزن:** https://github.com/Ehsanamn1/mipedia  
**انتشار:** آخرین اجرای GitHub Actions برای commit فعلی main موفق بوده است. این موفقیت انتشار Pages را تأیید می‌کند، نه فعال بودن Cloud API.

## کتابخانه محلی
- [x] رابط فارسی RTL با Vazirmatn و طراحی یکپارچه کلاسیک و واکنش‌گرا
- [x] تم روشن گرم به‌عنوان پیش‌فرض نصب جدید و تم تیره گرافیتی
- [x] کتابخانه IndexedDB، فضاها، ورود رسانه، پیش‌نمایش، جست‌وجو، فیلتر و مرتب‌سازی
- [x] وضعیت تحریریه، برچسب، یادداشت، علاقه‌مندی و آرشیو
- [x] تست مرورگر کتابخانه و واکنش‌گرایی در Chromium

## PLAN Studio
- [x] تایم‌لاین چندترکه، ورود رسانه، Trim، Split، جابه‌جایی، Ripple و Undo/Redo
- [x] Waveform، Marker و Beat Grid
- [x] Graph Editor، Keyframe پارامترهای پشتیبانی‌شده و Speed Ramp
- [x] متن، عنوان، Lower Third، ورود/خروج SRT و VTT و خروجی SRT
- [x] Color Grading، ماسک هندسی، Chroma Key و رهگیری Patch
- [x] تشخیص سکوت و حذف با Ripple، Noise Gate، Compressor و Auto Ducking
- [x] Proxy محلی برای Preview، Preflight، Brief/Checklist، پروفایل خروجی و Safe Area
- [x] Peak Normalization و Snapshot محلی
- [x] خروجی Canvas/MediaRecorder و مسیر Offline MP4/H.264 در دستگاه‌های سازگار؛ PNG Sequence fallback
- [x] قالب آماده ۴۵ ثانیه‌ای گزارش مراسم انجمن
- [ ] تضمین MP4/H.264 و AAC در همه مرورگرها و سیستم‌عامل‌ها
- [ ] رندر پس‌زمینه و مدیریت حافظه پایدار برای فایل‌های طولانی
- [ ] تست پذیرش با فایل‌های واقعی انجمن، دستگاه‌های مختلف و فایل‌های حجیم

## PLAN AI Studio
- [x] تحلیل بصری صحنه و ساخت rough-cut در مرورگر
- [x] parser قطعی فرمان‌های فارسی/انگلیسی برای عملیات تعریف‌شده
- [x] زیرنویس از متن کاربر، ورود/خروج SRT، Undo/Redo و Preflight
- [x] پروژه نسخه‌بندی‌شده planproj، ذخیره/بازیابی IndexedDB و رندر WebM
- [ ] LLM واقعی برای تبدیل درخواست آزاد به Edit Plan ساخت‌یافته
- [ ] ASR فایل‌محور فارسی؛ فرمان صوتی مرورگر معادل ASR فایل نیست
- [ ] همگام‌سازی ابری و همکاری تیمی

## Cloud API — کد آماده، سرویس عملیاتی تأیید نشده

### موجود در مخزن
- [x] Cloudflare Worker با bindingهای R2 و D1
- [x] D1 migrations برای فضاها، لینک‌ها، نشست‌ها و رسانه‌ها
- [x] آپلود multipart با قطعات ۸ MiB و retry در همان نشست صفحه
- [x] توکن‌های hash‌شده برای لینک آپلود و مشاهده
- [x] HTTP Range برای پخش/seek
- [x] انقضای دسترسی ۷۲ ساعت پس از تکمیل آپلود و Cron پاک‌سازی فایل منقضی
- [x] تمدید محدود فایل توسط مدیر
- [x] workflow دستی استقرار Cloudflare

### مسدود به اقدام مالک در حساب Cloudflare
- [ ] ساخت bucket با نام plan-media و D1 database با نام plan-db
- [ ] ثبت GitHub Actions secrets: CLOUDFLARE_API_TOKEN، CLOUDFLARE_ACCOUNT_ID، CLOUDFLARE_D1_DATABASE_ID و PLAN_ADMIN_TOKEN
- [ ] اجرای workflow دستی Deploy PLAN Cloud API و بررسی موفقیت migration و deploy
- [ ] قراردادن Worker origin واقعی در site/config.js و انتشار مجدد Pages
- [ ] تست واقعی روی دو دستگاه: ایجاد فضا، آپلود multipart، مشاهده/Range، انقضا و پاک‌سازی Cron

**تا تکمیل تست end-to-end، Cloud/Upload/Share را قابلیت عملیاتی زنده معرفی نکنید.** مقدار apiBase در site/config.js فعلاً خالی است.

## محدودیت‌های پیش از انتشار عمومی
- کلید اپراتور تک‌مدیره است؛ حساب کاربری و RBAC چندنقشی وجود ندارد.
- لینک‌ها bearer credential هستند؛ هر دارنده لینک از سطح دسترسی همان لینک برخوردار است.
- resume آپلود پس از reload مرورگر کامل نیست.
- rate limiting، اسکن بدافزار، audit log، backup/restore و پاک‌سازی multipartهای رهاشده باقی است.
- سهمیه و کنترل سوءاستفاده باید پیش از استفاده عمومی بازبینی و آزمون شود.

## تجربه آفلاین و نصب
- [x] پوسته PWA برای cache کردن صفحات و فایل‌های استاتیک برنامه
- [x] بازشدن صفحات بازدیدشده در حالت آفلاین؛ بدون cache کردن API، رسانه‌های حجیم یا درخواست‌های Range
- [x] تست Chromium برای فعال‌شدن Service Worker و ناوبری آفلاین
- [ ] پشتیبان‌گیری و بازیابی داده‌های IndexedDB بین دستگاه‌ها

## اعتبارسنجی آخرین نسخه
- [x] اعتبارسنجی ایستا
- [x] تست هسته فرمان AI Agent
- [x] تست هسته تدوین و موتورهای Pro
- [x] تست ابزارهای تولید و QC
- [x] تست Chromium برای Studio، Agent، کتابخانه و واکنش‌گرایی موبایل
- [x] GitHub Pages deploy برای commit فعلی main با نتیجه success

## پشتیبان‌گیری داده
کتابخانه، پروژه‌ها، رسانه‌ها، Proxy و Snapshotهای محلی در IndexedDB همان مرورگر/دستگاه هستند. پاک‌کردن داده‌های سایت یا تغییر دستگاه می‌تواند آن‌ها را از بین ببرد. پیش از پاک‌سازی یا مهاجرت دستگاه، خروجی پروژه و فایل‌های اصلی را جداگانه پشتیبان بگیرید.
