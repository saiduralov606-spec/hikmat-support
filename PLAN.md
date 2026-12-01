# HIKMAT TRAVEL — «Hamroh»: Umra ziyoratchilari xavfsizligi tizimi

**Asosiy reja (PLAN)** · Versiya 1.1 · 2026-12-01 (1.0 — 2026-11-30)
Mualliflar — ekspertlar jamoasi: Olim-1 (muammo va foydalanuvchi tadqiqoti), Olim-2 (xavfsizlik va operatsion jarayonlar), Dasturchi-1 (offline, iPhone, Android), Dasturchi-2 (server, real vaqt, AI), Ziyoratchi (foydalanuvchilar ovozi), Makka eksperti (Haram, darvozalar, mehmonxonalar), Tanqidchi (zaif joylarni topadi).

> **Holat:** jamoa ikki turda ko'rib chiqdi (18-bo'lim). Tanqidchining 0.9 versiyaga bahosi — C+ («fikrlash B+, amalga oshirish D»). 1.0 versiyada uning barcha 12 e'tirozi va ziyoratchining 5 tuzatishi hal qilindi.
> **Keyingi qadam:** kompaniya qarorlari (17-bo'lim) va Phase 0 sinovlari (13-bo'lim).
> **1.1 da:** egasining so'rovi bilan navigator va internetsiz ko'cha xaritasi qo'shildi (7.1, 9.3). Phase 0 prototipi barcha rollar bilan tayyor (13).

---

## 0. Qisqacha

**Muammo.** 50 kishilik guruhda ziyoratchilar Masjid al-Haram va Masjid an-Nabaviy atrofida adashadi, mehmonxonasini va xonasini topa olmaydi, arab tilini bilmaydi. Ellik boshi odamlarini soatlab qidiradi.

**Asosiy xulosa.** Haramda adashishni butunlay yo'q qilib bo'lmaydi: darvozalarni politsiya yopadi, erkak va ayollar namozda ajraladi, olomon odamni boshqa tomonga olib ketadi. Shuning uchun maqsad — **topilish vaqtini qisqartirish**: soatlar → 20 daqiqadan kam.

**Markazda — inson.** Odam ko'pincha namozdan keyin adashadi, aynan shu paytda boshliq ham namozda. Shuning uchun har bir yordam so'rovini **24/7 navbatchi markaz** (Toshkentda, o'zbek tilida) qabul qiladi. Bilakuzuk, karta va telefon ekranida **bitta doimiy «ishonch raqami»** yoziladi: u navbatchi, boshliq va ayol yordamchini bir vaqtda jiringlatadi. Ilova va qog'oz shu odamga yetib borishni tezlashtiradi.

**Yechim — uch qatlam, bittasi ishlamasa ikkinchisi ishlaydi:**

| Qatlam | Nima | Nega |
|---|---|---|
| **1. Odamlar va tartib** | Navbatchi markaz + ishonch raqami; bitta qoida **«ТЎХТАНГ. БОСИНГ. КЎРСАТИНГ.»**; ayol yordamchi; o'nboshilar; birinchi Umra — karvon bo'lib; qidiruv tartibi daqiqalar bo'yicha | Odamlarni texnologiya emas, tartib va inson topadi |
| **2. Jismoniy to'plam** | Silikon bilakuzuk (ishonch raqami), pasport xaltachasidagi ID karta, arabcha mehmonxona kartasi, «buni ko'rsating» kartasi, power bank; qizil darajadagilarga — qidiruv tegi | Telefon eng kerakli paytda ishlamaydi: zaryad tugagan, internet yo'q, mehmonxonada qolgan, keksada smartfon yo'q |
| **3. Ilova** | Ziyoratchi uchun bitta ekran (katta kirill matn), **bitta bosishli «АДАШДИМ»** (avval yuboradi, keyin so'raydi; internet bo'lmasa — qo'ng'iroq), offline mehmonxona kartasi, ellik boshi uchun «kim yo'q?», oila boshlig'i rejimi, navbatchi konsoli | Har bir qadamni soniyalarga qisqartiradi va izini saqlaydi |

**Joylashuv.** Haram ichida GPS ishonchsiz. Asosiy vosita — navbatchining ziyoratchi bilan qisqa suhbati: «Нимани кўряпсиз?». Unga darvoza raqami (navbatchi so'raydi) va aniqligi ko'rsatilgan GPS qo'shiladi. Doimiy kuzatuv yo'q.

**Platformalar.** Bitta kod: Android ilova va iPhone uchun «Bosh ekranga qo'shish» orqali o'rnatiladigan web-ilova — ekranlar bir xil. Birinchi kirishda butun «sayohat to'plami» telefonga yuklanadi va keyin **internetsiz ishlaydi**.

**MVP.** Ixcham: ~10 hafta (2 dasturchi), keyin bitta guruhda sinov (pilot) va to'xtash mezonlari (14.2). 0.9 versiyadagi keng hajm 4–6 oy olardi — u V1 ga ko'chirildi.

**Xarajat (halol).** Server va SMS — ~$1 / ziyoratchi. Navbatchi markaz, uskunalar va chop etish bilan birga — taxminan **$8–15 / ziyoratchi / mavsum** (15-bo'lim). Aniq summa kompaniya stavkalari bilan hisoblanadi.

**1.0 da nima o'zgardi (asosiylari):**
1. 24/7 navbatchi markaz va bitta ishonch raqami — tizim markazida.
2. «АДАШДИМ»: bosib turish o'rniga **bitta bosish + 5 soniya sanoq**; hech narsa so'ramaydi; SMS ilovasi yo'q — internet bo'lmasa qo'ng'iroq.
3. Signal **bir vaqtda** hammaga boradi: navbatchi, boshliq, oila, ayollar uchun — ayol yordamchi.
4. «МАЗАМ ЙЎҚ» tugmasi; qizil daraja uchun 20-daqiqada kasalxona tekshiruvi va qidiruv tegi.
5. Birinchi kun uchun: mehmonxona va yo'llar kutubxonasi, jo'nashdan 72 soat oldin tayyorlik tekshiruvi, birinchi Umra — karvon.
6. Boshliq yuki: ikki rejim (uyushgan / erkin vaqt), yo'qlamani o'nboshi qiladi, kunlik 22:00 so'rovi olib tashlandi.
7. Maxfiylik: topuvchi sahifasida rasm va ism yo'q, bir martalik ro'yxatga olish kodlari, yurist — pilotdan oldin.

**Sizdan kerak bo'lgan qarorlar** — 17-bo'limda.

---

## 1. Muammoning ildiz sabablari

| Lahza | Nega adashadi | Nega boshliq topa olmaydi |
|---|---|---|
| Kelish kechasi | Charchab yetib keladi va darhol Umra qiladi; mehmonxonani kunduzi ko'rmagan; Saudiya SIM yo'q | Xonalar faqat ro'yxatdan o'tishda bo'linadi, ro'yxat qog'ozda |
| Haramga birinchi yo'l | Hamma marmar bir xil; soat minorasi har tomondan ko'rinadi — yo'nalish bermaydi | Umumiy uchrashuv joyi kelishilmagan |
| Tavof va sa'y | Aylanish yo'nalishni buzadi; sa'y qarama-qarshi tomonda (Marva) tugaydi | Ehromdagi 50 erkak bir xil ko'rinadi |
| Namoz va olomon | Politsiya darvozalarni va qavatlarni yopadi, odamlarni tomga yoki hovliga yo'naltiradi | **Boshliqning o'zi namozda**, telefonlar ovozsiz; namozdan keyin aloqa tiqilib qoladi |
| Boshqa darvozadan chiqish | 79 o'rniga 89-darvozadan chiqadi, 1 km dan uzun aylanma yo'lda noto'g'ri tomonga yuradi | Oxirgi ko'rilgan joy ma'lum emas |
| Hojatxona va tahorat joyi | Yer ostidagi ko'p zinali bloklar, boshqa tomondan chiqadi | — |
| Do'konlar | Soat minorasi ostidagi savdo markazida bir xil chiqishlar | Kim guruhdan ajraganini hech kim bilmaydi |
| Aravacha | Yollangan aravacha itaruvchisi yuqori qavatga olib chiqadi va boshqa darvozada qoldiradi | Keksa qayerda qolganini aytib bera olmaydi |
| Mehmonxonaga qaytish | Mehmonxona nomini ayta olmaydi; karta lotin yozuvida; haydovchi arabcha yoki urducha gapiradi | — |
| Tibbiy holat | Issiq urishi, qand tushishi — odam «adashgan»ga o'xshaydi | Kasalxona juda kech tekshiriladi |
| Ko'chish kuni va aeroport | O'nlab bir xil oq avtobus; avtobus raqamini bilmaydi; Madinada hammasi yangidan | Sanoq qo'lda, avtobus jadval bo'yicha ketadi |
| Madina | Yangi mehmonxona, yangi darvozalar; Ravza vaqtlari erkak va ayollar uchun alohida | O'sha muammolar takrorlanadi |

**Inson omillari:** qo'rquv (odam yanada uzoqlashadi); uyat («ellik boshini bezovta qilmay», «adashdim» deyishdan or qilish); ayollar begona erkakka murojaat qilmaydi; quyoshda telefon tez o'tiradi; internet yo'q; PIN esdan chiqqan; ko'z xira; olomonda telefon ovozi eshitilmaydi; ko'pchilik faqat kirill o'qiydi va xaritadan foydalanmagan. Boshliq ham namoz o'qiydi, charchagan, 50 kishiga birma-bir qo'ng'iroq qila olmaydi.

**Eng xavfli vaqt — birinchi 24 soat.** Odamlar hali hech narsani o'rganmagan, ehromda (cho'ntaksiz), charchagan, ilovadagi ma'lumot (xona, uchrashuv joyi) hali to'liq emas. Shuning uchun: o'rgatish **Toshkentda yoki aeroportda**, ma'lumot **jo'nashdan oldin** tayyor, birinchi Umra — **karvon bo'lib** (4.6).

---

## 2. Tamoyillar (muhimlik tartibida)

1. **Yordam — bitta bosish.** Avval yuboriladi, keyin (kerak bo'lsa) so'raladi. Inqirozda hech qanday savol, klaviatura yoki ruxsat oynasi yo'q.
2. **Har bir signalni inson qabul qiladi.** Navbatchi markaz 24/7; ilova — shu odamga eng tez yo'l.
3. **Internetsiz va zaryadsiz ham ishlaydi.** Offline birinchi; internet bo'lmasa — oddiy qo'ng'iroq (rouming ovozli aloqasi internetsiz ishlaydi); telefon bo'lmasa — bilakuzuk va karta.
4. **Yozdirmang — ko'rsating.** Telefon tarjimonga aylanadi: katta arabcha va inglizcha karta.
5. **Eslatmang — tanittiring.** Mehmonxona kirish eshigi, avtobus, boshliq va yordamchi yuzining fotosuratlari.
6. **Tinchlantiruvchi til.** «Қўрқманг. Сизни топамиз», hech qachon «Сиз адашдингиз!».
7. **Boshliqqa faqat istisnolarni ko'rsating.** 50 qator emas — «3 kishi yo'qlamada yo'q». Boshliqning ilovadagi vaqti — **kuniga ≤20 daqiqa**.
8. **Joylashuv — faqat yordam so'ralganda.** Doimiy kuzatuv yo'q. Har bir joylashuv **qanchalik eski va qanchalik aniq** ekanini ko'rsatadi.
9. **Oila — bitta birlik, keksa — to'liq a'zo.** Oila boshlig'i hamrohlari nomidan ish ko'radi, lekin keksa hech qachon «qo'shimcha» sifatida ko'rsatilmaydi.
10. **Hurmat va ayollar.** «Kuzatuv» emas — «Hamroh». Ayolning signali birinchi soniyadan ayol yordamchiga boradi. Ayollar rasmi faqat ayollarga va boshliqqa ko'rsatiladi.
11. **Ilova o'zi ovoz chiqarmaydi.** Faqat tebranish va katta yozuv; ovoz faqat bosilganda ijro etiladi (ilova Haramda ekanini bilolmaydi).

**Qilinmaydigan narsalar:** login yoki PIN muddati tugashi; menyu (☰, ⚙); ziyoratchi uchun klaviatura; SOS ichida tizim ruxsat oynasi; ziyoratchini SMS ilovasiga o'tkazish; asosiy yordam sifatida xarita (Haramdagi ko'k nuqta noto'g'ri va yolg'on ishonch beradi); doimiy GPS; Telegram'ga tayanish (internet kerak — faqat nusxa sifatida); ziyoratchiga xavf darajasini ko'rsatish; lotin yoki inglizcha xabarlar ziyoratchiga; 3 soniyada yo'qoladigan xabarlar; «Чиқиш» tugmasi (eshik deb tushuniladi); uy belgisi mehmonxona uchun («Namanganga qaytish» deb tushuniladi); qizil xoch (o'rniga — yarim oy); vahima ekranida ko'p tanlov.

---

## 3. Rollar

| Rol | Kim | Nima qiladi |
|---|---|---|
| **Super admin** | Kompaniya | Mavsum, sayohat, guruhlar, boshliqlar; ro'yxatlarni Excel'dan yuklash; mehmonxona va yo'llar kutubxonasi; tayyorlik paneli (T−72 soat); chop etish eksporti; ro'yxatga olish kodlari |
| **Navbatchi** | Kompaniya markazi, 24/7, smenali; har smenada kamida bitta ayol | Barcha guruhlarning yordam so'rovlarini qabul qiladi, ziyoratchiga qo'ng'iroq qiladi, eng yaqin odamni yuboradi, qidiruv tartibini yuritadi |
| **Ellik boshi (admin)** | Guruh boshlig'i | Faqat o'z ziyoratchilari: rejim, yo'qlama natijasi, «kim yo'q», yordam so'rovlari, uchrashuv joyi e'loni, xona raqamlari, telefonni bloklash, navbatni o'rinbosarga berish |
| **Yuz boshi** | 100+ kishi mas'uli | MVP'da — bir nechta guruhga biriktirilgan boshliq (ularning hammasini ko'radi); umumiy panel — V1 |
| **Ayol yordamchi** | Har guruhda | Ayollarning signallari unga birinchi soniyadan keladi; ayollar qismida qidiradi; o'z guruhi doirasida boshliq huquqlari |
| **O'nboshi** | ~10 kishi (oila / xona bo'yicha) | **Asosiy yo'qlama:** odamlarini yuzma-yuz sanaydi va «10/10» bosadi |
| **Ziyoratchi** | Asosiy foydalanuvchi | Bitta ekran: АДАШДИМ, oila va boshliq (ayollarda — yordamchi), mehmonxonam, uchrashuv joyi |
| **Oila boshlig'i** | Masalan, ota-onasini olib borgan o'g'il | O'z hamrohlarini ko'radi, ular nomidan yordam so'raydi va yo'qlamaga javob beradi |
| **Telefonsiz ziyoratchi** | Smartfoni yo'q ota yoki ona | **To'liq guruh a'zosi** (o'z ID, bilakuzuk va kartasi bilan); tugmali telefon bo'lsa — SMS e'lonlar va tez terish; oila boshlig'i u uchun javob bera oladi |

**Kim nimani ko'radi:**

| Rol | Ko'radi |
|---|---|
| Super admin | Guruhlar bo'yicha sonlar (joyida / kechikmoqda / yo'qolgan). Shaxsiy joylashuv — faqat ochiq hodisa paytida, audit yozuvi bilan |
| Navbatchi | Barcha ochiq hodisalar va ularning ziyoratchi kartasi; hodisa yopilgach — faqat jurnal |
| Ellik / yuz boshi, yordamchi | Faqat o'z ziyoratchilari, faqat sayohat davomida |
| Oila boshlig'i | Faqat o'z hamrohlari, faqat sayohat davomida |
| Boshqa ziyoratchilar | Faqat «Кимдир кўрдими?» e'loni: erkak rasmi — guruhga, **ayol rasmi — faqat ayollarga**; topilgach o'chadi |
| Topuvchi (begona odam) | Faqat «o'zbek tilida gapiradi», ziyoratchi ID va qo'ng'iroq tugmasi — rasm va ism yo'q |

**Login.** O'z-o'zidan ro'yxatdan o'tish yo'q. Kompaniyaning **ro'yxatga olish punktida** ilova o'rnatiladi, keyin **o'rnatilgan ilova ichida** bir martalik kod skanerlanadi (yoki 8 belgisi kiritiladi). Kod birinchi skanerlagan telefonga bog'lanadi va qayta ishlamaydi. U ziyoratchi kartasida emas, alohida varaqada beriladi, shuning uchun bilakuzukdagi topuvchi QR bilan adashtirilmaydi. Parol yo'q, sayohat tugaguncha chiqib ketmaydi. Telefon yo'qolsa: boshliq yoki navbatchi bir bosishda bloklaydi va yangi kod beradi (4.8).

---

## 4. 1-qatlam: odamlar va tartib

### 4.1. Navbatchi markaz va ishonch raqami

- **Navbatchi markaz:** Toshkentda, 24/7, o'zbek tilida, smenali; har smenada kamida bitta ayol. Toshkent Makkadan 2 soat oldinda — Makkadagi 03:00 Toshkentda 05:00, shuning uchun tungi smena majburiy.
- **Ishonch raqami:** bitta doimiy raqam. Qo'ng'iroq bir vaqtda navbatchi, guruh boshlig'i va ayol yordamchi telefonlarini jiringlatadi; birinchi javob bergan gaplashadi. Bilakuzuk, karta va ekran qulfi rasmida **faqat shu raqam** yoziladi — u o'zgarmaydi, shuning uchun to'plamni Saudiya SIM olinmasdan oldin chop etsa bo'ladi. Raqam turi (Saudiya virtual raqami yoki O'zbekiston raqami, qo'ng'iroq yo'naltirish bilan) Phase 0 da tanlanadi **[?]**.
- **Hodisa egasi:** har bir signal bir vaqtda navbatchi, boshliq, oila boshlig'i va (ziyoratchi ayol bo'lsa) ayol yordamchiga boradi. Birinchi «Кетяпман» bosgan odam hodisa egasi bo'ladi, qolganlar «Жасур кетяпти» ni ko'radi. Hech kim bosmaguncha hodisa navbatchiniki.
- **Navbatchi skripti:**
  1. Ziyoratchiga qo'ng'iroq: «Қўрқманг, мен Ҳикмат Травелдан. Сизни топамиз.»
  2. «Нимани кўряпсиз?» — Каъба, соат минораси, дарвоза рақами, кўча.
  3. «Четга ўтиб, шу ерда туринг.»
  4. Eng yaqin odamni yuborish va ziyoratchi bilan aloqada qolish.
  5. Kerak bo'lsa, telefonni yonidagi politsiya yoki ayol xodimga berishni so'rash. Arabcha gapirish uchun Saudiyadagi agent qo'shiladi.
- **Namoz vaqtida:** boshliq javob bermasa, bu xato hisoblanmaydi. Hodisani navbatchi va yordamchi ushlab turadi, kuchaytirish taymeri navbatchida.

### 4.2. Ziyoratchiga o'rgatiladigan yagona qoida

> **«ТЎХТАНГ. БОСИНГ. КЎРСАТИНГ.»**
> **Тўхтанг** — четга ўтиб, шу ерда туринг. Қидириб юрманг.
> **Босинг** — қизил тугмани босинг. Сизга қўнғироқ қилишади.
> **Кўрсатинг** — телефон бўлмаса, билакузук ва картани полиция ёки аёл ходимга кўрсатинг.
> Сизни топамиз.

Nega «turing»: bir joyda turgan odam ikki harakatlanuvchi odamdan ancha tez topiladi. Keksalar qavatlar va bir tomonlama oqimlarda yo'nalishni yo'qotadi. «Четга ўтиб» — oqim o'rtasida to'xtash xavfli.
Faqat mustaqil (yashil daraja) ziyoratchilar navbatchi aytsa uchrashuv joyiga o'zi boradi. Telefon o'chgan va 60 daqiqadan oshgan bo'lsa yoki Xuftondan keyin — mehmonxona kartasini politsiya yoki xodimga ko'rsatadi; taksiga faqat ularning yordamida chiqadi.

### 4.3. Xavf darajasi (ichki — ziyoratchiga hech qachon ko'rsatilmaydi)
- **Yashil:** mustaqil, smartfondan foydalanadi.
- **Sariq:** 65+, telefonni yaxshi bilmaydi, birinchi marta chet elda **yoki telefoni yo'q** (telefon yo'qligining o'zi qizil emas). Doim juft bilan.
- **Qizil:** xotira muammosi, nogironlar aravachasi, og'ir qand yoki yurak kasalligi. Hech qachon yolg'iz emas, nomlangan hamrohi bor. **Qidiruv tegi** (rozilik bilan, 5-bo'lim). Qidiruvda kasalxona **20-daqiqada** tekshiriladi.
- **Yoz mavsumida** (issiq) kasalxona tekshiruvi hamma uchun 20-daqiqada.

### 4.4. Guruh tuzilmasi
- Ellik boshi + **ayol yordamchi** + 5 o'nboshi (~10 kishidan, oila va xona bo'yicha).
- Juftlar **bir jinsdan** — aralash juftlar darvozada ajraladi.
- **Navbatni berish:** boshliq uxlaganda yoki band bo'lganda bir bosishda yordamchi yoki o'rinbosarga beradi; navbatchi har doim zaxirada.

### 4.5. Ikki rejim
| Rejim | Qachon | Nima bo'ladi |
|---|---|---|
| **Uyushgan harakat** | Birinchi Umra, avtobus, ziyoratlar, ko'chish kuni, aeroport | O'nboshilar yo'qlamasi; boshliq faqat kamchilikni ko'radi |
| **Erkin vaqt** | Qolgan vaqt (namozlar, o'zi Haramga borish) | Yo'qlama yo'q; faqat yordam so'rovi va kelishilgan uchrashuv joyi |

### 4.6. Jarayon vaqt bo'yicha

**Jo'nashdan oldin (kompaniya):**
- **Ma'lumot (minimal):** rasm (ro'mol bilan); ism lotin, kirill va arab yozuvida; telefonlar; juft va oila bog'lanishlari; O'zbekistondagi yaqin odam; xavf darajasi; tibbiy belgilar (alohida rozilik bilan).
- **Ro'yxatga olish punkti:** 2 o'rgatilgan xodim, chek-list bo'yicha, maqsad — bitta telefonga ≤6 daqiqa (Phase 0 da o'lchanadi). Viloyatdagi ziyoratchilar uchun ikki yo'l: oila boshlig'i uyda 2 daqiqalik o'zbekcha video bo'yicha sozlaydi yoki aeroportdagi punktda sozlanadi.
- **Telefon chek-listi:**
  - ilova o'rnatildi va kod bilan kirildi;
  - barcha ruxsatlar shu yerda berildi: qo'ng'iroq, joylashuv, kamera, bildirishnoma;
  - Android'da batareya tejash rejimidan chiqarildi;
  - «✓ Тайёр — интернетсиз ҳам ишлайди» ko'rinadi;
  - ekran qulfi fon rasmi qo'yildi;
  - telefonning favqulodda ma'lumotiga (iPhone — Medical ID, Android — Emergency information) ishonch raqami yozildi;
  - ishonch raqami kontaktlarga saqlandi, tugmali telefonda «1» tez terishiga qo'yildi;
  - sinov signali yuborildi va navbatchi qo'ng'iroq qildi.
