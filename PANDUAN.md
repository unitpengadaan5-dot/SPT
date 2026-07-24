# 📋 PANDUAN SETUP — SIPAS Upload SPT Tahunan ASN

## ✅ Cara Kerja (Sederhana!)

Aplikasi ini menggunakan **Google Apps Script** sebagai jembatan.
Anda hanya perlu **sekali setup** — setelah itu pegawai cukup buka web dan upload, **tanpa login, tanpa akun Google**.

```
Pegawai ──upload──▶ Web App ──POST──▶ Google Apps Script ──simpan──▶ Google Drive
```

---

## 🚀 Setup (Hanya 5 Langkah)

### Langkah 1 — Buka Google Apps Script

Buka: **https://script.google.com**  
Login menggunakan **akun Google yang memiliki folder Drive** tersebut.

---

### Langkah 2 — Buat Project Baru

1. Klik **"+ New project"**
2. Beri nama project: `SIPAS-SPT-ASN`
3. Hapus semua kode yang ada di editor

---

### Langkah 3 — Tempel Kode `Code.gs`

Salin seluruh isi file **`Code.gs`** yang ada di folder ini, lalu paste ke editor Apps Script.

Klik **💾 Save** (Ctrl+S).

---

### Langkah 4 — Deploy sebagai Web App

1. Klik tombol **"Deploy"** → pilih **"New deployment"**
2. Klik ikon ⚙️ di sebelah "Select type" → pilih **"Web app"**
3. Isi pengaturan:
   - **Description**: `SIPAS SPT ASN v1`
   - **Execute as**: `Me` ← **penting!**
   - **Who has access**: `Anyone` ← **penting!**
4. Klik **"Deploy"**
5. Jika diminta izin, klik **"Authorize access"** → pilih akun Google Anda → klik **"Allow"**
6. **Copy URL** yang muncul (format: `https://script.google.com/macros/s/AKfycb.../exec`)

---

### Langkah 5 — Tempel URL ke `config.js`

Buka file **`config.js`** dan ganti baris ini:

```js
APPS_SCRIPT_URL: "https://script.google.com/macros/s/MASUKKAN_URL_ANDA_DI_SINI/exec",
```

Menjadi URL yang baru saja Anda copy, contoh:

```js
APPS_SCRIPT_URL: "https://script.google.com/macros/s/AKfycbXXXXXXXX/exec",
```

**Simpan file.** Selesai! 🎉

---

## 📂 Struktur File

```
spt-tahunan-asn/
├── index.html    ← Halaman utama
├── style.css     ← Tampilan
├── app.js        ← Logika upload
├── config.js     ← ⚙️ Isi URL di sini
├── Code.gs       ← Script untuk Google Apps Script
└── PANDUAN.md    ← Panduan ini
```

---

## 🌐 Cara Membuka Aplikasi

### Opsi A — Buka langsung (paling mudah)
Double-click `index.html` → buka di browser.

> ⚠️ **Catatan**: Upload ke Apps Script bekerja dari `file://` HANYA jika browser mengizinkan cross-origin request. Disarankan pakai opsi B.

### Opsi B — Localhost (direkomendasikan)

Jika ada Python:
```bash
python -m http.server 8080
```
Lalu buka: `http://localhost:8080`

Jika ada Node.js:
```bash
npx serve .
```

### Opsi C — Upload ke hosting gratis
Upload semua file ke **GitHub Pages**, **Netlify**, atau **Vercel** agar bisa diakses pegawai dari mana saja.

---

## 📁 Penamaan File Otomatis di Drive

File yang diunggah akan diberi nama:
```
SPT_{TAHUN}_NIP{NIP}_{NAMA}.{ext}
```
Contoh: `SPT_2024_NIP199001012015031001_BUDI_SANTOSO.pdf`

---

## ❓ Troubleshooting

| Masalah | Solusi |
|---------|--------|
| "Setup diperlukan" muncul | Isi `APPS_SCRIPT_URL` di `config.js` |
| Upload gagal / error 401 | Pastikan deploy "Execute as: Me" & "Who has access: Anyone" |
| File tidak muncul di Drive | Cek `FOLDER_ID` di `Code.gs` sudah benar |
| Error CORS | Jalankan via localhost atau hosting, bukan `file://` |
| Butuh deploy ulang setelah edit `Code.gs` | Klik Deploy → **"Manage deployments"** → edit → deploy baru |

---

## 🔒 Catatan Keamanan

- Apps Script berjalan dengan **akun Anda**, bukan akun pegawai
- Pegawai **tidak perlu login** Google sama sekali
- URL Apps Script bersifat semi-publik — siapapun yang tahu URL bisa kirim data
- Untuk keamanan tambahan, Anda bisa menambahkan token rahasia di `Code.gs`

---

*SIPAS — Sistem Pelaporan SPT ASN | © 2026*
