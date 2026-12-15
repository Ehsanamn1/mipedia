# نقشه راه PLAN

این سند وضعیت پیاده‌سازی را از برنامه‌های آینده جدا می‌کند. وجود کد یا کنترل UI به‌تنهایی به‌معنای آماده بودن سرویس عملیاتی نیست.

## مرحله ۰ — پایه محصول
- [x] کتابخانه رسانه فارسی RTL و local-first
- [x] فضاهای کاری، برچسب، یادداشت، وضعیت تحریریه، جست‌وجو و آرشیو محلی
- [x] تم روشن/تیره و طراحی کلاسیک یکپارچه
- [x] GitHub Pages و تست‌های ایستا/مرورگر
- [x] پوسته PWA آفلاین برای صفحات و فایل‌های استاتیک؛ رسانه و پروژه‌ها همچنان local-first هستند

## مرحله ۱ — Cloud Alpha
- [x] منبع Worker، R2/D1 schema، لینک آپلود و مشاهده، multipart و retention
- [x] workflow دستی استقرار Cloudflare
- [ ] Provision منابع واقعی Cloudflare و تنظیم secrets
- [ ] Deploy Worker و تنظیم site/config.js با origin واقعی
- [ ] تست E2E واقعی روی دو دستگاه و شبکه ناپایدار
- [ ] Resume آپلود بعد از reload
- [ ] پاک‌سازی multipartهای رهاشده، rate limit و سهمیه دقیق

## مرحله ۲ — عملیات تیمی
- [ ] حساب کاربری و نقش‌های دسترسی RBAC
- [ ] دعوت اعضا، مدیریت تیم و audit log
- [ ] metadata و نظرات تحریریه مشترک
- [ ] ابطال/مدیریت لینک‌ها و کنترل سهمیه از پنل
- [ ] backup/restore و تمرین بازیابی
- [ ] اسکن بدافزار و سیاست تعدیل محتوا

## مرحله ۳ — پردازش و آرشیو رسانه
- [ ] تولید thumbnail و استخراج metadata در backend
- [ ] Proxy مرکزی و تشخیص فایل تکراری
- [ ] آرشیو جست‌وجوپذیر و دانلود گروهی

## مرحله ۴ — PLAN Studio
- [x] تایم‌لاین چندترکه، Trim/Split، Snapping، Ripple، Undo/Redo
- [x] Waveform، Marker، Beat Grid و Graph Editor
- [x] Keyframe پارامترهای پشتیبانی‌شده و Speed Ramp
- [x] عنوان، Lower Third، Caption Style و SRT/VTT
- [x] Color Grading، ماسک هندسی، Chroma Key و Patch Tracking
- [x] حذف سکوت، Noise Gate، Compressor، Ducking و Peak Normalization
- [x] Proxy محلی، Preflight، Brief/Checklist، Output Profiles و Snapshot
- [x] Offline MP4/H.264 در دستگاه سازگار و PNG Sequence fallback
- [ ] تضمین codec در مرورگرهای مختلف و AAC پایدار
- [ ] رندر پس‌زمینه و مدیریت حافظه برای رسانه‌های حجیم
- [ ] آزمون میدانی با پروژه‌های واقعی انجمن

## مرحله ۵ — PLAN AI Studio
- [x] تحلیل تغییرات بصری صحنه و rough-cut
- [x] parser قطعی فرمان‌های فارسی/انگلیسی و Edit Plan محدود
- [x] زیرنویس دستی، SRT، پروژه نسخه‌بندی‌شده و ذخیره محلی
- [ ] LLM برای تبدیل زبان طبیعی به Edit Plan اعتبارسنجی‌شده
- [ ] ASR فایل‌محور فارسی با رضایت کاربر و سیاست نگهداری روشن
- [ ] sync ابری و همکاری چندنفره

## اولویت اجرایی بعدی
1. تست میدانی Studio روی فایل‌های واقعی و دستگاه‌های هدف؛ ثبت خطا و زمان رندر.
2. تکمیل Cloud Alpha فقط پس از provisioning و دسترسی به حساب Cloudflare.
3. بهبود پایداری رندر و مدیریت حافظه قبل از افزودن جلوه‌های بیشتر.
4. طراحی قرارداد LLM/ASR به‌صورت adapter؛ کلید سرویس هرگز در frontend عمومی قرار نگیرد.

هر مورد فقط پس از کد، تست پذیرش و مستندات به وضعیت انجام‌شده منتقل می‌شود.
