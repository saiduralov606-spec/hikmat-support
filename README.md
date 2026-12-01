# HIKMAT TRAVEL

Ikki qism:
1. **«Ҳамроҳ» — Umra ziyoratchilari xavfsizligi tizimi** (asosiy yo'nalish). Reja: [PLAN.md](PLAN.md). Haqiqiy rejim: Supabase (baza, RLS, bir martalik kod bilan kirish) — ulash: [docs/SUPABASE_SETUP.md](docs/SUPABASE_SETUP.md); admin panel `/hamroh/admin/`. Supabase ulanmaguncha yoki `?demo` bilan — sinov rejimi. Internetsiz ishlaydi. Rollar: ziyoratchi (kirill, «АДАШДИМ», navigator, tavof), oila boshlig'i, boshliq, ro'yxatga olish punkti. QR topuvchi sahifasi: `/hamroh/t/`.
2. **Savdo:** Telegram Mini App, Android ilova va CRM. Bitta kod bazasi: Telegram ichida, brauzerda (Vercel) va Android ilovada (Capacitor) bir xil ishlaydi.

**Android ilovani yuklab olish (savdo):** [HikmatTravel.apk](https://github.com/saiduralov606-spec/hikmat-support/releases/latest/download/HikmatTravel.apk)

## Tuzilma

```
app/                    Ilova (frontend)
  index.html            Savdo: production qobig'i (Telegram / Vercel / Android)
  prototype.html        Savdo: dizaynni ko'rib chiqish qobig'i
  pilgrim.html          Ҳамроҳ: telefon qobig'i (/hamroh/), pilgrim-sw.js — offline, pilgrim.webmanifest
  pilgrim-prototype.html  Ҳамроҳ: telefon ramkasi + sinovchi paneli (bitta fayl)
  styles/               app.css (dizayn v3, 45+), prototype.css, pilgrim*.css (qora fon, katta kirill)
  src/
    main.js             Kompozitsiya ildizi: platforma + ma'lumot manbai + ekranlar
    main-prototype.js   Prototip: namuna ma'lumot, xodimlar paneli, galereya
    app.js              Yadro: navigatsiya, ma'lumot keshi, render, hodisalar
    config.js           Ochiq sozlamalar (maxfiy narsa yo'q)
    core/               format, validate, i18n, prefs — sof funksiyalar
    domain/             biznes qoidalari: paket, so'rov formasi, sos.js (SOS holat mashinasi)
    data/               ma'lumot manbalari: launch, sample, api (n8n); outbox.js (navbat), drill-server.js (mashq)
    platform/           telegram, browser/android; device.js (tebranish, ekran uyg'oqligi, GPS, qo'ng'iroq)
    screens/            savdo ekranlari — har biri alohida modul
    pilgrim/            Ҳамроҳ ziyoratchi: app.js (yadro), texts.js (kirill + lotin, arabcha kartalar), views/,
                        map/ (OSM xarita: makkah.js, madinah.js, render.js), facilitator.js, sample-trip.js (NAMUNA),
                        runtime.js (rollar, mashq serveri)
    leader/ family/ enroll/  boshliq, oila boshlig'i, ro'yxatga olish punkti (shell/screen-app.js ustida)
    finder/             QR topuvchi sahifasi (/hamroh/t/)
    admin/              admin panel (/hamroh/admin/): sayohat, shaharlar, guruhlar, odamlar (CSV), kodlar, holat
    login/              kirish ekrani (bir martalik kod); hamroh-config.js — Supabase URL va ochiq kalit
supabase/               migrations/0001_hamroh.sql (jadvallar, RLS, RPC), setup_admin.sql
    vendor/qrcode.js    qrcode-generator 1.4.4 (MIT)
    ui/                 ikonkalar va komponentlar
bot/                    Bot matnlari lug'ati (texts.uz.json), tugmalar, profil
crm/                    Google Sheets CRM sxemasi (Apps Script)
mobile/                 Android (Capacitor): sozlama, ikonkalar, tayyorlash skripti
tests/                  node:test — 106 ta test; baza va admin testlari haqiqiy Postgres'da (PGlite, faqat dev)
tools/                  build.mjs, check_texts.cjs, fetch_osm.mjs (offline xarita: OpenStreetMap → JS, ODbL)
docs/                   Arxitektura, qarorlar, yo'riqnomalar, PROJECT_STATE
```

## Buyruqlar

| Buyruq | Vazifa |
|---|---|
| `npm ci` | Bog'liqliklarni o'rnatish (faqat `esbuild-wasm`) |
| `npm test` | Testlar |
| `npm run texts` | Matnlar lug'ati, rang kontrasti, tugma chegaralari |
| `npm run build` | `dist/web` (+ `dist/web/hamroh`), `dist/android`, `dist/prototype`, `dist/prototype-hamroh` |
| `npm run check` | Hammasi birga (Vercel va CI shuni ishlatadi) |
| `npm run serve` | Lokal koʻrish: http://localhost:8787 (build boʻlganda sahifa oʻzi yangilanadi) |

## Arxitektura tamoyillari

- **Bitta vazifa (SRP):** har bir modul bitta ish qiladi — `domain/inquiry.js` faqat forma qoidalari, `screens/*` faqat ko'rinish.
- **Kengayishga ochiq (OCP):** yangi ekran — `screens/` ga yangi modul va `screens/index.js` ga bitta qator; yadro o'zgarmaydi.
- **Almashtirsa bo'ladi (LSP):** `launch`, `sample` va `api` manbalari bitta kontraktga amal qiladi (`data/contracts.js`).
- **Interfeyslar ajratilgan (ISP):** mijoz (`CustomerRepository`) va xodim (`StaffRepository`) interfeyslari alohida.
- **Bog'liqlik inversiyasi (DIP):** `app.js` platforma va ma'lumot manbasini o'zi yaratmaydi — `main.js` beradi.
- **Xavfsizlik:** frontendda maxfiy kalit yo'q; barcha tashqi ma'lumot `esc()` orqali; server initData'ni tekshiradi (Phase D).
- **Halollik:** haqiqiy paketlar kiritilguncha ilova "ishga tushish kuni" rejimida — soxta narx yoki paket ko'rsatilmaydi.

Joylash: [docs/DEPLOY.md](docs/DEPLOY.md) · Holat: [docs/PROJECT_STATE.md](docs/PROJECT_STATE.md)
