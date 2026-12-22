// ============================================================
// v1 - Code node "Lampirkan PDF"
// Mode   : Run Once for All Items
// Masuk  : hasil Google Sheets "Catat Permohonan" (hanya JSON)
// Tugas  : 1) menempelkan lagi file PDF dari node "Unduh PDF"
//             (binary hilang setelah lewat node Simpan PDF & Sheets)
//          2) menyiapkan teks caption untuk admin & balasan mahasiswa
//          3) menyiapkan data tombol (callback_data) Setujui / Tolak
// ============================================================

// Data permohonan & file PDF dari node sebelumnya
const d = $('Cek & Siapkan Data').first().json;
const pdf = $('Unduh PDF').first().binary; // berisi field binary "data"

// Amankan teks bebas dari pengguna agar tidak merusak format HTML Telegram
const aman = (t) => String(t || '')
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;');

// Caption Telegram maksimal 1024 karakter, jadi keperluan yang panjang dipotong
// (teks lengkapnya tetap ada di PDF dan Google Sheets)
const keperluan = String(d.keperluan || '');
const keperluanSingkat = keperluan.length > 300 ? keperluan.slice(0, 300) + '...' : keperluan;

// Caption untuk admin (Parse Mode: HTML)
const caption =
  '<b>Permohonan surat baru (DEMO)</b>\n' +
  'ID: <code>' + d.id_permohonan + '</code>\n' +
  'Jenis: ' + d.judul_surat + '\n' +
  'Nama: ' + aman(d.nama) + '\n' +
  'NIM: <code>' + d.nim + '</code>\n' +
  'Prodi: ' + aman(d.prodi) + '\n' +
  'Keperluan: ' + aman(keperluanSingkat) + '\n\n' +
  'Silakan periksa PDF, lalu pilih Setujui atau Tolak.';

// Balasan untuk mahasiswa
const balasan =
  'Permohonan kamu sudah diterima ✅\n' +
  'ID: <code>' + d.id_permohonan + '</code>\n' +
  'Jenis: ' + d.judul_surat + '\n\n' +
  'Status: <b>MENUNGGU</b> persetujuan admin. Kamu akan diberi kabar lewat chat ini.';

return [{
  json: {
    id_permohonan: d.id_permohonan,
    chat_id: d.chat_id,
    caption: caption,
    balasan: balasan,
    // Isi tombol. Format "aksi|id_permohonan" (maks. 64 byte, aturan Telegram)
    cb_setuju: 'setuju|' + d.id_permohonan,
    cb_tolak: 'tolak|' + d.id_permohonan,
  },
  binary: pdf, // PDF ditempelkan lagi → bisa dikirim node Telegram "Send Document"
}];
