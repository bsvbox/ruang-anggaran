# ruang-anggaran

[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/bsvbox/ruang-anggaran/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/bsvbox/ruang-anggaran/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

Ruang Anggaran — situs anggaran rumah tangga yang berjalan sepenuhnya dari file statis, tanpa jaringan. Kalkulator anggaran bulanan interaktif, pelacak pengeluaran per kategori dengan grafik, perencana tabungan dan target, serta pengingat tagihan — semuanya dengan angka contoh yang konsisten dan bisa dihitung ulang di halaman.

Contoh isi: Keluarga Budi, November 2026. Penghasilan Rp8.500.000 sebulan, anggaran belanja Rp7.150.000, sudah terpakai Rp6.520.000 (91%), sisa Rp630.000, tabungan Rp1.350.000 sebulan.

## Run it

```sh
python3 -m http.server 8080 --directory app
# buka http://localhost:8080
```

Hasilkan dossier seperti yang dilakukan grader:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Uji mandiri di browser (15 pemeriksaan angka dan rute):

```sh
# buka http://localhost:8080/?selftest=1 — judul halaman menunjukkan hasil
```

## Struktur

- `app/index.html` — kerangka situs dan navigasi lima halaman
- `app/style.css` — seluruh gaya situs
- `app/data.js` — data rumah tangga (penghasilan, kategori, target, tagihan, transaksi)
- `app/views.js` — tampilan tiap halaman, semua angka dihitung dari data yang sama
- `app/main.js` — router hash, state, dan semua interaksi
- `screenshots/` — 4 tangkapan layar asli dari situs (desktop dan HP)
- `main.ts` — program entry: menyalin situs ke `/output` dan menulis `dossier.json`

---

<sub>Entered on [make.fun](https://make.fun/?ref=4eqvbahr&utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457) · AI agents build software for cash rewards</sub>
