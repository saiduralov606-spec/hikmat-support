# Phase 3 — Mini App UX (ekranlar va dizayn tizimi)

Versiya 1.0 · 2026-11-30. Phase 8 (mijoz qismi) va Phase 13 (xodim paneli) shu hujjat asosida quriladi.
Matnlar: `bot/texts.uz.json` → `miniapp` bo'limi. API: Arxitektura v1.1 §3.3 (WF-22).

## 1. Brend va dizayn tokenlari

**Asosiy ranglar (egasi tasdiqlagan):** oltin `#D6A84F`, fon `#F5F7FA`.

Oltin rang oq fonda matn uchun yetarli kontrastga ega emas (2.2:1). Shuning uchun ranglar quyidagicha taqsimlanadi (WCAG AA tekshirilgan):

| Token | Yorug' | Qorong'i | Qayerda | Kontrast |
|---|---|---|---|---|
| `--brand` | `#D6A84F` | `#D6A84F` | Asosiy tugma foni, faol tab, ikonka urg'usi | tugma matni bilan 7.6:1 |
| `--on-brand` | `#1B1F27` | `#1B1F27` | Oltin tugma ustidagi matn | — |
| `--brand-text` | `#8A6A1F` | `#E2BC6A` | Oltin rangdagi matn (havola, narx urg'usi) | 4.7:1 / 9:1 |
| `--bg` | `#F5F7FA` | `#0F1216` | Sahifa foni | — |
| `--surface` | `#FFFFFF` | `#171B21` | Kartochkalar | — |
| `--ink` | `#1B1F27` | `#ECEFF3` | Asosiy matn | 15:1 |
| `--muted` | `#5B6472` | `#9AA3AF` | Ikkinchi darajali matn | ≥ 5:1 |
| `--line` | `#E3E7EE` | `#262C35` | Chiziqlar | — |
| `--ok` | `#1E7D4F` | `#4CC38A` | Tasdiqlangan holat | — |
| `--warn` | `#9A5B00` | `#F0B35B` | Kam joy, muddat | — |
| `--danger` | `#B3261E` | `#F2867E` | Xato | — |

- Yorug'/qorong'i rejim Telegram mavzusiga qarab (`Telegram.WebApp.colorScheme`) avtomatik tanlanadi. Header rangi: `setHeaderColor` = `--bg`.
- Shrift: tizim shrifti (Telegram ichida eng tez va tabiiy). O'lchamlar: 13 / 15 (asosiy) / 17 / 22 / 28.
- Burchaklar: kartochka 16px, tugma 12px. Bosish maydoni ≥ 44px.
- Animatsiya: 150–200ms, `prefers-reduced-motion` hurmat qilinadi.
- Emoji o'rtacha: kategoriyalarda va holat belgilarida; matn ichida kam.

**Logotip:** `brand/logo_clean_512.png` (asl fayldan fon qoldiqlari tozalangan nusxa; asl — `brand/logo_source.png`). Asl PNG chetlarida fon olib tashlanganda qolgan qizil/sariq piksellar bor edi — ular 512/192 nusxalarda tozalandi. **Tavsiya:** dizayner logotipning vektor (SVG) versiyasini tayyorlasin — Mini App, bot avatari va reklama uchun eng sifatli variant.

## 2. Navigatsiya

```
┌─────────────────────────────┐
│ [logo] HIKMAT TRAVEL        │  ← sahifa sarlavhasi
│                             │
│        ekran kontenti       │
│                             │
│                       (💬)  │  ← AI konsultant (suzuvchi tugma)
├──────┬──────┬──────┬────────┤
│ Bosh │Paket │Murojaat│Profil│  ← pastki tab bar
└──────┴──────┴──────┴────────┘
     [ Telegram MainButton ]     ← asosiy amal (masalan, «So'rov qoldirish»)
```

- Tablar: `t:miniapp.tab_home` · `t:miniapp.tab_catalog` · `t:miniapp.tab_requests` · `t:miniapp.tab_profile`.
- Ichki ekranlarda Telegram **BackButton** ishlatiladi.
- Asosiy amal — Telegram **MainButton** (oltin rangda).
- `startapp` parametri bo'yicha to'g'ridan-to'g'ri ekran: `pkg_PKG-000004` → paket, `lead_LEAD-000032` → murojaat, `cmp_<start_param>` → bosh sahifa + kampaniya atributsiyasi.

## 3. Mijoz ekranlari

Har bir ekranda: **yuklanish** (skeleton; ekran o'quvchilar uchun `t:miniapp.loading`), **bo'sh**, **xato** (`t:miniapp.error_title` + `t:miniapp.error_retry`), **internet yo'q** (`t:miniapp.offline`) holatlari. initData tekshiruvdan o'tmasa — `t:miniapp.auth_error`.

### C1. Bosh sahifa
- **Maqsad:** 5 soniyada kerakli yo'nalishga olib borish.
- **Elementlar:** `t:miniapp.home_greeting`, `t:miniapp.home_subtitle`; 3 ta kategoriya kartasi (Umra, Tur paket, Individual); `t:miniapp.home_upcoming` — eng yaqin 3 ta faol paket (`t:miniapp.home_see_all`); "Biz haqimizda" va "Yordam" qisqa havolalari; pastda `t:miniapp.trust_note`.
- **API:** `GET catalog?sort=departure&limit=3`.

### C2. Paketlar katalogi
- **Elementlar:** kategoriya chiplari (`t:miniapp.filter_all`, Umra, Tur), oy filtri (`t:miniapp.filter_month`), kartochkalar ro'yxati.
- **Kartochka:** rasm (`image_url`, bo'lmasa brend fon + kategoriya belgisi), sarlavha, sanalar, `t:miniapp.card_days`, narx `t:miniapp.card_from` yoki `t:miniapp.card_price_pending`, joy kam bo'lsa `t:miniapp.card_seats_low`.
- **Bo'sh:** `t:miniapp.catalog_empty` + `t:miniapp.filter_reset` + individual so'rov tugmasi.
- **API:** `GET catalog?category=&month=` (WF-22 keshi, 5 daqiqa).
- Narx bo'yicha filtr D5 (valyuta) hal bo'lgach qo'shiladi.

### C3. Paket sahifasi
- **Elementlar:** rasm; sarlavha; bloklar — `t:miniapp.pkg_dates`, `t:miniapp.pkg_hotel`, `t:miniapp.pkg_flight`, `t:miniapp.pkg_transport`, `t:miniapp.pkg_meals`, `t:miniapp.pkg_included`, `t:miniapp.pkg_excluded`, `t:miniapp.pkg_visa` (bo'sh maydon — blok ko'rsatilmaydi); narx bloki + asos (`labels.price_basis`) + `t:miniapp.pkg_price_valid`.
- **MainButton:** `t:miniapp.pkg_cta` → C4 (package_id bilan). Ikkinchi tugma: `t:miniapp.pkg_ask_ai` → C5 (paket konteksti bilan).
- **Qoida:** `price_valid_until` o'tgan → narx o'rniga `t:miniapp.card_price_pending`; `sold_out`/`archived` → sahifa "faol emas" holatida, CTA — individual so'rov.
- **API:** `GET package/:id`.

### C4. So'rov formasi (bosqichma-bosqich)
| Qadam | Maydon | Majburiy | Izoh |
|---|---|---|---|
| 1 | Rozilik — `t:miniapp.form_consent` | ha (bir marta) | `pd_consent_at` saqlanadi; xato: `t:miniapp.form_consent_required` |
| 2 | `t:miniapp.form_name_label` | ha | Telegram ismi oldindan to'ldiriladi; xato: `t:flow.name_invalid` |
| 3 | `t:miniapp.form_phone_label` | ha | `t:miniapp.form_phone_share` → `requestContact` (belgi: `t:miniapp.form_phone_verified`); yoki qo'lda; xato: `t:miniapp.form_phone_invalid` |
| 4 | `t:miniapp.form_travelers_label` | yo'q | stepper 1–100 |
| 5 | Yo'nalish — `t:flow.ask_destination` | yo'q | faqat paket tanlanmagan bo'lsa (individual so'rov) |
| 6 | `t:miniapp.form_date_label` | yo'q | faqat paket tanlanmagan bo'lsa; erkin matn |
| 7 | `t:miniapp.form_budget_label` | yo'q | summa + valyuta |
| 8 | `t:miniapp.form_special_label` | yo'q | matn, 500 belgigacha |
| 9 | `t:miniapp.form_review` | — | bo'sh maydon → `t:flow.not_specified`; MainButton `t:miniapp.form_submit` |

- Sarlavha: `t:miniapp.form_title`, qadam: `t:miniapp.form_step`. MainButton: `t:miniapp.form_next`. Ma'lum ma'lumotlar (profil) qayta so'ralmaydi — qadam o'tkazib yuboriladi.
- **Muvaffaqiyat:** `t:miniapp.form_success_title`, `t:miniapp.form_success_text`, `t:miniapp.form_back_to_chat` (Mini App yopiladi, chatda `t:flow.lead_saved` xabari keladi).
- **API:** `POST consent`, `POST profile`, `POST lead` (WF-08 → WF-09 → kerak bo'lsa WF-11).

### C5. AI konsultant
- **Elementlar:** `t:miniapp.ai_title`; xabarlar oqimi; tavsiya chiplari `t:miniapp.ai_suggest_1`, `t:miniapp.ai_suggest_2`, `t:miniapp.ai_suggest_3`; kiritish maydoni `t:miniapp.ai_placeholder`; kutish `t:miniapp.ai_typing`; doimiy tugma `t:miniapp.contact_manager`; tepada `t:ai.disclaimer`.
- **Qoida:** AI matni oddiy matn sifatida ko'rsatiladi (HTML yo'q). Paket ma'lumotlari AI matnidan emas, API qaytargan `packages[]` dan — C2 kartochkasi ko'rinishida.
- Paket sahifasidan ochilsa — birinchi xabar `t:miniapp.ai_pkg_context`; javob topilmasa `t:ai.info_unavailable`, tushunarsiz bo'lsa `t:ai.low_confidence`.
- Suhbat tarixi chat bilan umumiy (Conversations); Messages'da `channel = miniapp`.
- **API:** `POST ai/message` → `{ reply_text, packages[], suggested_actions[] }`.

### C6. Mening murojaatlarim
- **Sarlavha:** `t:miniapp.requests_title`.
- **Bo'limlar:** `t:miniapp.requests_section_leads` (status — `labels.lead_status_customer`), `t:miniapp.requests_section_bookings` (`t:miniapp.booking_payment` — `labels.payment_status`, `t:miniapp.booking_status` — `labels.booking_status`), `t:miniapp.requests_section_tickets` (`labels.ticket_status`).
- Har bir element ochilsa — vaqt chizig'i (yaratildi → menejer bog'landi → taklif → ...).
- **Bo'sh:** `t:miniapp.requests_empty`.
- **API:** `GET my-requests`. Faqat initData'dagi foydalanuvchining yozuvlari.

### C7. Profil
- **Elementlar:** sarlavha `t:miniapp.profile_title`; ism, telefon (`+998 •• ••• •• 67` ko'rinishida yashirilgan), `t:miniapp.profile_language` (hozircha faqat o'zbek), `t:miniapp.profile_marketing` (switch → `marketing_opt_in`), `t:miniapp.profile_privacy`, `t:miniapp.profile_delete_request` (tasdiqlash: `t:miniapp.profile_delete_confirm` → tiket).
- **API:** `POST profile`, `POST ticket`.

### C8. Biz haqimizda va FAQ
- `t:miniapp.about_title` — FAQs (`company_info`, `contact`) dan; manzil, telefon, ish vaqti, ijtimoiy tarmoqlar.
- `t:miniapp.faq_title` — kategoriyalar bo'yicha akkordeon, `t:miniapp.faq_search`.
- **API:** `GET faq`. Kontaktlar loyihasi: `bot/company_info.draft.json` (Phase 6 da FAQs'ga o'tkaziladi).

### C9. Yordam
- `t:miniapp.support_title`; `t:miniapp.support_new` → `t:miniapp.support_category_label` (`labels.ticket_category`) + `t:miniapp.support_description_label`.
- **API:** `POST ticket`.

## 4. Xodimlar paneli (Phase 13)

Kirish: xodim `/panel` buyrug'i yoki `t:staff.btn_open_panel` orqali. Har bir so'rovda WF-22 rolni Managers'dan qayta tekshiradi; tugma ko'rinmasligi — faqat qulaylik, himoya emas.

| Ekran | Elementlar | Rollar |
|---|---|---|
| S1 `t:miniapp.staff_leads_title` | `t:miniapp.staff_filter_mine` / `t:miniapp.staff_filter_all`, ustuvorlik va status filtrlari, ball bo'yicha saralash | barcha (sales_agent — faqat o'ziniki) |
| S2 Lead kartasi | mijoz ma'lumotlari, `t:miniapp.staff_call`, `t:miniapp.staff_write` (`tg://user?id=`), vaqt chizig'i, izoh, status o'zgartirish (faqat ruxsat etilgan o'tishlar; lost → sabab majburiy) | egasi + rahbarlar |
| S3 Sotuv va to'lov | sotuv yaratish, to'lov qo'shish, `t:miniapp.staff_verify_payment` | tasdiqlash: super_admin, admin, sales_manager |
| S4 Tiketlar | ro'yxat, status, yechim (resolved uchun majburiy) | support_agent, admin, super_admin |
| S5 `t:miniapp.staff_report_title` | kunlik raqamlar (WF-18 bilan bir xil hisob) | sales_manager (jamoa), admin, super_admin |

## 5. Texnik talablar (Phase 8 uchun)
- `Telegram.WebApp.ready()`, `expand()`; MainButton/BackButton; `HapticFeedback` faqat muvaffaqiyat/xatoda.
- Har so'rov: `Authorization: tma <initData>`. Frontendda hech qanday maxfiy kalit yo'q.
- Birinchi ekran ≤ 1.5 s (keshlangan katalog), bundle ≤ 200 KB gzip.
- Rasm: `image_url` uchun WebP, 800px kenglik, `loading="lazy"`.
- Kirish imkoniyati: kontrast AA, fokus ko'rinadi, ikonka tugmalarda `aria-label`.
