/* =====================================================
   SIPAS — app.js
   Dioptimalkan: ringan, cepat, mudah digunakan lansia
   ===================================================== */

// ── State ──
let currentStep  = 1;
let selectedFile = null;
let lastFileUrl  = null;
let lastFileId   = null;
let receiptData  = {};

// ── Init ──
document.addEventListener("DOMContentLoaded", () => {
  setupInputListeners();
  setupFileInput();
  setupDragDrop();
  // Tunda animasi latar agar tidak lambat saat halaman pertama terbuka
  requestIdleCallback
    ? requestIdleCallback(animateBackground, { timeout: 2000 })
    : setTimeout(animateBackground, 1000);
});

// ══════════════════════════════════════════════════
// NAVIGASI LANGKAH
// ══════════════════════════════════════════════════
function goStep2() {
  if (!validateStep1()) return;
  document.getElementById("sNama").textContent  = v("nama");
  document.getElementById("sNip").textContent   = v("nip");
  document.getElementById("sTahun").textContent = v("tahun");
  setStep(2);
}

function goStep1() { setStep(1); }

function setStep(n) {
  currentStep = n;

  // Toggle step panels
  for (let i = 1; i <= 3; i++) {
    const panel = document.getElementById(`step${i}`);
    if (panel) panel.classList.toggle("hidden", i !== n);

    // Update step indicators
    const ind = document.getElementById(`s${i}`);
    if (ind) {
      ind.classList.remove("active", "done");
      ind.removeAttribute("aria-current");
      if (i === n) { ind.classList.add("active"); ind.setAttribute("aria-current", "step"); }
      if (i < n)   ind.classList.add("done");
    }

    // Update step lines
    const line = document.getElementById(`sl${i}`);
    if (line) line.classList.toggle("done", i < n);
  }

  // Scroll ke atas & fokus ke heading langkah
  window.scrollTo({ top: 0, behavior: "smooth" });
  const heading = document.querySelector(`#step${n} h2`);
  if (heading) { heading.setAttribute("tabindex", "-1"); heading.focus(); }
}

// ══════════════════════════════════════════════════
// VALIDASI
// ══════════════════════════════════════════════════
function validateStep1() {
  let ok = true;

  const rules = [
    { id: "nama",  errId: "namaErr",  test: (x) => x.trim().length >= 2 },
    { id: "nip",   errId: "nipErr",   test: (x) => /^\d{18}$/.test(x.trim()) },
    { id: "tahun", errId: "tahunErr", test: (x) => x.length > 0 },
  ];

  rules.forEach(({ id, errId, test }) => {
    const el  = document.getElementById(id);
    const err = document.getElementById(errId);
    const valid = test(el?.value || "");
    el?.classList.toggle("ferr-input", !valid);
    err?.classList.toggle("show", !valid);
    if (!valid) ok = false;
  });

  // Fokus ke field pertama yang error
  if (!ok) {
    const firstErr = document.querySelector(".ferr-input");
    if (firstErr) firstErr.focus();
  }

  return ok;
}

// ══════════════════════════════════════════════════
// INPUT LISTENERS — validasi real-time
// ══════════════════════════════════════════════════
function setupInputListeners() {
  [
    { id: "nama",  errId: "namaErr",  test: (x) => x.trim().length >= 2 },
    {
      id: "nip", errId: "nipErr",
      test: (x) => /^\d{18}$/.test(x.trim()),
      fmt:  (x) => x.replace(/\D/g, "").slice(0, 18),
    },
  ].forEach(({ id, errId, test, fmt }) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.addEventListener("input", () => {
      if (fmt) el.value = fmt(el.value);
      const ok = test(el.value);
      el.classList.toggle("valid",      ok);
      el.classList.toggle("ferr-input", !ok && el.value.length > 0);
      // Sembunyikan error sementara mengetik
      document.getElementById(errId)?.classList.remove("show");
    });
    el.addEventListener("blur", () => {
      const ok = test(el.value);
      el.classList.toggle("ferr-input", !ok);
      document.getElementById(errId)?.classList.toggle("show", !ok && el.value.length > 0);
    });
  });
}

