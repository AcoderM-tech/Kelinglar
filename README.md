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
| `/` | Bosh sahifa: shablonlar, kuylar, narxlar va "Taklifnoma yaratish" konstruktori (jonli ko'rinish + buyurtma) |
| `/i/<slug>` | Taklifnoma (mehmon shu havolani oladi) |
| `/i/<slug>?preview=1` | Darvozasiz, darhol ochilgan ko'rinish (bosh sahifadagi telefonlar uchun) |
| `/i/<slug>?names=Ali\|Vali` | Ismlarni vaqtincha almashtirib ko'rsatadi (sinov uchun) |

Namunalar: `/i/namuna-muhr`, `/i/namuna-uzuk`, `/i/namuna-dasturxon`, `/i/namuna-pushti`, `/i/namuna-beshik`,
`/i/namuna-shahzoda`, `/i/namuna-konfetti`, `/i/namuna-oltin`, `/i/namuna-hilol`, `/i/namuna-bitiruv`.

## Shablonlar (10 ta, har biri boshqa marosim uchun)

| Shablon | Marosim | Ochilishi va o'ziga xos jihati | Kuy |
| --- | --- | --- | --- |
| **Muhr** | Nikoh to'yi | Haqiqiy konvert surati, qopqog'i 3D ko'tariladi; zig'ir qog'oz, oltin folga, varaqlanadigan karta to'plami | Canon in D |
| **Uzuk** | Fotiha | Moda jurnali muqovasi varaqlanadi; sanani oltin qatlamni tirnab ochasiz | Chopin, Nocturne |
| **Dasturxon** | Nahor oshi | Registonda tong otadi; Rishton kosasidagi aylanayotgan osh, adras chiziqlar | Vivaldi, Bahor |
| **Pushti** | Qiz bazmi | VIP pass; suratlarni barmoq bilan surib tashlaysiz, dastur pleylist ko'rinishida | Casa Bossa Nova |
| **Beshik** | Beshik to'y / aqiqa | Kigiz osma o'yinchoq fizik tebranadi, chaqaloq guvohnomasi | Brahms allasi |
| **Shahzoda** | Sunnat to'yi | Saroy eshiklari ochiladi, gumbaz naqshi aylanadi, ochiladigan farmon | Handel |
| **Konfetti** | Tug'ilgan kun | Katta raqam ichida surat, shamlarni bosib o'chirasiz, VIP chiptani yirtasiz | Who Likes to Party |
| **Oltin yillar** | Yubiley | Baxmal albom ochiladi, umr yo'li yillar bo'ylab gorizontal | Devonshire Waltz |
| **Hilol** | Iftorlik | Mehrob orqali kirasiz, fonuslar birin-ketin yonadi, iftorgacha quyosh yo'li | Borodin |
| **Bitiruv** | Bitiruv kechasi | Disko shar nurlari, xrom harflar, bitiruv chiptasini yirtib olasiz | Beethoven, Egmont |

Suratlar — Unsplash (bepul litsenziya), havola orqali yuklanadi. Haqiqiy buyurtmada `cover` va `gallery`
ga mijozning o'z suratlarini qo'yish mumkin.

Musiqalar — `public/music/` (12 ta trek, hammasi ruxsat etilgan: public domain, CC0 yoki CC BY 4.0).
Manbalar va litsenziyalar: `public/music/CREDITS.md`. CC BY treklarda muallif nomi taklifnoma oxirida
avtomatik chiqadi — uni olib tashlamang. Katalog: `src/data/music.js`.

Har bir shablon alohida faylga bo'linadi (lazy loading): mehmon faqat o'z shablonini yuklaydi.

Hammasida: teskari sanoq, xarita, kalendarga qo'shish, "bosib turing" bilan javob + konfetti,
surib ko'riladigan tilak kartalari, musiqa tugmasi, tadbir dasturi.

Animatsiyalar: GSAP (ScrollTrigger, SplitText, DrawSVG — hammasi bepul), Lenis (silliq skroll),
canvas-confetti. Telefon sozlamasida "harakatni kamaytirish" yoqilgan bo'lsa, animatsiyalar o'chadi.

## Taklifnoma yaratish (konstruktor)

Bosh sahifadagi `#yaratish` bo'limi — sinab ko'rish va buyurtma bitta joyda. Foydalanuvchi qadamma-qadam
ma'lumot kiritadi, telefondagi haqiqiy shablon har o'zgarishda jonli qayta quriladi (`postMessage` →
`kelinglar:patch`, qabul qiluvchi: `src/pages/InvitationPage.jsx`). Telefon tahrirlanayotgan bo'limga o'zi suriladi.
Har shablon so'raydigan maydonlar: `src/data/fields.js`. Oxirida buyurtma matni Telegram'ga yuboriladi.
Qoralama brauzerda saqlanadi (sahifa yangilansa yo'qolmaydi).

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
   Ixtiyoriy: `program` (tadbir dasturi), `gallery` (qo'shimcha suratlar), `extra` (yosh, kiyim talabi, umr yo'li...), `cover` (asosiy surat).
5. Musiqa: mp3 ni `public/music/` ga qo'ying, `music: "/music/fayl.mp3"`.
6. `npm run build`, serverga yuklang. Mijozga havola: `https://kelinglar.acoderm.uz/i/<slug>`.

Muhim: hozircha "Kelaman" javoblari va tilaklar faqat mehmonning o'z telefonida saqlanadi
(backend yo'q). Ular egasiga yetib borishi backend va bot qo'shilgandan keyin ishlaydi.
Kodda bu joylar `TODO(backend)` deb belgilangan.

## Yangi shablon qo'shish

1. `src/templates/` ga `Yangi.jsx` va `yangi.css` yozing (mavjud uchtasidan birini asos qiling).
   Tayyor interaktiv qismlar `src/components/fx.jsx` da: `FlipClock`, `Odometer`, `MapCard`,
   `CalendarButton`, `Rsvp` (`HoldButton`), `WishStack`, `Program`, `ScrubText`, `Vinyl`, `useTilt`,
   `useGateState`, `useSmoothScroll`. Ranglar shablondagi `--t-*` o'zgaruvchilaridan olinadi.
2. `src/templates/index.js` dagi ro'yxatga qo'shing (`accent`, `bg`, `ink`, `tags` — bosh sahifa ko'rgazmasi uchun).
3. `invitations.js` ga uning namunasini qo'shing — bosh sahifada o'zi chiqadi.

## Tuzilma

```
src/
  config.js              sayt nomi, admin, narxlar
  data/invitations.js    taklifnomalar (keyin API)
  lib/date.js            sana, Toshkent vaqti, kalendar, xarita havolalari
  components/fx.jsx      interaktiv komponentlar (GSAP)
  styles/                umumiy asos + komponent uslublari
  data/music.js          kuylar katalogi va mualliflik
  templates/             10 ta shablon (har biri .jsx + .css)
  pages/                 bosh sahifa, taklifnoma sahifasi, 404
deploy/nginx.conf
```
