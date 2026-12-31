# KasirKu – Aplikasi Kasir (POS), Presensi, dan Manajemen Shift Multi-Platform

Aplikasi mobile kasir modern (**Point of Sale**) yang mengintegrasikan pencatatan pesanan, katalog menu, pembuatan nota transaksi digital otomatis, notifikasi pesanan & shift, presensi karyawan berbasis kamera & GPS, serta manajemen pergantian shift kasir (rekonsiliasi saldo fisik vs sistem).

Aplikasi ini dibangun menggunakan **React Native + Expo SDK 58 + Expo Router** dengan arsitektur **Dual Storage** (`AsyncStorage` pre-seeded + `expo-secure-store`) dan tampilan responsif untuk **Android, iOS, Tablet, dan Web Desktop**.

---

## 🛠️ Tech Stack

- **Framework:** React Native `0.88.2` + Expo `~58.1.4` + Expo Router (Android, iOS, & Web)
- **Bahasa:** JavaScript & TypeScript (`src/types/kasirku.ts`, `app/_layout.tsx`, `src/services/externalMenuApi.ts`)
- **State Management & Lifecycle:** React Context API (`KasirContext`) + `AppState` Lifecycle
- **Storage & Keamanan:** `AsyncStorage` (data awal pre-seeded & operasional offline) + `expo-secure-store` (JWT Token & Sesi Biometrik)
- **Device Access & Notifications:** `expo-camera`, `expo-location`, `expo-device`, `expo-local-authentication`, `expo-notifications`, `expo-sensors`

---

## 🔑 Akun Demo (Wajib Aktif)

| Role | Username / Email | Password |
| :--- | :--- | :--- |
| **Admin / Supervisor** | `admin` / `admin@kasirku.com` | `admin123` |
| **Kasir & Barista** | `syauqi` / `syauqi@kasirku.com` | `password123` |
| **Kasir & Kitchen** | `siti` / `siti@kasirku.com` | `password123` |

---

## 🌟 Latar Belakang Masalah, Target Aplikasi, dan Solusi

### 1. Latar Belakang Masalah
1. **Pencatatan Manual Rawan Human-Error:** Pencatatan pesanan, penghitungan kembalian, diskon, presensi karyawan, dan pergantian shift secara manual sering memicu kesalahan hitung dan hilangnya bukti transaksi.
2. **Kurangnya Pengawasan Kehadiran & Lokasi Kerja:** Pemilik usaha kesulitan memastikan kasir benar-benar hadir di lokasi outlet pada jam kerja yang semestinya dan mengetahui siapa kasir yang menangani setiap transaksi.
3. **Selisih Uang Kas Saat Pergantian Shift:** Tanpa pencatatan modal awal dan rekap penjualan Tunai vs QRIS secara real-time, sering terjadi ketidaksesuaian antara uang fisik di laci kasir dan laporan penjualan saat serah terima shift.
4. **Risiko Keamanan Perangkat Kasir:** Perangkat kasir yang dipakai bergantian berpotensi disalahgunakan apabila sesi login tetap terbuka setelah aplikasi ditutup atau ditinggalkan lama di *background*.
5. **Keterbatasan Tampilan Lintas Perangkat:** Banyak aplikasi kasir hanya nyaman di satu ukuran layar dan tidak adaptif ketika dibuka di smartphone portrait, tablet landscape, maupun browser desktop.

### 2. Target Aplikasi
1. **Pelaku UMKM, Kafe, Restoran, dan Toko Ritel:** Membutuhkan sistem POS yang cepat, ringan, mudah dipelajari, dan siap pakai bahkan saat koneksi internet tidak stabil.
2. **Tim Operasional & Kasir Multi-Shift:** Memerlukan alur presensi yang akurat, pergantian shift yang transparan, dan kontrol akses yang jelas antara **Supervisor/Admin** dan **Kasir**.
3. **Pengguna Multi-Perangkat:** Dapat dijalankan di smartphone Android/iOS (portrait & landscape), tablet, serta web browser desktop dari satu basis kode.

