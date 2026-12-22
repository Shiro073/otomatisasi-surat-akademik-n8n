// ============================================================
// v2 - Code node "Validasi Agen" (pengganti "Parse Perintah")
// Mode   : Run Once for All Items
// Masuk  : hasil AI Agent, yaitu $json.output berisi teks JSON
// Tugas  : 1) membaca JSON dari jawaban LLM dengan aman
//          2) memeriksa ulang semua data (LLM tidak langsung dipercaya)
//          3) menghasilkan bentuk data yang sama dengan v1,
//             sehingga node-node setelahnya tidak perlu diubah
// ============================================================

const JENIS_VALID = ['aktif_kuliah', 'pengantar_magang', 'pengantar_penelitian'];

const masuk = $input.first().json;
const pesan = $('Telegram Trigger').first().json.message;

const hasil = {
  chat_id: pesan.chat.id,
  valid: false,
  alasan: '',
  balasan: '',
  jenis_surat: '',
  nim: '',
  keperluan: '',
};

// Teks dari LLM diamankan supaya tidak merusak format HTML Telegram
// (dipotong 2000 karakter karena batas pesan Telegram 4096)
const aman = (t) => String(t || '')
  .slice(0, 2000)
  .replace(/\*\*/g, '')
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// Kirim balasan ke mahasiswa, permohonan belum diproses
const balas = (alasan, teks) => {
  hasil.alasan = alasan;
  hasil.balasan = teks;
  return [{ json: hasil }];
};

// 1) AI Agent gagal (misalnya kuota Gemini habis atau layanan sibuk)
if (masuk.error || !masuk.output) {
  return balas('AGEN_ERROR', 'Maaf, asisten sedang sibuk. Silakan kirim ulang pesanmu sebentar lagi.');
}

// 2) Ambil objek JSON dari jawaban LLM (dari kurung { pertama sampai } terakhir)
const teks = typeof masuk.output === 'string' ? masuk.output : JSON.stringify(masuk.output);
let data = null;
try {
  data = JSON.parse(teks.slice(teks.indexOf('{'), teks.lastIndexOf('}') + 1));
} catch (e) {
  data = null;
}
if (!data || typeof data !== 'object') {
  return balas('JSON_TIDAK_VALID', 'Maaf, saya belum memahami pesanmu. Boleh ditulis ulang jenis surat, NIM, dan keperluannya?');
}

// 3) Data belum lengkap menurut agent: teruskan pertanyaannya ke mahasiswa
if (data.siap !== true) {
  return balas('DATA_BELUM_LENGKAP', aman(data.balasan) ||
    'Boleh sebutkan jenis surat, NIM, dan keperluannya?');
}

// 4) Agent bilang siap: tetap diperiksa ulang satu per satu
const jenis = String(data.jenis_surat || '').trim().toLowerCase();
const nim = String(data.nim || '').replace(/[\s.-]/g, '');
const keperluan = String(data.keperluan || '').replace(/\s+/g, ' ').trim().slice(0, 200);

if (!JENIS_VALID.includes(jenis)) {
  return balas('JENIS_TIDAK_DIKENAL', 'Jenis suratnya belum jelas. Pilihannya: surat aktif kuliah, pengantar magang, atau pengantar penelitian.');
}
if (!/^\d{10}$/.test(nim)) {
  return balas('NIM_TIDAK_VALID', 'NIM harus 10 digit angka. Boleh dikirim ulang NIM kamu?');
}
if (keperluan.length < 3) {
  return balas('KEPERLUAN_KOSONG', 'Suratnya untuk keperluan apa?');
}

// 5) Lolos semua pemeriksaan
hasil.valid = true;
hasil.jenis_surat = jenis;
hasil.nim = nim;
hasil.keperluan = keperluan;
return [{ json: hasil }];
