# Phase 3 — Chat ketma-ketliklari (bot flows)

Versiya 1.0 · 2026-11-30 · Manba: Arxitektura v1.0 + v1.1

Bu hujjat Telegram chatida bot **nima deydi, qachon va qaysi tugmalar bilan** — shuni belgilaydi. Phase 4 (WF-01, WF-02, WF-03, WF-06) va Phase 7–9 shu hujjatga qarab quriladi.

`t:<bo'lim>.<kalit>` — `bot/texts.uz.json` dagi matn. Tugmalar formati — `bot/callbacks.json`. `tools/check_texts.js` bu hujjatdagi har bir `t:` havolasi lug'atda borligini tekshiradi.

## 0. Umumiy qoidalar

1. **Bitta xabar — bitta savol.** Ixtiyoriy savollarda har doim `t:common.btn_skip` tugmasi bor.
2. **Har bir oxirgi ekranda** `t:common.btn_main_menu` tugmasi bor.
3. **Parse mode — HTML.** Har bir `{placeholder}` qiymati yuborishdan oldin escape qilinadi (`<`, `>`, `&`).
4. `{first_name}` bo'sh bo'lsa — `t:common.customer_fallback_name` ishlatiladi.
5. **Narx va sanalar** faqat Travel_Packages'dan keladi (`t:catalog.package_card`). `price_valid_until` o'tgan bo'lsa — `t:catalog.package_card_no_price`.
6. Har bir callback'ga `answerCallbackQuery` (2 soniya ichida). Holat o'zgargan tugma → `t:common.button_expired`.
7. Xatolik mijozga ko'rinsa — faqat `t:common.generic_error`; tafsilot WF-19 orqali System_Logs'ga.
8. Bot rejimi `human` bo'lsa, mijozning erkin matni menejerga ketadi va mijoz faqat `t:chat.human_mode_ack` oladi. Menyu tugmalari ishlashda davom etadi.

## 1. `/start` va kirish

```mermaid
flowchart TD
  S["/start [payload]"] --> P{"payload bormi?"}
  P -- "ha" --> CMP["Campaigns.start_param bo'yicha<br/>kampaniyani aniqlash"]
  P -- "yo'q" --> L
  CMP --> L{"Customers'da bormi?<br/>(telegram_id)"}
  L -- "yo'q" --> NEW["Customer yaratish<br/>first_source, first_campaign_id"]
  L -- "ha" --> RET["last_interaction_at yangilash"]
  NEW --> W1["welcome_new + 3 tugma"]
  RET --> W2["welcome_back + 3 tugma"]
```

| Holat | Matn | Tugmalar (inline) |
|---|---|---|
| Yangi mijoz | `t:chat.welcome_new` | 1-qator: `t:common.btn_open_app` (web_app) · 2-qator: `t:common.btn_ai` (`m:ai`), `t:common.btn_manager` (`m:mgr`) |
| Qaytgan mijoz | `t:chat.welcome_back` | xuddi shu |
| `/menu` | `t:chat.menu` | xuddi shu |
| `/help` | `t:chat.help` | `t:common.btn_main_menu` |
| Noma'lum buyruq | `t:chat.unknown_command` | — |

- `btn_open_app` Mini App manzili tayyor bo'lgunga qadar (Phase 8) ko'rsatilmaydi; o'rniga katalog chatda ishlaydi (4-bo'lim).
- Payload bilan kelgan, lekin allaqachon mavjud mijoz: `first_source` o'zgarmaydi; yangi lead ochilsa `lead_source` va `campaign_id` shu kampaniyadan olinadi.
- `?startapp=<param>` bilan to'g'ridan-to'g'ri Mini App ochilsa — xuddi shu kampaniya mantiqi WF-22 da (`initData.start_param`).

## 2. Rozilik va ro'yxatdan o'tish (WF-02, `current_flow = registration`)

**Qachon boshlanadi:** faqat kerak bo'lganda — mijoz lead yubormoqchi bo'lsa, menejer so'rasa yoki `booking_request` bo'lsa. Paket ko'rish va AI'ga savol berish uchun ro'yxatdan o'tish shart emas.