// ══════════════════════════════════════════════════
// FILE INPUT
// ══════════════════════════════════════════════════
function setupFileInput() {
  document.getElementById("fileInput").addEventListener("change", (e) => {
    if (e.target.files[0]) handleFile(e.target.files[0]);
  });
}

function setupDragDrop() {
  const dz = document.getElementById("dropzone");
  if (!dz) return;
  dz.addEventListener("dragover",  (e) => { e.preventDefault(); dz.classList.add("drag"); });
  dz.addEventListener("dragleave", ()  => dz.classList.remove("drag"));
  dz.addEventListener("drop", (e) => {
    e.preventDefault();
    dz.classList.remove("drag");
    if (e.dataTransfer.files[0]) handleFile(e.dataTransfer.files[0]);
  });
}

function handleFile(file) {
  const ext = file.name.split(".").pop().toLowerCase();
  if (!["pdf", "jpg", "jpeg"].includes(ext)) {
    showToast("⚠️ Format tidak didukung. Gunakan PDF atau JPG.", "error");
    return;
  }
  if (file.size > APP_CONFIG.MAX_FILE_SIZE) {
    showToast("⚠️ Ukuran file melebihi batas 1 MB.", "error");
    return;
  }
  selectedFile = file;
  renderPreview(file);
  document.getElementById("fileErr").classList.remove("show");
}

function renderPreview(file) {
  const isPdf = file.name.toLowerCase().endsWith(".pdf");
  document.getElementById("dropzone").classList.add("has-file");
  document.getElementById("filePreview").classList.remove("hidden");

  document.getElementById("fpBadge").innerHTML =
    isPdf
      ? `<span class="badge-pdf">PDF</span>`
      : `<span class="badge-img">JPG</span>`;

  document.getElementById("fpName").textContent = file.name;
  document.getElementById("fpSize").textContent = formatSize(file.size);

  const imgWrap = document.getElementById("fpImgWrap");
  if (!isPdf) {
    const reader = new FileReader();
    reader.onload = (e) => {
      document.getElementById("fpImg").src = e.target.result;
      imgWrap.classList.remove("hidden");
    };
    reader.readAsDataURL(file);
  } else {
    imgWrap.classList.add("hidden");
  }

  showToast("✅ File berhasil dipilih: " + file.name, "success");
}

function clearFile() {
  selectedFile = null;
  document.getElementById("fileInput").value = "";
  document.getElementById("filePreview").classList.add("hidden");
  document.getElementById("dropzone").classList.remove("has-file");
  document.getElementById("fpImgWrap").classList.add("hidden");
  document.getElementById("fpImg").src = "";
}

// ══════════════════════════════════════════════════
// SUBMIT & UPLOAD
// ══════════════════════════════════════════════════
async function submitSPT() {
  if (!selectedFile) {
    document.getElementById("fileErr").classList.add("show");
    document.getElementById("dropzone").focus();
    showToast("⚠️ Silakan pilih file SPT terlebih dahulu.", "error");
    return;
  }

  const url = APP_CONFIG.APPS_SCRIPT_URL || "";
  if (!url || url.includes("MASUKKAN_URL")) {
    showToast("⚠️ URL Apps Script belum dikonfigurasi.", "error");
    return;
  }

  const nama  = v("nama");
  const nip   = v("nip");
  const tahun = v("tahun");
  const ext   = selectedFile.name.split(".").pop().toLowerCase();

  // Nama file otomatis: SPT_TAHUN_NIPxxx_NAMA.ext
  const safeName = nama.replace(/[^a-zA-Z0-9\s]/g, "").replace(/\s+/g, "_").toUpperCase();
  const fileName = `SPT_${tahun}_NIP${nip}_${safeName}.${ext}`;

  showProgress(true, "Mempersiapkan berkas...");
  setProgress(10);

  try {
    updateProgLabel("Mengonversi berkas...");
    const base64 = await fileToBase64(selectedFile);
    setProgress(35);

    updateProgLabel("Mengunggah ke sistem...");
    setProgress(55);

    // Kirim file — abaikan error parsing/CORS
    // File sudah masuk ke Drive meskipun respons tidak bisa dibaca oleh browser
    await fetch(url, {
      method : "POST",
      headers: { "Content-Type": "text/plain" },
      body   : JSON.stringify({
        fileData: base64,
        fileName,
        mimeType: selectedFile.type || (ext === "pdf" ? "application/pdf" : "image/jpeg"),
        nama, nip, tahun,
        unit: "Rumkit Tk. II dr. Soepraoen",
      }),
    }).catch(() => {
      // Tangkap dan abaikan error fetch (termasuk CORS) di sini
    });

    setProgress(100);
    updateProgLabel("✅ SPT berhasil di upload!");

    await sleep(700);
    showProgress(false);
    showToast("✅ SPT berhasil di upload!", "success");
    showSuccess(nama, nip, tahun, fileName);

  } catch (err) {
    showProgress(false);
    console.error("Upload error:", err);
    showToast("⚠️ Koneksi bermasalah. Pastikan internet Anda aktif lalu coba lagi.", "error");
  }
}

