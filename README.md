🎨 VIZORA — AI Design Platform

VIZORA adalah platform desain berbasis AI yang membantu pengguna membuat konsep desain grafis secara otomatis hanya dari deskripsi teks. Dengan tampilan modern dan fitur interaktif, VIZORA dirancang untuk mempercepat workflow desain tanpa memerlukan keahlian desain tingkat lanjut.

✨ Fitur Utama
🤖 AI Design Generator

Menghasilkan panduan desain lengkap berdasarkan input teks pengguna, meliputi:

Konsep visual & mood
Palet warna (hex)
Tipografi
Layout & komposisi
Elemen visual
Tips eksekusi
✏️ Design Editor (UI Concept)
Edit desain dengan konsep drag & drop
Kustomisasi warna, font, dan elemen visual
🧠 Smart Assistant AI
Memberikan saran desain secara otomatis
Analisis estetika (warna, layout, dll)
⚡ Auto Content Generator
Generate caption media sosial otomatis
Konversi desain ke berbagai format (poster, story, banner, dll)
👥 Collaboration (Concept)
Kolaborasi real-time antar pengguna
Share dan feedback desain
🚀 Cara Menjalankan Project
1. Clone Repository
git clone https://github.com/username/vizora.git
2. Buka File

Cukup buka file berikut di browser:

index.html

Tidak memerlukan backend atau instalasi tambahan (pure HTML, CSS, JS)

🔑 Konfigurasi API (Penting)

Project ini menggunakan API dari Anthropic (Claude AI).

⚠️ Secara default API belum bisa digunakan karena:
Tidak ada API Key di dalam kode
Cara mengaktifkan:
Daftar di: https://console.anthropic.com/
Dapatkan API Key
Tambahkan header di bagian fetch:
headers: {
  'Content-Type': 'application/json',
  'x-api-key': 'YOUR_API_KEY'
}
🧩 Struktur Project
vizora/
│── index.html   # File utama (UI + logic)

Semua fitur berada dalam satu file:

HTML → struktur halaman
CSS → styling modern (dark mode + gradient)
JS → interaksi + API call
🖥️ Tampilan UI

Fitur UI yang tersedia:

✅ Hero section modern
✅ AI Generator input
✅ Dropdown (type, style, language)
✅ Result box dengan loading animation
✅ Copy & regenerate button
✅ Use case tabs
✅ Comparison table
✅ Toast notification
🎯 Use Case
👤 Pengguna
Input ide desain
Edit hasil AI
Export desain
🤖 AI Engine
Memproses prompt
Generate desain otomatis
Memberikan rekomendasi
📊 Perbandingan
Fitur	Vizora	Canva	Adobe	Figma
AI Generator	✅ Penuh	⚠️ Terbatas	⚠️ Sebagian	❌
Auto Layout	✅	❌	❌	✅
AI Assistant	✅	❌	⚠️	❌
Multi-format	✅	✅	❌	❌
Collaboration	✅	✅	⚠️	✅
⚠️ Catatan Penting
Project ini masih berupa prototype / frontend demo
Belum ada:
Backend server
Database
Sistem autentikasi
API call masih perlu konfigurasi manual
💡 Pengembangan Selanjutnya

Beberapa ide improvement:

🔐 Login & authentication
☁️ Penyimpanan desain (database)
🎨 Preview desain (bukan hanya text)
📤 Export ke PNG/JPG/PDF
🤝 Real-time collaboration (WebSocket)
⚡ Integrasi AI image generator (DALL·E / Stable Diffusion)
📄 Lisensi

Project ini bebas digunakan untuk pembelajaran dan pengembangan.