- **Brifing** (60 daqiqa) + **10 daqiqalik keksalar mashqi** (4.9).
- **T−72 soat tayyorlik tekshiruvi** — barcha shartlar bajarilmaguncha guruh jo'namaydi:
  - Makka va Madina mehmonxonalari kutubxonada tasdiqlangan;
  - «darvoza → mehmonxona» yo'llari 30 kundan eski emas;
  - uchrashuv joylari kiritilgan;
  - xona ro'yxati bor yoki uni kiritish rejasi tayyor;
  - boshliq qurilmasi tayyor, ishonch raqami sinovdan o'tgan;
  - telefonlar «Тайёр», to'plam chop etilgan.
- **Toshkent aeroportida mashq:** har bir ziyoratchi «АДАШДИМ»ni bir marta bosadi va navbatchining qo'ng'irog'iga javob beradi.

**Kelganda (1-kun):**
- **Birinchi Umra — karvon bo'lib:** erkin harakat yo'q, boshliq va yordamchi oldinda va orqada, o'nboshilar sanaydi. Ilovaga tayanilmaydi.
- **Xona raqamlari 2 soat ichida** ilovaga kiritiladi. Ikki yo'l bor: kompaniya mehmonxonaning xona ro'yxatini yuklaydi yoki boshliq bitta ekranda kiritadi. Ro'yxat suratini yuborish ham mumkin — uni navbatchi kiritadi.
- Keksalar (60+) **hammasi birga** Haramdagi bepul rasmiy ID bilakuzukka ro'yxatdan o'tkaziladi (8.4); boshliq ham taqadi.

**2-kun (dam olgandan keyin):** guruh birga «mehmonxona → darvoza → uchrashuv joyi» yo'lini yuradi, 3 ta mo'ljalda to'xtaydi; uchrashuv joyida guruh surati olinadi.

**Har kuni:**
- **Ertalab** (2 daqiqa, qabulxonada) bugungi reja va har namoz uchun uchrashuv joyi aytiladi: *«Асрдан кейин учрашамиз: 79-дарвоза.»*
- **Yo'qlama faqat uyushgan harakatda** o'tkaziladi. O'nboshi yuzma-yuz sanaydi va «10/10» bosadi. Har bir odam alohida belgilanadi, telefonsizlar ham.
- **Kechki tekshiruv** (Xuftondan keyin): ziyoratchilarga push yuborilmaydi. O'nboshi xonalar bo'yicha belgilaydi.
- **Namozdan keyin:** ichkarida 10–15 daqiqa kutiladi (chiqish tiqilinchi kamaysin), keyin uchrashuv joyiga boriladi. Uchrashuv joyi 30 daqiqa ushlab turiladi.
- **Kechasi:** telefonlar va power banklar zaryadga qo'yiladi.

**Ko'chish kuni (Makka → Madina) va aeroport:** uyushgan rejim. Har bir ziyoratchi ekranida avtobus kartasi bo'ladi: old oyna surati, raqami, haydovchi telefoni, o'rni. Madina to'plami oldindan yuklangan bo'ladi. Madinada 1- va 2-kun Makkadagi kabi o'tadi.

### 4.7. Adashganda — qidiruv tartibi

T0 — quyidagilardan birinchisi: «АДАШДИМ» bosildi; ishonch raqamiga qo'ng'iroq bo'ldi; yo'qlamada yo'q va aloqaga chiqmaydi; jufti yoki oilasi xabar berdi.

| Vaqt | Navbatchi | Boshliq / yordamchi / oila |
|---|---|---|
| **0–2 daq** | Signal hammaga bir vaqtda ketadi. Navbatchi ziyoratchiga qo'ng'iroq qiladi: tinchlantiradi, «Нимани кўряпсиз?», «Четга ўтиб, шу ерда туринг» | Eng yaqin odam «Кетяпман» bosadi; ayol bo'lsa — yordamchi |
| **2–10 daq** | Ziyoratchi bilan aloqada qoladi; telefonda politsiya yoki xodim bilan gaplashadi (arabcha — Saudiyadagi agent orqali) | Hodisa egasi yo'lda; **guruh joyidan qimirlamaydi** |
| **10–20 daq** | Qidiruv rejasini yuritadi | Juft-juft ko'ngillilar oxirgi yo'lni qayta yuradi. «Кимдир кўрдими?»: erkak rasmi — guruhga, ayol rasmi — faqat ayollarga |
| **20 daq** | **Qizil daraja va yozda hamma:** kasalxona va tibbiy punktlarni tekshiradi (937 orqali) | Boshliq arabcha varaqa bilan **Adashganlar bo'limiga** boradi; yordamchi guruhni mehmonxonaga olib ketadi |
| **20–60 daq** | Mehmonxona qabulxonasi, Saudiyadagi agent, yaqindagi boshqa HIKMAT boshliqlari | Qabulxona kuzatadi |
| **60+ daq** | Politsiya (911), Saudiya Umra operatori orqali rasmiy xabar, barcha kasalxonalar. ~6 soatda yoki tunda — O'zbekistonning Jiddadagi bosh konsulligi. O'zbekistondagi oilaga **faqat kompaniya** xabar beradi | Qabulxonada tungi navbat |
| **Yopish** | «Топилди» — rasm hamma telefonlardan o'chadi; navbatchi jurnalga qayd qiladi | Qisqa tahlil — ixtiyoriy; kerak bo'lsa xavf darajasi oshiriladi |

