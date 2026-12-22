// ============================================================
// v1 - Code node "Cek & Siapkan Data"
// Mode   : Run Once for All Items
// Masuk  : hasil Google Sheets "Cari Mahasiswa" (tab mahasiswa)
//          (node Sheets diberi setting "Always Output Data" = ON,
//           supaya tetap mengirim 1 item kosong bila NIM tidak ada)
// Tugas  : 1) cek NIM terdaftar  2) cek status aktif
//          3) siapkan semua data untuk mengisi template surat
// ============================================================

// Judul surat untuk setiap jenis_surat (sama dengan templates/template_surat.md)
const JUDUL = {
  aktif_kuliah: 'SURAT KETERANGAN AKTIF KULIAH',
  pengantar_magang: 'SURAT PENGANTAR MAGANG',
  pengantar_penelitian: 'SURAT PENGANTAR PENELITIAN',
};
const BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli',
  'Agustus', 'September', 'Oktober', 'November', 'Desember'];
const ROMAWI = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];

// Data permohonan dari node "Parse Perintah"
const p = $('Parse Perintah').first().json;

// Cari baris yang NIM-nya sama persis (NIM dibandingkan sebagai teks)
const baris = $input.all()
  .map((item) => item.json)
  .find((r) => String(r.nim || '').trim() === p.nim);

// Hasil awal: belum boleh lanjut
const hasil = { lanjut: false, chat_id: p.chat_id, nim: p.nim, alasan: '', balasan: '' };

// 1) NIM tidak ada di tab mahasiswa
if (!baris) {
  hasil.alasan = 'NIM_TIDAK_TERDAFTAR';
  hasil.balasan = 'NIM <code>' + p.nim + '</code> tidak terdaftar. Periksa kembali NIM kamu.';
  return [{ json: hasil }];
}

// 2) Mahasiswa cuti / lulus tidak boleh mengajukan surat
const status = String(baris.status || '').trim().toLowerCase();
if (status !== 'aktif') {
  hasil.alasan = 'STATUS_TIDAK_AKTIF';
  hasil.balasan = 'Permohonan ditolak: status mahasiswa NIM <code>' + p.nim + '</code> adalah <b>' +
    status + '</b>. Surat hanya dapat diajukan oleh mahasiswa berstatus aktif.';
  return [{ json: hasil }];
}

// 3) Lolos: siapkan waktu WIB (UTC + 7 jam)
const wib = new Date(Date.now() + 7 * 60 * 60 * 1000);
const dua = (n) => String(n).padStart(2, '0');
const th = wib.getUTCFullYear();
const bl = wib.getUTCMonth(); // 0 = Januari
const tg = wib.getUTCDate();
const waktu = th + '-' + dua(bl + 1) + '-' + dua(tg) + ' ' +
  dua(wib.getUTCHours()) + ':' + dua(wib.getUTCMinutes()) + ':' + dua(wib.getUTCSeconds());

// Nomor urut dari ID eksekusi n8n (selalu bertambah); cadangan: 4 digit terakhir waktu
const idEksekusi = String($execution.id);
const urut = /^\d+$/.test(idEksekusi) ? idEksekusi.padStart(4, '0') : String(Date.now()).slice(-4);

const id_permohonan = 'REQ-' + th + dua(bl + 1) + dua(tg) + '-' + urut;

return [{
  json: {
    lanjut: true,
    chat_id: p.chat_id,
    id_permohonan: id_permohonan,
    waktu: waktu,
    jenis_surat: p.jenis_surat,
    keperluan: p.keperluan,
    // Isi placeholder template
    nomor_surat: 'DEMO/' + urut + '/' + ROMAWI[bl] + '/' + th,
    judul_surat: JUDUL[p.jenis_surat],
    nama: baris.nama,
    nim: p.nim,
    prodi: baris.prodi,
    fakultas: baris.fakultas,
    semester: String(baris.semester),
    angkatan: String(baris.angkatan),
    tanggal: tg + ' ' + BULAN[bl] + ' ' + th,
    // Nama file salinan dokumen & PDF
    nama_file: id_permohonan + '_' + p.jenis_surat + '_' + p.nim,
  },
}];