### 3. Solusi yang Didapatkan
1. **Kasir Digital Terpadu:** Pemesanan cepat, kontrol stok otomatis, catatan per item, diskon persentase, pembayaran Tunai & QRIS, serta struk digital siap bagikan.
2. **Rekonsiliasi Shift Otomatis:** Perhitungan *Expected Drawer Cash* (`Modal Awal + Penjualan Tunai`) dan deteksi selisih kas otomatis saat tutup shift.
3. **Presensi Kamera & GPS Outlet:** Bukti foto kehadiran langsung dari kamera dengan *timestamp watermark* serta verifikasi koordinat lokasi (`Latitude`, `Longitude`, `Akurasi`).
4. **Keamanan Sesi Kasir Berlapis:** Token JWT terenkripsi di `SecureStore`, login biometrik, kontrol akses berbasis peran (RBAC), serta **auto-logout otomatis** saat aplikasi ditutup penuh atau berada di *background* melebihi **15 menit**.
5. **Notifikasi & Navigasi Responsif:** Notifikasi otomatis saat pembayaran masuk serta saat shift dimulai/ditutup, ditambah layout adaptif (*Bottom Tab Bar* di mobile dan *Sidebar + Grid* di tablet/desktop).

---

## 📱 Fitur Lengkap Aplikasi KasirKu

### 1. Halaman Kasir (Point of Sale)
- Filter kategori menu (*Semua, Makanan, Minuman, Snack, Paket*) dan pencarian menu real-time.
- Layout adaptif: tampilan 1 kolom di HP portrait dan grid 2–3 kolom di Tablet, Landscape, serta Web Desktop.
- Kontrol kuantitas (`+` / `-`), validasi batas stok, dan catatan kustom per item (*mis. "Less ice", "Pedas sedang"*).
- **Sensor Akselerometer (*Shake to Clear*):** Goyangkan perangkat untuk mengosongkan keranjang belanja dengan dialog konfirmasi dan umpan balik getar (*haptic*).
- **Keranjang & Pembayaran Fleksibel:**
  - **Tunai / Cash:** Tombol pecahan cepat (*Uang Pas, Rp 20.000, Rp 50.000, Rp 100.000*), input nominal kustom, diskon persentase (*Normal, 5%, 10%, 15%*), dan hitung kembalian otomatis.
  - **QRIS Digital:** Tampilan kode QRIS lengkap dengan nominal pembayaran dan fitur perbesar gambar QR.
- **Nota Digital:** Struk thermal lengkap dengan info outlet, nomor transaksi, kasir, shift, rincian item, dan tombol **Bagikan Nota** melalui dialog Share perangkat.

### 2. Halaman Katalog Menu & Harga
- Daftar menu tervirtualisasi (`FlatList`) dengan informasi harga jual, harga modal, kategori, dan sisa stok.
- Tambah, edit, dan hapus menu beserta dialog konfirmasi.
- Toggle status ketersediaan cepat (*Tersedia / Habis*).
- Sinkronisasi referensi katalog eksternal (`fetch` + Promise) serta penanganan kondisi jaringan lengkap (*Loading, Retrying, Empty, Timeout, Offline, dan Error*).

### 3. Halaman Manajemen Shift & Rekonsiliasi Kas
- Menampilkan shift aktif (*Pagi, Siang, Malam*), waktu mulai, kasir bertugas, serta kotak highlight **Uang Seharusnya di Laci**.
- Ringkasan statistik shift (*Modal Awal, Penjualan Tunai, Penjualan QRIS, Total Transaksi*).
- **Buka Shift Baru:** Menentukan jenis shift dan modal awal laci.
- **Tutup Shift & Rekap Kasir:** Memasukkan jumlah uang fisik aktual di laci dengan perhitungan selisih otomatis (*Kas Sesuai, Kelebihan Kas, atau Kekurangan Kas*) dan catatan serah terima.
- **Notifikasi Shift:** Memicu notifikasi perangkat otomatis saat shift dimulai maupun saat shift ditutup.

