# Phase 3 — Test botni yaratish (@BotFather)

Taxminiy vaqt: 10 daqiqa. Barcha matnlar `bot/bot_profile.json` dan olingan.

> ⚠️ **Token — parol.** BotFather bergan tokenni hech kimga yubormang: chatga (Claude'ga ham), skrinshotga, Google Sheets'ga yoki Git'ga. Uni parol menejerida saqlang. Phase 4 da o'zingiz to'g'ridan-to'g'ri n8n Credentials'ga kiritasiz. Oshkor bo'lsa — darhol `/revoke`.

## 1. Botni yaratish
1. Telegram'da **@BotFather** ni oching → `/newbot`.
2. Nom: `HIKMAT TRAVEL TEST`
3. Username: `hikmat_travel_test_bot`
   - Band bo'lsa, ketma-ket sinab ko'ring: `hikmattravel_test_bot`, `hikmat_travel_dev_bot`, `hikmat_travel_uz_test_bot`. Qaysi biri bo'lganini menga yozing.
4. BotFather token beradi → **parol menejeriga saqlang**. Chatni yoping.

## 2. Profil
BotFather'da `/mybots` → botni tanlang → **Edit Bot**:

| Sozlama | Buyruq | Qiymat |
|---|---|---|
| About (qisqa tavsif) | `/setabouttext` | `Umra safari, tur paketlar va individual sayohatlar. HIKMAT TRAVEL rasmiy yordamchisi.` |
| Description (bo'sh chatda ko'rinadi) | `/setdescription` | quyidagi blokdan nusxalang |
| Rasm | `/setuserpic` | `brand/logo_clean_512.png` |

Description:
```
Assalomu alaykum! Bu HIKMAT TRAVEL rasmiy yordamchisi.

🕋 Umra safari va tur paketlar
📅 Tasdiqlangan sanalar va narxlar
💬 Savollaringizga tezkor javob
👤 Tajribali menejer bilan bogʻlanish

Boshlash uchun «Start» tugmasini bosing.
```

## 3. Buyruqlar
`/setcommands` → botni tanlang → quyidagini **bitta xabar** qilib yuboring:
```
start - Botni ishga tushirish
menu - Asosiy menyu
manager - Menejer bilan bogʻlanish
help - Yordam
stop - Reklama xabarlarini oʻchirish
start_ads - Reklama xabarlarini yoqish
```
Xodimlar buyruqlari (`/panel`, `/available`, `/busy`) BotFather'ga **kiritilmaydi** — ular Phase 4/9 da faqat xodimlarga avtomatik o'rnatiladi.

## 4. Xavfsizlik sozlamalari
| Buyruq | Qiymat | Nega |
|---|---|---|
| `/setjoingroups` | **Enable** | Phase 9 da xodimlar guruhiga qo'shish uchun. Guruhga qo'shilgach — Disable |
| `/setprivacy` | **Enable** (standart) | Bot guruhdagi oddiy xabarlarni o'qimaydi, faqat buyruq va tugmalarni |
| `/setinline` | yoqmang | Kerak emas |

## 5. Tekshirish
- Botni oching → profil rasmi, About va Description ko'rinadi → `/` bosilganda 6 ta buyruq chiqadi.
- **Start** bossangiz, bot hozircha javob bermaydi — bu normal: n8n Phase 4 da ulanadi.

## 6. Menga yuboring
- Qaysi username bilan yaratildi.
- 5-bo'lim tekshiruvi o'tdimi.

**Token yubormang.**
