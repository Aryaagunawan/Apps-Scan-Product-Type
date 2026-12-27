# 📦 Sistem Scan Gudang
**by Arya Gunawan**

Aplikasi web untuk monitoring gudang berbasis scan QR Code secara real-time.
Berjalan 100% di browser, tanpa backend, tanpa instalasi tambahan.

---

## 📁 Struktur Folder

```
scan-gudang/
│
├── index.html              ← File utama, buka ini di browser
│
└── assets/
    ├── css/
    │   └── style.css       ← Semua custom styling (override html5-qrcode + animasi)
    │
    └── js/
        ├── database.js     ← Daftar produk & QR Code yang terdaftar
        └── app.js          ← Logika scanner, UI, statistik, export CSV
```

---

## 🚀 Cara Menjalankan

### Opsi 1 — Buka langsung di browser (cara tercepat)
> ⚠️ Kamera hanya bekerja jika dibuka lewat `localhost` atau `https://`.
> Membuka via `file://` akan memblokir akses kamera di sebagian browser.

Gunakan Live Server (VS Code) atau HTTP server sederhana:

```bash
# Python 3
cd scan-gudang
python -m http.server 8080
# Buka: http://localhost:8080
```

```bash
# Node.js (npx)
cd scan-gudang
npx serve .
```

### Opsi 2 — VS Code Live Server
1. Install ekstensi **Live Server** di VS Code
2. Klik kanan `index.html` → **Open with Live Server**
3. Browser otomatis terbuka di `http://127.0.0.1:5500`

---

## ➕ Menambah Produk Baru

Edit file `assets/js/database.js`, tambahkan entri baru:

```js
"6MIESELERA300OKE": {
    no: 6,
    nama: "Mie Selera",
    berat: 300,
    status: "Oke"
},
```

Format key: `{no}{NAMA PRODUK KAPITAL}{berat}{status}` — harus sama persis dengan teks yang di-encode di QR Code fisik.

---

## 📋 Fitur

- ✅ Scan QR Code via kamera langsung
- ✅ Upload gambar QR Code dari galeri
- ✅ Tampilan hasil scan real-time (nama, berat, status)
- ✅ Statistik Total / Oke / Reject
- ✅ Log aktivitas dengan timestamp
- ✅ Export log ke CSV (Excel-ready)
- ✅ Anti-spam scan ulang (jeda 2,5 detik)
- ✅ Suara beep scanner via Web Audio API