### 4. Halaman Presensi & Kehadiran Karyawan
- Jam digital real-time (*Live Clock*) dan tanggal hari ini.
- **Presensi Masuk (Clock-In) & Pulang (Clock-Out):** Deteksi otomatis status *Tepat Waktu* / *Terlambat* serta perhitungan durasi jam kerja.
- **Kamera Presensi (`expo-camera`):** Pengambilan foto bukti kehadiran dengan panduan bingkai wajah, switch kamera depan/belakang, tombol *Foto Cepat*, dan watermark waktu live.
- **Lokasi Outlet GPS (`expo-location`):** Pengambilan koordinat `Latitude`, `Longitude`, dan `Akurasi` (meter) dengan penanganan izin lokasi yang aman.
- **Riwayat Kehadiran:** Daftar presensi lengkap dengan preview foto bukti kehadiran.

### 5. Halaman Riwayat Transaksi & Detail Struk
- Ringkasan keuangan: total omset, jumlah order, total penjualan Tunai, dan total QRIS.
- Filter metode pembayaran (*Semua, Tunai, QRIS*) dengan grid adaptif 1–2 kolom.
- Mengetuk transaksi membuka kembali **Nota Digital**, atau membuka halaman `/transaction-detail` melalui **Expo Router** (`push`, `back`, `replace`).
- **Notifikasi Pembayaran Masuk:** Ketika pembayaran selesai, notifikasi perangkat langsung muncul; mengetuknya mengarahkan kasir ke tab **Riwayat** dan membuka struk transaksi tersebut.

### 6. Halaman Info / Tentang Aplikasi & Perangkat (`AboutScreen`)
- Menampilkan logo resmi **KasirKu**, `Application ID` (`com.kasirku.app`), `App Version`, `Build Number`, mode `Environment` (*Development / Production*), dan nama outlet aktif.
- Menampilkan **Informasi Perangkat (`expo-device`)** yang sedang digunakan (*Model Perangkat, Merek/Manufaktur, Sistem Operasi, dan Tipe Akses*).

### 7. Fitur Sesi User, Keamanan & App Lifecycle
- **Otentikasi & Biometrik:** Login dengan username/email & password, registrasi akun baru dengan pilihan peran, serta login cepat menggunakan Biometrik (*Face ID / Sidik Jari*) melalui `expo-local-authentication`.
- **Manajemen Masa Aktif Token & Auto-Logout Ideal POS:**
  - **Batas Sesi Aktif:** Token JWT berlaku maksimal **12 jam** (1 shift kerja penuh).
  - **Kadaluwarsa Saat Aplikasi Ditutup (*Force-Close / Cold Start*):** Token sesi otomatis dihapus ketika aplikasi ditutup penuh dan dibuka kembali, sehingga pengguna wajib login ulang.
  - **Kadaluwarsa Saat di *Background*:** Jika aplikasi dibiarkan berjalan di *background* melebihi **15 menit** (batas ideal POS agar tetap nyaman saat berpindah aplikasi sebentar namun aman saat ditinggal), sesi otomatis berakhir dan muncul notifikasi *"Sesi Login Berakhir"* menuju layar Login.
- **Kontrol Akses Berbasis Peran (RBAC):**
  - **Supervisor / Admin** dapat langsung beralih akun kasir dari modal profil.
  - **Kasir / User Biasa** wajib memverifikasi kata sandi akun tujuan saat ingin berganti akun.
- **Dual Storage & Stabilitas:**
  - 🔐 **`expo-secure-store`:** Menyimpan JWT `access_token`, sesi login, dan kredensial biometrik terenkripsi.
  - 💾 **`AsyncStorage`:** Menyimpan katalog produk, transaksi, shift, presensi, dan preferensi outlet dengan *rehydration* otomatis saat startup.
  - 🛡️ **`ErrorBoundary` & Penanganan Jaringan:** Menangkap error render tak terduga serta menampilkan feedback visual yang ramah saat koneksi offline atau timeout.

---

## 📁 Struktur Folder Proyek

