# HIKMAT TRAVEL — Arxitektura v1.1 (Phase 1 qo'shimchasi)

Sana: 2026-11-30. Asosiy hujjat: "HIKMAT TRAVEL — Phase 1: Tizim arxitekturasi" (v1.0, 2026-11-29).
Bu hujjat v1.0 ni **to'ldiradi**: v1.0 dagi hamma narsa amal qiladi, faqat quyida o'zgartirilganlar bundan mustasno.

## 1. Qabul qilingan qarorlar

| # | Qaror | Holat |
|---|---|---|
| D1 | n8n qayerda ishlaydi | **Ochiq** — Phase 4 dan oldin kerak. Mini App tufayli tavsiya: self-hosted VPS (n8n + Mini App + Caddy bitta serverda) |
| D2 | Menejer aloqasi | A: menejer o'zi bog'lanadi, bot `human` rejimda kutadi |
| D3 | Settings, HIKMAT_LOGS, WF-21 | Qabul qilindi |
| D4 | Menyu | Mini App asosiy interfeys bo'ldi (D9). Chatdagi menyu 3 tugmaga qisqardi (6-bo'lim) |
| D5 | Narx valyutasi | **Ochiq** — Phase 6 dan oldin kerak. Sxema USD va UZS ni qo'llab-quvvatlaydi |
| D6 | To'lovni tasdiqlash | sales_manager + admin + super_admin |
| D7 | Javob yozuvi | Doim lotin, kirill keyinroq |
| D8 | Huquqiy | Phase 16 (to'liq test) dan oldin yurist tekshiruvi; Messages saqlash muddati 12 oy |
| **D9** | **Telegram Mini App** | **Mijoz uchun asosiy interfeys — Mini App.** Xodimlar paneli ham Mini App'da (Phase 13). AI konsultant ham Mini App'da, ham chatda — umumiy suhbat tarixi bilan |

## 2. v1.0 dagi tuzatishlar

### 2.1 Lead scoring — yig'indi aniq 100
v1.0 da signallar yig'indisi 120 edi. Yangi og'irliklar (Settings → `lead_score_weights`):

| Signal | Ball |
|---|---|
| Telefon kontakt tugmasi orqali tasdiqlangan | +15 (qo'lda yozilgan: +8) |
| Aniq paket yoki yo'nalish | +10 |
| Sayohat sanasi 60 kun ichida | +15 (61–180 kun: +8) |
| Sayohatchilar soni ma'lum | +10 |
| Byudjet ma'lum | +10 |
| AI `purchase_intent = high` | +10 (`medium`: +4) |
| Mijozdan 3 va undan ortiq xabar | +10 |
| Aniq bron so'rovi (`booking_request`) | +20 |
| **Maksimum** | **100** |

Natija baribir `min(100, ball)` bilan cheklanadi.

### 2.2 Hot va telefon — doiraviy bog'liqlik bartaraf etildi
v1.0 da Hot bo'lish uchun telefon shart edi, lekin telefon "Hot bo'lganda" so'ralardi. Yangi qoida:

1. **Telefon so'rash triggeri:** telefon yo'q **va** (`booking_request` **yoki** ball ≥ `lead_phone_ask_threshold` (55)) → rozilik + telefon so'raladi.
2. **Hot:** ball ≥ 70 **va** 4 ta maydon to'ldirilgan (yo'nalish, sana, kishilar soni, telefon).
3. **Warm:** 40–69. **Cold:** < 40.

### 2.3 Intent ro'yxati (14 ta, yopiq enum)

| Intent | Ma'nosi | Odatiy harakat |
|---|---|---|
| `greeting` | Salomlashish | Xush kelibsiz + Mini App tugmasi |
| `umrah_inquiry` | Umra haqida savol | Retrieval (umrah) + javob |
| `tour_inquiry` | Tur paket haqida | Retrieval (tour) + javob |
| `individual_trip_request` | Individual sayohat | Slot-filling + lead |
| `price_inquiry` | Narx so'rash | Retrieval; narx faqat shablon bilan |
| `package_details` | Aniq paket tafsiloti | Retrieval (package_id) |
| `booking_request` | Bron qilmoqchi | Telefon → handover |
| `payment_question` | To'lov tartibi | FAQ (payment) |
| `documents_visa_question` | Hujjat, viza | FAQ (documents, visa) |
| `company_info` | Kompaniya haqida | FAQ (company_info, contact) |
| `manager_request` | Menejer so'radi | Darhol handover |
| `support_request` | Mavjud bron bo'yicha yordam | Tiket (normal) |
| `complaint` | Shikoyat | Tiket (high) + handover |
| `unknown_intent` | Boshqa / tushunarsiz | Aniqlashtiruvchi savol + menyu |

Ro'yxatdan tashqari qiymat → `unknown_intent`. Ro'yxat o'zgarsa — `schema_version` oshiriladi.

### 2.4 `update_id` dedup
Workflow static data faqat production ishga tushirishlarda saqlanadi va parallel ishga tushirishlarda poyga holati bo'lishi mumkin. Qaror: static data (oxirgi 500 ta ID) qoladi, **qo'shimcha ravishda** barcha CRM operatsiyalari idempotent qilinadi (biznes kaliti bo'yicha "topilsa — yangilash"). Phase 4 da Telegram'dan bir update'ni 2 marta yuborib sinaladi. (KI-04)

## 3. Mini App arxitekturasi (D9)

```mermaid
flowchart LR
  U["Mijoz / Xodim"] --> TG["Telegram"]
  TG -->|"chat update"| WF01["WF-01 Webhook Router"]
  TG -->|"Mini App ochiladi"| FE["Mini App frontend<br/>(HTTPS, statik)"]
  FE -->|"fetch + initData"| WF22["WF-22 Mini App API Gateway<br/>initData imzo tekshiruvi"]
  WF22 --> WF07["WF-07 Katalog"]
  WF22 --> WF08["WF-08/09 Lead"]
  WF22 --> AI["WF-04/05 AI"]
  WF22 --> WF16["WF-16 Support"]
  WF22 --> WF14["WF-14 Sales (xodim)"]
  WF07 & WF08 & AI & WF16 & WF14 --> WF10["WF-10 CRM Data Layer"]
  WF10 --> GS[("Google Sheets")]
  WF01 -->|"bildirishnomalar"| TG
```

**Asosiy tamoyil:** Mini App — yangi *kirish eshigi*, yangi biznes-logika emas. Katalog, lead, AI, support va sotuv qoidalari chat bilan bir xil workflow'larda ishlaydi. Shu sababli chatdan kelgan lead va Mini App'dan kelgan lead bir xil qoidalar bilan baholanadi.

### 3.1 Nima qayerda

| Funksiya | Mini App | Chat |
|---|---|---|
| Paketlar katalogi, filtrlar, paket sahifasi | ✅ asosiy | havola orqali |
| Ro'yxatdan o'tish (rozilik, ism, telefon) | ✅ `requestContact` | ✅ zaxira yo'l |
| Bron so'rovi formasi | ✅ | ✅ slot-filling |
| AI konsultant | ✅ chat oynasi | ✅ erkin matn |
| Mening murojaatlarim (lead, bron, tiket holati) | ✅ | — |
| Profil, reklama xabarlaridan voz kechish | ✅ | `/stop` |
| Biz haqimizda, FAQ, support tiketi | ✅ | ✅ |
| Eslatmalar, bron tasdig'i, menejer xabarlari | — (Mini App o'zi xabar yubora olmaydi) | ✅ push-bildirishnoma |
| Xodimlar paneli: leadlar, to'lov tasdig'i, tiketlar, hisobot | ✅ (Phase 13) | lead kartasi + tugmalar |

Har bir bot xabarida Mini App'ning aniq ekraniga olib boradigan tugma bo'ladi (`startapp` parametri, masalan `lead_LEAD-000032`).

### 3.2 Frontend
- **Texnologiya:** Vite + React + TypeScript, Telegram WebApp SDK (`telegram-web-app.js`). Telegram mavzusi (yorug'/qorong'i) ranglariga moslashadi.
- **Joylashtirish:** D1 = VPS bo'lsa — Caddy orqali `app.<domen>`; D1 = n8n Cloud bo'lsa — Cloudflare Pages (bepul, HTTPS).
- **Ekranlar (mijoz):** Bosh sahifa → Katalog (filtrlar) → Paket → So'rov formasi (bosqichma-bosqich, har savolni o'tkazib yuborish mumkin) → AI konsultant → Mening murojaatlarim → Profil → Biz haqimizda / FAQ → Yordam.
- **Ekranlar (xodim, Phase 13):** Leadlar ro'yxati (filtr: ustuvorlik, status) → Lead kartasi (status o'zgartirish, izoh) → Sotuv / to'lov tasdig'i → Tiketlar → Kunlik hisobot. Ko'rinadigan tugmalar rolga qarab; lekin **har bir ruxsat serverda (WF-22) qayta tekshiriladi**.
- Narx va sanalar frontendda ham faqat API'dan kelgan qiymatlardan chiqadi; frontend hech qachon narx hisoblamaydi.

