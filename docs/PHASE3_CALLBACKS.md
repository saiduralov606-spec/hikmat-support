# Phase 3 — Tugmalar (`callback_data`) formati

Versiya 1.0 · 2026-11-30. Mashina o'qiydigan to'liq ro'yxat: `bot/callbacks.json` (yagona haqiqat manbai).

## Format

```
<ns>:<action>[:<arg>[:<arg2>]]      masalan: s:st:LEAD-000032:consultation
```

- Faqat ASCII; regex: `^[a-z]{1,2}:[a-z0-9_]{1,12}(:[A-Za-z0-9_-]{1,24}){0,2}$`
- Telegram chegarasi — **64 bayt**. Eng uzun misol `s:lo:LEAD-000032:dates_unavailable` = 34 bayt. `tools/check_texts.js` har bir misolni tekshiradi.
- Tugmada hech qachon telefon, ism yoki boshqa shaxsiy ma'lumot bo'lmaydi — faqat ID.

| `ns` | Ma'nosi | Kim bosadi |
|---|---|---|
| `m` | Asosiy menyu | mijoz |
| `c` | Rozilik | mijoz |
| `f` | Flow (slot-filling) | mijoz |
| `p` | Paketlar | mijoz |
| `o` | Reklama opt-out/in | mijoz |
| `s` | Xodim amallari | xodim |
| `x` | Texnik (noop) | har kim |

## Xavfsizlik qoidalari (har bir handler uchun)

1. **`callback_data` ishonchsiz.** O'zgartirilgan Telegram klientlari istalgan qiymatni yuborishi mumkin.
2. **Aktyor faqat `callback_query.from.id` dan** aniqlanadi. `s:*` uchun: `Managers.telegram_id` + `is_active = TRUE` + rol (`roles`) + kerak bo'lsa egalik (`owner_check`: lead/tiket shu xodimga biriktirilgan yoki rol super_admin/admin/sales_manager).
3. **Holat qayta tekshiriladi.** Masalan, `s:acc` — lead allaqachon qabul qilingan bo'lsa `t:staff.lead_already_taken`; `s:st` — o'tish ruxsat etilganmi; `p:in` — paket hali `active`mi.
4. **Idempotentlik.** Bir tugmani ikki marta bosish ikki marta amal bajarmaydi.
5. **Har doim `answerCallbackQuery`.** Rad etilgan amal: `t:staff.access_denied` + System_Logs (`access_denied`, actor_id, callback ns/action — argumentlarsiz).
6. **Staff guruhi:** `s:*` faqat `Settings.staff_group_chat_id` dagi guruhda yoki xodimning shaxsiy chatida qabul qilinadi.

Mini App'da `callback_data` ishlatilmaydi — u WF-22 API orqali ishlaydi va xuddi shu rol qoidalari serverda tekshiriladi.