```text
try_mobile/
├── app/
│   ├── _layout.tsx          # Root Stack layout (Expo Router) & Global Provider
│   ├── index.tsx            # Entry route utama KasirKu
│   └── transaction-detail.tsx # Halaman detail transaksi (router.push / back / replace)
├── assets/
│   ├── icon.jpg             # Logo resmi & launcher icon KasirKu
│   └── qris.jpg             # Aset gambar QRIS pembayaran
├── server/
│   └── pushServer.js        # Helper server push notification (Node.js)
├── src/
│   ├── config/
│   │   └── env.js           # Konfigurasi environment Development vs Production
│   ├── constants/
│   │   ├── initialData.js   # Data awal pre-seeded (produk, karyawan, transaksi, shift, presensi)
│   │   └── theme.js         # Sistem warna, tipografi, dan bayangan
│   ├── context/
│   │   └── KasirContext.js  # Global State Management & AppState Lifecycle
│   ├── types/
│   │   └── kasirku.ts       # Definisi Type & Interface TypeScript
│   ├── services/
│   │   ├── api.js           # Client API & log aktivitas
│   │   ├── externalMenuApi.ts # Fetch endpoint eksternal (.then / Promise.resolve / reject)
│   │   ├── jwt.js           # Helper JWT (Header.Payload.Signature)
│   │   ├── network.js       # Pemantau status koneksi online/offline
│   │   ├── notifications.js # Layanan notifikasi perangkat (expo-notifications)
│   │   ├── secureStorage.js # SecureStore, Biometrik & kebijakan sesi user
│   │   └── storage.js       # AsyncStorage & inisialisasi data awal
│   ├── utils/
│   │   ├── alert.js         # Cross-platform alert helper
│   │   └── errorHandler.js  # Klasifikasi & pemformatan error ramah pengguna
│   ├── components/
│   │   ├── ApiStateView.js  # Tampilan status loading, empty, offline, & error
│   │   ├── CartModal.js     # Drawer keranjang pesanan
│   │   ├── ErrorBoundary.js # Penangkap error global aplikasi
│   │   ├── Header.js        # Header universal & menu profil/logout
│   │   ├── PaymentModal.js  # Modal pembayaran Tunai & QRIS
│   │   ├── ProductCard.js   # Kartu produk memoized
│   │   └── ReceiptModal.js  # Modal Nota Digital & Share
│   └── screens/
│       ├── AboutScreen.js   # Halaman identitas aplikasi & info perangkat
│       ├── AuthScreen.js    # Halaman Login, Registrasi, & Biometrik
│       ├── KasirScreen.js   # Halaman Kasir POS
│       ├── MenuScreen.js    # Halaman Katalog Menu & Harga
│       ├── PresensiScreen.js# Halaman Presensi Kamera & Lokasi GPS
│       ├── RiwayatScreen.js # Halaman Riwayat Transaksi & Omset
│       └── ShiftScreen.js   # Halaman Manajemen Shift & Rekonsiliasi Kas
├── App.js                   # Konten utama aplikasi & navigasi adaptif (Mobile/Desktop)
├── app.json                 # Konfigurasi identitas, izin perangkat, & plugin Expo
├── eas.json                 # Konfigurasi Expo EAS Build (development, preview, production)
├── package.json             # Dependensi & entry point expo-router
└── tsconfig.json            # Konfigurasi TypeScript
```

---

## 🚀 Cara Menjalankan Lokal

1. Salin template environment (opsional, untuk konfigurasi publik):
   ```bash
   cp .env.example .env
   ```
2. Install seluruh dependensi:
   ```bash
   npm install
   ```
3. Jalankan server Expo:
   ```bash
   npx expo start
   ```
   *(Tekan `w` untuk membuka di browser Web Desktop, atau scan QR Code menggunakan **Expo Go** di Android/iOS. Gunakan `npx expo start --tunnel` jika berbeda jaringan Wi-Fi).*

---

## 📦 Rilis APK & Bundle Web

- **Unduh `app.apk` versi terbaru** dan **`web-dist.zip`** pada halaman **GitHub Releases** repository ini.
- Untuk membangun APK Android melalui Expo EAS:
  ```bash
  npx eas-cli build -p android --profile preview
  ```
- Untuk membuat bundle web statis secara lokal:
  ```bash
  npx expo export --platform web
  npx serve dist
  ```

---

## 🎬 Video Marketing & Pameran

- **Instagram (Publik):** *(Tambahkan link Instagram Reels/Feed Anda di sini setelah diunggah dengan mention/tag `gitkarya.rajatransform.com`)*
