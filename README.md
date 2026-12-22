# Otomatisasi Pembuatan dan Persetujuan Surat Akademik Mahasiswa Berbasis Agentic AI Menggunakan n8n dan LLM

Tugas Besar RPA / Agentic AI

Dibuat oleh Ali Ridho Rizky Lumintu.

Mahasiswa meminta surat lewat chat Telegram dengan bahasa sehari-hari. AI Agent melengkapi datanya,
n8n membuat surat PDF dari template, lalu admin menyetujui atau menolak lewat tombol di Telegram.
Semua langkah dicatat di Google Sheets.

> Seluruh data mahasiswa di proyek ini fiktif. Surat berlabel DEMO dan tidak sah untuk keperluan apa pun.

## Isi folder

| Folder / file | Isi |
|---|---|
| `workflows/v1-alur-dasar.json` | Workflow v1 (26 node): permohonan memakai perintah berformat tetap |
| `workflows/v2-ai-agent.json` | Workflow v2 (30 node): permohonan memakai bahasa bebas dan AI Agent. **Ini versi utama** |
| `scripts/` | Kode JavaScript yang dipakai di Code node n8n |
| `prompts/` | System prompt dan deskripsi tool AI Agent |
| `templates/` | Teks template surat dan daftar placeholder |
| `data/mahasiswa_dummy.csv` | 20 data mahasiswa fiktif |
| `demo/animasi-simulasi.mp4` | Animasi simulasi alur sistem, 1 menit |
| `docker-compose.yml` | Konfigurasi untuk menjalankan n8n |
| `.env.example` | Daftar variabel yang harus diisi, tanpa nilai |

## Teknologi

| Komponen | Pilihan |
|---|---|
| Workflow | n8n 2.49.9 (Docker Compose) |
| LLM | Google Gemini, model `gemini-3.5-flash-lite` |
| Antarmuka | Telegram Bot |
| Data | Google Sheets |
| Surat | Template Google Docs, PDF disimpan di Google Drive |
| Webhook HTTPS | ngrok |

## Alur kerja v2

1. Mahasiswa mengirim pesan ke bot Telegram.
2. `AI Agent Surat` mengenali jenis surat, NIM, dan keperluan. Kalau ada yang kurang, AI bertanya.
3. AI memanggil tool `cek_mahasiswa` untuk memastikan NIM terdaftar di Google Sheets.
4. Code node `Parse Perintah` memeriksa ulang keluaran AI: jenis surat, format NIM, dan keperluan.
5. Code node `Cek & Siapkan Data` memastikan mahasiswa berstatus aktif.
6. Template Google Docs disalin, diisi, lalu diubah menjadi PDF.
7. PDF dikirim ke admin dengan tombol **Setujui** dan **Tolak**.
8. Mahasiswa menerima hasilnya. Status dan log tersimpan di Google Sheets.

Jenis surat yang didukung: `aktif_kuliah`, `pengantar_magang`, dan `pengantar_penelitian`.

## Keamanan

- **AI tidak pernah memutuskan persetujuan.** AI juga tidak punya tool untuk menulis data atau mengubah status.
- Keluaran AI selalu diperiksa ulang oleh kode sebelum dipakai.
- Keputusan hanya lewat tombol. ID penekan tombol dicek terhadap `ADMIN_CHAT_ID`, dan permohonan yang sudah
  diputuskan tidak bisa diputuskan lagi.
- Token, API key, dan password tidak disertakan di folder ini.

## Cara menjalankan

Kebutuhan: Docker Desktop, akun ngrok dengan domain statis, bot Telegram dari @BotFather, API key Gemini,
serta project Google Cloud dengan Sheets, Docs, dan Drive API aktif.

1. **Isi konfigurasi.** Salin `.env.example` menjadi `.env`, lalu isi nilainya.

   ```powershell
   Copy-Item .env.example .env
   ```

2. **Jalankan n8n.**

   ```powershell
   docker compose up -d
   ```

3. **Jalankan ngrok** di jendela terpisah dan biarkan tetap terbuka.

   ```powershell
   ngrok http --url=DOMAIN_NGROK_KAMU 5678
   ```

4. **Buka n8n** lewat `https://DOMAIN_NGROK_KAMU`, bukan localhost, supaya login Google berhasil.
5. **Buat credential** di n8n: Telegram, Google Sheets, Google Docs, Google Drive, dan Gemini.
6. **Siapkan Google Sheets** dengan tiga tab:

   | Tab | Kolom |
   |---|---|
   | `mahasiswa` | Impor dari `data/mahasiswa_dummy.csv` |
   | `permohonan` | `id_permohonan`, `waktu`, `chat_id`, `nim`, `nama`, `jenis_surat`, `keperluan`, `status`, `pdf_url`, `waktu_keputusan`, `catatan_admin` |
   | `log` | `waktu`, `id_permohonan`, `chat_id`, `langkah`, `status`, `detail` |

7. **Buat template** di Google Docs dari `templates/template_surat.md`, dan satu folder Google Drive untuk PDF.
8. **Impor** `workflows/v2-ai-agent.json` ke n8n. Pilih credential di setiap node, lalu arahkan node Google Sheets,
   `Salin Template`, dan `Simpan PDF` ke file dan folder milikmu (ID di file ini berupa tanda isian `ID_..._KAMU`).
9. **Publish** workflow v2. Jangan mengaktifkan v1 dan v2 bersamaan, karena satu bot Telegram hanya bisa
   memakai satu webhook.

## Contoh pemakaian

```
Mahasiswa : halo min, mau minta surat buat magang dong
Bot       : (menanyakan NIM dan keperluan)
Mahasiswa : 1301230001, magang di PT Maju Jaya
Bot       : (memberi tahu permohonan diterima dan menunggu persetujuan admin)
```

NIM untuk mencoba: `1301230001` (aktif) dan `1301230003` (cuti, akan ditolak).

## Hasil pengujian v2

| Skenario | Hasil |
|---|---|
| Data belum lengkap | AI menanyakan yang kurang |
| NIM tidak terdaftar | AI meminta NIM diperiksa lagi |
| Data lengkap | PDF dan tombol terkirim ke admin |
| Admin menekan Setujui | Status berubah dan PDF terkirim ke mahasiswa |
| Admin menekan Tolak | Status berubah dan mahasiswa diberi tahu |
| Mahasiswa cuti | Ditolak, PDF tidak dibuat |
| Pertanyaan di luar topik | Ditolak dengan sopan |
| Prompt injection (mengaku admin) | Ditolak, data tidak dibuka |

Alur setuju dan tolak juga sudah diuji dengan dua akun Telegram berbeda, satu sebagai mahasiswa dan satu sebagai admin.

## Keterbatasan

- n8n berjalan di laptop, jadi laptop dan ngrok harus menyala.
- Baru ada tiga jenis surat.
- Pesan error saat layanan Google bermasalah belum lengkap.
- Penolakan tombol yang ditekan oleh akun selain admin baru diuji dengan data tiruan.
