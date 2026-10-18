# Kelinglar — elektron taklifnomalar (statik sayt)

Birinchi bosqich: backend va bot yo'q. Taklifnomalar `src/data/invitations.js` faylida turadi,
buyurtmalar Telegram orqali qabul qilinadi. Keyin xuddi shu ma'lumot shakli API'dan keladi,
shablonlarni qayta yozish shart bo'lmaydi.

## Ishga tushirish

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # tayyor sayt dist/ papkasida
npm run preview    # build qilingan saytni tekshirish
```

## Manzillar

| Manzil | Nima |
| --- | --- |
| `/` | Bosh sahifa: marosim bo'yicha filtrlanadigan shablonlar karuseli, kuylar, narxlar va "Taklifnoma yaratish" konstruktori |
| `/dashboard/create` | Kabinetdagi konstruktor; `?checkout=1` — landingdan kelganda to'g'ridan-to'g'ri to'lov qadami |
| `/login` | Kirish sahifasi: email/parol formasi, Telegram va Google tugmalari |
| `/register` | Ro'yxatdan o'tish sahifasi: ism, email, parol va parolni tasdiqlash |
| `/i/<slug>` | Taklifnoma (mehmon shu havolani oladi) |
| `/i/<slug>?preview=1` | Darvozasiz, darhol ochilgan ko'rinish (bosh sahifadagi telefonlar uchun) |
| `/i/<slug>?names=Ali\|Vali` | Ismlarni vaqtincha almashtirib ko'rsatadi (sinov uchun) |
| `/i/<namuna>?d=…` | Konstruktordagi "o'z ma'lumotlarim bilan ko'rish" (ma'lumot havolaning ichida) |
| `/i/<slug>?m=007` | Premium: 7-mehmonga atalgan shaxsiy taklifnoma (murojaatda uning ismi) |

Namunalar: `/i/namuna-muhr`, `/i/namuna-atlas`, `/i/namuna-nafis`, `/i/namuna-oqshom`, `/i/namuna-boston`, `/i/namuna-zarhal`, `/i/namuna-uzuk`, `/i/namuna-dasturxon`, `/i/namuna-pushti`, `/i/namuna-beshik`,
`/i/namuna-shahzoda`, `/i/namuna-konfetti`, `/i/namuna-oltin`, `/i/namuna-hilol`, `/i/namuna-bitiruv`.

Kirish va registratsiya hozircha frontend ko'rinishi: maydonlar tekshiriladi, parolni ko'rsatish/yashirish ishlaydi.
Hisob yaratish, autentifikatsiya, Google/Telegram orqali kirish va parolni tiklash backend bosqichida ulanadi;
hozir tegishli tugmalar xizmat hali ochilmaganini bildiradi. Parollar brauzer xotirasiga saqlanmaydi.

## Shablonlar (15 ta: to'yga 6 ta, qolgan 9 marosimga bittadan)

| Shablon | Marosim | Ochilishi va o'ziga xos jihati | Kuy |
| --- | --- | --- | --- |
| **Muhr** | Nikoh to'yi | Konvert 3D ochiladi; karta to'plami; mum muhrni sindirib sanani ochasiz | Canon in D |
| **Atlas** | Nikoh to'yi | Atlas parda ochiladi; koshinli peshtoq; suzani naqshi o'zi tikiladi; koshinlardan yig'iladigan sana | Handel |
| **Nafis** | Nikoh to'yi | Jurnal muqovasi varaqlanadi; ulkan harflar ichida surat; plyonka tasmasi; kalendarda siyoh bilan belgilangan kun | Chopin |
| **Oqshom** | Nikoh to'yi | Yarim oy to'lin oyga aylanadi; ismlar burjga aylanadi; oy fazalari va astrolyabiya | Schumann |
| **Bo'ston** | Nikoh to'yi | Bog' darvozasi ochiladi; gerbariy kartochkalar ag'dariladi; gulbarglar, ravoqli bog' yo'lagi | Grieg |
| **Zarhal** | Nikoh to'yi | Art Deco eshiklar; quyosh nurlari; shampan minorasi; 3D aylanadigan oltin karta | Canon in D |
| **Uzuk** | Fotiha | Jurnal muqovasi; sanani tirnab ochasiz; "Oq fotiha duosi" sahifasi | Chopin |
| **Dasturxon** | Nahor oshi | Registonda tong otadi; aylanayotgan osh; choynakni bosib choy quyasiz | Vivaldi |
| **Pushti** | Qiz bazmi | VIP pass, kollaj; "Qizlar qoidasi" stikerlari; qotirilgan pleylist | Casa Bossa Nova |
| **Beshik** | Beshik to'y | Osma o'yinchoq tebranadi; chaqaloq kartochkasi; alla musiqiy qutisi | Brahms allasi |
| **Shahzoda** | Sunnat to'yi | Saroy eshiklari; aylanuvchi gumbaz; ochiladigan shohona farmon | Handel |
| **Konfetti** | Tug'ilgan kun | Katta raqam ichida surat; shamlarni o'chirasiz; "Tilaklar bankasi" | Who Likes to Party |
| **Oltin yillar** | Yubiley | Baxmal albom; "Hayot hikmatlari"; "Birinchi qadah" tosti | Devonshire Waltz |
| **Hilol** | Iftorlik | Fonuslar yonadi; iftorgacha quyosh yo'li; avtomat hijriy "Oy taqvimi" | Borodin |
| **Bitiruv** | Bitiruv kechasi | Disko shar, xrom harflar; "Oxirgi sinf surati" polaroidi; yirtiladigan chipta | Beethoven |

Har marosim uchun foydalanuvchi faqat 5–7 ta ma'lumot kiritadi (`src/data/ceremonies.js`): ism(lar), taklif
qiluvchilar, sana, vaqt, joy, manzil/xarita (tug'ilgan kun va yubileyda — yosh). Taklif matni ismlardan avtomat
tuziladi, suratlar va qolgan matnlar shablonda qotirilgan.

Suratlar — Unsplash (bepul litsenziya), havola orqali yuklanadi va shablonda qotirilgan.

Musiqalar — `public/music/` (12 ta trek, hammasi ruxsat etilgan: public domain, CC0 yoki CC BY 4.0).
Manbalar va litsenziyalar: `public/music/CREDITS.md`. CC BY treklarda muallif nomi taklifnoma oxirida
avtomatik chiqadi — uni olib tashlamang. Katalog: `src/data/music.js`.

Har bir shablon alohida faylga bo'linadi (lazy loading): mehmon faqat o'z shablonini yuklaydi.

Hammasida: teskari sanoq, xarita, kalendarga qo'shish, "bosib turing" bilan javob + konfetti,
surib ko'riladigan tilak kartalari (Premium), musiqa tugmasi.

Animatsiyalar: GSAP (ScrollTrigger, SplitText, DrawSVG — hammasi bepul), Lenis (silliq skroll),
canvas-confetti. Telefon sozlamasida "harakatni kamaytirish" yoqilgan bo'lsa, animatsiyalar o'chadi.

## Tariflar

| | Bepul | Premium — 59 900 so'm |
| --- | --- | --- |
| Ma'lumotlar, xarita, sanoq | ✓ | ✓ |
| Musiqa | shablonniki | ro'yxatdan tanlash yoki o'z qo'shig'i |
| "Kelaman" va tilaklar | ko'rinmaydi, saqlanmaydi | saqlanadi, kabinetda |
| Muddat / belgi | 3 kun, "Namuna" belgisi | belgisiz |
| Ro'yxatdan o'tish | shart emas | kerak (to'lov kabinetda) |
| Shaxsiy havola har mehmonga | — | 2 000 so'mdan (ixtiyoriy) |

Narxlar bitta joyda: `src/config.js` (`PRICES`, `GUEST_LINK_PRICE`, `FREE_DAYS`).

## Taklifnoma yaratish (konstruktor)

Landing (`#yaratish`) va dashboard (`/dashboard/create`) bitta mantiqni ishlatadi — `src/builder/useInvitationBuilder.js`
(dizayni har xil). Qadamlar: **Tarif va shablon → Ma'lumotlar → (Premium) Musiqa va mehmonlar → Tayyor/Buyurtma**.

