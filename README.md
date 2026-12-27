# Toranj Restaurant V2 | رستوران ترنج

![Toranj desktop homepage](screenshot/01-home-desktop.jpg)

[فارسی](#فارسی) · [English](#english) · [فایل طراحی / Figma source](Toranj-RTL.fig) · [نسخه اول / Original project](https://github.com/MohammadBorji83/Toranj-Restaurant)

## فارسی

**ترنج ۲** بازطراحی و بازنویسی نسخه اول پروژه رستوران ترنج است؛ یک نمونه‌کار فرانت‌اند برای تجربه سفارش غذای ایرانی، از انتخاب غذا تا پیگیری سفارش و مدیریت منو. طراحی با رنگ‌های سبز تیره، کرم و طلایی، نقش‌های هندسی ایرانی و فونت وزیرمتن، به‌صورت راست‌چین انجام شده است.

### امکانات

- صفحه اصلی، منوی تصویری غذاها، جزئیات غذا و قیمت
- جست‌وجوی فارسی، فیلتر دسته‌بندی، موجودی و قیمت، و مرتب‌سازی
- سبد خرید، مدیریت تعداد و محاسبه مبلغ نهایی به تومان
- ثبت آزمایشی سفارش با اعتبارسنجی نام و شماره همراه و تحویل حضوری
- تاریخچه سفارش‌ها، سفارش مجدد و پیگیری چهار مرحله‌ای
- پیشخوان مدیریت با نمودار فروش هفت‌روزه، تغییر وضعیت سفارش، افزودن و ویرایش غذا و کنترل موجودی
- ذخیره اطلاعات در مرورگر، حفظ قیمت سفارش قبلی و همگام‌سازی تغییرات میان تب‌ها
- رابط واکنش‌گرا، پیام خطا و حالت خالی، با پشتیبانی از اعداد فارسی و عربی

> **محدوده نسخه نمایشی:** همه سفارش‌ها و داده‌ها در LocalStorage همان مرورگر نگهداری می‌شوند. پرداخت آنلاین، بک‌اند، ورود امن، ارتباط واقعی با رستوران یا ارسال پیام وجود ندارد. پنل مدیریت صرفاً نمایشی و بدون احراز هویت است. تصاویر داشبورد و سفارش‌ها با داده آزمایشی تهیه شده‌اند. لطفاً از اطلاعات واقعی مشتریان استفاده نکنید.

### فناوری و معماری

| بخش | فناوری |
| --- | --- |
| رابط کاربری | React 19.3.1، TypeScript 7.1.2 |
| ساخت و توسعه | Vite 8.4.6 |
| ظاهر | CSS، Vazirmatn Variable، Lucide React |
| وضعیت و داده‌ها | React Context، LocalStorage، مدل داده اعتبارسنجی‌شده |
| آزمون | Node.js Test Runner، بررسی TypeScript، تست مرورگر |

ساختار نسخه دوم مؤلفه‌های رابط، منطق سفارش، مدیریت داده و صفحات مدیریت را از هم جدا می‌کند. مسیرها با hash مدیریت می‌شوند تا نسخه استاتیک بدون تنظیمات خاص مسیریابی سرور اجرا شود.

### اجرا و تست

پیش‌نیاز: Node.js (تست‌شده با نسخه 24.22.3) و npm.

```bash
git clone https://github.com/MohammadBorji83/Toranj-Restaurant-V2.git
cd Toranj-Restaurant-V2
npm ci
npm run dev
```

آدرس توسعه: `http://127.0.0.1:5176`

```bash
npm test
npm run build
npm run preview
```

برای انتشار استاتیک، دستور ساخت `npm run build` و پوشه خروجی `dist` است.

### تصاویر پروژه

| منوی دسکتاپ | تأیید سفارش |
| --- | --- |
| ![منوی غذا](screenshot/02-menu-desktop.jpg) | ![تأیید سفارش](screenshot/03-checkout-desktop.jpg) |
| **پیشخوان فروش** | **مدیریت غذاها** |
| ![پیشخوان فروش](screenshot/04-admin-dashboard.jpg) | ![مدیریت غذاها](screenshot/05-admin-menu.jpg) |

| صفحه اصلی موبایل | منوی موبایل | پیگیری سفارش |
| --- | --- | --- |
| ![صفحه اصلی موبایل](screenshot/06-home-mobile.jpg) | ![منوی موبایل](screenshot/07-menu-mobile.jpg) | ![پیگیری سفارش](screenshot/08-tracking-mobile.jpg) |

### بررسی کیفیت

- ساخت نسخه نهایی و بررسی TypeScript موفق بود.
- هر ۶ آزمون پروژه موفق بودند؛ شامل منطق سبد و سفارش، اعتبارسنجی، نگهداری قیمت قبلی، ذخیره‌سازی و نمایش مسیرها.
- نسخه ساخته‌شده با Chrome و Playwright در عرض‌های ۱۴۴۰ و ۳۹۰ پیکسل بررسی شد. در ۱۳ بررسی صفحه، سرریز افقی، خطای بارگیری تصویر یا خطای کنسول مشاهده نشد.
- مسیر افزودن دو غذا، کنترل شماره نامعتبر، ثبت سفارش نمونه، بارگذاری مجدد و تغییر مراحل سفارش در مدیریت آزمایش شد.

### ساختار پروژه

```text
src/
  main.tsx       # مسیرها و ساختار اصلی
  client.tsx     # نقطه ورود
  Menu.tsx       # خانه، منو، جزئیات غذا
  Orders.tsx     # سبد، تأیید، تاریخچه، پیگیری
  Admin.tsx      # پیشخوان، مدیریت غذا و سفارش
  model.ts       # مدل، محاسبات و اعتبارسنجی
  storage.ts     # ذخیره‌سازی و کنترل نسخه
  store.tsx      # وضعیت مشترک برنامه
  ui.tsx         # مؤلفه‌های مشترک
  styles.css    # استایل و واکنش‌گرایی
public/          # تصاویر و عناصر بصری
tests/           # آزمون‌های منطق و نمایش
screenshot/      # تصاویر واقعی نسخه اجرا شده
Toranj-RTL.fig   # فایل طراحی فیگما
```

---

## English

**Toranj Restaurant V2** is a rebuilt Persian-first, right-to-left restaurant ordering prototype. It revisits the [original Toranj Restaurant project](https://github.com/MohammadBorji83/Toranj-Restaurant) with a cohesive Iranian-inspired visual identity, modular React/TypeScript architecture, and an end-to-end demo ordering workflow.

- Browse eight sample dishes, search and filter the menu, view details, and manage the cart.
- Confirm a pickup order using sample customer details; review order history and track its progress.
- Use the demonstration admin interface to edit dishes and availability, advance orders, and view seven-day sales totals.
- Persist state in local browser storage, validate inputs, retain historical order prices, and handle empty/error states.

**Demo limitations:** No backend, real order transmission, payment gateway, authentication, or access control. The admin interface is public demonstration UI. All screenshots use mock orders and prices. Do not enter real customer information.

### Run locally

Requires Node.js and npm; tested with Node 24.22.3.

```bash
npm ci
npm run dev
npm test
npm run build
npm run preview
```

Vite development server: `http://127.0.0.1:5176`. Deploy the static `dist/` directory after a successful build.

### Verification

The production build and all six automated tests passed. Browser checks covered 13 page/viewport combinations and the demo cart → invalid-phone validation → checkout → order tracking → admin status updates flow using a clean browser context at desktop (1440px) and mobile (390px) widths. No horizontal overflow, broken images, failed HTTP responses, or console errors were observed in that run. Other browsers and production integrations were not tested.

### Credits

- Project and UI: Mohammad Borji ([GitHub profile](https://github.com/MohammadBorji83)).
- Typography: [Vazirmatn](https://github.com/rastikerdar/vazirmatn) via Fontsource; icons: [Lucide](https://lucide.dev/).
- Food imagery is included for portfolio demonstration; original photo credits and reuse permissions should be verified before commercial use. No claim of ownership of third-party photographs.
- This is an independent educational portfolio project, not an operating restaurant service.


