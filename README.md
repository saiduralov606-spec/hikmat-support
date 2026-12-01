# HIKMAT TRAVEL

Ikki qism:
1. **«Ҳамроҳ» — Umra ziyoratchilari xavfsizligi tizimi** (asosiy yo'nalish). Reja: [PLAN.md](PLAN.md). Hozir — Phase 0 prototipi: ziyoratchi ekrani va «АДАШДИМ» oqimi, kirillda, internetsiz ishlaydi (`/hamroh/`).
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
    pilgrim/            Ҳамроҳ: app.js (yadro), texts.js (kirill + lotin, arabcha kartalar), views/,
                        facilitator.js (sinovchi paneli), sample-trip.js (NAMUNA), runtime.js
    ui/                 ikonkalar va komponentlar
bot/                    Bot matnlari lug'ati (texts.uz.json), tugmalar, profil
crm/                    Google Sheets CRM sxemasi (Apps Script)
mobile/                 Android (Capacitor): sozlama, ikonkalar, tayyorlash skripti
tests/                  node:test — 64 ta test (savdo 27, Ҳамроҳ 37)
tools/                  build.mjs, check_texts.cjs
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

## Arxitektura tamoyillari

- **Bitta vazifa (SRP):** har bir modul bitta ish qiladi — `domain/inquiry.js` faqat forma qoidalari, `screens/*` faqat ko'rinish.
- **Kengayishga ochiq (OCP):** yangi ekran — `screens/` ga yangi modul va `screens/index.js` ga bitta qator; yadro o'zgarmaydi.
- **Almashtirsa bo'ladi (LSP):** `launch`, `sample` va `api` manbalari bitta kontraktga amal qiladi (`data/contracts.js`).
- **Interfeyslar ajratilgan (ISP):** mijoz (`CustomerRepository`) va xodim (`StaffRepository`) interfeyslari alohida.
- **Bog'liqlik inversiyasi (DIP):** `app.js` platforma va ma'lumot manbasini o'zi yaratmaydi — `main.js` beradi.
- **Xavfsizlik:** frontendda maxfiy kalit yo'q; barcha tashqi ma'lumot `esc()` orqali; server initData'ni tekshiradi (Phase D).
- **Halollik:** haqiqiy paketlar kiritilguncha ilova "ishga tushish kuni" rejimida — soxta narx yoki paket ko'rsatilmaydi.

Joylash: [docs/DEPLOY.md](docs/DEPLOY.md) · Holat: [docs/PROJECT_STATE.md](docs/PROJECT_STATE.md)
