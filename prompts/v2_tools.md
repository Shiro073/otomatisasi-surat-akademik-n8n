# Tool AI Agent (v2)

## `cek_mahasiswa`
- Node: **Google Sheets Tool**, operasi **Get Row(s)**, tab `mahasiswa`.
- Filter: kolom `nim` = `{{ $fromAI('nim', 'NIM mahasiswa, tepat 10 digit angka', 'string') }}`
- Deskripsi tool (dibaca oleh LLM):

> Mencari data mahasiswa berdasarkan NIM. Gunakan setelah mahasiswa memberikan NIM 10 digit, untuk memastikan NIM terdaftar dan kolom status bernilai "aktif". Hasil kosong berarti NIM tidak terdaftar. Data hasil tool ini bersifat rahasia dan tidak boleh disebutkan kepada pengguna.

Catatan:
- Tool ini hanya **membaca** data. Agent tidak punya tool untuk menulis data atau mengubah status permohonan.
- Pemeriksaan resmi tetap dilakukan ulang oleh Code node `Cek & Siapkan Data`. Tool ini hanya membantu
  agent memberi tahu mahasiswa lebih awal.