### 3.3 WF-22 Mini App API Gateway (yangi)

| Maydon | Qiymat |
|---|---|
| Trigger | Webhook (POST), yo'l: `/webhook/<tasodifiy>/miniapp/<route>` |
| Kirish | `Authorization: tma <initData>` header + JSON body |
| Tekshiruv | 1) `secret = HMAC_SHA256(key="WebAppData", msg=bot_token)`; 2) `hash == HMAC_SHA256(secret, data_check_string)` (hex); 3) `auth_date` ≤ `miniapp_initdata_max_age_sec`; 4) foydalanuvchi faqat `initData.user.id` dan olinadi — body'dagi ID hech qachon ishlatilmaydi |
| Xodim marshrutlari | `Managers.telegram_id` + `is_active` + rol matritsasi har so'rovda |
| Rate limit | `msg_rate_limit_per_min`, AI uchun `ai_daily_limit_per_customer` |
| CORS | Faqat `miniapp_url` domeni |
| Javob | `{ ok, data, error_code }` — xato matnida ichki tafsilot yo'q |
| Xato | `auth_failed` → System_Logs; boshqa xatolar → WF-19 |

**Marshrutlar (MVP):** `GET catalog`, `GET package/:id`, `POST profile`, `POST consent`, `POST lead`, `GET my-requests`, `POST ai/message`, `GET faq`, `POST ticket`. Xodim: `GET staff/leads`, `POST staff/lead-status`, `POST staff/payment-verify`, `GET staff/tickets`, `GET staff/report`.

