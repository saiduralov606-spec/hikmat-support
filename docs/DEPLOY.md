# Joylash: Vercel, Telegram va Android

Hech qayerda bot tokeni kerak emas. Tokenni hech kimga yubormang.

## 1. Vercel (bir marta, ~5 daqiqa)

1. https://vercel.com → **Add New… → Project** → GitHub'dagi `hikmat-support` repozitoriyasini tanlang → **Import**.
2. Sozlamalarni o'zgartirmang — hammasi `vercel.json` da:
   - Install: `npm ci` · Build: `npm run check` (testlar o'tmasa, sayt yangilanmaydi) · Output: `dist/web`
3. **Deploy** → manzil chiqadi, masalan `https://hikmat-support.vercel.app`.
4. Keyingi har bir `git push` avtomatik yangilaydi. Xato bo'lsa — Vercel → Deployments → oldingi versiyada **Promote** (bir bosishda qaytarish).

## 2. Telegram'ni Vercel'ga ulash

1. @BotFather → `/mybots` → **@Hikmat_support_bot** → **Bot Settings → Menu Button** → yangi Vercel manzilini yuboring → nom: `Ilova`.
2. (Ixtiyoriy) **Bot Settings → Configure Mini App → Enable** → xuddi shu manzil.
3. Telefonda botni oching → **Ilova**. Netlify'dagi eski demo endi ishlatilmaydi — Netlify'da saytni o'chirib qo'yish mumkin.

## 3. Android ilova (APK)

**Yangi versiya chiqarish:** GitHub → **Actions → Android APK → Run workflow** → versiya (masalan `0.4.1`) → **Run**. Yoki terminalda `git tag v0.4.1 && git push origin v0.4.1`.
GitHub ~6–10 daqiqada APK'ni yig'adi va **Releases** ga joylaydi.

**Doimiy yuklab olish havolasi** (har doim eng oxirgi versiya):
```
https://github.com/saiduralov606-spec/hikmat-support/releases/latest/download/HikmatTravel.apk
```

**Mijoz uchun o'rnatish:** havolani oching → faylni yuklab oling → oching → «Noma'lum manbalardan o'rnatish»ga ruxsat bering → **O'rnatish**.
> 45+ yoshdagi mijozlar uchun bu qadamlar qiyin bo'lishi mumkin. Keyingi bosqichda **Google Play** tavsiya etiladi (bir martalik $25).

### Release imzo kaliti (bir marta, Play'ga chiqishdan oldin majburiy)
Hozirgi APK'lar **sinov (debug) imzosi** bilan. Doimiy kalit sozlangach, mijozlar ilovani o'chirmasdan yangilay oladi.
Kalit yaratish va GitHub Secrets'ga qo'shish (`ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS`, `ANDROID_KEY_PASSWORD`) — alohida birga qilamiz. Kalitni yo'qotmang: usiz ilovani yangilab bo'lmaydi.

## 4. «Ҳамроҳ» — ziyoratchi ilovasi

**Haqiqiy rejim** (kod bilan kirish, signal boshliqqa yetadi, admin panel): avval [SUPABASE_SETUP.md](SUPABASE_SETUP.md) bo'yicha Supabase'ni ulang. Admin panel: `https://<sayt>/hamroh/admin/`. Ulanmaguncha quyidagi sinov rejimi ishlaydi (`?demo` — har doim sinov).

### Sinov rejimi (Phase 0 prototipi)

Vercel'ga joylangach manzil: `https://<sizning-manzil>.vercel.app/hamroh/`. Alohida sozlash shart emas, hammasi `vercel.json` da.

**Bu prototip:** ma'lumotlar NAMUNA (xayoliy mehmonxona va odamlar). Hech qayerga signal ketmaydi, qo'ng'iroq qilinmaydi. Maqsad — keksalar bilan sinov (PLAN 13, to'xtash mezoni 2).

**iPhone'ga o'rnatish (Safari):**
1. Manzilni oching.
2. Pastdagi **Ulashish** tugmasini bosing.
3. **«Bosh ekranga qo'shish»** (Add to Home Screen) → **Qo'shish**.
4. Bosh ekrandagi «Ҳамроҳ» belgisidan oching. «✓ Тайёр — интернетсиз ҳам ишлайди» chiqqach, ilova internetsiz ishlaydi.

**Android (Chrome):** manzilni oching → ⋮ → **«Bosh ekranga qo'shish»** yoki **«Ilovani o'rnatish»**.

**Sinovchi paneli:** yuqoridagi «МАШҚ» belgisini 3 marta tez bosing. Panelda quyidagilar bor:
- rol: ziyoratchi, oila boshlig'i, boshliq, ro'yxatga olish (haqiqiy tizimda rolni login belgilaydi);
- shahar (Makka / Madina), ziyoratchini tanlash (ayol yoki erkak; Sherzod — mustaqil, navigator bilan), yozuv va matn o'lchami;
- kun vaqti: avtobus, namozga 20 daqiqa, dori, issiq kun, Ravza — eslatmalarni ko'rish uchun;
- sinov GPS joylari va kompas yo'nalishi (navigator uchun);
- «internet yo'q» holatini yoqish;
- navbatchi tomonidan «kelyapti» va «topildi» deb belgilash;
- vaqtni o'lchash: SOS ≤60 s, mehmonxona kartasi ≤15 s.

**QR topuvchi sahifasi:** `…/hamroh/t/#HT-2612-A-017` — bilakuzukdagi QR shu manzilga olib boradi (ism va rasm ko'rsatilmaydi).

**Xarita ma'lumotini yangilash** (internet kerak): `node tools/fetch_osm.mjs makkah` va `node tools/fetch_osm.mjs madinah` → `app/src/pilgrim/map/`.

## 5. Hozirgi rejim: "ishga tushish kuni"

`app/src/config.js` da `apiBase` bo'sh — ilova soxta paket yoki narx ko'rsatmaydi, mijoz faqat qo'ng'iroq qiladi yoki Telegram'da yozadi.
Kontaktlar (`contacts.phone`, `contacts.telegram`) — egasi bergan qiymatlar; rasmiyligini tasdiqlang.
Haqiqiy paketlar va so'rovlar n8n (WF-22) ulangach ishlaydi — Phase D/E.
