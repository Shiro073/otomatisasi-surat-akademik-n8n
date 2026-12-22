// ============================================================
// v1 - Code node "Cek Keputusan"
// Mode   : Run Once for All Items
// Masuk  : hasil Google Sheets "Cari Permohonan" (tab permohonan)
//          (Always Output Data = ON, supaya tetap jalan bila tidak ketemu)
// Tugas  : 1) pastikan yang menekan tombol adalah ADMIN
//          2) pastikan permohonan ada dan masih MENUNGGU
//          3) siapkan status, pesan mahasiswa, dan pesan admin
// Catatan: keputusan HANYA dari tombol admin, bukan dari LLM.
// ============================================================

// Data klik tombol dari Telegram
const cq = $('Telegram Trigger').first().json.callback_query;
const pengirim = String(cq.from.id);
const admin = String($env.ADMIN_CHAT_ID || '').trim();

// Isi tombol: "setuju|REQ-20261220-0019" atau "tolak|REQ-..."
const cocok = /^(setuju|tolak)\|(REQ-\d{8}-\d+)$/.exec(cq.data || '');
const aksi = cocok ? cocok[1] : '';
const id = cocok ? cocok[2] : '';

// Waktu WIB (UTC + 7 jam), format 2026-12-20 20:35:40
const waktu = new Date(Date.now() + 7 * 60 * 60 * 1000)
  .toISOString().slice(0, 19).replace('T', ' ');

// Hasil awal: belum boleh lanjut
const hasil = {
  lanjut: false,
  disetujui: false,
  query_id: cq.id,
  id_permohonan: id,
  chat_id: pengirim,       // untuk log: siapa yang menekan tombol
  waktu_keputusan: waktu,
  status: 'DITOLAK_SISTEM', // untuk log bila klik tidak sah
  pesan_admin: '',
  detail: '',
};

// Hentikan proses dengan alasan tertentu
const berhenti = (pesan, detail) => {
  hasil.pesan_admin = pesan;
  hasil.detail = detail;
  return [{ json: hasil }];
};

// 1) Hanya admin yang boleh memutuskan
if (admin === '' || pengirim !== admin) {
  return berhenti('Kamu bukan admin. Keputusan tidak diproses.', 'Tombol ditekan oleh bukan admin');
}

// 2) Isi tombol harus sesuai format
if (!cocok) {
  return berhenti('Data tombol tidak dikenal.', 'callback_data tidak valid');
}

// 3) Permohonan harus ada di tab permohonan
const baris = $input.all()
  .map((item) => item.json)
  .find((r) => String(r.id_permohonan || '').trim() === id);
if (!baris) {
  return berhenti('Permohonan ' + id + ' tidak ditemukan.', 'ID tidak ada di tab permohonan');
}

// 4) Satu permohonan hanya boleh diputuskan satu kali
const statusLama = String(baris.status || '').trim().toUpperCase();
if (statusLama !== 'MENUNGGU') {
  return berhenti('Permohonan ' + id + ' sudah ' + statusLama + '.', 'Sudah diputuskan: ' + statusLama);
}

// 5) PDF diambil dari pesan yang tombolnya ditekan (file_id Telegram)
const pesan = cq.message || {};
const fileId = pesan.document ? pesan.document.file_id : '';
const disetujui = aksi === 'setuju';
if (disetujui && !fileId) {
  return berhenti('File PDF tidak ditemukan di pesan ini.', 'file_id kosong');
}

// Semua lolos: siapkan data keputusan
const jenis = String(baris.jenis_surat || '').replace(/_/g, ' ');
hasil.lanjut = true;
hasil.disetujui = disetujui;
hasil.status = disetujui ? 'DISETUJUI' : 'DITOLAK';
hasil.chat_id_mahasiswa = String(baris.chat_id);
hasil.file_id = fileId;
hasil.catatan_admin = disetujui ? 'Disetujui lewat tombol' : 'Ditolak lewat tombol';
hasil.pesan_admin = id + ' berhasil ' + (disetujui ? 'disetujui' : 'ditolak') + '.';
hasil.detail = hasil.catatan_admin;
hasil.pesan_mahasiswa = disetujui
  ? 'Permohonan kamu <b>DISETUJUI</b> ✅\nID: <code>' + id + '</code>\nJenis: surat ' + jenis +
    '\n\nSurat (DEMO) terlampir dalam bentuk PDF.'
  : 'Permohonan kamu <b>DITOLAK</b> ❌\nID: <code>' + id + '</code>\nJenis: surat ' + jenis +
    '\n\nSilakan hubungi admin akademik untuk informasi lebih lanjut.';

return [{ json: hasil }];
