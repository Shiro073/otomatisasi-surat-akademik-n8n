// ============================================================
// v1 - Code node "Parse Perintah"
// Mode   : Run Once for Each Item
// Masuk  : data dari Telegram Trigger (cabang PESAN MAHASISWA)
// Tugas  : membaca pesan berformat tetap lalu memvalidasinya
// Format : /surat <jenis_surat> <nim> <keperluan...>
// Contoh : /surat aktif_kuliah 1301230001 pengajuan beasiswa
// ============================================================

// Daftar jenis surat yang diizinkan (aturan wajib no. 4: enum)
const JENIS_VALID = ['aktif_kuliah', 'pengantar_magang', 'pengantar_penelitian'];

// Teks bantuan yang dikirim bila format salah (Parse Mode: HTML)
const BANTUAN =
  'Format permohonan:\n' +
  '<code>/surat jenis_surat NIM keperluan</code>\n\n' +
  'Jenis surat: <code>aktif_kuliah</code>, <code>pengantar_magang</code>, <code>pengantar_penelitian</code>\n\n' +
  'Contoh:\n<code>/surat aktif_kuliah 1301230001 pengajuan beasiswa</code>';

// Ambil teks pesan dan chat ID pengirim
const pesan = $json.message || {};
const teks = (pesan.text || '').trim();
const chatId = pesan.chat ? pesan.chat.id : null;

// Nilai awal hasil
const hasil = {
  chat_id: chatId,
  valid: false,
  alasan: '',
  balasan: '',
  jenis_surat: '',
  nim: '',
  keperluan: '',
};

// 1) Pesan bukan perintah /surat (misalnya /start atau "halo")
if (!teks.startsWith('/surat')) {
  hasil.alasan = 'BUKAN_PERINTAH';
  hasil.balasan = 'Halo! Bot ini melayani permohonan surat akademik (DEMO).\n\n' + BANTUAN;
  return { json: hasil };
}

// 2) Pecah teks berdasarkan spasi
const bagian = teks.split(/\s+/);
const jenis = (bagian[1] || '').toLowerCase();
const nim = bagian[2] || '';
const keperluan = bagian.slice(3).join(' ').trim();

// 3) Validasi satu per satu
if (!JENIS_VALID.includes(jenis)) {
  hasil.alasan = 'JENIS_TIDAK_DIKENAL';
  hasil.balasan = 'Jenis surat tidak dikenal.\n\n' + BANTUAN;
} else if (!/^\d{10}$/.test(nim)) {
  hasil.alasan = 'NIM_TIDAK_VALID';
  hasil.balasan = 'NIM harus 10 digit angka.\n\n' + BANTUAN;
} else if (keperluan.length < 3) {
  hasil.alasan = 'KEPERLUAN_KOSONG';
  hasil.balasan = 'Keperluan surat belum diisi.\n\n' + BANTUAN;
} else {
  // Semua lolos
  hasil.valid = true;
  hasil.jenis_surat = jenis;
  hasil.nim = nim;
  hasil.keperluan = keperluan;
}

return { json: hasil };
