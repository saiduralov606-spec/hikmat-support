# HIKMAT TRAVEL

Umra safari, tur paketlar va individual sayohatlar uchun **Telegram Mini App**, **Android ilova** va CRM.
Bitta kod bazasi: Telegram ichida, brauzerda (Vercel) va Android ilovada (Capacitor) bir xil ishlaydi.

**Android ilovani yuklab olish:** [HikmatTravel.apk](https://github.com/saiduralov606-spec/hikmat-support/releases/latest/download/HikmatTravel.apk)

## Tuzilma

```
app/                    Ilova (frontend)
  index.html            Production qobig'i (Telegram / Vercel / Android)
  prototype.html        Dizaynni ko'rib chiqish qobig'i
  styles/               app.css (dizayn v3, 45+), prototype.css
  src/
    main.js             Kompozitsiya ildizi: platforma + ma'lumot manbai + ekranlar
    main-prototype.js   Prototip: namuna ma'lumot, xodimlar paneli, galereya
    app.js              Yadro: navigatsiya, ma'lumot keshi, render, hodisalar
    config.js           Ochiq sozlamalar (maxfiy narsa yo'q)
    core/               format, validate, i18n, prefs — sof funksiyalar
    domain/             biznes qoidalari: paket ko'rinishi, nashr, so'rov formasi
    data/               ma'lumot manbalari: launch (bo'sh), sample (namuna), api (n8n)
    platform/           telegram, browser/android — bitta kontrakt
    screens/            har bir ekran — alohida modul
    ui/                 ikonkalar va komponentlar
bot/                    Bot matnlari lug'ati (texts.uz.json), tugmalar, profil
crm/                    Google Sheets CRM sxemasi (Apps Script)
mobile/                 Android (Capacitor): sozlama, ikonkalar, tayyorlash skripti
tests/                  node:test — 27 ta test
tools/                  build.mjs, check_texts.cjs
docs/                   Arxitektura, qarorlar, yo'riqnomalar, PROJECT_STATE
```

## Buyruqlar

| Buyruq | Vazifa |
|---|---|
| `npm ci` | Bog'liqliklarni o'rnatish (faqat `esbuild-wasm`) |
| `npm test` | Testlar |
| `npm run texts` | Matnlar lug'ati, rang kontrasti, tugma chegaralari |
| `npm run build` | `dist/web`, `dist/android`, `dist/prototype` |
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
