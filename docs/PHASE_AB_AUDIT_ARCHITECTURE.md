# HIKMAT TRAVEL — Production: Phase A (audit) va Phase B (arxitektura)

Versiya 1.0 · 2026-11-30 · **Holat: egasining tasdig'i kutilmoqda.**
Bu hisobot davomida hech qanday kod, workflow, bot sozlamasi yoki CRM ma'lumoti o'zgartirilmadi.

## 0. Qisqacha

- **Asos yaxshi:** CRM sxemasi (13 varaq), 313 ta tasdiqlangan matn, UX hujjatlari, brend, Telegram SDK adapteri va ekranlar tayyor va qayta ishlatiladi.
- **Lekin hozirgi ilova — faqat frontend + namuna ma'lumot.** Server, API, saqlash va haqiqiy ma'lumot yo'q.
- **3 ta shoshilinch xavf (P0):**
  1. Bot tokeni chatda 3 marta ko'ringan va hali bekor qilinmagan.
  2. Jonli @Hikmat_support_bot'da demo ishlayapti: haqiqiy mijoz namuna narxlarni ko'radi, so'rov "yuborildi" deb ko'rsatiladi, lekin **hech qayerga saqlanmaydi**; "Xodimlar paneli (demo)" ham ochiq.
  3. Test va production ajratilmagan: ishlab chiqish jonli botda bo'lmasligi kerak.
- **Tavsiya:** P0 larni birinchi yopamiz, keyin modul-ma-modul (katalog → so'rov → individual → profil → yordam → admin), har biri TEST muhitda sinalib, keyin PROD ga.
- **Sizdan:** 9 ta qaror (B1–B9, 3-bo'lim) va biznes ma'lumotlari ro'yxati (1.4).

---

## 1. Phase A — Audit

### 1.1 Loyiha tarkibi

| Qism | Fayllar | Holat |
|---|---|---|
| CRM sxemasi | `crm/setup_crm.gs`, `crm/appsscript.json` | ✅ 13 varaq **TEST** fayllarda yaratilgan va sinalgan (HIKMAT_CRM_TEST, HIKMAT_LOGS_TEST). Ma'lumot yo'q (faqat Settings). PROD fayllar yaratilmagan |
| Matnlar | `bot/texts.uz.json` (313 kalit), `tools/check_texts.js` | ✅ avtomatik tekshiruv bilan |
| Bot konfiguratsiyasi | `bot/bot_profile.json`, `bot/callbacks.json`, `bot/company_info.draft.json` | ✅ hujjat; botga hali qo'llanmagan |
| Mini App manbasi | `miniapp-prototype/src/app.js` (433 qator), `styles.css` (228), `demo.html`, `prototype.html` | ⚠️ ishlaydi, lekin namuna ma'lumot bilan va monolit |
| Yig'ilgan natijalar | `miniapp-demo/` (Netlify'da), `miniapp-prototype/` (artifact) | ⚠️ demo jonli botga ulangan |
| Brend | `brand/logo_*.png` | ✅ tozalangan logotip; SVG yo'q |
| Hujjatlar | `docs/` (arxitektura v1.0/v1.1, flows, UX, yo'riqnomalar, PROJECT_STATE) | ✅ |
| Git | — | ❌ loyiha Git'da emas: versiya tarixi va qaytarish imkoni yo'q |
| Workspace | `main.py`, bo'sh `js/` | loyihaga aloqasi yo'q, ta'sir qilmaydi |

**Tekshira olmadim:** Netlify'dagi joylashtirilgan versiya va BotFather sozlamalari (kirish huquqim yo'q). Audit mahalliy fayllar bo'yicha.

### 1.2 Qayta ishlatiladigan qismlar

| Komponent | Qayerda | Productionda |
|---|---|---|
| Brend tokenlari, yorug'/qorong'i mavzu, WCAG AA ranglar | `styles.css` | o'zgarishsiz |
| Telegram adapteri (MainButton, BackButton, mavzu, haptic, `startapp`) | `demo.html` → `HOST` | `core/telegram.js` ga ko'chadi |
| Matnlar lug'ati va `t()` funksiyasi | `texts.uz.json`, `app.js` | o'zgarishsiz; `check_texts.js` CI sifatida |
| Ekranlar: bosh sahifa, katalog, paket, forma, murojaatlar, profil, FAQ, yordam | `app.js → SCREENS` | har biri alohida modulga; namuna ma'lumot o'rniga API |
| Komponentlar: paket kartochkasi, faktlar ro'yxati, badge, bottom sheet, toast, holat ekranlari | `app.js` | `ui/` moduliga |
| Forma validatsiyasi (rozilik, ism, telefon normallashtirish) | `formNext()`, `normPhone()` | `core/validate.js`; serverda ham takrorlanadi |
| Narx muddati qoidasi (`price_valid_until`) | `valid()` | **serverga ko'chadi** (frontend faqat ko'rsatadi) |
| CRM sxemasi va ID usuli | `setup_crm.gs` | PROD fayllar shu skript bilan yaratiladi |