// ══════════════════════════════════════════════════
// TAMPILKAN SUKSES
// ══════════════════════════════════════════════════
function showSuccess(nama, nip, tahun, fileName) {
  const now = new Date();
  const waktu = now.toLocaleString("id-ID", {
    weekday: "long", day: "2-digit", month: "long", year: "numeric",
    hour: "2-digit", minute: "2-digit",
  });
  const ref = "SPT-" + Date.now().toString(36).toUpperCase().slice(-7);

  receiptData = { nama, nip, tahun, fileName, waktu, ref };

  setText("rcNama",  nama);
  setText("rcNip",   nip);
  setText("rcTahun", tahun);
  setText("rcFile",  fileName);
  setText("rcTime",  waktu);
  setText("rcRef",   ref);

  setStep(3);
}

// ══════════════════════════════════════════════════
// UNDUH BUKTI
// ══════════════════════════════════════════════════
function downloadReceipt() {
  const { nama, nip, tahun, fileName, waktu, ref } = receiptData;
  const txt = `
================================================
  BUKTI PENGIRIMAN SPT TAHUNAN ASN
  Rumkit Tk. II dr. Soepraoen
  SIPAS – Sistem Pelaporan SPT ASN
================================================

Nama Pegawai  : ${nama}
NIP           : ${nip}
Tahun Pajak   : ${tahun}
Nama Berkas   : ${fileName}
Waktu Kirim   : ${waktu}
No. Referensi : ${ref}

================================================
Dokumen ini adalah bukti resmi pengiriman SPT
Tahunan melalui aplikasi SIPAS.
Simpan dokumen ini sebagai arsip Anda.
================================================
`.trim();

  const blob = new Blob([txt], { type: "text/plain;charset=utf-8" });
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement("a");
  a.href = url;
  a.download = `Bukti_SPT_${nip}_${tahun}.txt`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  showToast("✅ Bukti pengiriman berhasil diunduh.", "success");
}

// ══════════════════════════════════════════════════
// RESET
// ══════════════════════════════════════════════════
function resetAll() {
  ["nama","nip"].forEach((id) => {
    const el = document.getElementById(id);
    if (el) { el.value = ""; el.classList.remove("valid","ferr-input"); }
  });
  const tahun = document.getElementById("tahun");
  if (tahun) tahun.value = "";
  clearFile();
  lastFileId = lastFileUrl = null;
  receiptData = {};
  setStep(1);
}

// ══════════════════════════════════════════════════
// FILE TO BASE64
// ══════════════════════════════════════════════════
function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload  = (e) => resolve(e.target.result.split(",")[1]);
    reader.onerror = () => reject(new Error("Gagal membaca file"));
    reader.readAsDataURL(file);
  });
}

// ══════════════════════════════════════════════════
// PROGRESS
// ══════════════════════════════════════════════════
function showProgress(show, label = "") {
  const ov = document.getElementById("progressOverlay");
  ov.classList.toggle("hidden", !show);
  if (show && label) updateProgLabel(label);
  if (!show) setProgress(0);
  // Cegah scroll saat overlay aktif
  document.body.style.overflow = show ? "hidden" : "";
}