| `flow_step` | Bot | Kutilgan javob | Xato bo'lsa |
|---|---|---|---|
| `ask_consent` | `t:flow.ask_consent` + `t:flow.btn_consent_yes` (`c:yes`), `t:flow.btn_consent_no` (`c:no`), `t:flow.btn_privacy` (`c:pp`) | tugma | Erkin matn → savol qayta |
| — rad etildi | `t:flow.consent_declined` + menyu | — | flow tugaydi, `current_flow = none` |
| `ask_name` | `t:flow.ask_name` (Telegram ismi bo'lsa — tugma sifatida taklif qilinadi) | matn, 2–60 belgi, harf bor | `t:flow.name_invalid` |
| `ask_phone` | `t:flow.ask_phone` + **reply keyboard**: `t:flow.btn_send_phone` (request_contact), `t:common.btn_cancel`; `one_time_keyboard`, `resize_keyboard` | kontakt yoki matn | `t:flow.phone_invalid` |
| — boshqa odam kontakti | `t:flow.phone_not_own` | — | `contact.user_id ≠ from.id` |
| `done` | `t:flow.registration_done`, reply keyboard olib tashlanadi | — | — |

**Telefon normallashtirish:** raqamlardan boshqa belgilar olib tashlanadi → `998` bilan boshlanmasa va 9 xonali bo'lsa `998` qo'shiladi → `+998XXXXXXXXX` (`^\+998\d{9}$`). Kontakt tugmasi orqali va `contact.user_id == from.id` → `phone_verified = TRUE`.

Ro'yxatdan o'tish tugagach, uni boshlagan amal davom etadi (lead tasdiqlash yoki handover).

## 3. Ma'lumot yig'ish — lead (WF-02 → WF-08, `current_flow = lead_capture`)

**Kirish nuqtalari:** `p:in:<package_id>` (paketga qiziqdim), individual so'rov, AI aniqlagan sayohat niyati, Mini App formasi (Mini App'da xuddi shu maydonlar, 3-hujjat).

**Asosiy qoida:** allaqachon ma'lum maydon qayta so'ralmaydi. Paket tanlangan bo'lsa — yo'nalish va sana paketdan olinadi. AI ajratgan qiymatlar (`destination`, `traveler_count` va h.k.) `context_json` ga yoziladi va ular uchun savol o'tkazib yuboriladi.

