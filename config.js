/**
 * config.js — Konfigurasi SIPAS
 *
 * ISI HANYA SATU BARIS INI:
 * Paste URL Web App Google Apps Script Anda di bawah.
 *
 * Cara dapat URL:
 *   1. Buka https://script.google.com
 *   2. Buat project baru → tempel isi Code.gs
 *   3. Deploy → New Deployment → Web App
 *      - Execute as  : Me
 *      - Who has access : Anyone
 *   4. Copy URL yang muncul → paste di bawah
 */

const APP_CONFIG = {
  // ⬇️  Ganti dengan URL Web App Anda
  APPS_SCRIPT_URL: "https://script.google.com/macros/s/AKfycbwbNfdrW-J7rJxL9MeyHDItxZoVmtNbkFd3E4sVArIKtbkbW0d8qFunQm_VO7LcedAvjQ/exec",

  // Folder Drive (hanya referensi tampilan, upload diatur di Apps Script)
  DRIVE_FOLDER_URL: "https://drive.google.com/drive/folders/1GdP4NEgd-qiONXiMd1cxEIPBSeSLHeT3",

  // Ukuran maks file (1 MB)
  MAX_FILE_SIZE: 1 * 1024 * 1024,
};
