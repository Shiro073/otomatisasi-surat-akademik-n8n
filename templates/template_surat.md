# Template Surat Akademik (DEMO)

Teks di bawah garis disalin ke Google Docs dengan nama **`TEMPLATE Surat DEMO`**.
n8n akan menyalin dokumen ini untuk setiap permohonan, mengganti semua `{{placeholder}}`
dengan data mahasiswa, lalu mengekspornya ke PDF.

## Aturan penulisan di Google Docs
- Ketik setiap placeholder **utuh dalam satu format**. Jangan menebalkan sebagian saja,
  misalnya `{{na` tebal dan `ma}}` biasa, karena penggantian teks bisa gagal.
- Penulisan harus persis, huruf kecil, dan tanpa spasi di dalam kurung: `{{nama}}`, bukan `{{ Nama }}`.
- Tidak memakai logo, kop, stempel, atau tanda tangan kampus asli (aturan wajib no. 2).

## Daftar placeholder

| Placeholder | Sumber data | Contoh |
|---|---|---|
| `{{nomor_surat}}` | Dibuat n8n dari `id_permohonan` | `DEMO/0007/XII/2026` |
| `{{judul_surat}}` | Dipetakan dari `jenis_surat` (tabel di bawah) | `SURAT KETERANGAN AKTIF KULIAH` |
| `{{nama}}` | Sheet `mahasiswa` | `Andi Pratama` |
| `{{nim}}` | Sheet `mahasiswa` | `1301230001` |
| `{{prodi}}` | Sheet `mahasiswa` | `Informatika` |
| `{{fakultas}}` | Sheet `mahasiswa` | `Fakultas Informatika` |
| `{{semester}}` | Sheet `mahasiswa` | `5` |
| `{{angkatan}}` | Sheet `mahasiswa` | `2023` |
| `{{keperluan}}` | Dari pesan mahasiswa | `pengajuan beasiswa` |
| `{{tanggal}}` | Tanggal surat dibuat (WIB) | `2 Desember 2026` |

## Jenis surat (enum `jenis_surat`)

Hanya nilai di kolom pertama yang dianggap valid oleh Code node (aturan wajib no. 4).

| `jenis_surat` | `{{judul_surat}}` | Syarat status mahasiswa |
|---|---|---|
| `aktif_kuliah` | SURAT KETERANGAN AKTIF KULIAH | `aktif` |
| `pengantar_magang` | SURAT PENGANTAR MAGANG | `aktif` |
| `pengantar_penelitian` | SURAT PENGANTAR PENELITIAN | `aktif` |

Mahasiswa berstatus `cuti` atau `lulus` ditolak otomatis, sebelum permohonan sampai ke admin.

---

<!-- ====== MULAI SALIN DARI SINI KE GOOGLE DOCS ====== -->

**[ DOKUMEN DEMO — BUKAN SURAT RESMI ]**

**UNIVERSITAS CONTOH (DEMO)**
Bagian Layanan Akademik
Jl. Contoh No. 1, Kota Contoh

---

**{{judul_surat}}**
Nomor: {{nomor_surat}}

Yang bertanda tangan di bawah ini, Bagian Layanan Akademik Universitas Contoh (DEMO), menerangkan bahwa:

Nama            : {{nama}}
NIM             : {{nim}}
Program Studi   : {{prodi}}
Fakultas        : {{fakultas}}
Semester        : {{semester}}
Angkatan        : {{angkatan}}

adalah mahasiswa yang terdaftar dan berstatus **aktif** pada Universitas Contoh (DEMO).

Surat ini diberikan untuk keperluan: **{{keperluan}}**.

Demikian surat ini dibuat untuk dipergunakan sebagaimana mestinya.

Kota Contoh, {{tanggal}}

Bagian Layanan Akademik
Universitas Contoh (DEMO)

*Disetujui secara elektronik oleh admin melalui sistem otomatisasi (DEMO).*

---

*Dokumen ini dibuat otomatis untuk keperluan Tugas Besar mata kuliah RPA / Agentic AI.
Seluruh data bersifat fiktif. Tidak sah untuk keperluan apa pun.*

<!-- ====== SELESAI ====== -->
