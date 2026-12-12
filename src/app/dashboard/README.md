# Dashboard Kopi Sore - Next.js

## Instalasi
1. Ekstrak ZIP.
2. Salin folder `dashboard` ke `src/app/dashboard/`.
3. Salin folder `components/dashboard` ke `src/app/components/dashboard/`.
4. Salin `data/dashboard.js` ke `src/app/data/dashboard.js`.
5. Di file `src/app/dashboard/page.js`, tambahkan import CSS berikut di bagian paling atas:

```js
import "./dashboard.css";
```

6. Jalankan `npm run dev`, lalu buka `http://localhost:3000/dashboard`.

## Catatan
- Dibuat untuk Next.js App Router dan JavaScript.
- Tidak membutuhkan Tailwind CSS atau library chart tambahan.
- Tombol Hari Ini / 7 Hari / Bulan Ini mengganti data KPI, grafik, metode pembayaran, dan menu terlaris.
- Angka dan transaksi adalah data contoh dari HTML sumber, bukan data transaksi live.
- Font dan ikon menggunakan Google Fonts.
