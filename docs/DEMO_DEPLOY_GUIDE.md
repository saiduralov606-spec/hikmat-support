# Mini App demoni Telegram'da ishga tushirish

Taxminiy vaqt: 15 daqiqa. **Bot tokeni kerak emas** — hech kimga yubormang.
Natija: test botda «Ilova» tugmasi paydo bo'ladi va u HIKMAT TRAVEL Mini App demosini Telegram ichida ochadi.

> Demo — namuna ma'lumotlar bilan. Server (n8n) hali ulanmagan: so'rov yuborilganda CRM'ga yozilmaydi, bot `/start` ga javob bermaydi. Bu Phase 4 dan keyin ishlaydi.

## 1. Demoni internetga joylash (Netlify, bepul)

1. https://app.netlify.com → **Sign up** (Google yoki email bilan).
2. **Add new site** (yoki **Add new project**) → **Deploy manually**.
3. Kompyuterdagi **`hikmat-travel/miniapp-demo`** papkasini sahifaga sudrab tashlang (ichida `index.html` va `logo.png`).
4. Bir necha soniyada havola chiqadi: `https://<tasodifiy-nom>.netlify.app`.
5. **Site configuration → Change site name** → masalan `hikmat-travel-demo` → havola: `https://hikmat-travel-demo.netlify.app`.
6. Havolani telefon brauzerida ochib tekshiring — DEMO yozuvi bilan ilova ochilishi kerak.

Demo yangilansa: Netlify → **Deploys** → yangi `miniapp-demo` papkasini yana sudrab tashlang. Havola o'zgarmaydi.

## 2. Botga ulash (@BotFather)

1. @BotFather → `/mybots` → test botingizni tanlang.
2. **Bot Settings → Menu Button → Configure menu button**.
3. 1-bo'limdagi havolani yuboring (`https://...netlify.app`).
4. Tugma nomi: `Ilova`.
5. Botni oching (kerak bo'lsa, chatni yopib qayta oching) → yozish maydoni yonida **Ilova** tugmasi paydo bo'ladi.

**Ixtiyoriy:** **Bot Settings → Configure Mini App → Enable** va xuddi shu havola — bot profilida «Ilovani ochish» tugmasi chiqadi va `https://t.me/<bot_username>?startapp=pkg_PKG-000004` kabi havola to'g'ridan-to'g'ri paket sahifasini ochadi.

## 3. Ko'rsatishdan oldin tekshiring (telefonda)

- [ ] «Ilova» bosilganda ilova to'liq ekranda ochiladi, bosh sahifada **sizning ismingiz** bilan salom.
- [ ] Pastdagi oltin tugma — Telegram'ning o'z tugmasi («Soʻrov qoldirish», «Davom etish»).
- [ ] Yuqori chapdagi «Orqaga» ishlaydi.
- [ ] Telegram sozlamalarida qorong'i/yorug' mavzuni almashtirsangiz, ilova ham almashadi.
- [ ] Profil → **Xodimlar paneli (demo)** — menejer ko'radigan ekran.

## 4. Xo'jayinga nimani ko'rsatish

| Ko'rsating | Ayting |
|---|---|
| Bosh sahifa → Umra → paket | Narx va sanalar faqat tasdiqlangan jadvaldan chiqadi; muddati o'tgan narx ko'rsatilmaydi (Dubay namunasi) |
| «Soʻrov qoldirish» → forma → yuborish | Mijoz 1 daqiqada so'rov qoldiradi; real tizimda u darhol menejerga boradi |
| AI konsultant → «Umra narxlari qancha?» | AI faqat tasdiqlangan ma'lumotdan javob beradi; bilmasa — menejerga ulaydi |
| Murojaatlar | Mijoz so'rovi va broni holatini o'zi kuzatadi |
| Profil → Xodimlar paneli | Menejer leadlarni ustuvorlik bo'yicha ko'radi; to'lovni faqat vakolatli xodim tasdiqlaydi |

**Halol bo'ling:** paketlar, narxlar va ismlar — namuna. Haqiqiy ma'lumotlar Phase 6 da, server va CRM ulanishi Phase 4 da.

## 5. Xavfsizlik
- Demo sahifasida hech qanday maxfiy kalit yo'q: faqat namuna ma'lumotlar va logotip. Havolani bilgan odam uni brauzerda ochishi mumkin — bu demo uchun normal.
- Demoda telefon raqam so'ralmaydi va hech qayerga yuborilmaydi («Telegram raqamini ulashish» namuna raqam qo'yadi).
- Bot tokeni **faqat** Phase 4 da n8n Credentials'ga kiritiladi.