**Tibbiy holat («МАЗАМ ЙЎҚ»):** hodisa darhol tibbiy hisoblanadi. Navbatchi 911/937 ga qo'ng'iroq qiladi va eng yaqin odamni yuboradi; ziyoratchi ekranida atrofdagilarga ko'rsatish uchun arabcha «أحتاج إلى إسعاف» chiqadi.

### 4.8. Telefon yo'qolsa
1. Boshliq yoki navbatchi telefonni bloklaydi — kirish darhol to'xtaydi.
2. Ziyoratchi bilakuzuk va karta bilan qoladi. Oila boshlig'i bo'lsa, u ziyoratchi uchun javob beradi.
3. Yangi telefon yoki ijara telefoniga yangi bir martalik kod beriladi.

### 4.9. Keksalar uchun 10 daqiqalik mashq (oila boshlig'i bilan)
| Daqiqa | Nima |
|---|---|
| 0–2 | Nega muhim: qisqa haqiqiy voqea; boshliq va ayol yordamchi yuzini ko'rsatadi |
| 2–4 | Bilakuzukni taqish va kartani pasport xaltachasiga solish: *«Бу ҳар доим сизда бўлсин.»* |
| 4–7 | Keksa o'z telefonida «АДАШДИМ»ni bosadi — **navbatchi qo'ng'iroq qiladi**, u javob beradi. Ishonch shu yerda paydo bo'ladi |
| 7–9 | Rolli o'yin: *«Адашиб қолсангиз, нима қиласиз?»* — u uch so'zni aytadi va kartani «politsiyachi»ga ko'rsatadi |
| 9–10 | Qaytarib aytish; oila boshlig'i imzo qo'yadi; telefon orqasiga rasmli eslatma stikeri |

Mashq aeroportda va kelgan kuni yana takrorlanadi. **Qabul mezoni:** 64 yoshli, ko'zoynaksiz ziyoratchi mashqni yolg'iz bajaradi.

---

## 5. 2-qatlam: jismoniy to'plam

Arabcha matnlar **erkak va ayol uchun alohida** yoziladi (masalan, تائهًا / تائهةً). Barcha arabcha matnlarni ona tili arab bo'lgan odam tekshiradi.