### 3.4 Tezlik
Google Sheets so'rovi 0.5–2 soniya oladi. Choralar:
- Katalog va FAQ WF-22 ichida keshlanadi (`catalog_cache_ttl_sec` = 300). Admin paketni o'zgartirsa — 5 daqiqa ichida ko'rinadi.
- Mini App katalogni `sessionStorage` da ushlaydi; yozish amallarida "optimistik" UI.
- Maqsad: katalog < 1.5 s, so'rov yuborish < 3 s, AI javobi < 8 s ("yozmoqda..." animatsiyasi bilan).
- Mini App trafigi Sheets kvotasiga yaqinlashsa — PostgreSQL'ga o'tish ertaroq boshlanadi (R4).

### 3.5 Xavfsizlik (qo'shimcha)
- Bot token faqat n8n Credentials'da; frontendda hech qanday maxfiy kalit yo'q.
- initData imzosi tekshirilmagan so'rov rad etiladi va jurnalga yoziladi.
- Mini App'da telefon faqat egasining o'ziga ko'rsatiladi; xodim panelida — faqat leadni qabul qilgan menejerga va rahbar rollarga.
- Content-Security-Policy: faqat o'z domeni va `telegram.org`.

## 4. Sxema o'zgarishlari (schema 1.1)

| Varaq | O'zgarish |
|---|---|
| Customers, Leads | `first_source` / `lead_source` enum'iga `telegram_miniapp` qo'shildi |
| Travel_Packages | `short_description_uz`, `image_url`, `sort_order` (Mini App kartochkalari uchun) |
| Campaigns | `miniapp_link_url` (`t.me/<bot>?startapp=<param>`) |
| Messages | `channel` (chat, miniapp); `message_type` ga `miniapp_action` |
| System_Logs | `event_type` ga `auth_failed` |
| Settings | `lead_score_weights`, `lead_phone_ask_threshold`, `msg_rate_limit_per_min`, `default_display_currency`, `miniapp_url`, `miniapp_initdata_max_age_sec`, `catalog_cache_ttl_sec` |

