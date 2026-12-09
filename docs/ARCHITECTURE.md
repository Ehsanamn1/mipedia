# معماری PLAN

## محصول
PLAN یک فضای کاری رسانه‌ای برای انجمن علمی مدیریت صنعتی است: Capture → Upload → Review → Edit → Publish → Archive.

## رابط کاربری
- HTML/CSS/JavaScript سبک و فارسی RTL
- Vazirmatn
- GitHub Pages برای انتشار استاتیک
- IndexedDB برای کتابخانه محلی و حالت آفلاین
- صفحه مدیریت فضای ابری، صفحه ارسال فایل و صفحه مشاهده اشتراکی

## معماری Cloud MVP
- Cloudflare Worker: API و کنترل توکن‌ها
- Cloudflare R2: فایل‌های خصوصی و multipart object storage
- Cloudflare D1: فضاها، لینک‌های بارگذاری، نشست‌های انتقال و metadata فایل
- Multipart upload: قطعات ۸ MiB، retry قطعه در صفحه ارسال
- Share: توکن تصادفی و hash ذخیره‌شده در D1؛ لینک فقط برای دارنده آن قابل استفاده است.
- Video: پشتیبانی از HTTP Range برای seek و پخش فایل‌های ویدئویی.

## چرخه بارگذاری
1. مدیر از پنل Cloud یک Space ایجاد می‌کند.
2. مدیر لینک ارسال با انقضا (۱ تا ۳۰ روز) و محدودیت تعداد فایل ایجاد می‌کند.
3. مشارکت‌کننده لینک را باز کرده و فایل را انتخاب می‌کند.
4. Worker اعتبار توکن، MIME، حجم و سهمیه را بررسی می‌کند.
5. مرورگر فایل را به قطعات ۸ MiB تقسیم و از Worker به R2 multipart منتقل می‌کند.
6. پس از تکمیل، metadata و hash لینک مشاهده در D1 ثبت می‌شود.
7. مشارکت‌کننده لینک مشاهده را دریافت می‌کند؛ مدیر نیز می‌تواند لینک مشاهده را دوباره صادر کند که توکن قبلی را باطل می‌کند.

## امنیت و مرزهای نسخه
- R2 bucket عمومی نیست؛ فایل فقط از مسیر Worker ارائه می‌شود.
- ADMIN_TOKEN فقط سمت اپراتور است و نباید در کد عمومی قرار بگیرد.
- توکن‌های لینک بارگذاری و مشاهده به شکل hash ذخیره می‌شوند.
- لینک‌ها bearer credential هستند؛ هرکس لینک را داشته باشد امکان ارسال/مشاهده متناسب با آن لینک را دارد.
- پنل مدیر در نسخه فعلی از یک کلید اپراتور استفاده می‌کند؛ این جایگزین حساب اعضا و RBAC نیست.
- محدودیت‌های تکمیل‌نشده: rate limiting، اسکن بدافزار، audit log، backup/restore خودکار، پاک‌سازی multipartهای رهاشده، مدیریت چند اپراتور و آزمون E2E روی حساب واقعی.
- بارگذاری در صفحه جاری retry دارد؛ resume پس از reload کامل مرورگر هنوز پیاده‌سازی نشده است.

## PLAN Studio
- Editor entry: `site/studio.html`.
- Project schema: local IndexedDB stores project graph and imported source blobs.
- Timeline: multiple video/overlay/text/audio/SFX tracks; clips use source in/out, start, duration and playback speed.
- Preview: Canvas compositor draws active video/image/text layers. Web Audio graph mixes original clip audio and music/SFX.
- Export: Canvas capture stream + MediaRecorder in real time; MP4 only when browser advertises support, otherwise WebM. This is a practical browser MVP, not native CapCut parity.
- The 45-second association reel helper adds opening and ending titles, timeline markers and a generated camera shutter sound; editor can capture a selected frame into a framed still-image clip.
- Current gaps: keyframes, detailed transitions, audio waveform, transcript-based editing, proxy generation, background render, portable project bundle performance for very large media, and cross-browser MP4 guarantees.

## مقیاس
این طرح یک Cloud MVP تک‌اپراتور است. پیش از بار عمومی باید کنترل سوءاستفاده، سهمیه‌بندی دقیق، backup/restore، پایش و سیاست نگهداری داده اضافه شود.