### 1.3 Topilgan kamchiliklar

| ID | Daraja | Muammo | Dalil | Yechim |
|---|---|---|---|---|
| A-01 | **P0** | Bot tokeni chatda 3 marta yuborilgan, revoke qilinmagan. Token egasi botni to'liq boshqaradi: xabar yuborish, webhook'ni o'zgartirib mijoz xabarlarini o'qish | PROJECT_STATE KI-01 | Hozir revoke; yangi token faqat n8n Credentials'ga |
| A-02 | **P0** | Jonli botda demo: namuna narxlar (spec: "fake prices" taqiqlangan), forma "qabul qilindi" deydi lekin **hech narsa saqlanmaydi** — mijoz so'rovi yo'qoladi; "Xodimlar paneli (demo)" mijozga ochiq | `app.js:20` (PKGS), `:219` (panel), `formNext()` | Darhol "xavfsiz build": katalog "tez orada" (pending), faqat menejer bilan bog'lanish ishlaydi. Yoki Menu Button vaqtincha olib tashlanadi (B2) |
| A-03 | **P0** | Test/production ajratilmagan: CRM — TEST fayllar, bot — jonli @Hikmat_support_bot | — | TEST: test bot + TEST CRM + Netlify test sayti; PROD: @Hikmat_support_bot + PROD CRM (B1) |
| A-04 | P1 | Server va API qatlami yo'q: `fetch`, timeout, retry, xato xaritasi yo'q | `app.js` da `fetch` yo'q | `core/api.js` + WF-22 (2.4) |
| A-05 | P1 | Namuna ma'lumot kodga yozilgan (paketlar, leadlar, murojaatlar) | `app.js:20,42,45` | API'dan; namuna faqat test fikstura sifatida |
| A-06 | P1 | Sana qattiq yozilgan: `TODAY = '2026-11-30'` | `app.js:2` | Muddat serverda Toshkent vaqti bilan hisoblanadi |
| A-07 | P1 | AI javobi HTML sifatida qo'yiladi — haqiqiy AI ulanganda XSS xavfi | `app.js:176` | Escape; AI moduli bu bosqichda yashiriladi (B7) |
| A-08 | P1 | Xavfsizlik headerlari yo'q (CSP va h.k.) | `miniapp-demo/` da `_headers` yo'q | Netlify `_headers`: CSP, `frame-ancestors` (web.telegram.org uchun), `Referrer-Policy` |
| A-09 | P1 | Bot chatda javob bermaydi (webhook yo'q): `/start` dan keyin jimlik | — | Minimal WF-01: `/start` → salom + «Ilova» tugmasi |
| A-10 | P1 | Paket rasmlari uchun joy aniqlanmagan (`image_url` ustuni bor) | sxema | B6 |
| A-11 | P2 | Monolit `app.js`: holat, ekranlar, hodisalar bitta faylda | 433 qator | Modullarga bo'lish (2.3), mantiq o'zgarmaydi |
| A-12 | P2 | Har o'zgarishda butun ekran qayta chiziladi | `render()` | Kichik hajmda yetarli; tarmoq holatlari uchun ekran ichida yangilash |
| A-13 | P2 | Git va deploy tarixi yo'q, Netlify'ga qo'lda yuklash | — | B4 |
| A-14 | P2 | Ochiq texnik tekshiruvlar: KI-02 (parallel ID), KI-04 (dedup), KI-05 (validatsiya merosi) | PROJECT_STATE | Phase D/E da sinaladi |

### 1.4 Yetishmayotgan ma'lumotlar va bog'liqliklar

Ular kelguncha ilovada **"tez orada / tasdiqlanmoqda"** holati ko'rsatiladi. Hech narsa ixtiro qilinmaydi.

| Ma'lumot | Kimdan | Qachongacha | Usiz nima bo'ladi |
|---|---|---|---|
| Umra paketlari: sana, narx, valyuta, narx asosi, muddat, mehmonxona, reys, nima kiradi/kirmaydi, joylar, narx amal qilish muddati | biznes | Modul 1 testi | Katalog bo'sh: "Paketlar tez orada" + menejer |
| Tur paketlari (xuddi shu maydonlar) | biznes | Modul 1 | xuddi shu |
| Paket rasmlari (har paketga 1 ta, gorizontal) | biznes | Modul 1 | brend naqshi ko'rsatiladi |
| Valyuta (D5): USD, UZS yoki ikkalasi | biznes | Modul 1 | narx ko'rsatilmaydi |
| Kompaniya ma'lumoti: manzil, litsenziya, ish vaqti, rasmiy telefon va sahifalar | biznes | Modul 5 | "Tasdiqlanmoqda" |
| Siyosatlar: oldindan to'lov, bekor qilish, pul qaytarish; maxfiylik siyosati matni | biznes (+ yurist, D8) | Modul 2 (rozilik matni uchun) | Forma ishga tushmaydi — rozilik matnisiz shaxsiy ma'lumot yig'ilmaydi |
| FAQ va tasdiqlangan javoblar | biznes | Modul 5 | FAQ bo'limi yashiriladi |
| Xodimlar: ism, rol, yo'nalish, **raqamli Telegram ID** | biznes | Modul 2 (bildirishnoma) | So'rovlar menejerga bormaydi |
| Xodimlar uchun Telegram guruh (bot admin) | biznes | Modul 2 | xuddi shu |
| **@Hikmat_support_bot hozir boshqa tizimda ishlatilyaptimi?** (masalan, support bot konstruktori) | biznes | Phase D boshlanishidan oldin | n8n webhook o'rnatilsa, eski tizim **ishlamay qoladi** |
| n8n Cloud akkaunti va tarifi | egasi | Phase D | API yo'q |
| Yangi bot tokeni (revoke'dan keyin) — faqat n8n'ga, o'zi kiritadi | egasi | Phase D | bot ulanmaydi |
| Test bot (@hikmat_travel_test_bot yoki boshqa) | egasi | Phase C testi | jonli botda sinashga to'g'ri keladi (A-03) |
| Google: n8n'ga ulanish (B5) | egasi | Phase E | CRM ulanmaydi |

---

## 2. Phase B — Production arxitekturasi

### 2.1 Umumiy sxema

```mermaid
flowchart LR
  C["Mijoz / xodim<br/>Telegram"] -->|"Ilova tugmasi"| FE["Mini App<br/>Netlify (statik)"]
  C -->|"chat xabarlari"| WF01["n8n WF-01<br/>bot webhook"]
  FE -->|"HTTPS + initData"| GW["n8n WF-22<br/>Mini App API gateway"]
  GW --> V{"initData imzosi<br/>+ auth_date"}
  V -->|"rad"| X["401 + System_Logs"]
  V -->|"ok"| R["Marshrut"]
  R --> CAT["WF-07 katalog<br/>(kesh)"]
  R --> CUS["WF-03 mijoz"]
  R --> LEAD["WF-08/09 so'rov va lead"]
  R --> SUP["WF-16 yordam"]
  LEAD --> NOT["WF-12 xodimlarga xabar"]
  SUP --> NOT
  CAT & CUS & LEAD & SUP --> DAL["WF-10 CRM qatlami"]
  DAL --> GS[("Google Sheets<br/>HIKMAT_CRM")]
  NOT -->|"sendMessage"| TGAPI["Telegram Bot API"]
  WF01 --> DAL
```

**Tamoyil:** frontend hech qachon Sheets, Telegram Bot API yoki OpenAI bilan to'g'ridan-to'g'ri gaplashmaydi. Barcha maxfiy kalitlar faqat n8n Credentials'da.

### 2.2 Muhitlar

| | TEST | PROD |
|---|---|---|
| Bot | test bot (yangi) | @Hikmat_support_bot |
| Mini App | Netlify test sayti (yoki deploy preview) | Netlify asosiy sayt |
| n8n | o'sha instance, `[TEST]` workflow'lar, alohida webhook yo'llari | `[PROD]` workflow'lar — **faqat sizning tasdig'ingiz bilan aktivlashtiriladi** |
| CRM | HIKMAT_CRM_TEST / HIKMAT_LOGS_TEST (bor) | HIKMAT_CRM / HIKMAT_LOGS (setup_crm.gs, `ENV='PROD'`) |
| Ma'lumot | test yozuvlar | faqat haqiqiy, tasdiqlangan |

Frontend qaysi API'ga ulanishini `config.js` belgilaydi (maxfiy emas: faqat URL).

### 2.3 Frontend tuzilmasi (mavjud koddan)

```
miniapp/
  index.html                 ← demo.html qobig'i (Telegram SDK, meta, CSP)
  _headers                   ← Netlify xavfsizlik headerlari
  config.js                  ← { apiBase, env } — maxfiy emas
  assets/  logo.png, texts.uz.json
  src/
    main.js                  ← ishga tushirish, router
    core/
      telegram.js            ← HOST adapteri (mavjud)
      api.js                 ← fetch: initData header, 10 s timeout, 1 qayta urinish (faqat GET), xato xaritasi
      store.js               ← holat + sessionStorage kesh (katalog 5 daq)
      router.js              ← stack, back, startapp (mavjud mantiq)
      i18n.js  format.js  validate.js
    ui/       components.js (pkgCard, facts, badge, sheet, toast), states.js (loading/empty/error/offline/pending)
    screens/  home.js catalog.js package.js inquiry.js individual.js requests.js profile.js support.js about.js
    styles/   tokens.css components.css   ← styles.css bo'linadi, o'zgarishsiz
```

- **Yig'ish:** B3. Tavsiya — bundlersiz native ES modullar: Netlify'ga papka sifatida yuklanadi, kodni tushunish oson. Mavjud `tools/build_miniapp.js` matnlarni joylaydi va sintaksisni tekshiradi.
- Xodimlar paneli va AI konsultant production build'ga **kirmaydi** (B7); ular keyingi bosqichlarda server tomoni tayyor bo'lgach qo'shiladi.

### 2.4 API kontrakti (WF-22)

Har bir so'rov: `POST https://<n8n>/webhook/<tasodifiy>/miniapp` · header `Authorization: tma <initData>` · body `{ "action": "...", ... }` · javob `{ ok, data, error_code }`.

| `action` | Vazifa | Kiradi | Qaytaradi | Sheets |
|---|---|---|---|---|
| `bootstrap` | Ilova ochilganda **bitta** so'rov | — | profil, faol paketlar (qisqa), mening so'rovlarim, kompaniya ma'lumoti | Customers (upsert), Travel_Packages (kesh), Leads, Sales, Support_Tickets, FAQs |
| `package` | Paket tafsiloti | `package_id` | to'liq paket (faqat `active` + tasdiqlangan) | Travel_Packages (kesh) |
| `inquiry` | Paketga so'rov (Umra/Tur) | `package_id`, `consent`, `name`, `phone`, `travelers`, `budget?`, `special?` | `lead_id` | Customers, Leads; xodimlarga xabar |
| `individual` | Individual sayohat so'rovi | `destination`, `date_text`, `travelers`, `budget?`, `special?` + kontakt | `lead_id` | Customers, Leads; xodimlarga xabar |
| `my_requests` | Yangilash | — | leadlar (mijozga ko'rinadigan status), bronlar, tiketlar | Leads, Sales, Support_Tickets |
| `profile_update` | Reklama roziligi, ism | maydonlar | profil | Customers |
| `ticket` | Yordam murojaati | `category`, `description` | `ticket_id` | Support_Tickets; xodimlarga xabar |
| `contact_manager` | Menejer so'rash | — | holat | Conversations/Leads; xodimlarga xabar |

**Nega `bootstrap`:** n8n Cloud tarifi oylik **execution** soni bilan cheklanadi va har bir API so'rovi = 1 execution. Taxmin: kuniga 300 foydalanuvchi × 4 so'rov ≈ 36 000/oy. `bootstrap` + brauzer keshi bilan ≈ 1,5 so'rov → ≈ 13 500/oy. Aniq tarif chegarasi n8n rasmiy narxlar sahifasidan Phase D da tekshiriladi.

**Server qoidalari:** foydalanuvchi faqat initData'dagi `user.id` dan aniqlanadi (body'dagi ID e'tiborsiz); har bir maydon serverda qayta tekshiriladi (sxema, uzunlik, telefon `^\+998\d{9}$`); `inquiry`/`individual` idempotent (`client_request_id` — tugma ikki marta bosilsa ikkita lead bo'lmaydi); rate limit (`msg_rate_limit_per_min`).

### 2.5 initData tekshiruvi

| Usul | Qanday | Maxfiy kalit | Tavsiya |
|---|---|---|---|
| **A. Ed25519 (third-party)** | initData'dagi `signature` Telegram'ning ochiq kaliti va bot ID bilan tekshiriladi | **kerak emas** | ✅ tavsiya — bot tokeni workflow ichida umuman ishlatilmaydi |
| B. HMAC-SHA256 | `HMAC(HMAC("WebAppData", bot_token), data_check_string)` | bot token Code node'da kerak | zaxira; tokenni n8n Variables'da saqlash kerak bo'ladi |

Ikkala holatda ham `auth_date` ≤ 24 soat (`miniapp_initdata_max_age_sec`). A usulining aniq formati va ochiq kalit Phase D da rasmiy Telegram hujjatidan tekshiriladi va test initData bilan sinaladi (TV-1).

### 2.6 n8n workflow'lar (shu bosqich uchun)

| WF | Vazifa | Modul |
|---|---|---|
| WF-19 | Xatolar → System_Logs + admin xabari | hammasidan oldin |
| WF-10 | CRM qatlami: create/get/find/update, ID, RAW yozish | hammasidan oldin |
| WF-22 | Mini App gateway: initData, rate limit, marshrut, CORS | 1 |
| WF-07 | Katalog: faqat `active` + `verified_at` + muddati o'tmagan; kesh 5 daq | 1 |
| WF-03 | Mijozni topish/yaratish (initData user) | 1 (bootstrap) |
| WF-08 / WF-09 | Lead yaratish/yangilash, dublikat nazorati, ball | 2, 3 |
| WF-12 | Xodimlar guruhiga lead kartasi (telefonsiz), qabul tugmasi | 2, 3, 5 |
| WF-16 | Yordam tiketlari | 5 |
| WF-01 (minimal) | `/start` → salom + «Ilova»; xodim tugmalari | 2 |

AI (WF-04/05), follow-up (WF-15), analitika (WF-18), backup (WF-21) — keyingi bosqichlar, arxitekturada o'zgarishsiz.

### 2.7 Admin va ma'lumot boshqaruvi (frontend kodini o'zgartirmasdan)

- **Admin interfeysi = Google Sheets**, birinchi bosqichda. Admin paketni `Travel_Packages` varag'iga qo'shadi; mijozga ko'rinishi uchun **uch shart:** `status = active`, `verified_by` + `verified_at` to'ldirilgan, `price_valid_until` ≥ bugun. Aks holda paket ko'rinmaydi yoki narxsiz ko'rinadi.
- Paket hayot sikli: `draft` → (tekshiruv) → `active` → `sold_out` / `archived`. Qator hech qachon o'chirilmaydi.
- O'zgarish ilovada ≤ 5 daqiqada ko'rinadi (kesh). Kerak bo'lsa admin keshni tozalash buyrug'i (keyinroq).
- FAQ va kompaniya ma'lumoti — `FAQs` varag'i (`is_active`, `approved_at`).
- Kim tahrir qila oladi: super_admin, admin (RBAC). Header va ID ustunlari himoyalangan (mavjud).
- **Haftalik eslatma** adminga: muddati 7 kun ichida tugaydigan narxlar (keyinroq, WF-17).
- Keyingi bosqich: xodimlar paneli Mini App ichida (Phase 13), xuddi shu API orqali.

### 2.8 Bron modeli

Onlayn to'lov yo'q (v1.0 arxitekturasi). Ilovadagi "bron" = **bron so'rovi**: mijoz so'rov qoldiradi → lead → menejer bog'lanadi → to'lov menejer tomonidan tasdiqlanadi (Sales) → shundan keyin mijoz "Bron tasdiqlandi" holatini ko'radi. Ilova hech qachon bronni o'zi tasdiqlamaydi.

### 2.9 Holatlar va xatolar

| Holat | Mijoz ko'radi |
|---|---|
| Yuklanmoqda | skeleton (mavjud) |
| Bo'sh / ma'lumot yo'q | "Paketlar tez orada" + menejer bilan bog'lanish (pending) |
| Muvaffaqiyat | so'rov raqami + "menejer bog'lanadi" (faqat server `lead_id` qaytargandan keyin) |
| Tarmoq xatosi / 10 s timeout | "Ma'lumotni yuklab bo'lmadi" + Qayta urinish; forma ma'lumotlari saqlanib qoladi |
| Internet yo'q | `offline` holati; yuborish tugmasi o'chadi |
| 401 (initData yaroqsiz/eskirgan) | "Ilovani Telegram ichidan qayta oching" |
| 429 | "Juda tez — bir daqiqadan so'ng" |
| 5xx | umumiy xato; WF-19 adminga xabar beradi |

### 2.10 Xavfsizlik

- Token, API kalit, Google kirishi — faqat n8n Credentials. Frontendda faqat API URL.
- initData imzosi + muddat; foydalanuvchi ID faqat initData'dan.
- CORS: faqat Netlify domeni(lari).
- CSP: `script-src 'self' https://telegram.org`; `connect-src` faqat n8n domeni; `frame-ancestors` Telegram Web uchun.
- Barcha Sheets ma'lumoti ekranga **escape** qilib chiqariladi (xodim kiritgan matn ham).
- Shaxsiy ma'lumot: rozilikdan oldin hech narsa yozilmaydi; telefon xodimlar guruhiga yuborilmaydi; pasport va karta raqamlari so'ralmaydi.
- Prod workflow'lar faqat sizning tasdig'ingiz bilan aktivlashtiriladi.

### 2.11 Modul tartibi (Phase C–F) va test darvozalari

| # | Modul | Frontend | n8n / CRM | Test darvozasi (TEST muhitda) |
|---|---|---|---|---|
| 0 | P0 tuzatish | xavfsiz build (B2) | — | Jonli botda namuna narx va soxta "yuborildi" yo'q |
| 0b | Asos | modullarga bo'lish, `api.js`, holatlar | WF-19, WF-10, WF-22 skeleti, initData | initData: to'g'ri/soxta/eskirgan — 3/3 |
| 1 | Umra va Tur katalogi | katalog, paket sahifasi | WF-07, WF-03, `bootstrap`, `package` | Faqat active+verified ko'rinadi; muddati o'tgan narx yashirin; bo'sh katalog — pending |
| 2 | Paketga so'rov | forma (mavjud) | `inquiry`, WF-08/09, WF-12, WF-01 minimal | Lead CRM'da; dublikat yo'q; ikki marta bosish — bitta lead; xodim guruhida karta (telefonsiz) |
| 3 | Individual sayohat | individual forma (mavjud) | `individual` | xuddi shu |
| 4 | Profil va tarix | profil, murojaatlar | `my_requests`, `profile_update` | Faqat o'z yozuvlari; boshqa user ID bilan so'rov — rad |
| 5 | Yordam | yordam, menejer, FAQ | `ticket`, `contact_manager`, WF-16 | Tiket + xodimga xabar |
| 6 | Admin ma'lumot | — | Sheets qoidalari, yo'riqnoma | Admin paket qo'shadi → 5 daqiqada ilovada |
| F | To'liq sayohat | — | — | End-to-end: ochish → paket → so'rov → menejer qabul → status mijozda |
| G | Production | PROD build | PROD fayllar, PROD workflow'lar | Sizning tasdig'ingiz bilan |

### 2.12 Phase A–G va mavjud roadmap

| Sizning bosqichingiz | Mavjud roadmap |
|---|---|
| A, B | Phase 1–3 natijalari asosida (shu hujjat) |
| C | Phase 8 (Mini App) |
| D | Phase 4 (n8n) + WF-22 |
| E | Phase 4/7 (WF-10, WF-08/09) |
| F | Phase 16 qismi |
| G | Phase 17 |

Kechiktiriladi: AI (Phase 5–6), follow-up (11), xodimlar paneli (13), analitika (14), Meta Ads (15). Arxitektura ularni keyin qo'shishga tayyor.

---

## 3. Sizdan kerak bo'lgan qarorlar

| # | Savol | Variantlar | Tavsiya |
|---|---|---|---|
| **B1** | Ishlab chiqish qayerda? | (a) test bot + TEST CRM + Netlify test sayti; (b) jonli botda | **(a)** |
| **B2** | Jonli botdagi demo bilan nima qilamiz? | (a) darhol xavfsiz build: katalog "tez orada", faqat menejer bilan bog'lanish; (b) Menu Button'ni vaqtincha olib tashlash; (c) o'zgartirmaslik | **(a)** — tasdig'ingiz bilan bugun tayyorlayman |
| **B3** | Frontend yig'ish | (a) bundlersiz ES modullar; (b) Vite + npm | **(a)** — sodda, papka sifatida yuklanadi |
| **B4** | Deploy | (a) Netlify'ga qo'lda yuklash; (b) GitHub (private) + Netlify avto-deploy | **(b)** — versiya tarixi va bir bosishda qaytarish |
| **B5** | n8n → Google Sheets ulanishi | (a) Google OAuth2 (n8n Cloud'da "Sign in with Google"); (b) Service Account | **(a)** — n8n Cloud'da eng sodda; biznes Google akkaunti bilan |
| **B6** | Paket rasmlari qayerda? | (a) sayt ichida `assets/packages/` (deploy bilan); (b) Cloudinary (bepul tarif) | Boshlanishiga **(a)**; ko'p o'zgarsa (b) |
| **B7** | AI konsultant va xodimlar paneli | (a) production'da yashirish, keyingi bosqichda; (b) hozir qo'shish | **(a)** |
| **B8** | Valyuta (D5) | USD, UZS, ikkalasi | Sotuvdagi amaliyotingiz |
| **B9** | initData tekshiruvi | (a) Ed25519 (tokensiz); (b) HMAC | **(a)**, Phase D da sinovdan keyin |

## 4. Tasdiqdan keyingi birinchi qadamlar

1. **Siz:** tokenni revoke qiling (A-01). @Hikmat_support_bot boshqa tizimda ishlatilmasligini tasdiqlang.
2. **Men:** B2 bo'yicha xavfsiz build → siz Netlify'ga yuklaysiz.
3. **Men:** frontendni modullarga bo'lish (mantiq o'zgarmaydi) + `api.js` + `_headers` → TEST saytda tekshiruv.
4. **Siz:** n8n Cloud akkaunti, test bot, B5 ulanish (yo'riqnoma beraman; kalitlarni o'zingiz kiritasiz).
5. **Men:** WF-19, WF-10, WF-22 skeleti → initData testlari → Modul 1.

Har modul oxirida natija va test hisobotini beraman. Keyingi modul sizning tasdig'ingizdan keyin boshlanadi. Production workflow'lar va haqiqiy mijoz ma'lumotlari faqat sizning ruxsatingiz bilan.