To'liq sxema: `crm/setup_crm.gs` (yagona haqiqat manbai — ustunlar faqat shu yerda o'zgartiriladi).

## 5. Bot chatidagi menyu (D4 yangilandi)
- **Menu button** (`setChatMenuButton`) → Mini App.
- `/start` javobi: xush kelibsiz + 3 tugma: **[🧳 Ilovani ochish]** (web_app) · **[💬 AI konsultant]** · **[👤 Menejer]**.
- Buyruqlar o'zgarmaydi: `/start`, `/menu`, `/manager`, `/stop`, `/help`.
- Deep link: `?start=<param>` → chat; `?startapp=<param>` → to'g'ridan-to'g'ri Mini App. Ikkalasi ham Campaigns'dagi bitta `start_param` ga bog'lanadi.

## 6. Yangilangan roadmap (17 Phase)

| Phase | Natija | Bog'liq |
|---|---|---|
| 1 | Arxitektura v1.0 + v1.1 | — |
| 2 | Sheets CRM (TEST) | 1 |
| 3 | Bot foundation + **Mini App UX**: ekranlar sxemasi, barcha o'zbekcha matnlar | 1 |
| 4 | Telegram + n8n + hosting (D1): WF-01, 02, 03, 06, 10, 19 | 2, 3 |
| 5 | OpenAI: WF-04 | 4 |
| 6 | AI assistant + KB: WF-05, WF-07 | 5, 2 |
| 7 | Lead engine: WF-08, WF-09 | 6 |
| **8** | **Mini App (mijoz qismi) + WF-22** | 4, 6, 7 |
| 9 | Manager + handover: WF-11, 12, 13 | 7, 8 |
| 10 | Sales: WF-14 | 9 |
| 11 | Follow-up: WF-15 | 7, 9 |
| 12 | Support: WF-16 | 9 |
| 13 | Admin + **xodimlar paneli (Mini App)**: WF-17, WF-21 | 9, 10, 12 |
| 14 | Analytics: WF-18 | 10–13 |
| 15 | Meta Ads: WF-20 | 7, 9, 14 |
| 16 | To'liq test (+ Mini App: qurilmalar, initData hujumlari) | 1–15 |
| 17 | Production | 16 |

## 7. Yangi risklar

| # | Risk | Ta'sir | Yechim |
|---|---|---|---|
| R19 | Soxta Mini App so'rovlari (boshqa mijoz nomidan) | Yuqori | initData HMAC + `auth_date`; user ID faqat initData'dan |
| R20 | Mini App sekin (Sheets kechikishi) | O'rta | Kesh, optimistik UI, PostgreSQL'ga erta o'tish |
| R21 | Mini App eski Telegram versiyasida ishlamaydi | Past | Chat yo'li har doim zaxira sifatida to'liq ishlaydi |
