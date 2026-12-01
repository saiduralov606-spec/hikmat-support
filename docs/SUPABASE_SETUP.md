# «Ҳамроҳ» — haqiqiy serverni ulash (Supabase), ~15 daqiqa

Bu qadamlardan keyin ilova haqiqiy ishlaydi:
- har bir telefon o'z kodi bilan kiradi;
- signal haqiqatan boshliqqa yetadi;
- guruh, mehmonxona va odamlarni admin panelda kiritasiz.

> **Hech qachon chatga yoki kodga yubormang:** bazaning paroli, «service_role» / «secret» kalit, admin paroli.
> Faqat **Project URL** va **Publishable key** ochiq bo'lishi mumkin. Ular brauzer uchun mo'ljallangan, himoya bazada (RLS).

## 1. Loyiha yaratish
1. https://supabase.com → **Start your project** → GitHub yoki email bilan kiring.
2. **New project**:
   - Name: `hamroh`.
   - Database password: kuchli parol yarating va parol menejerida saqlang. Uni hech kimga yubormang.
   - Region: **Central EU (Frankfurt)** (PLAN 11.1; Phase 0 sinovidan keyin o'zgarishi mumkin).
3. Loyiha tayyor bo'lishini kuting (~2 daqiqa).

> Bepul tarifda loyiha 1 hafta ishlatilmasa «uxlab qoladi». Haqiqiy guruh jo'nashidan oldin **Pro** ($25/oy) tarifiga o'ting (PLAN 15, H1).

## 2. Anonim kirishni yoqish
**Authentication → Sign In / Providers** (yoki **Settings**) → **Allow anonymous sign-ins** → yoqing → **Save**.

Nega kerak: telefon avval anonim sessiya oladi, keyin bir martalik kod bilan aniq odamga bog'lanadi. Kodsiz anonim sessiya hech narsani ko'ra olmaydi.

## 3. Bazani yaratish
1. **SQL Editor** → **New query**.
2. `supabase/migrations/0001_hamroh.sql` faylini to'liq nusxalab joylang → **Run**.
3. «Success» chiqishi kerak. Qayta ishga tushirilsa ham zarari yo'q.

## 4. Admin foydalanuvchi
1. **Authentication → Users → Add user → Create new user**.
2. Email va parolni kiriting, **Auto Confirm User** belgisini qo'ying.
3. Yaratilgan foydalanuvchining **UID** qiymatini nusxalang.
4. **SQL Editor** → `supabase/setup_admin.sql` ni joylang → `<USER_UID>` o'rniga UID'ni qo'ying, kompaniya nomini tekshiring → **Run**.

## 5. Ilovaga ulash
1. **Project Settings → API Keys** (yoki **API**):
   - **Project URL** (`https://xxxx.supabase.co`);
   - **Publishable key** (`sb_publishable_…`; eski loyihalarda «anon public»).
2. Shu ikkisini menga yuboring yoki `app/src/hamroh-config.js` ga yozing:
   ```js
   supabaseUrl: 'https://xxxx.supabase.co',
   supabaseKey: 'sb_publishable_...',
   ```
3. GitHub'ga push → Vercel o'zi yangilaydi (`docs/DEPLOY.md`).

## 6. Admin panelda to'ldirish (`https://<sayt>/hamroh/admin/`)
1. **Kirish** — 4-qadamdagi email va parol.
2. **Yangi sayohat** — nomi va qisqa kod (masalan `2701`), sanalar.
3. **Kompaniya** — ishonch raqami. Bu raqam bilakuzuk va kartaga chop etiladi, o'zgarmasin.
4. **Shaharlar**:
   - mehmonxona nomi lotin, arab va ingliz tilida (kirill o'zi taklif qilinadi);
   - manzil;
   - **xaritadan kirish eshigini bosing**;
   - guruh uchrashadigan namoz;
   - Madinada Ravza vaqtlari;
   - **uchrashuv darvozalari** (faqat tasdiqlangan darvozalar).
5. **Guruhlar** — guruh qo'shing (masalan «A guruh», harf `A`). Avtobus ma'lumoti ham shu yerda.
6. **Odamlar**:
   - Excel'dan nusxa olib joylang. Birinchi qator sarlavha: `ism_lotin; ism_kirill; jins; tugilgan_yil; telefon_turi; daraja; xona; telefon`.
   - Keyin jadvalda rollarni tayinlang: **Boshliq**, **Ayol yordamchi**, **O'nboshi**.
   - Ota-onaga **oila boshlig'ini** tanlang.
7. **Holat** — barcha bandlar ✓ bo'lmaguncha guruh jo'namasin (T−72 soat, PLAN 4.6).
8. **Kodlar** — tanlanganlarga kod yarating → **Chop etish**. Kodlar faqat shu paytda ko'rinadi, bazada faqat xeshi qoladi.

## 7. Telefonni ulash (ro'yxatga olish punkti)
1. **iPhone:** Safari'da `https://<sayt>/hamroh/` → **Ulashish → Bosh ekranga qo'shish** → **bosh ekrandagi** «Ҳамроҳ»dan oching.
   **Avval o'rnating, keyin kod kiriting:** Safari va o'rnatilgan ilova xotirasi alohida.
2. **Android:** Chrome → ⋮ → **Ilovani o'rnatish**.
3. Kodni kiriting → «✓ Тайёр — интернетсиз ҳам ишлайди».
4. Keyin `/hamroh/admin/` → **Holat**da telefon «ulangan» bo'lib ko'rinadi.

**Telefon yo'qolsa:** admin panel → **Odamlar → Bloklash** → yangi kod bering.

## Tekshirilgan
- `tests/db.test.mjs`: baza, RLS va barcha funksiyalar haqiqiy Postgres'da (PGlite).
- `tests/admin.test.mjs`: admin kiritgan ma'lumot bilan telefon kod orqali kiradi.
- `tests/real.test.mjs`: ikki telefon — signal → boshliq «Кетяпман» → ziyoratchi ko'radi → «Топилди».
- **Haqiqiy Supabase loyihasida hali sinalmagan** — loyiha yaratilgach, birinchi telefon bilan birga tekshiramiz.
