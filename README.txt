SMART EDU CLASS — EMPTY FEATURE TEST PROTOTYPE
Version: 2.0

ISI ZIP
- index.html : halaman masuk dan kerangka aplikasi
- style.css  : tampilan responsif, diutamakan untuk HP
- app.js     : navigasi, menu per peran, formulir, tabel, pencarian, hapus data, dan interaksi demo

CARA MENJALANKAN
1. Ekstrak ZIP.
2. Buka index.html di browser (Chrome disarankan).
3. Pilih peran Admin, Guru, atau Siswa.
4. Klik "Masuk ke Prototype".

CATATAN PENTING
- Struktur menu dan pembagian fitur Admin/Guru/Siswa dipertahankan dari rancangan SMART EDU CLASS sebelumnya.
- Semua data awal kosong: tidak ada murid, guru, kelas, mata pelajaran, jadwal, absensi, nilai, raport, materi, ujian, tugas, pembayaran, atau aktivitas contoh.
- Formulir yang tersedia dapat dipakai untuk menguji penambahan data. Data hanya tersimpan sementara di memori browser selama sesi berjalan; refresh halaman akan mengosongkannya kembali.
- Ini prototype front-end untuk pengujian fitur, bukan backend produksi.
- Login username/kata sandi saat ini hanya tampilan uji; username dan kata sandi belum diverifikasi dan belum aman untuk penggunaan sungguhan. Autentikasi khusus dibuat saat backend dihubungkan.\n- Tidak memerlukan Supabase, API key, server, atau instalasi tambahan.
- Tampilan menggunakan Google Fonts jika koneksi internet tersedia; jika tidak, font cadangan sistem akan digunakan.

MENU ADMIN
Dashboard, Manajemen Akun, Kelas, Mata Pelajaran, Jadwal, Absensi, Nilai & Raport, Pembayaran, Membership.

MENU GURU
Dashboard, Kelas Saya, Absensi, Penilaian, Materi, Ujian, Tugas, Perkembangan.

MENU SISWA
Beranda, Jadwal, Absensi, Materi, Ujian & Tryout, Nilai Harian, Raport Semester, Profil Saya.

Versi 2.2: Memperbaiki tombol menu di kiri atas pada tampilan HP. Tombol membuka/menutup sidebar; memilih menu, mengetuk area luar, atau menekan Escape akan menutup sidebar.