| Tartib | `flow_step` | Matn | Majburiy | Tugmalar | Saqlanadi |
|---|---|---|---|---|---|
| 1 | `ask_category` | `t:flow.ask_category` | ha | `t:flow.btn_cat_umrah`, `t:flow.btn_cat_tour`, `t:flow.btn_cat_individual`, `t:flow.btn_cat_other` (`f:cat:*`) | `travel_category` |
| 2 | `ask_destination` | `t:flow.ask_destination` | umra va paketda yo'q | `t:common.btn_skip` | `destination` |
| 3 | `ask_travel_date` | `t:flow.ask_travel_date` | yo'q | skip | `travel_date_text` (+ aniqlansa `travel_date`) |
| 4 | `ask_traveler_count` | `t:flow.ask_traveler_count` | yo'q | 1 · 2 · 3 · 4 · `t:flow.btn_tc_5plus` (`f:tc:*`), skip | `traveler_count` |
| 4a | `ask_traveler_count_exact` | `t:flow.ask_traveler_count_exact` | — | — | xato: `t:flow.traveler_count_invalid` |
| 5 | `ask_budget` | `t:flow.ask_budget` | yo'q | skip | `budget_amount`, `budget_currency`; xato: `t:flow.budget_invalid` |
| 6 | `ask_special` | `t:flow.ask_special` | yo'q | skip | `special_requirements` |
| 7 | `confirm` | `t:flow.lead_confirm` (bo'sh maydon → `t:flow.not_specified`) | — | `t:flow.btn_confirm_send` (`f:ok`), `t:flow.btn_edit` (`f:edit`) | — |
| 8 | ro'yxatdan o'tish (2-bo'lim), agar rozilik/telefon yo'q bo'lsa | | | | |
| 9 | `done` | `t:flow.lead_saved` | — | menyu | WF-08 → WF-09 → (kerak bo'lsa) WF-11 |

Har bir savol ostida skip bo'lsa, `t:flow.skip_hint` matni bitta marta (birinchi ixtiyoriy savolda) qo'shiladi.

## 4. Paketlar chatda (Mini App tayyor bo'lgunga qadar va zaxira yo'l)

| Amal | Matn | Tugmalar |
|---|---|---|
| Ro'yxat | `t:catalog.list_header`, keyin har paket uchun qisqa qator | har paket: `t:catalog.btn_details` (`p:v:*`); oxirida `t:catalog.btn_more` (`p:ls:*`) |
| Kartochka | `t:catalog.package_card` (+ `t:catalog.seats_low` agar joylar ≤ 5, + `t:catalog.included`, `t:catalog.excluded`) | `t:catalog.btn_interested` (`p:in:*`), `t:catalog.btn_ask_question` (`p:q:*`), `t:common.btn_back` |
| Narx muddati o'tgan | `t:catalog.package_card_no_price` | xuddi shu |
| Faol paket yo'q | `t:catalog.no_packages` | `t:catalog.btn_individual_request` |

Kategoriya belgisi va nomi: `labels.category_icon`, `labels.category`; narx asosi: `labels.price_basis`.

## 5. Erkin matn va AI (WF-04 → WF-05)

| Vaziyat | Javob |
|---|---|
| Matn 2000 belgidan uzun | `t:chat.text_too_long` (AI chaqirilmaydi) |
| Daqiqasiga 20+ xabar | `t:chat.rate_limited` |
| Kunlik AI limiti tugagan | `t:ai.daily_limit` + menyu |
| `confidence < 0.6` | `t:ai.low_confidence` + menyu |
| Retrieval bo'sh yoki output guard blokladi | `t:ai.info_unavailable` + `t:common.btn_yes` (`m:mgr`), `t:common.btn_no` (`m:menu`) |
| Narx muddati o'tgan paket so'raldi | `t:ai.price_by_manager` |
| OpenAI ishlamayapti | `t:ai.ai_unavailable` |
| Normal javob | AI matni + (paket topilgan bo'lsa) `t:catalog.package_card` shablon bilan alohida xabar |

AI rejimi haqida birinchi marta (`m:ai` bosilganda): `t:ai.disclaimer`.

## 6. Menejerga ulash (WF-11, WF-12, WF-13)

```mermaid
flowchart TD
  R["m:mgr, /manager yoki AI trigger"] --> C{"rozilik va telefon bormi?"}
  C -- "yo'q" --> REG["2-bo'lim: ro'yxatdan o'tish"]
  REG --> A
  C -- "ha" --> A["WF-11: menejer tanlash"]
  A --> H{"ish vaqtimi?"}
  H -- "ha" --> OK["handover_confirmed<br/>bot_mode=human kutilmoqda"]
  H -- "yo'q" --> OFF["manager_offhours"]
  A --> G["Staff guruhiga lead_card_group"]
  G --> ACC["s:acc → lead_card_private (shaxsiy)<br/>mijozga manager_assigned"]
```

| Qadam | Mijozga | Xodimga |
|---|---|---|
| So'rov qabul qilindi | `t:chat.handover_confirmed` yoki `t:chat.manager_offhours` | guruhga `t:staff.lead_card_group` + `t:staff.btn_accept` (`s:acc`), `t:staff.btn_reassign` (`s:re`) |
| Menejer qabul qildi | `t:notify.manager_assigned` | guruhda karta → `t:staff.lead_accepted_group`; shaxsiyga `t:staff.lead_card_private` + `t:staff.btn_status`, `t:staff.btn_return_to_bot`, `t:staff.btn_open_panel` |
| Ikkinchi menejer ham bosdi | — | `t:staff.lead_already_taken` (answerCallbackQuery) |
| Qabul qilinmadi (15 daq) | — | adminga `t:staff.lead_timeout_reassigned`; menejerga `t:fu.fu_manager_no_contact_1` |
| Bo'sh menejer yo'q | `t:chat.handover_confirmed` | adminga `t:staff.no_available_manager` |
| `human` rejimda mijoz yozdi | `t:chat.human_mode_ack` | menejerga `t:staff.relay_from_customer` |
| Menejer botga qaytardi (`s:bot`) | `t:chat.handover_returned_to_bot` | — |

**Maxfiylik:** guruh kartasida telefon yo'q. Telefon faqat `lead_card_private` da, qabul qilgan menejerga.

## 7. Xodim amallari chatda (WF-14, WF-16)

| Amal | Matn | Tekshiruv |
|---|---|---|
| Status tanlash | `t:staff.status_prompt` → faqat ruxsat etilgan keyingi statuslar | egalik yoki rahbar rol |
| Status o'zgardi | `t:staff.status_changed` | — |
| Status `offer_sent` bo'ldi | mijozga `t:notify.offer_sent` | — |
| Ruxsat etilmagan o'tish | `t:staff.status_transition_denied` | — |
| Lost | `t:staff.lost_reason_prompt` → `labels.lost_reason` tugmalari (`s:lo`) | sabab majburiy |
| To'lov tasdig'i | `t:staff.payment_confirm_prompt` + `t:staff.btn_confirm` (`s:pay:*:ok`), `t:common.btn_cancel` | rol: super_admin, admin, sales_manager (D6) |
| Tasdiqlandi | xodimga `t:staff.payment_confirmed_staff`; mijozga `t:notify.payment_verified` | — |
| Bron tasdiqlandi | mijozga `t:notify.booking_confirmed` | faqat `payment_status ∈ {paid, partially_paid}` va `booking_status = confirmed` |
| Ruxsat yo'q | `t:staff.access_denied` + System_Logs `access_denied` | — |
| `/available`, `/busy` | `t:staff.available_on`, `t:staff.available_off` | xodim |
| `/myid` | `t:staff.myid` | har kim |
| Shoshilinch tiket | adminga `t:staff.urgent_ticket` | — |
| Tizim xatosi | adminga `t:staff.error_alert` | WF-19 |
| Kunlik hisobot 09:00 | `t:staff.daily_report` | WF-18 |

## 8. Support (WF-16, `current_flow = support`)

| `flow_step` | Bot | Natija |
|---|---|---|
| `ask_description` | `t:flow.ask_support_description` | tiket yaratiladi |
| — shikoyat (`complaint`) | `t:support.complaint_received` | priority `high` + handover |
| — oddiy | `t:support.support_received` | priority `normal` |
| — ma'lumotlarni o'chirish | `t:support.data_deletion_received` | category `general`, admin ko'rib chiqadi |
| Tiket hal qilindi | `t:notify.ticket_resolved` | — |

## 9. Matn bo'lmagan xabarlar

| Xabar turi | Javob |
|---|---|
| Ovozli | `t:chat.voice_unsupported` |
| Rasm, hujjat, video | `t:chat.media_unsupported` (fayl saqlanmaydi, Messages'ga faqat `message_type`) |
| Kontakt (flow tashqarisida) | registratsiyaning `ask_phone` qadami kabi qayta ishlanadi |
| Stiker, GIF | e'tiborsiz; 3 tadan ko'p bo'lsa `t:chat.menu` |

## 10. Reklama xabarlari

| Buyruq / tugma | Natija | Matn |
|---|---|---|
| `/stop`, `o:stop` | `marketing_opt_in = FALSE` | `t:chat.optout_confirmed` |
| `/start_ads`, `o:start` | `marketing_opt_in = TRUE` | `t:chat.optin_confirmed` |
| Reklama follow-up oxirida | — | `t:fu.optout_footer` |

## 11. Follow-up shablonlari (WF-15)

| Ssenariy | Qadam 1 | Qadam 2 | Kimga | Reklamami |
|---|---|---|---|---|
| `registration_incomplete` | `t:fu.fu_registration_incomplete_1` (24 soat) | — | mijoz | yo'q |
| `price_no_reply` | `t:fu.fu_price_no_reply_1` (24 soat) | `t:fu.fu_price_no_reply_2` (3 kun) | mijoz | 2-qadam — ha |
| `offer_sent` | `t:fu.fu_offer_sent_1` (2 kun) | `t:fu.fu_offer_sent_2` (5 kun) | mijoz | yo'q |
| `callback_requested` | `t:fu.fu_callback_requested_1` (darhol) | — | mijoz | yo'q |
| `booking_incomplete` | `t:fu.fu_booking_incomplete_1` (2 kun) | — | mijoz | yo'q |
| `manager_no_contact` | `t:fu.fu_manager_no_contact_1` (15 daq) | — | menejer | yo'q |

Muddatlar — taklif, Phase 11 da Settings'ga o'tkaziladi. Tungi soatlar (21:00–09:00) va lead uchun 3 ta chegara amal qiladi. Har bir mijoz xabarida `t:notify.btn_open_request` tugmasi Mini App'dagi tegishli murojaatni ochadi (Phase 8 dan keyin).

## 12. `current_flow` va `flow_step` — to'liq ro'yxat

| `current_flow` | `flow_step` qiymatlari |
|---|---|
| `none` | — |
| `registration` | `ask_consent`, `ask_name`, `ask_phone`, `done` |
| `lead_capture` | `ask_category`, `ask_destination`, `ask_travel_date`, `ask_traveler_count`, `ask_traveler_count_exact`, `ask_budget`, `ask_special`, `confirm`, `done` |
| `package_browse` | `list`, `detail` |
| `support` | `ask_description`, `done` |
| `handover` | `waiting_accept`, `accepted` |

Flow davomida `/start` yoki `/menu` → flow to'xtatiladi (`current_flow = none`), yig'ilgan javoblar `context_json` da saqlanib qoladi va keyingi safar so'ralmaydi.