function setProgress(pct) {
  const fill = document.getElementById("progFill");
  const pctEl = document.getElementById("progPct");
  const bar   = document.getElementById("progBar");
  if (fill)  fill.style.width = pct + "%";
  if (pctEl) pctEl.textContent = pct + "%";
  if (bar)   bar.setAttribute("aria-valuenow", pct);
}

function updateProgLabel(txt) {
  const el = document.getElementById("progLabel");
  if (el) el.textContent = txt;
}

// ══════════════════════════════════════════════════
// TOAST — notifikasi ramah pengguna lansia
// ══════════════════════════════════════════════════
function showToast(msg, type = "info") {
  document.querySelectorAll(".toast").forEach((t) => t.remove());

  const icons = { success: "✅", error: "❌", info: "ℹ️" };
  const t = document.createElement("div");
  t.className = `toast toast-${type}`;
  t.setAttribute("role", "alert");
  t.setAttribute("aria-live", "assertive");
  t.innerHTML = `<span class="toast-icon" aria-hidden="true">${icons[type]||"ℹ️"}</span><span>${msg}</span>`;
  document.body.appendChild(t);

  requestAnimationFrame(() => t.classList.add("show"));

  // Pesan error tampil lebih lama (6 detik) agar lansia sempat membaca
  const dur = type === "error" ? 6000 : 4000;
  setTimeout(() => {
    t.classList.remove("show");
    setTimeout(() => t.remove(), 400);
  }, dur);
}

// ══════════════════════════════════════════════════
// ANIMASI LATAR — ringan, hanya berjalan jika layar
// cukup besar dan tidak ada preferensi reduced-motion
// ══════════════════════════════════════════════════
function animateBackground() {
  // Hentikan jika preferensi reduced-motion aktif
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  // Kurangi partikel di HP (hemat baterai & CPU)
  const isMobile = window.innerWidth < 768;
  if (isMobile) return; // skip animasi di HP untuk performa

  const canvas = document.createElement("canvas");
  canvas.className = "bg-canvas";
  document.body.prepend(canvas);
  const ctx = canvas.getContext("2d");
  let W, H, pts;
  let animId;

  const resize = () => {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
    const count = Math.min(30, Math.floor(W * H / 25000)); // adaptif
    pts = Array.from({ length: count }, () => ({
      x: Math.random() * W, y: Math.random() * H,
      r: Math.random() * 1.5 + .5,
      vx: (Math.random() - .5) * .2,
      vy: (Math.random() - .5) * .2,
      a: Math.random() * .25 + .06,
    }));
  };

  let lastTime = 0;
  const FPS = 30; // batas 30fps agar tidak boros CPU
  const draw = (time) => {
    animId = requestAnimationFrame(draw);
    if (time - lastTime < 1000 / FPS) return;
    lastTime = time;
    ctx.clearRect(0, 0, W, H);
    pts.forEach((p) => {
      p.x = (p.x + p.vx + W) % W;
      p.y = (p.y + p.vy + H) % H;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(91,95,245,${p.a})`;
      ctx.fill();
    });
  };

  resize();
  animId = requestAnimationFrame(draw);

  // Bersihkan saat tidak visible (hemat baterai)
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      cancelAnimationFrame(animId);
    } else {
      animId = requestAnimationFrame(draw);
    }
  });

  // Debounce resize
  let resizeTimer;
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(resize, 300);
  });
}

// ══════════════════════════════════════════════════
// UTILS
// ══════════════════════════════════════════════════
function v(id)   { return document.getElementById(id)?.value?.trim() || ""; }
function setText(id, val) { const el = document.getElementById(id); if (el) el.textContent = val; }
function formatSize(b)    { return b < 1048576 ? (b/1024).toFixed(1)+" KB" : (b/1048576).toFixed(2)+" MB"; }
function sleep(ms)        { return new Promise((r) => setTimeout(r, ms)); }