| Buyum | Mazmuni |
|---|---|
| **Ziyoratchi bilakuzugi** (silikon, suv o'tkazmaydigan; bolalarnikiga emas, kattalar uchun ko'rinishda; nomi keksalarda sinaladi: «Зиёратчи белгиси» yoki «Ҳожи белгиси») | Katta **ishonch raqami** · `UZBEKISTAN · أوزبكستان` · ziyoratchi ID (`HT-2612-A-017`) · `إذا وجدتني تائهًا فاتصل / If I'm lost, call` (ayollarga: `تائهةً`) · kichik QR (topuvchi sahifasi). **Ism va xona raqami yo'q.** Boshliq va xodimlar birinchi bo'lib taqadi |
| **ID karta** (laminatsiyalangan, ziyoratchi allaqachon taqib yuradigan **pasport xaltachasida**) | Rasm; ism lotin, kirill va arab yozuvida; `يتكلم الأوزبكية فقط` (ayollarga `تتكلم`) / `Speaks Uzbek only`; ishonch raqami; mehmonxona arabcha va inglizcha + telefon; tibbiy qator faqat rozilik bilan |
| **Mehmonxona kartasi** (har shahar uchun, arabcha birinchi, katta harf) | `أرجو إيصالي إلى هذا الفندق — المجموعة تدفع الأجرة عند الوصول` (Iltimos, meni shu mehmonxonaga olib boring — yo'l haqini guruh to'laydi); mehmonxona nomi, manzil, eng yaqin darvoza, telefon, ishonch raqami. Orqasida — qavat va xona (qo'lda) |
| **«Buni ko'rsating» kartasi** | Arabcha (erkak / ayol): `أنا معتمر (معتمرة) من أوزبكستان. لا أتكلم العربية. أرجو الاتصال بهذا الرقم … أو إيصالي إلى مكتب إرشاد التائهين.` Inglizcha xuddi shu. Orqasida: `أحتاج إلى إسعاف` + 911 / 937 |
| **Aravacha itaruvchisi uchun karta** (qizil daraja, aravachada) | `هذا المعتمر (هذه المعتمرة) من مجموعتنا. بعد الانتهاء أرجو إيصاله (إيصالها) إلى: [uchrashuv joyi]` + ishonch raqami |
| **Avtobus kartasi** (ko'chish kuni, ziyoratlar) | Avtobus old oynasi surati, raqami, haydovchi telefoni, o'rin |
| **Uchrashuv xaritasi** (A5, laminatsiyalangan) | Mehmonxona → Haram yo'li, mo'ljallar, darvoza raqamlari, uchrashuv joyi surati; mehmonxona — «oxirgi uchrashuv joyi» |
| **Boshliqning qog'oz ro'yxati** | Rasmlar, ID, juftlar, darajalar, telefonlar — boshliq telefoni o'chsa ham ishlaydi |
| **Telefon uchun** | Ekran qulfi fon rasmi (ishonch raqami, mehmonxona) + telefonning o'z favqulodda ma'lumoti — telefon qulflangan bo'lsa ham ko'rinadi |
| **Qidiruv tegi** (qizil daraja: xotira muammosi yoki telefonsiz; rozilik bilan) | Find My / Find Hub tarmog'idagi teg (~$30), boshliq qurilmasiga ulanadi; dastur yozish shart emas |
| **Boshqa** | 5000 mAh power bank (oilaga + **har bir keksa ayolga alohida**), Saudiya SIM yoki eSIM, guruh rangidagi ro'mol / tasma, xaltachada 50 SAR |

**Tugmali telefon yo'li:** «1» tez terish — ishonch raqami; uchrashuv joyi o'zgarganda qisqa kirill SMS keladi (≤70 belgi, masalan «Учрашув: 79-дарвоза, 16:30»).

**QR topuvchi sahifasi.** Bilakuzukdagi QR'ni har kim (soqchi, boshqa ziyoratchi) o'z telefoni bilan skanerlaydi. Login talab qilinmaydi. Sahifada faqat «Бу зиёратчи ўзбек тилида гапиради / Speaks Uzbek / يتكلم الأوزبكية», ziyoratchi ID, katta **«Ishonch raqamiga qo'ng'iroq»** tugmasi va «Joylashuvni yuborish» tugmasi bo'ladi (joylashuv faqat topuvchi bossa yuboriladi). **Rasm va ism ko'rsatilmaydi** — ayollar va o'g'rilar sababli; ID bo'yicha kimligini navbatchi biladi. Sahifa telefonsiz ziyoratchi uchun ham ishlaydi, chunki **topuvchining interneti ishlatiladi**. Token sayohat tugagach bekor bo'ladi.

---

## 6. 3-qatlam: ilova

### 6.1. Ziyoratchi — bitta ekran

Menyu yo'q, aylantirish yo'q. Qora fonda oq yoki sariq yozuv, katta raqamlar. **Standart yozuv — kirill.** Matn o'lchami: 60+ yoshdagilarga **1,5**, qolganlarga 1,25.

```
┌──────────────────────────────┐
│  ██████  АДАШДИМ  ██████      │  ← to'liq kenglikda qizil, bitta bosish
├──────────────────────────────┤
│ [rasm] ЖАСУР          📞      │  ← oila
│ [rasm] ҲАМИДУЛЛА АКА  📞      │  ← boshliq (ayollarda — ayol yordamchi)
├──────────────────────────────┤
│ [mehmonxona surati]           │
│ МЕҲМОНХОНАМ · Хона 1204       │  → bosilsa: arabcha karta «Таксичига кўрсатинг»
├──────────────────────────────┤
│ [darvoza surati]              │
│ Асрдан кейин учрашамиз:       │
│ 79-дарвоза                    │
└──────────────────────────────┘
```

**«АДАШДИМ» oqimi — avval yuboradi, keyin so'raydi:**
1. **Bitta bosish** → to'liq ekran ochiladi: oila boshlig'ining rasmi (ayolda — ayol yordamchiniki ham), katta yozuv «Хабар 5 сониядан кейин кетади», aylana sanog'i va tebranish. Pastda oddiy o'lchamdagi «Йўқ, адашмадим» tugmasi bo'ladi (≥64 px, lekin ekranning asosiy qismi emas). Hech narsa so'ralmaydi, ruxsat oynasi chiqmaydi.
2. **5 soniyadan keyin yuboriladi** — navbatdan (outbox), bir vaqtda: navbatchi, boshliq, oila boshlig'i va (ayolda) ayol yordamchi. Joylashuv: bitta GPS surati aniqligi bilan, keyin har 60 soniyada; kimdir «Кетяпман» bosgach yoki 30 daqiqadan keyin to'xtaydi.
3. Ekranda: **«Хабар кетди. Четга ўтиб, шу ерда туринг. Ҳозир сизга қўнғироқ қилишади — телефонни қўлда ушланг.»** + ▶ Jasurning oldindan yozilgan ovozi (faqat bosilganda): *«Ойи, қўрқманг. Шу ерда туринг. Сизни топамиз.»*
4. **Internet yo'q bo'lsa** (15 soniyada server tasdig'i kelmasa):
   - Android — ilova ishonch raqamiga **o'zi qo'ng'iroq qiladi** (ruxsat ro'yxatga olishda berilgan).
   - iPhone — butun ekranli «📞 ҚЎНҒИРОҚ ҚИЛИНГ» tugmasi chiqadi. iPhone qo'ng'iroqni tasdiqlashni so'raydi — buni mashqda o'rgatamiz.
   - Rouming ovozli qo'ng'irog'i internetsiz ishlaydi. Signal navbatda qoladi va internet qaytishi bilan yetib boradi.
5. Kimdir «Кетяпман» bossa: **«Ҳамидулла ака сизни топади. Шу ерда туринг.»**; ayolga: **«Дилноза опа келяпти»** + yordamchining rasmi.
6. Shu ekranda ikkita katta tugma bor (bosish ixtiyoriy):
   - **«МАЗАМ ЙЎҚ»** — signal tibbiyga ko'tariladi. To'liq ekranda arabcha `أحتاج إلى إسعاف` va 911 / 937 chiqadi, atrofdagilarga ko'rsatish uchun.
   - **«КЎРСАТИШ»** — «Телефонни полиция ёки аёл ходимга кўрсатинг» yozuvi + arabcha karta (erkak yoki ayol shaklida) + katta ishonch raqami.
7. Faqat yuborilgandan keyin, ixtiyoriy savol: **«Нимани кўряпсиз?»** — 4 ta rasmli katta tugma: Каъба · Соат минораси · Кўча · **БИЛМАЙМАН** (eng kattasi). Darvoza raqamini navbatchi telefonda so'raydi. Yashil darajadagilar xohlasa raqamni o'zi kiritadi.

**Batareya:** ekran faqat SOS ekrani ochiq bo'lsa va «Кетяпман» kelguncha uyg'oq turadi (ko'pi bilan 10 daqiqa). To'liq yorqinlik faqat «КЎРСАТИШ» va «МАЗАМ ЙЎҚ» ekranlarida yoqiladi.

**Boshqa xabarlar:**
- Avtobus vaqti yaqinlashganda (15 daqiqa oldin) ekranning yuqori qismida: **«14:50 — АВТОБУСГА. №3»** + old oyna surati.
- Namozdan oldin (offline namoz jadvali bo'yicha): **«Асрдан кейин учрашамиз: 79-дарвоза»**.
- Boshliqdan e'lon: katta matn (MVP); ovozli e'lon — V1.
- Zaryad kam (faqat Android): «Телефонни зарядкага қўйинг» (u «зарядка»ni biladi, «батарея»ni emas).
- Ziyoratchi rejimida «Янгиланди» belgisi ko'rsatilmaydi; to'plam tayyorligini faqat «✓ Тайёр — интернетсиз ҳам ишлайди» bildiradi.

### 6.2. Oila boshlig'i (Jasur)
- **Hamrohlar ro'yxati:** rasm, holat va oxirgi ma'lumot, masalan «oxirgi marta: 79-darvoza yonida · 14 daqiqa oldin» — **har doim yoshi va aniqligi bilan**.
- **«Намоздан кейин шу ерда учрашамиз»** — joy boshliq oldindan belgilagan **tashqi uchrashuv nuqtalaridan** tanlanadi (ayollar qismida emas) va onasining ekraniga yuboriladi.
- **«Ойим келмади» / «Дадам келмади»** — kelishilgan vaqtdan keyin bitta bosish; signal hammaga bir vaqtda ketadi.
- **«Ёрдамчи опа керак»** — ayol yordamchini darhol chaqiradi.
- Hamrohlari nomidan «АДАШДИМ»; yo'qlamada har bir odam alohida belgilanadi.
- Sozlashda ovozini yozib qo'yadi: *«Ойи, қўрқманг. Шу ерда туринг. Сизни топамиз.»*
- Ota-onaning telefonini video bo'yicha o'zi sozlaydi va **Toshkentda sinaydi:** 200 m uzoqlashadi, onasi tugmani bosadi, navbatchi qo'ng'iroq qiladi, Jasurning telefoni jiringlaydi.

**Signal kimga boradi (hammasi bir vaqtda):**

| Kim | Ziyoratchi erkak | Ziyoratchi ayol |
|---|---|---|
| Navbatchi | Shoshilinch + qo'ng'iroq qiladi | Shoshilinch + qo'ng'iroq qiladi (ayol navbatchi) |
| Oila boshlig'i | Shoshilinch | Shoshilinch |
| Ayol yordamchi | Ma'lumot | **Shoshilinch** |
| Boshliq | Shoshilinch (namozda bo'lsa — navbatchi ushlaydi) | Shoshilinch |

### 6.3. Ellik boshi
Uning asosiy savoli — **«kim yo'q?»**, «hamma qayerda?» emas. Ilovadagi vaqti — **kuniga ≤20 daqiqa** (o'lchanadi).

**Bir qarashda:**
- Yuqorida banner: **«47/50 ✓ · 2 кечикмоқда · 1 ЁРДАМ СЎРАДИ»** va joriy rejim (uyushgan / erkin).
- Istisnolar faqat ikki xil: **yordam so'radi** va **yo'qlamada yo'q**. Eski joylashuv yoki kam zaryadning o'zi istisno emas — ular faqat yo'qlamada yo'q odam qatorida qo'shimcha ma'lumot sifatida ko'rinadi.
- Har bir qatorda: **katta rasm**, ism, belgilar (tibbiy, xotira, aravacha), «oxirgi marta 79-darvoza ±80 m · 12 daq oldin», jufti / oila boshlig'i.
- Ochiq hodisada: taymer, hodisa egasi («Жасур кетяпти») va **keyingi qadam** (4.7), masalan «20 daq — Adashganlar bo'limiga boring».

**Bitta bosish bilan:**
- Ziyoratchi, oila boshlig'i yoki juftiga qo'ng'iroq.
- «Кетяпман» / «Топилди».
- Rejimni almashtirish: **Uyushgan / Erkin**.
- Yo'qlama: o'nboshilar «10/10» bosadi, boshliq faqat kamchilikni ko'radi. Avtobusga chiqishda rasmlarni bosib qo'lda belgilash ham mumkin.
- Uchrashuv joyini e'lon qilish (tayyor shablon): ilovaga + tugmali telefonlarga SMS + Telegram guruhiga nusxa.
- **«Кимдир кўрдими?»** kartasi — Telegram'ga ulashiladi: erkak rasmi umumiy guruhga, ayol rasmi faqat ayollar guruhiga.
- **Arabcha «adashgan odam» varaqasi** — Adashganlar bo'limi yoki politsiyaga ko'rsatish uchun.
- **«Навбатни бериш»** — yordamchi yoki o'rinbosarga.
- **Xona raqamlari** — bitta ekranda tez kiritish.

**Offline:** ro'yxat, rasmlar va arabcha varaqalar boshliq telefonida **shifrlangan** holda saqlanadi. Telefon yo'qolsa — masofadan o'chiriladi.

**Standart boshliq qurilmasi (kompaniya beradi):** Android telefon, Saudiya SIM (internet bilan), «Bezovta qilmang» rejimidan o'tadigan ilova bildirishnomalari, power bank.

### 6.4. Navbatchi konsoli (web)
- Barcha guruhlarning ochiq hodisalari — eng eskisi va tibbiylari yuqorida.
- Ziyoratchi kartasi: rasm, ism, guruh, mehmonxona, oila, belgilar, so'nggi joylashuv (yoshi va aniqligi bilan), «Нимани кўряпсиз?» javobi.
- Bir bosishda qo'ng'iroq: ziyoratchi, boshliq, yordamchi, oila, mehmonxona, Saudiyadagi agent.
- Skript va qidiruv tartibi taymeri (4.7); arabcha varaqa; jurnal.
- Kuchaytirish: 2 daqiqada hech kim «Кетяпман» bosmasa — navbatchi boshliq va yordamchiga qo'ng'iroq qiladi.

### 6.5. Super admin
- Ziyoratchilar va xona ro'yxatlarini Excel / CSV'dan yuklash; guruhlarga bo'lish; boshliqlarni yaratish (yuz boshi — bir nechta guruhga biriktiriladi).
- **Mehmonxona va yo'llar kutubxonasi:** Saudiyadagi agent va oldingi guruhlar yangilaydi; 30 kundan eski yo'l — ogohlantirish.
- **Tayyorlik paneli (T−72 soat):** har bir shart yashil yoki qizil, masalan «38/50 телефон тайёр».
- **Chop etish eksporti:** CSV + QR rasmlari → dizayner shabloni (bilakuzuk, karta, mehmonxona kartasi, ekran qulfi rasmi).
- Bir martalik ro'yxatga olish kodlari; telefonlarni bloklash.

---

## 7. Joylashuv strategiyasi

| Manba | Qachon | Ishonchliligi |
|---|---|---|
| **Navbatchi bilan suhbat** («Нимани кўряпсиз?», darvoza raqami) | Har bir yordam so'rovida | Haram ichida eng ishonchli |
| **«Нимани кўряпсиз?» rasmli javobi** | Yordam so'rovidan keyin, ixtiyoriy | Taxminiy hudud |
| **GPS surati** | Yordam so'rovida: bitta surat, keyin har 60 s, «Кетяпман» gacha; aniqlik doirasi bilan | Ochiq joyda yaxshi, Haram ichida past |
| **QR topuvchi** | Telefonsiz ziyoratchi topilganda | Aniq (topuvchining telefoni) |
| **Qidiruv tegi** | Qizil daraja, rozilik bilan | Odamlar ko'p joyda yaxshi (tarmoq zich) |
| **Yo'qlama / check-in** | Uyushgan harakatda | Aniq (vaqt va joy) |

**Doimiy orqa fon kuzatuvi MVP'da yo'q.** Ziyoratchilar uchun foydasi kam (Haramda noto'g'ri), batareyani tez yeydi, Google Play'dan alohida ruxsat (deklaratsiya va video) talab qiladi. Pilot zarurligini ko'rsatsa, V1 da qaytadan ko'rib chiqiladi (faqat Android, rozilik bilan).

**iPhone cheklovi (halol):** «Bosh ekranga qo'shilgan» web-ilova joylashuvni faqat ochiq turganda oladi. Bizning oqim aynan shunday ishlaydi — SOS ekrani ochiq turadi.

**Qoida:** joylashuv har doim **yoshi va aniqligi** bilan ko'rsatiladi. 2 soatlik nuqtani «hozir shu yerda» deb ko'rsatish boshliq ishonchini bir marta buzadi va u ilovadan voz kechadi.

**Darvozadan mehmonxonagacha yo'l (offline)** — faqat **yashil darajadagilarga** ko'rsatiladi. Sariq va qizil darajadagilarga «turing» qoidasi amal qiladi: ularga yo'l ko'rsatish yurishga undaydi.

### 7.1. Navigator (egasining so'rovi, 2026-12-01)
Egasi «navigatorga o'xshash xarita»ni so'radi. Qo'shildi, lekin xavfsizlik chegaralari bilan.

- **Nima qiladi:**
  - katta o'q (kompas bilan) va masofa, masalan «670 м · 13 дақиқа»;
  - bitta ko'rsatma, masalan «30 м дан кейин чапга бурилинг»;
  - manzil — mehmonxona yoki uchrashuv darvozasi;
  - internetsiz xarita va yo'l chizig'i.
- **Qanday:** yo'l telefonning o'zida, ko'cha tarmog'i bo'yicha hisoblanadi (Dijkstra). Zinapoya va katta ko'chani kesib o'tish keksa uchun «qimmatroq» hisoblanadi, avtomagistral va avtomobil tunnellari chiqarib tashlanadi. Bir chorrahadagi mayda burilishlar bitta ko'rsatmaga birlashtiriladi.
- **Qachon yo'l ko'rsatilmaydi:**
  - joylashuv aniqligi 50 m dan yomon bo'lsa («Жойингиз аниқ эмас»);
  - odam Haram yoki Nabaviy ichida bo'lsa — u yerda GPS ishonchsiz;
  - har ikki holatda «тўхтанг, қизил тугмани босинг» deyiladi.
- **Kimga:**
  - ziyoratchilardan faqat yashil darajadagilarga («ЙЎЛ» tugmasi);
  - boshliq va oila boshlig'i xaritani har doim ko'radi;
  - keksalarga yo'q (7-bo'lim qoidasi).
- **Halol ogohlantirish:** hisoblangan yo'l xaritadan olingan va **tekshirilmagan**. Darvoza yopilishi, politsiya to'sig'i va olomon oqimi xaritada yo'q. Tasdiqlangan suratli yo'l (8.7) ustun turadi.
- **Ma'lumot:** OpenStreetMap (ODbL). Haram atrofidagi maydon ko'cha tarmog'iga ulanmagan, shuning uchun yo'l asosiy tarmoqqa ulanadi. Tarmoq topilmasa va manzil 400 m ichida bo'lsa, ochiq maydonda to'g'ri yo'nalish ko'rsatiladi.

---

## 8. Makka va Madina ma'lumotlari (Makka eksperti)

Belgilar: **[T]** — rasmiy yoki yirik ommaviy axborot manbasi bilan tasdiqlangan · **[K]** — ko'p aytiladi (qo'llanmalar, bron saytlari) · **[?]** — tasdiqlanmadi. Holat: 2026-11-30.

### 8.1. Masjid al-Haram darvozalari
- **Jami 243 ta darvoza; 5 ta asosiy:** Qirol Abdulaziz — **1**, Al-Fath — **45**, Umra — **62**, Qirol Fahd — **79**, Qirol Abdulloh — **100** [T].
- 1, 79 va 100-darvozalarni minoralaridan tanib olish mumkin. Ikkinchi Saudiya kengaytmasiga 92 ta yangi raqam belgisi o'rnatilgan — aynan yo'l topish uchun [T].
- Raqamlar yoritilgan va arabcha hamda inglizcha yozilgan [T]. **Ilova raqamni ikkala shaklda ko'rsatadi: 79 = ٧٩.**
- Sa'y joyidan chiqish: Safo darvozasi (**13**), Payg'ambar darvozasi, Marva darvozasi va Marva ko'priklari [T].
- Qavatlar: yer osti, birinchi, ikkinchi, mezzanin, tom; 428 ta eskalator [T]. Olomon paytida Mataf faqat ehromdagilarga — guruhning boshqa a'zolari boshqa qavatlarga yo'naltiriladi [T].
- **Darvozalarning vazifasi mavsumga qarab o'zgaradi** (kirish / chiqish / faqat favqulodda / faqat ayollar). Masalan, 2024-yil Ramazonida 1-darvoza faqat favqulodda holatlar uchun, 78–80 chiqish edi [T].
- To'rtta rangli zona (atrofdagi ko'chalargacha davom etadi), ustunlarda joy kodlari, 650+ QR kodli rasmiy interaktiv xarita (yopilgan joylarni aylanib o'tish bilan) [T]. Qaysi rang qaysi zonaga tegishli — [?].

**Xulosa:** darvoza raqamining o'zi ishonchli (katta, yoritilgan, doimiy), lekin **uning orqasidagi yo'l ishonchli emas** — darvozalar yopiladi, chiqishlar almashadi, yuqori qavatlardan chiqish boshqa joyga olib boradi, zina raqamlari (masalan, «84-zina») darvoza raqamiga o'xshaydi. Mataf, tom, hojatxona bloklari va savdo markazidan darvoza raqami umuman ko'rinmaydi. Shuning uchun ziyoratchidan raqam talab qilinmaydi — navbatchi suhbatda so'raydi va **darvoza raqami + rang zonasi + katta mo'ljal (soat minorasi)** bilan aniqlaydi.

### 8.2. Masjid an-Nabaviy (Madina)
- Ichki darvozalar [K]: Bob as-Salom **1** (g'arb, Ravzaga an'anaviy kirish), Abu Bakr **2**, ar-Rahma **3**, Umar **16–18**, Qirol Fahd **20–22** (asosiy shimoliy kirish), Usmon **24–26** (ayollar qismiga), Ali **28–30**, Qirol Abdulaziz **33–35**, Bob an-Niso **39** (ayollar), Jabroil **40**, al-Baqi **41** (sharq).
- Jami 100 ta tashqi, ichkilari bilan 229 ta eshik; hovli darvozalari 300-raqamlarda [K].
- **Har bir chiqishning o'z rangi bor** — mehmonxonani topish uchun [T].
- Mehmonxonalar [K]: Markaziya Shimol (Qirol Fahd yo'li) — shimoliy ayollar darvozalariga 3–8 daqiqa; Markaziya Janub — Qibla va Bob as-Salom tomoni.
- **Ravza:** Nusuk orqali band qilinadi, vaqtlar erkak va ayollar uchun alohida [K]. Boshliq har bir ziyoratchining vaqtini kiritadi — ekranda uchrashuv joyi kabi chiqadi.

### 8.3. Makkadagi mehmonxonalar
| Hudud | Piyoda / eng yaqin darvoza | Izoh |
|---|---|---|
| Abraj al-Bayt (soat minorasi) | <5 daq — 1-darvoza [K] | Namoz vaqtida lift navbati 10–15 daq |
| Jabal Umar | 5–10 daq — 79-darvoza [K] | Yengil qiyalik, yopiq yo'laklar |
| Ajyad / Ibrohim Xalil | 8–12 daq [K] | **Tik tepalik** — keksalarga qaytish qiyin |
| Misfala | 10–15 daq [K] | Asosan tekis |
| Kudayy | 1,5–3 km [K] | Avtobus yoki uzoq yurish |
| Aziziya / Shisha | 3–5 km [K] | Guruh avtobuslari namozdan oldingi 90 daqiqada; har tomonga 20–30 daq; namozdan keyin tirbandlik |

Abraj al-Bayt majmuasidagi mehmonxonalar [T]: Fairmont Makkah Clock Royal Tower, Mövenpick Hajar Tower, Pullman Zamzam, Swissôtel Makkah, Swissôtel Al Maqam, Al Marwa Rayhaan, Raffles Makkah Palace. Jabal Umar [K]: Conrad (~300–400 m), Hyatt Regency (~100 m), Hilton Suites (79-darvozaga ~260 m), Jumeirah (~250 m), Marriott (shuttle bilan). Bron saytlaridagi masofalar — to'g'ri chiziq bo'yicha, piyoda yo'l uzunroq.

### 8.4. Rasmiy yordam
- **Haramda:** 2 ta asosiy va 19 ta qo'shimcha mehmonlarga xizmat markazi, 24 soat; adashgan bolalar va keksalarga yordam [T].
- **Bepul rasmiy ID bilakuzuk** — bolalar, keksalar, ko'zi ojizlar va nogironlar uchun [T, 2026-noyabr]. Beriladigan joylar: Qirol Abdulaziz, Qirol Fahd va Ismoil darvozalari; sharqiy hovli (yo'qolgan buyumlar bo'limi yonida, 9-hojatxonalar qarshisida). **Amal: birinchi kuni 60+ yoshdagilarning hammasi birga ro'yxatdan o'tkaziladi, boshliq ham taqadi** — bu bizning bilakuzukni almashtirmaydi, to'ldiradi.
- **Madinada:** asosiy adashgan bolalar bo'limi — Baqi devori yonida, hovlidagi **34C** eshik qarshisida; yana ikkitasi sharqiy va g'arbiy ayollar namozxonalarida [T].
- **Raqamlar:** **911** — Makka va Madinada yagona favqulodda raqam [T]; **937** — Sog'liqni saqlash vazirligi, ko'p tilli, 24/7 [T]; **1966** — ziyoratchilar yo'riqnoma liniyasi [K].
- **Nusuk** ilovasi: ruxsatnomalar QR kod orqali, offline ishlaydi, interaktiv xaritalar [T]. O'zbek tili va adashganlar funksiyasi — [?].

### 8.5. Aloqa va SIM
- STC, Mobily va Zain Haram ichidagi uskunalarni birga ishlatadi; 2026-yil Ramazoniga 5G kengaytirilgan [T]. Masjidlarda bepul Wi-Fi — [?]. **Rejamiz: eng tig'iz paytda internet yo'q deb hisoblaymiz** — shuning uchun internetsiz yo'l oddiy ovozli qo'ng'iroq. Namozdan keyingi tiqilinchda qo'ng'iroq qanchalik o'tishi Phase 0 da o'lchanadi.
- Mehmon SIM: pasport + chegara raqami; Zain «Yaqoot» Absher orqali ro'yxatdan o'tkazadi [T]. Jo'nashdan oldin olingan sayohat eSIM'lari — faqat internet [K].

### 8.6. Ilovaga ta'sir qiladigan Saudiya qoidalari
- **Suratga olish:** 2026 uchun yangi taqiq yo'q [T]; ibodat qilayotganlarni ruxsatsiz suratga olmaslik va oqimni to'smaslik tavsiya etiladi; qo'riqchilar ba'zan suratni o'chirtiradi [K]. → «Darvozani suratga olish» (V1) **faqat belgini** ramkaga oladi, bir necha soniya, doim muqobili bilan.
- **Bayroqlar:** siyosiy va mazhabiy bayroq va shiorlar taqiqlangan [T]; oddiy guruh bayrog'i — [?] → kichik, yozuvsiz, Matafdan tashqarida.
- **Dronlar:** olib kelinmaydi [K].
- **PDPL:** faol qo'llaniladi, joylashuv — maxsus toifa, chet elga uzatish cheklangan [T] → aniq rozilik, minimal ma'lumot, sayohatdan keyin o'chirish.
- **Ruxsatnomalar:** Nusuk ruxsatnomalari amalda bo'lishi shart — jarimalar og'ir.

### 8.7. «Darvoza → mehmonxona» yo'lini yozish usuli
Har bir mehmonxona va har bir «bizning» darvoza uchun bitta yo'l yoziladi: darvoza, qavat, mavsum, tekshirilgan sana va kim tekshirgani; 5–8 qadam, har birida mo'ljal surati; teskari yo'l; «yopiq bo'lsa» muqobili. Yo'llar **kutubxonada** saqlanadi va keyingi guruhlar qayta ishlatadi.
1. Namozdan **keyin**, chiqishlar majburiy bo'lgan paytda, haqiqiy chiqish eshigidan boshlab yuring.
2. Faqat burilish joylarini yozing; mo'ljal bilan (soat minorasi, ko'prik, ko'cha nomi); metr emas — **daqiqa**.
3. Har bir burilishni suratga oling.
4. Ikkinchi odam faqat matn bo'yicha yurib tekshiradi.
5. Sana qo'ying. 30 kundan eski yo'l — qayta tekshiriladi (Saudiyadagi agent yoki boshliq).

Namuna (xayoliy mehmonxona — joyida tekshiriladi):
> **79-дарвоза (Қирол Фаҳд дарвозаси) → «Нур» меҳмонхонаси**
> 1. Дарвозадан ташқарига чиқинг. Катта соатли минора **чап** томонингизда бўлсин.
> 2. Ҳовли бўйлаб тўғри юринг — 3 дақиқа. Ҳеч қаерга бурилманг.
> 3. Кенг кўчага чиқасиз (Иброҳим Халил кўчаси). Ўнгга бурилинг.
> 4. Тепаликка 5 дақиқа юринг. Чап томонда яшил пештоқли бино — «Нур».
> 5. Адашсангиз: **четга ўтиб, шу ерда туринг** ва қизил тугмани босинг.

Arabcha qator (politsiya yoki ko'ngilliga): «أنا تائه (تائهة). فندقي: نور، شارع إبراهيم الخليل. اتصل بهذا الرقم: …»

**Hali tasdiqlanmagan:** rang zonalari xaritasi; 2027 Ramazoni darvoza tayinlovlari; masjidlarda bepul Wi-Fi; Nusuk'da o'zbek tili; bayroqlarga ruxsat; ilovada qaysi so'z ishlatiladi — «дарвоза» yoki «эшик» (Phase 0 da keksalar bilan sinaladi; hozircha «дарвоза»).

---

## 9. Offline va platformalar

### 9.1. Platforma imkoniyatlari (tekshirilgan; ⚠ — qurilmada sinash kerak)
| Imkoniyat | iPhone (bosh ekrandagi web-ilova) | Android (Capacitor ilova) |
|---|---|---|
| Offline ilova | Service worker ✅ | Ilova ichida ✅ |
| Ma'lumot saqlash | Bosh ekrandagi ilovaga katta kvota; **Safari'dan alohida xotira** | Doimiy ✅ |
| Push-xabar | iOS 16.4+, faqat bosh ekranga qo'shilgan bo'lsa, ruxsat berilsa — **MVP'da faqat oila boshliqlari va xodimlar uchun** | ✅ |
| GPS ilova ochiq paytda | ✅ (ruxsat qayta-qayta so'ralishi mumkin ⚠) | ✅ |
| GPS orqa fonda | ❌ | ✅, lekin MVP'da ishlatilmaydi |
| Ilova o'zi qo'ng'iroq qiladi | ❌ (`tel:` — iPhone tasdiq so'raydi) | ✅ (qo'ng'iroq ruxsati bilan; kichik native plagin) |
| Tebranish | ❌ | ✅ |
| Zaryad darajasi | ❌ (boshliq ro'yxatida «—») | ✅ |
| O'zbekcha ovoz sintezi qurilmada | Topilmadi | ⚠ |

**«1:1» nimani anglatadi (halol):** hamma platformada **bir xil ekranlar, oqimlar va ma'lumotlar**, iPhone'ning «faqat ochiq paytda» imkoniyatiga moslab qurilgan. Android'ning qo'shimchalari (navbatni orqa fonda yuborish, o'zi qo'ng'iroq qilish, zaryad darajasi) — ko'rinmas ishonchlilik, alohida funksiya emas. Ilova platforma nomiga emas, **imkoniyatga** qarab ishlaydi; yo'q imkoniyat hamma joyda bir xil ko'rinishga tushadi (zaryad «—», tebranish o'rniga ekranda puls, o'zi qo'ng'iroq o'rniga katta qo'ng'iroq tugmasi).

### 9.2. Offline arxitektura
- **Service worker** (faqat web): ilova qobig'i, xeshlangan fayllar, o'z serverimizdagi shriftlar (kirill), ikonkalar oldindan keshlanadi. API javoblari service worker'da emas — IndexedDB'da.
- **Yangilanish:** yangi versiya o'rnatiladi va kutadi; keyingi sovuq ishga tushishda faollashadi, **SOS kutilayotgan paytda hech qachon**. Ziyoratchi «yangilansinmi?» oynasini ko'rmaydi.
- **IndexedDB:** guruhim, mehmonxona (o'zbek va arab nomi, manzil, kirish surati, xona), kontaktlar va ularning rasmlari, uchrashuv joylari, jadval, avtobus kartasi, darvoza → mehmonxona yo'llari, iboralar (matn + audio), **navbat (outbox)**, o'zimning oxirgi joylashuvlarim.
- **Navbat:** har bir hodisa (SOS, check-in, joylashuv, tasdiq) noyob ID bilan saqlanadi, shuning uchun ikki marta hisoblanmaydi. Qayta urinish oralig'i 2 soniyadan 5 daqiqagacha oshib boradi. Yuborish ilova ochilganda, internet qaytganda va SOS paytida har 15 soniyada bo'ladi. **Hech bir SOS jimgina yo'qolmaydi:** server jurnalida qurilmaning har bir SOS ID'si ko'rinadi.
- **Birinchi kirish** (ro'yxatga olish punktida): «Safarga tayyorlash» ekrani, progress bilan; jami **<10 MB**; har bir fayl qayta o'qib tekshiriladi, faqat keyin katta **«✓ Тайёр — интернетсиз ҳам ишлайди»** chiqadi. Har ishga tushishda qayta tekshiriladi.
- **Ma'lumot yangiligi** faqat boshliq va oila boshlig'iga ko'rsatiladi: «Янгиланди: бугун 14:05».

### 9.3. Xarita
OpenStreetMap'ning umumiy plitkalarini offline yuklab olish **taqiqlangan**. Shuning uchun plitka ishlatilmaydi. Ikki shahar markazining (~3 km) xom OSM ma'lumoti bir marta olinadi (`tools/fetch_osm.mjs`) va ilovaning o'zi uni SVG qilib chizadi.
- **Hajm:** Makka 130 KB, Madina 86 KB.
- **Tarkibi:** ko'chalar, piyoda yo'llari, masjid konturi va darvozalar.
- **Darvozalar ishonchliligi:** rejadagi rasmiy raqam va nomga mos kelganlari «tasdiqlangan» deb belgilanadi (Makka: 1, 79; Madina: 14 ta). Qolganlari «tekshirilmagan» va keksalarga ko'rsatilmaydi.
- **Litsenziya:** ilovada «© OpenStreetMap» yozuvi bor.

Ziyoratchilardan faqat yashil darajadagilar xaritani ko'radi (7.1).

### 9.4. Kirill, matn va ovoz
- **Kirill:** ziyoratchi va oila ekranlaridagi ~120 ta satr **qo'lda** ikki yozuvda yoziladi (kirill — standart, lotin — tanlov), ona tili o'zbek bo'lgan odam tekshiradi. Avtomatik konvertor MVP'da yo'q. Xodimlar ekranlari — lotin. Odam ismlari ikkala yozuvda saqlanadi.
- **Matn o'lchami:** 1 · 1,25 · 1,5 · 1,75; ziyoratchi uchun standart — **60+ yoshda 1,5**, qolganlarga 1,25. Ziyoratchi tugmalari **≥64 px**.
- **Ovoz:** qurilmada o'zbekcha ovoz sintezi yo'q → MVP'da **8 ta asosiy xabar** odam ovozida yozib olinadi + oila boshlig'ining shaxsiy yozuvi; arabcha iboralar — yozib olingan audio + katta arabcha matn. Har bir audio faqat bosilganda ijro etiladi. 30 tagacha yozuv — V1.

### 9.5. Login va o'rnatish
- **Safari'da ochiladigan havola yoki QR ishlatilmaydi:** bosh ekrandagi ilovaning xotirasi Safari'dan alohida — Safari'da kirilgan login o'rnatilgan ilovaga o'tmaydi.
- **Tartib:** ro'yxatga olish punkti (4.6) → ilova o'rnatiladi → **o'rnatilgan ilova ichida** bir martalik kod skanerlanadi yoki kiritiladi → server qurilmaga bog'langan, sayohat + 14 kun amal qiladigan, bekor qilinadigan token beradi → hammasi offline, qayta kirishsiz ishlaydi.
- **Android:** Google Play'da **tashkilot akkaunti** orqali (D-U-N-S raqami kerak). Hozirgi sinov (debug) imzosidagi APK — faqat Phase 0 uchun.
- **Ijara telefoni:** qizil darajadagilar va ro'yxatga olishdan 6 daqiqada o'ta olmaganlar uchun kompaniya oldindan sozlangan arzon Android beradi (~$70, ~6 safarda qayta ishlatiladi).
- Boshliqlar: telefon + PIN, har bir qurilmada. Chiqish va sozlamalar — boshliq PIN'i ortida.

### 9.6. Mavjud kodda tuzatiladiganlar
- `vercel.json`: hozir **GPS va kamera taqiqlangan** (`geolocation=()`, `camera=()`) → `self` ga ruxsat; CSP'ga `worker-src`, `media-src`.
- `index.html`: Telegram SDK bloklovchi va shriftlar tashqaridan → ziyoratchi ilovasi uchun alohida `app.html` (SDK'siz), shriftlar o'z serverimizda.
- `api-repository.js`: faqat Telegram `initData` → token bilan kirish strategiyasi qo'shiladi.
- `app.js` `resource()`: faqat xotirada → IndexedDB'dan darhol chizish, keyin yangilash.
- **Capacitor 6 → 8:** Google Play yangilanishlar uchun API 36 ni talab qiladi (2026-yil 31-avgustdan).
- Android: o'zi qo'ng'iroq qilish uchun kichik native plagin; batareya tejash rejimidan chiqarish ko'rsatmasi (Redmi, Tecno va boshqalar).
- Yangi modullar: `data/store.js`, `data/sync.js`, `data/outbox.js`, `data/trip-pack.js`, `platform/geo.js`, `platform/call.js`, `domain/sos.js`, `screens/pilgrim/*`, `screens/leader/*`, `screens/desk/*`, `sw.js`.
- **Haqiqiy qurilmalarda sinov majburiy:** iOS 17, 18, 26 va arzon Android.

---

## 10. AI — faqat haqiqatan yordam beradigan joyda

**MVP'da AI xavfsizlik yo'lida yo'q.** Adashgan odamni topish yo'li AI'ga bog'liq bo'lmasligi kerak: u internet talab qiladi va xato qilishi mumkin. MVP'dagi «vaziyatni biladigan» xatti-harakat **aniq qoidalar** bilan quriladi:
- namoz vaqtida boshliq javob bermasa — kuchaytirish navbatchida;
- rejimga qarab yo'qlama bor yoki yo'q;
- xavf darajasiga qarab kasalxona tekshiruvi vaqti;
- yoz issig'ida tibbiy tekshiruv barcha uchun 20-daqiqada.

**V1 — AI:**
| Vazifa | Qanday | Internet bo'lmasa |
|---|---|---|
| **«Buni ko'rsating» tarjimon** | O'zbekcha ovoz → matn → oddiy arabcha → katta yozuv + ovoz; teskarisi — katta kirill | Inson tekshirgan iboralar (audio bilan) + mehmonxona kartasi — **bu asos**, AI faqat qo'shimcha |
| **Darvoza raqamini suratdan o'qish** | Siqilgan surat → vision model → raqam (~$0.0005 / surat) | Navbatchi telefonda so'raydi |
| **Savol-javob yordamchisi** | Faqat kompaniya tasdiqlagan maqolalardan javob beradi va manbani ko'rsatadi; bilmasa — «boshliqdan so'rang»; diniy fatvo bermaydi | Keshlangan top-50 savol |
| **Navbatchi va boshliq uchun xulosa** | Hodisa tarixidan qisqa o'zbekcha xulosa; yo'qolganlarni xavf bo'yicha saralash | — |

Narx: ~$0.15 / ziyoratchi / 14 kunlik sayohat; kunlik limit bilan $0.50 gacha. Eng katta noaniqlik — keksalar va sheva bilan gapiradiganlar uchun o'zbekcha nutqni tanish sifati (sinov kerak).

---

## 11. Texnik arxitektura

### 11.1. Server: Supabase (Postgres + Auth + Realtime + RLS)

| | Supabase | Firebase | O'z serverimiz |
|---|---|---|---|
| Offline sinxron | O'zimiz quramiz (outbox + o'zgarishlarni olish) — ma'lumot shaklimiz uchun oson | Eng yaxshi | O'zimiz |
| Guruh bo'yicha cheklov | **Postgres RLS** — bitta joyda, SQL | Faqat denormallashtirilgan hujjatlarda | Qo'lda |
| Narx | Pro $25/oy + ~$5 | O'qish/yozish bo'yicha | VPS $20–40 + ko'p vaqt |
| Bog'lanib qolish | Past (ochiq kod, oddiy Postgres) | Yuqori | Yo'q |

**Tanlov — Supabase Pro.** Region — Makkadan STC, Mobily, Zain va O'zbekiston roumingida bir kunlik sinovdan keyin (standart — Frankfurt). **Zaxira:** xuddi shu sxema o'zimiz joylagan Supabase'da Saudiya yoki O'zbekistondagi data-markazda — agar qonun talab qilsa (masalan, rasmlar biometrik deb topilsa). Ilovada faqat ma'lumot qatlami o'zgaradi.

**n8n + Google Sheets xavfsizlik uchun yaramaydi:** Sheets daqiqasiga 60 so'rov; RLS va real vaqt yo'q. Ular **savdo tizimi** sifatida qoladi.

### 11.2. Ma'lumotlar modeli (asosiy)
- **Odamlar:**
  - kompaniya; foydalanuvchilar (rol); mavsum → sayohat; guruh (ota-guruh bilan);
  - guruh xodimlari: boshliq, yordamchi, o'nboshi, navbatchi;
  - ziyoratchilar: ism kirill / lotin / arab; tug'ilgan yil; jinsi; xavf darajasi (ichki); parvarish belgilari — rozilik bilan; pasport ma'lumoti **saqlanmaydi**;
  - guruh a'zoligi (xona, avtobus o'rni); oila bog'lanishi (boshliq ↔ hamroh, bir xil sayohatda).
- **Kutubxona:**
  - mehmonxona: arabcha nom va manzil, nuqta, kirish surati, telefon, eng yaqin darvoza;
  - darvozalar: masjid, raqam, nom, qavat, nuqta, belgi surati;
  - yo'llar: suratli qadamlar, kim va qachon tekshirgan;
  - uchrashuv nuqtalari (tashqi).
- **Jadval va davomat:** tadbirlar (namoz, yig'ilish, avtobus, ziyorat, Ravza); rejim (uyushgan / erkin); yo'qlamalar (o'nboshi bo'yicha); check-in.
- **Joylashuv:** faqat SOS signallari (aniqlik, manba: GPS / QR topuvchi / «Нимани кўряпсиз?»).
- **Yordam so'rovi (SOS):**
  - holatlar: navbatda (qurilmada) → qabul qilindi → xabar berildi → **egasi tayinlandi** → yo'lda → hal qilindi | soxta signal | bekor qilindi;
  - turi: adashgan / tibbiy; har bir qadam va har bir qo'ng'iroq alohida yozuvda.
- **Xabarlar:** e'lonlar (matn, shablon), SMS yuborilganlar, Telegram nusxalari.
- **Boshqaruv:** qurilmalar (push token, oxirgi ko'rilgan, zaryad, bloklangan, **o'chirish buyrug'i**); bir martalik ro'yxatga olish kodlari (faqat xesh, birinchi qurilmaga bog'lanadi); qidiruv teglari; rozilik yozuvlari; tayyorlik tekshiruvi; audit jurnali.

### 11.3. Ruxsatlar (RLS)
- **Super admin:** o'z kompaniyasi; xodimlar uchun ikki bosqichli tasdiq (MFA).
- **Navbatchi:** barcha ochiq hodisalar va ularning ziyoratchi kartalari.
- **Boshliq va yordamchi:** faqat `o'z guruhlari` va faqat `sayohat tugaguncha`.
- **Ziyoratchi:** faqat o'zi va hamrohlari; faqat yozuv qo'sha oladi (SOS, check-in).
- **Telefon yo'qolsa:** «Bloklash» bosiladi — kirish **darhol** to'xtaydi, keyingi aloqada qurilmadagi ma'lumot o'chiriladi.

### 11.4. Yordam so'rovi zanjiri
1. **Telefon:** so'rov qurilmada navbatga yoziladi (noyob ID bilan) va internet orqali yuboriladi. 15 soniyada tasdiq bo'lmasa — qo'ng'iroq (Android o'zi qiladi; iPhone'da katta tugma).
2. **Server — bir vaqtda:** navbatchi konsoli (real vaqt + ovozli signal), boshliq, ayol yordamchi va oila boshlig'iga yuqori ustuvorlikdagi push.
3. **Kuchaytirish:** 2 daqiqada hech kim «Кетяпман» bosmasa — navbatchi qo'ng'iroq qiladi va boshliq hamda yordamchiga SMS ketadi. 5 daqiqada — Saudiyadagi agent va super admin. Har bir urinish yoziladi.
4. **Telegram — faqat nusxa**, zanjirning hech bir qadami unga bog'liq emas.

**Ishonch raqami (telefoniya)** — Phase 0 da uchta variant solishtiriladi **[?]**:
- (a) Saudiya virtual raqami — mahalliy provayder va hujjatlar kerak;
- (b) O'zbekiston raqami (navbatchi) + bulut telefoniyada «ring group» (navbatchi, boshliq va yordamchi telefonlari bir vaqtda jiringlaydi);
- (c) ikkalasi birga.

Saudiya SIM'idan va O'zbekiston roumingidan qo'ng'iroq narxi va o'tishi o'lchanadi.

**SMS:**
- Boshliq va xodimlarga — lotin (ASCII), masalan: `HIKMAT SOS Muhabbat K. HT-017 21.42250,39.82620 ±40m 21:47`. Kirill bitta SMS'ni 70 belgiga qisqartiradi, boshliq esa lotinni biladi.
- Tugmali telefonlarga — qisqa kirill (≤70 belgi).

Provayderlar: Saudiya raqamlari — Unifonic / Taqnyat (Saudiya hujjatlari kerak) yoki Twilio / Plivo (~$0.13–0.19); O'zbekiston raqamlari — Eskiz (~85 so'm). Roumingdagi SIM'larga yetkazish — dala sinovi kerak.

### 11.5. Mavjud koddan foydalanish
Allaqachon tayyor va qoladi: modulli ilova (`app/src`: core, domain, data, platform, screens, ui), 45+ dizayn tizimi, shrift o'lchami sozlamasi, Vercel, Android APK yig'ish (GitHub Actions), 27 ta test. Qo'shiladi: `SafetyRepository` (to'plamni olish, navbat, SOS, check-in), `LeaderRepository`, `DeskRepository` — Supabase bilan; service worker; yangi ekranlar. Savdo qismi (Telegram bot, katalog) alohida modul bo'lib qoladi.

**Savdo bilan bog'lanish (V1):** sotuv tasdiqlanganda n8n `sayohat ro'yxatini yangilash` funksiyasini chaqiradi (takrorlansa ham bir marta). Yordam so'rovlari **hech qachon** n8n orqali o'tmaydi.

---

## 12. Maxfiylik, rozilik va qonun

- **Yurist — pilotdan oldin** (production'dan oldin emas): pilotda haqiqiy odamlarning joylashuvi va rasmlari ishlatiladi.
- **Rozilik:** alohida — joylashuv, tibbiy, rasm, qidiruv tegi; sotuv shartnomasiga qo'shilmaydi; kirill yozuvida, ovoz chiqarib o'qiladi. Muomalaga layoqatli keksa o'zi rozilik beradi (imzo yoki barmoq izi); oila boshlig'i u uchun rozilik bera olmaydi — faqat uning roziligi bilan «ko'ruvchi» bo'ladi. Istalgan vaqtda qaytarib olish mumkin — unda qog'oz va juft tizimi qoladi.
- **Xotira muammosi bo'lgan odam uchun rozilik** — qonuniy vakil tartibi yurist bilan aniqlanadi.
- **Maqsad cheklovi:** joylashuv faqat sayohat xavfsizligi uchun; **savdo CRM, n8n va Google Sheets'ga hech qachon tushmaydi**.
- **Ma'lumot minimal:** pasport yo'q, faqat tug'ilgan yil, yuzni tanish yo'q, tibbiy — faqat rozilik bilan. Topuvchi sahifasida rasm va ism yo'q.
- **Xavfsizlik:** ro'yxatga olish kodlari bir martalik; boshliq telefonidagi kesh shifrlangan va masofadan o'chiriladi; har bir shaxsiy ma'lumotni ko'rish audit jurnaliga yoziladi.
- **Saqlash muddati (taklif):** SOS joylashuvlari — sayohatdan 30 kun keyin o'chiriladi; ovozli yozuvlar — sayohat tugagach; SOS yozuvlari — 12 oy (90 kundan keyin koordinatalar qo'pollashtiriladi); AI matnlari (V1) — 7 kun; audit — 24 oy.
- **Saudiya PDPL** — yurist tekshiruvi: Umra diniy e'tiqodni ko'rsatadi (maxsus toifa), tibbiy belgilar ham; chet elga uzatish qoidalari; 2026-yil oktabrdagi SDAIA loyihasi Saudiyada saqlashni talab qilishi mumkin.
- **O'zbekiston** — yurist tekshiruvi: 2026-yil martdagi o'zgartirish majburiy lokal saqlashni biometrik, genetik va telekom ma'lumotlariga toraytirgan. Yuz rasmlari biometrik hisoblanadimi — tekshirish kerak; hisoblansa, rasmlar O'zbekistonda saqlanadi (Frankfurt standartiga zid). Germaniya yoki Hindiston ruxsat etilgan 49 davlat ro'yxatidami — tekshirish kerak (D8, KI-03).

---

## 13. Bosqichlar

### Phase 0 — sinovlar va to'xtash mezonlari 1–3 (2–3 hafta)
| Sinov | Kim | Natija |
|---|---|---|
| **Ro'yxatga olish:** 20 real mijoz, 55–75 yosh | Kompaniya + dasturchi | Bitta telefonga vaqt; iPhone 7 kundan keyin hali kirgan holatdami (mezon 1) |
| **Keksalar bilan prototip sinovi** — o'rgatilgandan 48 soat keyin, ko'rsatmasiz | Olim-1 | Mezon 2; tugma nomi: «АДАШДИМ» / «МЕНИ ТОПИНГ» / «ЁРДАМ»; «дарвоза» yoki «эшик»; bilakuzuk nomi |
| **Haram tarmog'i sinovi:** namozdan keyingi chiqishlarda 30 ta SOS, 3 operator + rouming | Saudiyadagi agent | Mezon 3: push, qo'ng'iroq va SMS qanchasi 2 daqiqada yetib boradi |
| **Ishonch raqami** — variantlar (11.4) | Dasturchi-2 | Tanlov, narx, sinov qo'ng'iroqlari |
| **Server javob vaqti** Makkadan | Dasturchi-2 | Region tanlovi |
| **Android:** o'zi qo'ng'iroq qilish, batareya tejash rejimlari, Capacitor 8 | Dasturchi-1 | Ishlaydigan APK |
| **Kompaniya savollari** (17-bo'lim) | Kompaniya | Javoblar va qarorlar |

**Phase 0 prototipi — tayyor (2026-12-01).** Serversiz ishlaydi: o'rniga mashq serveri, namuna ma'lumot va «МАШҚ» belgisi bor. Savdo ilovasiga tegmaydi. Manzil: `/hamroh/`.
- **Ziyoratchi:**
  - bosh ekran — 5 element;
  - «АДАШДИМ» oqimi: sanoq, yuborildi, internetsiz qo'ng'iroq, МАЗАМ ЙЎҚ, КЎРСАТИШ, «Нимани кўряпсиз?»;
  - mehmonxona kartasi va uchrashuv joyi;
  - **«keyingi ish»** — 5-plitka: avtobus kartasi, «Асрга 20 дақиқа қолди», dori («ИЧДИМ ✓»), issiqda «СУВ ИЧИНГ», Ravza (jins bo'yicha), boshliq e'loni;
  - namoz vaqtlari internetsiz (Umm al-Qura usuli, ±2 daqiqa);
  - **tavof va sa'y sanagichi**;
  - **navigator** (7.1);
  - Makka va Madina to'plamlari.
- **Oila boshlig'i:**
  - hamrohlar holati («Дилноза опа келяпти»);
  - «Ойим келмади» / «Дадам келмади»;
  - «Ёрдамчи опа керак»;
  - namozdan keyingi uchrashuv joyi — faqat boshliqning tashqi nuqtalaridan;
  - ovoz yozish — ziyoratchi «АДАШДИМ» bosganda eshitadi;
  - xarita.
- **Boshliq:**
  - uyushgan / erkin rejim;
  - «kim yo'q?» banneri va o'nboshilar yo'qlamasi;
  - yordam so'raganlar va qidiruv tartibining «hozir nima qilish kerak» qadami (4.7);
  - «Кетяпман» / «Топилди»;
  - arabcha «adashgan odam» varaqasi;
  - «Kimdir ko'rdimi?» matni (ayol rasmi faqat ayollarga);
  - e'lon: ilova + SMS ≤70 belgi + Telegram nusxasi;
  - xona raqamlari, xarita, navbatni berish;
  - ilovadagi vaqt hisobi (≤20 daq/kun).
- **Ro'yxatga olish punkti:**
  - 12 qadamli chek-list va sekundomer — 1-mezon (≤6 daqiqa, ≥90%);
  - ruxsatlar shu yerda so'raladi;
  - qulf ekrani rasmi;
  - bilakuzuk va ID karta QR bilan.
- **QR topuvchi sahifasi** (`/hamroh/t/#ID`): rasm va ismsiz, qo'ng'iroq, «joylashuvni yuborish».
- **Sinovchi paneli:**
  - rol, shahar, kun vaqti;
  - sinov GPS joylari va kompas;
  - «internet yo'q»;
  - navbatchi tomonidan «kelyapti» va «topildi»;
  - 2-mezon o'lchovi.
- **Tekshiruv:**
  - 89 avtomatik test;
  - ekranlar iPhone SE o'lchamida skrinshot bilan ko'rib chiqildi;
  - **haqiqiy telefonda hali sinalmagan**;
  - arabcha matnlarni hali ona tili arab bo'lgan odam tekshirmagan.

### MVP — Phase 0 dan keyin (~10 hafta, 2 dasturchi)
| # | Funksiya | Qabul mezoni |
|---|---|---|
| M1 | Offline sayohat to'plami + «✓ Тайёр — интернетсиз ҳам ишлайди» | Samolyot rejimida barcha ziyoratchi ekranlari ishlaydi |
| M2 | «АДАШДИМ»: bitta bosish → 5 s → bir vaqtda yuborish → qo'ng'iroq (internetsiz) → «МАЗАМ ЙЎҚ», «КЎРСАТИШ», «Нимани кўряпсиз?» | **64 yoshli, ko'zoynaksiz ziyoratchi mashqni yolg'iz bajaradi**; internetsiz Android o'zi qo'ng'iroq qiladi; hech bir SOS yo'qolmaydi (jurnal) |
| M3 | Navbatchi konsoli + ishonch raqami + kuchaytirish | Har bir SOS'ni 2 daqiqada inson qabul qiladi (≥90%) |
| M4 | «Кўрсатиш» kartalari (arabcha, erkak va ayol shakli) + mehmonxona kartasi | Ona tili arab bo'lgan odam tekshirgan; keksa kartani 15 s ichida ko'rsatadi (≥80%) |
| M5 | Boshliq: rasmli ro'yxat, rejimlar, o'nboshi yo'qlamasi, «kim yo'q», qo'ng'iroq, «Кетяпман / Топилди», navbatni berish, xona raqamlari, e'lon shablonlari | 50 kishilik yo'qlama <3 daqiqa; boshliq ilovada kuniga ≤20 daqiqa |
| M6 | Oila boshlig'i: hamrohlar, ular nomidan SOS, «Ойим келмади», «Ёрдамчи опа керак», ovoz yozish | Telefonsiz hamroh ham guruhda to'liq a'zo sifatida ko'rinadi |
| M7 | Uchrashuv joyi va jadval: tashqi nuqtalar, namoz jadvali (offline), avtobus kartasi, Ravza vaqti | Ziyoratchi ekranida offline ko'rinadi |
| M8 | Kutubxona (mehmonxona, darvoza, yo'llar — Makka va Madina) + T−72 tayyorlik paneli | Barcha shartlar bajarilmasa — panel qizil |
| M9 | Super admin: import (ziyoratchilar, xonalar), guruhlar, boshliqlar, bir martalik kodlar, chop etish eksporti (CSV + QR) | 50 kishilik guruh 15 daqiqada sozlanadi |
| M10 | QR topuvchi sahifasi (rasm va ismsiz) | Login'siz ishlaydi; joylashuv faqat topuvchi bossa yuboriladi |
| M11 | Tugmali telefon yo'li: SMS e'lonlar (kirill ≤70 belgi), tez terish chek-listi | Telefonsiz va tugmali telefonli ziyoratchi uchrashuv joyini SMS'da oladi |
| M12 | Mashq rejimi | Signal «mashq» deb belgilanadi, navbatchi buni ko'radi |
| M13 | Kirill matnlar (~120, qo'lda) + 8 ovoz yozuvi + matn o'lchami 1,5 (60+) | Ona tili o'zbek bo'lgan odam tekshirgan |
| M14 | Rozilik, audit, saqlash muddati, shifrlangan kesh, masofadan o'chirish, telefon yo'qolsa tartibi | Sayohat tugagach joylashuv avtomatik o'chadi |

**Dasturdan tashqari MVP (kompaniya tayyorlaydi):**
- navbatchi markaz (shtat, smenalar, skript);
- ishonch raqami;
- standart boshliq qurilmasi;
- ro'yxatga olish punkti;
- silikon bilakuzuk va kartalar (dizayner shabloni);
- qizil daraja uchun qidiruv teglari;
- ijara uchun Android telefonlar;
- power banklar;
- ayol yordamchi;
- Saudiyadagi agent (kutubxona va Haram sinovi).

### Pilot
Bitta guruh — va shu mavsumda nazorat guruhi (ilovasiz, odatiy tartib bilan). To'xtash mezonlari 4–5 (14.2) o'lchanadi. Natijalar kompaniyaga hisobot qilinadi — ikkinchi guruh shundan keyin.

### V1 (pilotdan keyin)
- AI: tarjimon, savol-javob, suratdan darvoza, navbatchi uchun xulosa.
- Ovozli e'lonlar; 30 tagacha ovoz yozuvi.
- Yuz boshi paneli.
- Ziyoratchilarga iPhone push.
- Davriy joylashuv (faqat Android, rozilik bilan) — agar pilot zarurligini ko'rsatsa.
- Avtomatik kirill konvertori; ilova ichida PDF generatori.
- «Kim mehmonxonada, kim Haramda» holati.
- Savdo tizimi bilan sinxron.

### V2
- iPhone uchun native ilova.
- Telegram «jonli joylashuv» qo'shimchasi.
- Haram qavatlarini biluvchi yo'llar.
- Nusuk va rasmiy adashganlar markazlari bilan bog'lanish.
- Ilova ichida eSIM sotish.

---

## 14. Muvaffaqiyat ko'rsatkichlari va to'xtash mezonlari

### 14.1. Ko'rsatkichlar (haqiqiy sayohatda o'lchanadi)
| Ko'rsatkich | Maqsad |
|---|---|
| Topilish vaqti (signal → «Топилди») | Mediana ≤20 daq, 90% <45 daq (hozir — soatlar; boshliqlardan so'rab aniqlanadi) |
| SOS'ni inson qabul qilishi (navbatchi yoki hodisa egasi) | ≥90% — 2 daqiqada |
| Yo'qolgan SOS | 0 (har bir navbatdagi SOS server jurnalida) |
| Mehmonxona kartasini 15 s da ko'rsatish | ≥80% (aeroport va 2-kun mashqida) |
| Jo'nashdan oldin «✓ Тайёр» | Telefoni borlarning 100% |
| Bilakuzuk va karta taqilgan (3- va 10-kun, oldindan aytilmagan tekshiruv) | ≥90% |
| 50 kishilik yo'qlama | <3 daqiqa (hozir 10–15 daqiqa) |
| Boshliqning ilovadagi vaqti | ≤20 daq/kun; 10-kuni ham yo'qlama ilovada o'tkaziladi |
| Sayohat davomida login / PIN bo'yicha murojaat | 0 |
| Soxta signallar (2-kundan keyin) | ≤1 / 100 ziyoratchi-kun |
| Boshliq charchoqi (1–5) va qidiruvga ketgan soatlar / kun | Kunlik qisqa so'rov |

### 14.2. To'xtash mezonlari — ikkinchi guruhdan oldin bajarilishi shart
| # | Mezon | Qachon | O'tmasa |
|---|---|---|---|
| 1 | **Ro'yxatga olish:** 20 real mijozning (55–75 yosh) ≥90% i bitta telefonga ≤6 daqiqada «✓ Тайёр» ga yetadi; iPhone ilovasi 7 kundan keyin ham kirgan holatda | Phase 0 | Ijara telefonlari yoki keksalar uchun faqat Android |
| 2 | **O'rgatilgandan 48 soat keyin, ko'rsatmasiz** («siz adashdingiz» stsenariysi): ≥85% i 60 s ichida SOS bosadi, ≥80% i mehmonxona kartasini 15 s ichida ko'rsatadi | Phase 0 | Dizayn qayta ishlanadi (qayta o'rgatish emas) |
| 3 | **Haram tarmog'i:** namozdan keyingi chiqishlarda SOS ≥90% hollarda 2 daqiqada insonga yetadi | Phase 0 | Push <60% bo'lsa — ishonch raqamiga qo'ng'iroq yagona asosiy yo'l bo'ladi |
| 4 | **Pilot va nazorat guruhi:** topilish vaqti mediana ≤20 daq; boshliq ilovada ≤20 daq/kun; 10-kuni ham yo'qlama ilovada; bilakuzuk va karta ≥90% (3- va 10-kun) | Pilot | Muammoli qism qayta loyihalanadi, keyingi guruhga o'tkazilmaydi |
| 5 | **Soxta signallar** ≤1 / 100 ziyoratchi-kun (2-kundan keyin) va **hech bir SOS jimgina yo'qolmaydi** | Pilot | Sanoq va bekor qilish oqimi qayta ishlanadi |

---

## 15. Xarajatlar (1 mavsum: ~4 oy, 2 000 ziyoratchi, 40 boshliq)

| Modda | Taxmin | Izoh |
|---|---|---|
| Supabase Pro + kichik server | ~$30/oy (~$360/yil) | |
| Vercel Pro (Hobby tijorat uchun emas — tekshirish kerak) | $20/oy | |
| Push (Web Push, FCM) | $0 | |
| SMS (kuchaytirish, tugmali telefonlar) | ~$150–400 | Rouming yetkazilishi sinovdan keyin aniqlanadi |
| Ishonch raqami (telefoniya, daqiqalar) | Phase 0 da aniqlanadi | 11.4 variantlari |
| AI (V1) | $300–1 000 | MVP'da yo'q |
| Google Play tashkilot akkaunti | $25 (bir marta) | D-U-N-S raqami kerak |
| **Texnik jami** | **≈ $1,5–2,5 ming / mavsum (~$1 / ziyoratchi)** | |
| **Navbatchi markaz** (24/7, ~4–5 shtat birligi) | Kompaniya ish haqi stavkalari bo'yicha | **Eng katta modda**; kunduzi savdo bo'limi bilan bo'lishish mumkin |
| Ishlab chiqish (Phase 0 + MVP: 2 dasturchi × ~12 hafta) | Bir martalik | |
| Uskunalar | Ijara Android ~$70 (~6 safarda qayta ishlatiladi), qidiruv tegi ~$30 (qizil daraja), power bank, boshliq qurilmasi | Ko'p qismi qayta ishlatiladi |
| Chop etish | Silikon bilakuzuk, kartalar | Har ziyoratchiga |
| **Halol to'liq narx** | **Taxminan $8–15 / ziyoratchi / mavsum** (Tanqidchi bahosi) | Kompaniya stavkalari bilan aniqlanadi |

0.9 versiyadagi «~$1 / ziyoratchi» faqat server xarajatini ko'rsatgan edi.

---

## 16. Asosiy xavflar

| Xavf | Ehtimol | Og'irlik | Choralar |
|---|---|---|---|
| Boshliq namozda yoki uxlab yotganda odam adashadi | Aniq | Yuqori | Navbatchi markaz hodisani ushlaydi; signal parallel; navbatni berish |
| Ishonch raqami texnik jihatdan ishlamaydi yoki qimmat | O'rta | Yuqori | Phase 0 da 3 variant; zaxira — navbatchining O'zbekiston raqami |
| Telefon o'chgan | Yuqori | Yuqori | Power bank (keksa ayollarga alohida), kechki zaryad / bilakuzuk, karta, qidiruv tegi |
| Internet yo'q | Yuqori | Yuqori | Offline ekranlar, ovozli qo'ng'iroq / Saudiya SIM |
| Namozdan keyin aloqa tiqilib qoladi | Yuqori | O'rta | Navbat va qayta urinish, qo'ng'iroq; 10–15 daqiqa kutish qoidasi; Phase 0 tarmoq sinovi |
| Haram ichida GPS noto'g'ri | Yuqori | O'rta | Navbatchi suhbati va darvoza raqami; aniqlik doirasi |
| Ro'yxatga olish juda uzoq yoki iPhone'da login yo'qoladi | Yuqori | Yuqori | Ro'yxatga olish punkti, chek-list, ijara Android; mezon 1 |
| Keksa telefondan foydalana olmaydi yoki vahimaga tushadi | Yuqori | Yuqori | Bitta bosish, savolsiz; qo'ng'iroq; mashq; mezon 2 |
| Er-xotin namozda ajraladi | Yuqori | O'rta | Bir jinsli juftlar, ayol yordamchi, tashqi uchrashuv nuqtalari |
| Boshliq ilovadan voz kechadi (yuk ko'p) | O'rta | Yuqori | Ikki rejim, o'nboshi yo'qlamasi, ≤20 daq/kun o'lchanadi |
| Keksa bilakuzukni taqmaydi (g'ururi) | O'rta | O'rta | Kattalar dizayni, xodimlar ham taqadi, pasport xaltachasidagi karta |
| Tibbiy holat «adashgan» deb hisoblanadi | O'rta | Juda yuqori | «МАЗАМ ЙЎҚ», qizil va yozda 20-daqiqada kasalxona tekshiruvi |
| Soxta signal | O'rta | Past | 5 s sanoq va «Йўқ, адашмадим»; navbatchi qo'ng'irog'i bilan tez yopiladi |
| Telefon mehmonxonada qoldi yoki yo'qoldi | O'rta | Yuqori | Chiqishda «telefon, karta, bilakuzuk»; bloklash va yangi kod (4.8) |
| Joylashuv yoki rasm sizib chiqadi | Past | Yuqori | RLS, audit, shifrlangan kesh, masofadan o'chirish, avtomatik o'chirish |
| Qonun talablari (PDPL, O'zbekiston) | O'rta | Yuqori | Yurist — pilotdan oldin; lokal saqlash zaxira varianti |
| Google Play tekshiruvi kechikadi | O'rta | O'rta | Orqa fon joylashuvi MVP'da yo'q; tashkilot akkaunti; Phase 0 da APK |

---

## 17. Kompaniyaga savollar va qarorlar

**Savollar (MVP chegarasini belgilaydi):**
1. Keyingi guruh qachon jo'naydi va bir vaqtda nechta guruh?
2. Ziyoratchilarning necha foizida smartfon bor? iPhone / Android nisbati? Tugmali telefonlar?
3. Ziyoratchilar qaysi viloyatlardan? Toshkentdagi yig'ilishga hammasi kela oladimi?
4. Saudiya SIM yoki eSIM beriladimi, qachon olinadi? O'zbekiston roumingida qo'ng'iroq va SMS ishlaydimi?
5. Haqiqiy tarix: bir sayohatda nechta odam adashadi, qancha vaqtga, qayerda?
6. Hozirgi amaliyot: nishonlar, ro'mollar, uchrashuv joylari, sanoq qanday?
7. Mehmonxonalar Haramdan qancha uzoqda (Makka va Madina)? Shuttle bormi?
8. Saudiyada mahalliy xodim yoki agent bormi? Boshliqda o'rinbosar bormi? Ayol yordamchi bormi?
9. Kompaniyada 24/7 ishlay oladigan xodimlar bormi (navbatchi markaz uchun)?
10. Xona raqamlari qachon ma'lum bo'ladi va kim kiritadi? Mehmonxona xona ro'yxatini beradimi?
11. Birinchi Umra kelgan kechasi boshliq bilan qilinadimi?
12. Bir ziyoratchiga jismoniy to'plam va uskunalar byudjeti?
13. Google Play tashkilot akkaunti uchun kompaniya hujjatlari (D-U-N-S) bormi?

**Qarorlar:**
| # | Savol | Tavsiya |
|---|---|---|
| H1 | Server | Supabase Pro; region Phase 0 sinovidan keyin |
| H2 | Joylashuv | Faqat yordam so'ralganda; doimiy orqa fon kuzatuvi MVP'da yo'q |
| H3 | **Navbatchi markaz 24/7** | **MVP sharti** — usiz pilot boshlanmaydi |
| H4 | **Ishonch raqami** | Bitta doimiy raqam; turi Phase 0 da |
| H5 | Jismoniy to'plam | Majburiy: silikon bilakuzuk + ID karta (pasport xaltachasida) + mehmonxona kartasi; power bank oilaga va har bir keksa ayolga |
| H6 | Saudiya SIM | Boshliq uchun majburiy (standart qurilma bilan); ziyoratchilarga — paketga kiritish tavsiya etiladi |
| H7 | Ayol yordamchi | Har guruhda majburiy |
| H8 | Qidiruv tegi | Qizil daraja uchun MVP'da (rozilik bilan) |
| H9 | Ijara Android | Qizil daraja va ro'yxatdan o'ta olmaganlar uchun |
| H10 | Android tarqatish | Google Play, tashkilot akkaunti; APK — faqat sinov uchun |
| H11 | Standart yozuv | Kirill — ziyoratchi, oila va bosma materiallar; lotin — xodimlar (avvalgi D7 «doim lotin» qarori ziyoratchi ilovasi uchun bekor qilinadi) |
| H12 | Yurist | **Pilotdan oldin** — Saudiya PDPL va O'zbekiston qonuni |
| H13 | Birinchi Umra | Karvon bo'lib, erkin harakatsiz |

---

## 18. Jamoa muhokamasi

### 18.1. Birinchi tur — qoralamadagi ziddiyatlar (yakuniy qarorlar)

| Masala | Fikrlar | Qaror |
|---|---|---|
| Joylashuv | Olim-1: faqat signal paytida · Olim-2: moslashuvchan davriy · Dasturchi-2: kontekstga qarab jadval | **Faqat yordam so'ralganda** (+ yo'qlama, QR topuvchi, qizil darajaga teg). Davriy kuzatuv — V1, pilot ko'rsatsa |
| «АДАШДИМ» tugmasi | Olim-1: bitta bosish · Olim-2: 3 s bosib turish · Dasturchi-1: 1 s · 0.9: 1,5 s | **Bitta bosish + 5 soniya sanoq** (2-tur, 18.4) |
| SMS | 0.9: ziyoratchi tayyor SMS yuboradi | Ziyoratchi SMS yubormaydi — internetsiz yo'l **qo'ng'iroq**. SMS faqat serverdan: xodimlarga lotin, tugmali telefonlarga qisqa kirill |
| Ziyoratchi ekrani | Ziyoratchi: 5 element · Dasturchi-1: 4 plitka (Иборалар bilan) | **5 element** (SOS, oila, boshliq yoki yordamchi, mehmonxona, uchrashuv); iboralar kartalar ichida |
| Login | Dasturchi-2: QR · Dasturchi-1: Safari'dagi QR iPhone'da ishlamaydi | QR **faqat o'rnatilgan ilova ichida**; kod bir martalik va kartadan alohida |
| Bilakuzuk | Olim-2: o'zimizniki · Makka eksperti: bepul rasmiy bor | **Ikkalasi:** o'zimizniki (ishonch raqami) + 1-kuni rasmiysi |
| Signal kimga | Ziyoratchi: avval oilaga · Dasturchi-2: darhol boshliqqa | **Hammaga bir vaqtda** + navbatchi; ayolda — ayol yordamchiga shoshilinch (2-tur) |
| Telegram | Olim-2: jonli joylashuv · Olim-1: tayanmaslik | Zanjirda Telegram yo'q; e'lonlar va «Кимдир кўрдими?» — nusxa; jonli joylashuv — V2 |
| Standart yozuv | D7: «doim lotin» · Egasi va mutaxassislar: kirill | **Kirill** — ziyoratchi ilovasi va bosma materiallarda |

### 18.2. Ikkinchi tur — Tanqidchi (0.9 bahosi: C+)

| # | E'tiroz | Qanday hal qilindi | Bo'lim |
|---|---|---|---|
| 1 | Boshliq yagona yo'naltiruvchi, lekin odam adashganda u namozda; super admin Toshkentda uxlaydi; bilakuzukdagi boshliq raqami chop etishda noma'lum | 24/7 navbatchi markaz + bitta doimiy ishonch raqami; signal parallel; hodisa egasi | 4.1, 6.4, 11.4 |
| 2 | SOS ma'lumotga qurilgan, keksalar esa ovoz bilan gaplashadi; SMS ilovasi; 1,5 s dan oldin qo'yib yuborsa nima bo'ladi | Bitta bosish + 5 s; avval yuboradi; internetsiz — qo'ng'iroq; navbatchi qo'ng'iroq qiladi; tugma nomi A/B sinovi | 6.1, 13 |
| 3 | 50 telefonni ro'yxatga olish — butun kun; viloyatdagilar; ruxsat oynalari ruscha / inglizcha | Ro'yxatga olish punkti (≤6 daq), chek-list, video, Google Play, ijara Android; SOS ichida ruxsat oynasi yo'q; mezon 1 | 4.6, 9.5, 14.2 |
| 4 | 1-kuni ilova bo'sh — xavf eng yuqori paytda | Kutubxona, T−72 tekshiruvi, birinchi Umra — karvon, xonalar 2 soatda | 4.6, 6.5, 8.7 |
| 5 | «ТЎХТАНГ» qoidasi darvoza raqamini so'rash bilan zid | Raqam so'ralmaydi; «Нимани кўряпсиз?» rasmlari va «БИЛМАЙМАН»; yo'l faqat yashillarga | 6.1, 7 |
| 6 | Tibbiy, demensiya, aravacha holatlari «adashgan» deb ko'riladi | «МАЗАМ ЙЎҚ»; 20-daqiqada kasalxona tekshiruvi; qidiruv tegi MVP'da; aravacha itaruvchisi kartasi | 4.3, 4.7, 5 |
| 7 | Boshliq yuki — 14 kun davomida Haj darajasidagi tartib | Ikki rejim; o'nboshi yo'qlamasi; 22:00 push olib tashlandi; ≤20 daq/kun | 4.5, 4.6, 6.3 |
| 8 | MVP 6–8 haftaga sig'maydi (realda 4–6 oy) | Ixcham MVP ~10 hafta; orqa fon joylashuvi, ovozli e'lonlar, AI, avtomatik kirill, PDF generatori, yuz boshi paneli, ziyoratchilarga iOS push — V1 ga | 13 |
| 9 | Maxfiylik: topuvchi sahifasida rasm, ko'p martalik kodlar, boshliq keshi, rasm biometrikmi, demensiya roziligi | Topuvchi sahifasi rasmsiz; bir martalik kodlar; shifrlangan kesh va masofadan o'chirish; yurist — pilotdan oldin | 5, 12 |
| 10 | Avval oilaga yuborish kechiktiradi | Hammaga bir vaqtda; ayolda — ayol yordamchiga birinchi soniyadan | 6.2 |
| 11 | Abdurahmon aka bilakuzukni taqmaydi; «Жасур билан» izzatiga tegadi | Kattalar uchun silikon bilakuzuk, xodimlar ham taqadi; karta pasport xaltachasida; to'liq a'zo; tugmali telefon yo'li | 3, 5 |
| 12 | Xarajat va batareya kam ko'rsatilgan | Halol $8–15; GPS har 60 s, «Кетяпман» da to'xtaydi; yorqinlik faqat ko'rsatish ekranlarida | 0, 6.1, 15 |

Tanqidchining to'xtash mezonlari 14.2 ga to'liq kiritildi.

### 18.3. Ikkinchi tur — Ziyoratchi (Muhabbat opa, Abdurahmon aka, Jasur, Hamidulla aka nomidan)

| # | E'tiroz | Qanday hal qilindi |
|---|---|---|
| 1 | Avval darvoza raqamini so'rash xato — ayollar qismida, ko'zoynaksiz, u raqamni qidirib yurib ketadi; SMS ilovasi uni chiqarib yuboradi | Avval yuboradi, hech narsa so'ramaydi; klaviatura yo'q; internetsiz — qo'ng'iroq |
| 2 | Ayollar uchun yo'l yo'q — Jasur ham, Hamidulla aka ham ayollar qismiga kira olmaydi | Ayol yordamchiga birinchi soniyadan; uning rasmi va «Дилноза опа келяпти»; arabcha ayol shakli; ayollar rasmi faqat ayollarga; topuvchi sahifasida rasm yo'q |
| 3 | Jasur 3 daqiqa yolg'iz kutmasin; Jasur ham namozda | Parallel signal; «Ёрдамчи опа керак»; Jasurning ovoz yozuvi; uchrashuv joyi boshliqning tashqi nuqtalaridan |
| 4 | Boshliqqa shovqin; namozda kuchaytirish uni «javob bermayapti» deb ko'rsatadi | Eski joylashuv yoki kam zaryadning o'zi istisno emas; namozda — navbatchi; o'nboshi «10/10»; Telegram nusxa; tahlil ixtiyoriy |
| 5 | Abdurahmon akani «telefoni yo'q» deb qizil darajaga qo'yish uni kamsitadi | Telefonsizlik — sariq; xavf darajasi ichki, ko'rsatilmaydi; tugmali telefonga SMS; rasmiy bilakuzuk — butun 60+ guruh bilan birga |

**Boshqa tuzatishlar:**
- 60+ yoshdagilar uchun standart matn o'lchami 1,5.
- Keksa ayollarga alohida power bank.
- Yo'qlama har bir odam uchun alohida belgilanadi.
- Madinadagi Ravza vaqtlari jins bo'yicha.
- Navbatni berish tartibi.
- M2 qabul mezoni: «64 yoshli, ko'zoynaksiz».
- «дарвоза» yoki «эшик» — bitta so'z (Phase 0).

**Kirill matnlar tuzatildi:**
- «Ҳамидулла ака сизни топади»
- «Четга ўтиб, шу ерда туринг. Сизни топамиз.»
- «Ойи, қўрқманг. Шу ерда туринг. Сизни топамиз.»
- «Телефонни полиция ёки аёл ходимга кўрсатинг.»
- «14:50 — АВТОБУСГА. №3»
- «Асрдан кейин учрашамиз: 79-дарвоза»
- «Ойим келмади» / «Дадам келмади»
- «✓ Тайёр — интернетсиз ҳам ишлайди»
- «Адашиб қолсангиз, нима қиласиз?»
- «ТЎХТАНГ» izohi shiorga moslandi.

### 18.4. Jamoa ichidagi tortishuvlar va qaror

| Masala | Tanqidchi | Ziyoratchi | Qaror |
|---|---|---|---|
| Bekor qilish tugmasi | Ulkan «БЕКОР» — soxta signal kam bo'lsin | Kichik «Йўқ, адашмадим» — vahimadagi odam haqiqiy signalni tasodifan bekor qilmasin | **Oddiy o'lchamda (≥64 px), ekranning pastida.** Bekor qilingan haqiqiy signal soxta signaldan ancha qimmatga tushadi; soxta signal esa navbatchi qo'ng'irog'i bilan bir daqiqada yopiladi |
| iPhone keksalar uchun | iPhone web — faqat oila boshliqlari; keksalarga Android | Egasining talabi: iPhone'da ham mukammal | **Ikkalasi ham.** iPhone'da bir xil ekranlar, oqim iPhone cheklovlariga moslangan. Ro'yxatga olishdan o'ta olmaganlarga ijara Android (mezon 1) |
| Ovoz | Haramda ovoz yo'q | Jasurning ovozi tinchlantiradi | Ilova o'zi ovoz chiqarmaydi; Jasurning ovozi ▶ bosilganda |
| Kechki tekshiruv | 22:00 push olib tashlansin | Oila boshlig'i javob bersin | Push yo'q; o'nboshi xonalar bo'yicha belgilaydi |
| Tugma nomi | «МЕНИ ТОПИНГ» — g'ururli erkaklar «адашдим» demaydi | «АДАШДИМ» | Phase 0 da keksalar bilan A/B sinov: «АДАШДИМ» / «МЕНИ ТОПИНГ» / «ЁРДАМ» |
| Navigator (egasi so'radi, 1.1) | Egasi: navigatorga o'xshash xarita · 7-bo'lim: keksaga yo'l ko'rsatish yurishga undaydi | — | **Qo'shildi:** internetsiz xarita, o'q va «chapga/o'ngga» ko'rsatmalari. Ziyoratchilardan faqat yashil darajaga; aniqlik yomon yoki Haram ichida bo'lsa yo'l ko'rsatilmaydi; yo'l «tekshirilmagan» deb belgilanadi (7.1) |
| Ziyoratchi ekrani 5 elementdan oshadimi | Yangi imkoniyatlar (avtobus, dori, suv, Ravza, e'lon, tavof) | — | **Oshmaydi:** 5-plitka «keyingi ish» — eng muhimi bittasi; pastda kichik qator: ТАВОФ (+ ЙЎЛ yashillarga) |
