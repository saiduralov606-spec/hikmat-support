# PROJECT_STATE — HIKMAT TRAVEL

Oxirgi yangilanish: 2026-12-01. Vazifa faqat tekshirilgandan keyin "bajarildi" deb belgilanadi.

## Joriy holat
- **2026-12-01 2-bosqich (dizayn va telefonda ishlash) — davom etmoqda:**
  - **Tezlik:** xaritalar ilovadan ajratildi (`maps/<shahar>.json`, kerak bo'lganda yuklanadi, service worker saqlaydi). `app.js` 400 KB → 188 KB.
  - **Kompyuterda:** ilova markazda, 480 px telefon ustuni bo'lib turadi.
  - **Dizayn v2 «tun va oltin»:**
    - qizil tugma chuqurlik va halo bilan, ikonkasi bor;
    - avatarlar va qo'ng'iroq tugmasi gradientda;
    - ikonkalar rangli fonda, «›» belgisi;
    - logotip yuqori qatorda va kirish ekranida;
    - sanoqda SVG halqa (SMIL, CSP'ga mos);
    - ekranlar orasida yumshoq o'tish (reduced-motion'da o'chadi).
- **2026-12-01 1-bosqich «haqiqiy server va login» — kod tayyor.** Egasi: «haqiqiy ilova kerak, juda sust — kuchaytiramiz»; sust tomonlari: dizayn, soxta ma'lumot, imkoniyatlar, telefonda ishlash; tartib: bosqichma-bosqich (server → dizayn → Android).
  - **Baza (`supabase/migrations/0001_hamroh.sql`):**
    - jadvallar, RLS va RPC;
    - anonim sessiya + bir martalik kod (faqat xesh, 10 urinish/soat);
    - qurilma bloklash;
    - birinchi «Кетяпман» bosgan — hodisa egasi;
    - dorilar faqat rozilik bilan.
  - **Ilova:**
    - `supabase-api.js` (fetch, ochiq kalit), `remote-backend.js` (polling);
    - `trip-pack.js`, kirish ekrani (kirill), `runtime-real.js` (rol bo'yicha; internetsiz — saqlangan to'plam);
    - boshliq xona raqamlarini serverga yozadi.
  - **Admin panel `/hamroh/admin/`:** sayohat, shaharlar (mehmonxona xaritadan), uchrashuv darvozalari, guruhlar, odamlar (Excel/CSV, kirill avtomatik), rollar, oila boshlig'i, kodlar (brauzerda yaratiladi, chop etish), T−72 holat, bloklash.
  - **Testlar: 106 ✅.** Baza (10), admin (3) va oxiridan oxirigacha (4) — haqiqiy Postgres'da (PGlite 0.5.16, faqat dev). Test topgan xavfsizlik xatosi: NULL mantiq sabab begona odam nomidan signal yuborish yoki «Кетяпман» bosish mumkin edi → tuzatildi, regressiya testi bor.
  - **Kutilmoqda (egasi):** Supabase loyihasi — `docs/SUPABASE_SETUP.md`. Project URL va Publishable key `app/src/hamroh-config.js` ga yoziladi; maxfiy kalit hech qachon. **Haqiqiy Supabase'da hali sinalmagan.**
  - **Keyingi bosqich:** dizayn (2), Android native (3).
- **2026-12-01 Phase 0 prototipi kengaytirildi (egasi: «aytgan hamma narsani qo'sh, navigatorga o'xshash xarita»):**
  - **Navigator** va internetsiz ko'cha xaritasi: OpenStreetMap, ODbL. `tools/fetch_osm.mjs` → `app/src/pilgrim/map/`, Makka 130 KB + Madina 86 KB. Yo'l telefonning o'zida hisoblanadi (Dijkstra). «Чапга/ўнгга бурилинг» ko'rsatmalari bor. Aniqlik >50 m yoki Haram ichida bo'lsa yo'l ko'rsatilmaydi. Ziyoratchilardan faqat yashil darajaga (PLAN 7.1).
  - **Ziyoratchi:**
    - «keyingi ish» plitkasi: avtobus, namozga oz qoldi, dori, suv (issiqda), Ravza, boshliq e'loni;
    - namoz vaqtlari internetsiz (Umm al-Qura; Makka jadvaliga ±4 daq);
    - tavof va sa'y sanagichi;
    - Madina to'plami;
    - oila yozgan ovoz.
  - **Oila boshlig'i:** holat, «Ойим келмади», «Ёрдамчи опа керак», uchrashuv joyi, ovoz yozish, xarita.
  - **Boshliq:** rejimlar, yo'qlama, hodisalar va qidiruv tartibi, «Кетяпман» / «Топилди», arabcha varaqa, «Kimdir ko'rdimi?», e'lon (SMS ≤70), xonalar, xarita, navbat, ilovadagi vaqt.
  - **Ro'yxatga olish:** 12 qadamli chek-list va 1-mezon, ruxsatlar, qulf ekrani rasmi, bilakuzuk va ID karta QR bilan (qrcode-generator 1.4.4, MIT).
  - **QR topuvchi sahifasi** `/hamroh/t/`.
  - **Mashq serveri** endi barcha rollar uchun umumiy: hodisalar, egasi, e'lon, oila uchrashuvi.
  - **Tekshiruv:** 89 test ✅; 19 ta yangi skrinshot (375×667). Topilib tuzatilganlar:
    - Haram maydoni ko'cha tarmog'iga ulanmagan, shuning uchun darvozadan yo'l topilmasdi → asosiy tarmoqqa ulash + 400 m gacha to'g'ri yo'nalish;
    - topuvchi sahifasi eni nolga tushib qolardi;
    - avtobus kartasidagi arabcha qator chalkash bo'linardi.
  - **Haqiqiy telefonda hali sinalmagan.**
- **2026-12-01 Phase 0 prototipi («Ҳамроҳ», ziyoratchi ekrani) tayyor:** `app/src/pilgrim/`, `/hamroh/` (Vercel), `dist/prototype-hamroh` (bitta fayl).
  - Ekranlar: bosh ekran (5 element), «АДАШДИМ» oqimi (bitta bosish → 5 s sanoq → yuborish; internet yo'q → qo'ng'iroq; «МАЗАМ ЙЎҚ», «КЎРСАТИШ», «Нимани кўряпсиз?»), mehmonxona kartasi va uchrashuv joyi.
  - Yozuv: kirill + lotin, qo'lda yozilgan. Arabcha kartalar erkak va ayol shaklida.
  - Offline: service worker; yangilanish SOS paytida hech qachon faollashmaydi. Ochiq SOS ilova qayta ochilsa ham saqlanadi.
  - Yuborish: navbat (outbox) noyob ID bilan, hech bir SOS yo'qolmaydi.
  - Sinov: sinovchi paneli («МАШҚ» belgisini 3 marta bosish) to'xtash mezoni 2 ni o'lchaydi.
  - Server yo'q — mashq serveri.
  - Tekshiruv: 64 test ✅ (37 yangi); 15 ta skrinshot iPhone SE o'lchamida (375×667, matn 1,25/1,5/1,75); yig'ilgan bundle localhost'da Edge'da ochildi, service worker o'rnatildi, «✓ Тайёр» chiqdi.
  - **Haqiqiy iPhone va Android'da hali sinalmagan.** Arabcha matnlarni hali ona tili arab bo'lgan odam tekshirmagan.
- **2026-12-01 PLAN.md 1.0:** xavfsizlik ilovasi «Hamroh» rejasi jamoa bilan ikki turda ko'rib chiqildi (tanqidchi 0.9 ga C+ berdi; 12 e'tiroz va ziyoratchining 5 tuzatishi hal qilindi). Asosiy o'zgarishlar: 24/7 navbatchi markaz + bitta ishonch raqami; «АДАШДИМ» — bitta bosish + 5 s, avval yuboradi, internetsiz — qo'ng'iroq; signal parallel (ayolda — ayol yordamchiga); ixcham MVP ~10 hafta; to'xtash mezonlari (PLAN 14.2). **Kompaniya qarorlari H1–H13 va 13 savol kutilmoqda** (PLAN 17). Keyingi qadam: Phase 0 prototipi (ziyoratchi ekrani + SOS oqimi, kirill, offline, serversiz) — keksalar sinovi uchun.
- **2026-11-30 yangi yo'nalish:** egasi demodan PRODUCTION ga o'tishni so'radi (bosqichlar A–G). Bot: @Hikmat_support_bot (Menu Button «Ilova» → Netlify demo). n8n — **n8n Cloud** (D1 hal bo'ldi). Phase A (audit) va B (arxitektura): `docs/PHASE_AB_AUDIT_ARCHITECTURE.md` — **tasdiq va B1–B9 qarorlari kutilmoqda**. P0: A-01 token, A-02 jonli botda demo (so'rovlar saqlanmaydi), A-03 test/prod ajratilmagan.
- **2026-11-30 dizayn v2** ("tun va oltin", Manrope/Inter, chiziqli ikonkalar, admin panel: bosh panel, leadlar, paketlar, paket tahriri + nashr qoidalari, "ishga tushish kuni" holati, barcha ekranlar galereyasi) — prototip artifactida (v3). Testlar: 23 ekran × 2 rejim, XSS, RBAC, nashr qoidasi ✅; Edge headless skrinshot bilan vizual tekshiruv.
- **2026-11-30 ASOSIY YO'NALISH O'ZGARDI (egasi):** loyihaning asosiy maqsadi — Umra guruhlari xavfsizligi va boshqaruvi: ziyoratchilar Haram atrofida adashmasligi, mehmonxonasini topishi, ellik boshi odamlarini tez topishi. Rollar: super admin → admin (ellik/yuz boshi) → user (ziyoratchi; kirill, katta matn) + oila a'zolari. Web (iPhone Add to Home Screen) va Android 1:1, offline. Reja ekspertlar jamoasi bilan tuzilmoqda (2 olim, 2 dasturchi, tanqidchi, ziyoratchi, Makka eksperti) → `PLAN.md`. Savdo CRM/Mini App qismi saqlanadi, lekin ustuvorlik — xavfsizlik ilovasi.
- **2026-11-30 joylandi:** GitHub'ga push ✅ (2 commit). GitHub Actions: CI ✅ (Linux'da `npm run check`), Android APK ✅ → Release **v0.4.0**, `HikmatTravel.apk` 4,4 MB, debug imzo; APK ichi tekshirildi (web fayllar, Telegram SDK'siz, brend ikonka/splash, appId `uz.hikmattravel.app`). Haqiqiy telefonda sinalmagan — egasi sinaydi. Keyingi qadam: egasi Vercel'da import qiladi va BotFather Menu Button'ni Vercel manziliga almashtiradi (`docs/DEPLOY.md`).
- **2026-11-30 bajarildi (egasi tasdig'i: "hammasini reja bo'yicha boshla"):** repo `saiduralov606-spec/hikmat-support` (public); push — SSH deploy key orqali (Smart App Control Git HTTPS kutubxonasini blokladi). Kod clean code/SOLID bo'yicha qayta tuzildi (`app/`: core, domain, data, platform, screens, ui); dizayn v3 — 45+ (17px+ matn, 56px+ tugmalar, AAA kontrast, shrift o'lchami sozlamasi, katta "Qo'ng'iroq"/"Telegram'da yozish"); production = "ishga tushish kuni" (soxta ma'lumotsiz). 27 test ✅. Vercel (`vercel.json`), Android (Capacitor 6 + GitHub Actions → Release `HikmatTravel.apk`, hozircha debug imzo). Yo'riqnoma: `docs/DEPLOY.md`. G3=A (katalog+aloqa+so'rov), G4=GitHub Release (+Google Play keyin), G5=ishga tushish rejimi.
- **2026-11-30 yangi so'rov (egasi):** kodni GitHub'ga push, Netlify → Vercel, Android APK (GitHub Release), clean code/SOLID, 45+ yoshdagi foydalanuvchilar uchun UX. **Bloklar:** kompyuterda Git o'rnatilmagan; repo `saiduralov606-spec/hikmat-po support` topilmadi (nomda bo'sh joy; `-po-support`, `-posupport`, `-po_support` — 404: yo'q yoki private); Java/Android SDK yo'q (APK GitHub Actions'da yig'iladi). Reja va G1–G5 qarorlari egasiga taqdim etildi — tasdiq kutilmoqda.
- **Oldingi Phase:** 3 — Bot foundation + Mini App UX.
- **Holat:** reja tasdiqlandi (2026-11-30, egasi P3 savollariga javob berdi). 3.2–3.4 qadamlar bajarildi: matnlar, ketma-ketliklar, tugmalar, Mini App UX, prototip, tekshiruv skripti. Egasining ko'rib chiqishi (3.5) va test bot yaratilishi (3.7) kutilmoqda.
- **Keyingi qadam:** egasi prototipni ko'radi va izoh beradi; `docs/PHASE3_TESTBOT_GUIDE.md` bo'yicha test bot yaratadi.
- **Prototip:** https://claude.ai/artifact/CRpdAzHECcrEukAxQoEQiV (private).
- **Telegram demo:** `miniapp-demo/` (egasining xo'jayiniga ko'rsatish uchun, 2026-11-30). Joylash: `docs/DEMO_DEPLOY_GUIDE.md` (Netlify + BotFather Menu Button, token kerak emas).
- **Manba (ikkalasi uchun bitta):** `miniapp-prototype/src/{app.js, styles.css, prototype.html, demo.html}` → `node tools/build_miniapp.js`. `index.html` fayllarini to'g'ridan-to'g'ri tahrirlamang.

## Qarorlar
| # | Qaror | Holat |
|---|---|---|
| D1 | n8n hosting | n8n Cloud (egasi, 2026-11-30) |
| D2 | A — menejer o'zi bog'lanadi | Qabul qilindi |
| D3 | Settings, HIKMAT_LOGS, WF-21 | Qabul qilindi |
| D4 | Mini App asosiy, chatda 3 tugma | Qabul qilindi (v1.1) |
| D5 | Narx valyutasi | **Ochiq** (Phase 6 dan oldin) |
| D6 | sales_manager + admin + super_admin | Qabul qilindi |
| D7 | Doim lotin | Qabul qilindi |
| D8 | Yurist — Phase 16 dan oldin; Messages 12 oy | Qabul qilindi |
| D9 | Telegram Mini App — asosiy interfeys; xodim paneli ham | Qabul qilindi (2026-11-30) |
| H1–H13 | Xavfsizlik ilovasi qarorlari (server, navbatchi markaz, ishonch raqami, to'plam, teglar, Google Play, kirill, yurist…) | **Ochiq** — PLAN.md 17-bo'lim; H11 qabul qilinsa D7 ziyoratchi ilovasi uchun bekor bo'ladi |

Izoh: D2–D4, D6–D8 egasining 2026-11-30 dagi "boshla" javobi asosida tavsiyalar bo'yicha qabul qilindi.

## Bajarilgan vazifalar
| Sana | Vazifa | Tekshirilgan |
|---|---|---|
| 2026-11-29 | Phase 1 arxitektura v1.0 | Egasi ko'rib chiqdi |
| 2026-11-30 | Arxitektura v1.1: scoring (max 100), telefon triggeri, 14 intent, Mini App (D9), WF-22, roadmap 17 Phase | Ha — hujjat |
| 2026-11-30 | `crm/setup_crm.gs` + `appsscript.json` (schema 1.1, 13 varaq) | Mahalliy: sintaksis, takroriy ustunlar, turlar, scoring = 100. Google'da — ✅ |
| 2026-11-30 | **Phase 2 yopildi:** HIKMAT_CRM_TEST (11 varaq) va HIKMAT_LOGS_TEST (2 varaq) Google Drive'da yaratildi | Ha — egasi: setupAll, verifySchema, testIdMethod muvaffaqiyatli |
| 2026-11-30 | Phase 3 rejasi tasdiqlandi; brend: oltin #D6A84F, fon #F5F7FA, logotip; ohang: rasmiy «Siz», emoji o'rtacha, bosimsiz | Egasi |
| 2026-11-30 | Phase 3 natijalari: `bot/texts.uz.json` (313 kalit), `bot/bot_profile.json`, `bot/callbacks.json` (27), `bot/company_info.draft.json`, `docs/PHASE3_CHAT_FLOWS.md`, `docs/PHASE3_CALLBACKS.md`, `docs/PHASE3_MINIAPP_UX.md`, `docs/PHASE3_TESTBOT_GUIDE.md`, `brand/logo_clean_*.png`, Mini App prototipi, `tools/check_texts.js`, `tools/build_prototype.js` | Avtomatik: ✅ (pastda). Egasi ko'rib chiqishi — kutilmoqda |

## Kutilayotgan vazifalar
- [x] Phase 2 skriptini Google'da ishga tushirish (egasi) — 2026-11-30
- [x] Phase 3 rejasini tasdiqlash (egasi) — 2026-11-30
- [ ] Phase 3.5: matnlar, chat menyusi va prototipni ko'rib chiqish va tasdiqlash (egasi)
- [ ] Phase 3.7: test bot `@hikmat_travel_test_bot` yaratish — `docs/PHASE3_TESTBOT_GUIDE.md` (egasi; token chatga yuborilmaydi)
- [ ] Logotipning vektor (SVG) versiyasi — dizayner (ixtiyoriy, Phase 8 gacha)
- [ ] Production bot tokenini Revoke qilish (egasi, **imkon qadar tezroq**)
- [ ] D1 — hosting qarori (egasi, Phase 4 dan oldin)
- [ ] D5 — valyuta (egasi, Phase 6 dan oldin)
- [ ] Biznes ma'lumotlari: paketlar (+ rasmlar Mini App uchun), FAQ, siyosatlar, xodimlar (egasi, Phase 6 gacha)
- [ ] Phase 3: bot matnlari + Mini App ekranlari sxemasi

## Sozlangan integratsiyalar
| Integratsiya | Holat |
|---|---|
| Google Sheets | ✅ TEST fayllar yaratilgan (egasi Drive'ida, ulashilmagan). Service account — Phase 4 |
| Telegram Bot API | Sozlanmagan |
| n8n | Sozlanmagan (D1) |
| OpenAI API | Sozlanmagan |
| Mini App hosting | Sozlanmagan (D1, Phase 8) |
| Meta Lead Ads | Phase 15 |

## Ma'lum muammolar
| ID | Muammo | Holat |
|---|---|---|
| KI-01 | Bot token chatda yuborilgan (2026-11-29; 2026-11-30 — yana 2 marta, **o'sha token**, ya'ni hali revoke qilinmagan) | Ochiq — **shoshilinch**, egasi revoke qiladi; token hech qayerda ishlatilmagan va saqlanmagan (loyiha fayllari tekshirildi: topilmadi); yangi token faqat n8n Credentials'ga, Phase 4 da |
| KI-02 | `updatedRange` dan ID olish | Ketma-ket test ✅ o'tdi (10/10, TST-000001…010). Parallel test — Phase 4 (n8n) |
| KI-03 | Shaxsiy ma'lumotlar bo'yicha yuridik tekshiruv | Ochiq — D8 |
| KI-04 | `update_id` dedup static data'da (parallel ishga tushirishda poyga) | Ochiq — Phase 4 da sinaladi; idempotent CRM operatsiyalari bilan yumshatilgan |
| KI-05 | API orqali qo'shilgan qatorlar 5000 dan keyin dropdown/formatni meros oladimi | Ochiq — Phase 4 da tekshiriladi; WF-10 validatsiyasi asosiy himoya |

## Test natijalari
| Sana | Test | Natija |
|---|---|---|
| 2026-11-30 | setup_crm.gs mahalliy tekshiruvi (node) | ✅ 13 varaq, takroriy ustun yo'q, Customers = A..U, scoring max = 100 |
| 2026-11-30 | Google'da `setupAll`, `verifySchema` | ✅ egasi tasdiqladi |
| 2026-11-30 | Google'da `testIdMethod` (1-urinish) | ❌ "record_uuid mos emas: qator 1" — test skriptidagi xato: header SpreadsheetApp buferida qolgan, Sheets API bo'sh varaqqa yozgan. `SpreadsheetApp.flush()` qo'shildi |
| 2026-11-30 | Google'da `testIdMethod` (2-urinish) | ✅ 10/10 noyob ID, TST-000001 … TST-000010 ketma-ket |
| 2026-11-30 | `tools/check_texts.js` | ✅ 313 kalit; placeholder, HTML, uzunlik, qo'lda narx/sana yo'q; hujjat va prototipdagi barcha havolalar mavjud; callback max 34/64 bayt; BotFather chegaralari; 17 rang jufti WCAG AA (≥ 4.5) |
| 2026-11-30 | Prototip smoke-test (node, soxta DOM) | ✅ 19 ekran/holat; forma validatsiyasi (rozilik, ism, telefon normallashtirish); AI javobida muddati o'tgan paket yo'q; sales_agent RBAC |
| 2026-12-01 | `npm run check` (Ҳамроҳ qo'shilgach) | ✅ 64/64 test: SOS holat mashinasi, outbox (qayta urinish, saqlanish, idempotentlik), ilova oqimlari (internet bor/yo'q, ayol/erkak, kirill/lotin, escape, qayta ochilish) |
| 2026-12-01 | Ҳамроҳ vizual tekshiruv (Edge headless, 375×667) | ✅ 15 holat; topilgan va tuzatilgan: 1,75 o'lchamda «АДАШДИМ»/ism/«МЕҲМОНХОНАМ» sig'masdi, raqam 2 qatorga bo'linardi |
| 2026-12-01 | Ҳамроҳ bundle localhost'da (Edge) | ✅ service worker o'rnatildi, «✓ Тайёр — интернетсиз ҳам ишлайди». Haqiqiy telefonda — keyin |
| 2026-11-30 | Telegram demo smoke-test (soxta Telegram.WebApp) | ✅ yuqoridagilar + MainButton/BackButton boshqaruvi, mavzu ranglari, `startapp` → paket, ism initData'dan, haptic, demoda prototip izohlari yo'q. Haqiqiy telefonda — egasi tekshiradi |
