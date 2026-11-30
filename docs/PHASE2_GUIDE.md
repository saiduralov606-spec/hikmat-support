# Phase 2 — Google Sheets CRM: qadam-baqadam yo'riqnoma

Taxminiy vaqt: 15–20 daqiqa. Hech qanday token yoki parol kerak emas.
Natija: Google Drive'ingizda `HIKMAT_CRM_TEST` (11 varaq) va `HIKMAT_LOGS_TEST` (2 varaq).

## 0. Tayyorgarlik
- Biznes uchun ishlatiladigan Google akkauntiga kiring (iloji bo'lsa — alohida ish akkaunti).
- Akkauntda **2FA yoqilgan** bo'lsin: myaccount.google.com → Security → 2-Step Verification.

## 1. Apps Script loyihasini yaratish
1. https://script.google.com oching → **New project**.
2. Yuqoridagi nomni bosing → `HIKMAT_CRM_SETUP` deb nomlang.

## 2. Kodni joylash
1. `Code.gs` ichidagi hamma narsani o'chiring.
2. `crm/setup_crm.gs` faylining **to'liq** matnini nusxalab qo'ying → **Ctrl+S**.

## 3. Manifest (Sheets API xizmati va vaqt zonasi)
1. Chapdagi ⚙️ **Project Settings** → **"Show 'appsscript.json' manifest file in editor"** belgisini yoqing.
2. Editor'ga qayting → `appsscript.json` ni oching → ichini `crm/appsscript.json` matni bilan almashtiring → **Ctrl+S**.
3. Chapdagi **Services** ro'yxatida **Sheets** paydo bo'lganini tekshiring.

## 4. Fayllarni yaratish
1. Yuqoridagi funksiya ro'yxatidan **`setupAll`** ni tanlang → **Run**.
2. Google ruxsat so'raydi → akkauntingizni tanlang → "Google hasn't verified this app" chiqsa: **Advanced → Go to HIKMAT_CRM_SETUP (unsafe)** → **Allow**. (Bu sizning o'z skriptingiz, faqat sizning Drive'ingizda ishlaydi.)
3. Pastdagi **Execution log** da `✅ Tayyor` va ikkita havola chiqishi kerak. 1–2 daqiqa davom etadi.

## 5. Tekshirish
1. **`verifySchema`** → Run → `✅ 13 ta varaq sxemaga mos.`
2. **`testIdMethod`** → Run → `✅ ID usuli ishladi (10/10 noyob)` va 10 qator `... -> TST-000001` kabi.
3. Havolalarni ochib qarang: header to'q ko'k, birinchi qator qotirilgan, status ustunlarida dropdown, Settings'da 21 ta kalit.

## 6. Kirish huquqlari (muhim)
1. Har ikki faylda **Share** → "General access" = **Restricted** bo'lsin. "Anyone with the link" — **taqiqlanadi**.
2. Hozircha hech kimga ulashmang. Service account Phase 4 da qo'shiladi; admin xodimlar — keyin, faqat `HIKMAT_CRM_TEST` ga.
3. `HIKMAT_LOGS_TEST` ga faqat siz (super admin) va keyin service account kiradi.

## 7. Qoidalar (xodimlar uchun ham)
- **Qatorlarni hech qachon o'chirmang** va o'rtaga qator qo'shmang — ID'lar qator raqamidan olinadi. Keraksiz yozuv → `status = archived`.
- Ustun nomlarini va tartibini o'zgartirmang. Yangi ustun kerak bo'lsa — avval `setup_crm.gs` da, keyin `schema_version` oshiriladi.
- Settings'ga hech qachon token yoki parol yozmang.

## 8. Menga yuboring
Faqat shularni (maxfiy narsa yo'q):
- `verifySchema` va `testIdMethod` natijasi (Execution log matni yoki skrinshot).
- Xato chiqsa — xato matni.

Fayl havolalarini yuborish shart emas.

## Muammolar
| Belgi | Yechim |
|---|---|
| `ReferenceError: Sheets is not defined` | 3-qadam bajarilmagan: manifestni tekshiring |
| `Fayllar allaqachon yaratilgan` | Bu himoya. Qayta yaratish uchun: eski fayllarni Drive'da o'chiring → `resetScriptState` → `setupAll` |
| `Exceeded maximum execution time` | Kamdan-kam. `resetScriptState`, chala fayllarni o'chiring, qayta `setupAll` |