- Bepul: shu joyning o'zida darhol yaratiladi va havola beriladi.
- Premium landingda: ma'lumot saqlanadi → login → `/dashboard/create?checkout=1` — qayta to'ldirmasdan chek yuklanadi.
- Tarif o'zgarsa, yangi tarifda ruxsat yo'q media (yuklangan qo'shiq) avtomat tozalanadi.
- So'rov `src/lib/api.js` orqali ketadi: `VITE_API_URL` berilmagan bo'lsa (hozir), brauzerda saqlanadi (mock),
  berilsa — `POST {API}/api/orders/` (multipart: `payload`, `music`, `receipt`).
- Qoralama brauzerda saqlanadi (matnlar — localStorage, qo'shiq — IndexedDB).

## Tezlik: yengil rejim

iPhone/iPad'dan boshqa sensorli qurilmalarda (`src/main.jsx`) sahifaga `lite` klassi qo'shiladi:
orqa fon xiralashtirish (backdrop-filter), plyonka donadorligi, uchqunlar o'chadi, canvaslar 1x zichlikda chiziladi,
bosh sahifadagi jonli namunalar o'rniga muqova ko'rsatiladi (bosilganda yuklanadi), Lenis sensorli ekranda ishlamaydi.
Sinash: `?lite=1` yoki `?lite=0`.

## Birinchi ishlar

1. `src/config.js` — `adminTelegram` va `adminPhone` ni o'zingiznikiga almashtiring.
   Buyurtma formasi shu Telegram akkauntni ochadi.
2. `npm run build`, `dist/` ni serverga qo'ying (`deploy/nginx.conf` ga qarang).

## Yangi taklifnoma qo'shish (buyurtma kelganda)

1. `src/data/invitations.js` ni oching, namunalardan birini nusxalang.
2. `slug` ni noyob qiling: 8 ta tasodifiy harf (`x7Kp2mQa`) yoki `ism-ism`.
3. Ismlar, sana (`"2026-11-21T18:00"`, Toshkent vaqti), manzil, koordinatalarni yozing.
   Koordinata: Google xaritada joyni bosing, pastda chiqqan `41.2856, 69.2034` ni oling.
4. `demo: false` qiling (aks holda "bu namuna" yozuvi chiqadi).
   Faqat marosim maydonlari (`src/data/ceremonies.js`); suratlar va matn shablonda.
5. Musiqa: mp3 ni `public/music/` ga qo'ying, `music: "/music/fayl.mp3"`.
6. `npm run build`, serverga yuklang. Mijozga havola: `https://kelinglar.acoderm.uz/i/<slug>`.

Muhim: hozircha "Kelaman" javoblari va tilaklar faqat mehmonning o'z telefonida saqlanadi
(backend yo'q). Ular egasiga yetib borishi backend va bot qo'shilgandan keyin ishlaydi.
Kodda bu joylar `TODO(backend)` deb belgilangan.

## Yangi shablon qo'shish

1. `src/templates/` ga `Yangi.jsx` va `yangi.css` yozing (mavjudlaridan birini asos qiling). Shablon faqat
   marosimning qat'iy maydonlarini o'qiydi (`names`, `hosts`, `greeting`, `message`, `datetime`, `venue`, `music`,
   `features`); suratlari o'zida. `features.rsvp/wishes === false` bo'lsa (bepul) javob va tilaklarni ko'rsatmang.
   Tayyor interaktiv qismlar `src/components/fx.jsx` da: `FlipClock`, `Odometer`, `MapCard`,
   `CalendarButton`, `Rsvp` (`HoldButton`), `WishStack`, `Program`, `ScrubText`, `Vinyl`, `useTilt`,
   `useGateState`, `useSmoothScroll`. Ranglar shablondagi `--t-*` o'zgaruvchilaridan olinadi.
2. `src/templates/index.js` dagi ro'yxatga qo'shing: `cer` (marosim — maydonlar va karusel filtri shundan), `accent`, `bg`, `ink`, `tags`, `poster`.
3. `invitations.js` ga uning namunasini qo'shing — bosh sahifada o'zi chiqadi.

## Tuzilma

```
src/
  config.js              sayt nomi, admin, narxlar (2 tarif)
  data/ceremonies.js     marosimlar: so'raladigan maydonlar, avtomat taklif matni, hijriy sana
  data/invitations.js    namuna taklifnomalar (keyin API)
  builder/               konstruktor mantig'i (landing + dashboard)
  lib/api.js             backend so'rovlari (hozircha mock)
  lib/date.js            sana, Toshkent vaqti, kalendar, xarita havolalari
  components/fx.jsx      interaktiv komponentlar (GSAP)
  styles/                umumiy asos + komponent uslublari
  data/music.js          kuylar katalogi va mualliflik
  templates/             15 ta shablon (har biri .jsx + .css)
  pages/                 bosh sahifa, taklifnoma sahifasi, 404
deploy/nginx.conf
```
