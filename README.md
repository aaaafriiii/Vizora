🧪 Pengujian Sistem
Berikut adalah hasil pengujian fitur utama pada aplikasi VIZORA:

| No | Skenario Pengujian      | Input                            | Output yang Diharapkan                                        | Hasil      |
| -- | ----------------------- | -------------------------------- | ------------------------------------------------------------- | ---------- |
| 1  | Input prompt kosong     | (kosong)                         | Muncul notifikasi "Masukkan deskripsi desain terlebih dahulu" | ✅ Berhasil |
| 2  | Input prompt valid      | "Poster event musik modern"      | Sistem menampilkan panduan desain lengkap                     | ✅ Berhasil |
| 3  | Pilih tipe desain       | Poster, Banner, IG Post, dll     | Output sesuai tipe yang dipilih                               | ✅ Berhasil |
| 4  | Pilih style desain      | Modern, Retro, Elegant, dll      | Gaya desain mengikuti pilihan                                 | ✅ Berhasil |
| 5  | Pilih bahasa output     | Indonesia / Inggris              | Output sesuai bahasa yang dipilih                             | ✅ Berhasil |
| 6  | Klik tombol Generate    | Prompt sudah diisi               | Muncul loading lalu hasil AI tampil                           | ✅ Berhasil |
| 7  | Klik tombol Copy        | Hasil sudah muncul               | Teks berhasil disalin ke clipboard                            | ✅ Berhasil |
| 8  | Klik tombol Regenerate  | Sudah ada hasil                  | Sistem generate ulang output baru                             | ✅ Berhasil |
| 9  | Generate Caption        | Sudah ada hasil desain           | Muncul 3 caption media sosial                                 | ✅ Berhasil |
| 10 | API tidak dikonfigurasi | Tanpa API Key                    | Muncul pesan error gagal koneksi AI                           | ✅ Berhasil |
| 11 | Respons API lambat      | Koneksi lambat                   | Loading tetap tampil hingga selesai                           | ✅ Berhasil |
| 12 | Navigasi menu           | Klik menu (Fitur, Use Case, dll) | Halaman scroll ke section terkait                             | ✅ Berhasil |

📌 Catatan Pengujian
Semua fitur diuji menggunakan browser (Chrome)
Pengujian dilakukan pada versi frontend (tanpa backend)
API hanya berjalan jika API Key Anthropic sudah dikonfigurasi
Tidak ditemukan error UI atau bug kritikal selama pengujian dasar
