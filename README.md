# KasirKu – Aplikasi Kasir, Presensi, dan Manajemen Shift Berbasis Mobile

Aplikasi mobile kasir modern (**Point of Sale**) yang mengintegrasikan pencatatan pesanan, katalog menu, pembuatan nota transaksi otomatis, presensi kehadiran pekerja, dan manajemen pergantian shift kasir (rekonsiliasi saldo fisik vs sistem).

Aplikasi ini dibangun menggunakan **React Native + Expo SDK 58** dengan bahasa **JavaScript** dan arsitektur **Dual Storage** (`AsyncStorage` pre-seeded + `expo-secure-store`), siap dijalankan langsung di smartphone melalui **Expo Go**, **APK Android**, maupun **Web Desktop**.

---

## 🛠️ Tech Stack

- **Framework:** React Native `0.88.2` + Expo `~58.1.4` (Android, iOS, & Web)
- **Navigasi & UI:** React Context API (`KasirContext`) + Adaptive Layout (Bottom Tab Bar di Mobile & Sidebar + Grid di Tablet/Web Desktop)
- **Storage & Keamanan:** `AsyncStorage` (Pre-seeded data awal & operasional offline) + `expo-secure-store` (JWT Token & Sesi Biometrik)
- **Device Access:** `expo-camera`, `expo-location`, `expo-device`, `expo-local-authentication`, `expo-notifications`, `expo-sensors`

---

## 🔑 Akun Demo (Wajib Aktif)

| Role | Username / Email | Password |
| :--- | :--- | :--- |
| **Admin / Supervisor** | `admin` / `admin@kasirku.com` | `admin123` |
| **Kasir & Barista** | `syauqi` / `syauqi@kasirku.com` | `password123` |
| **Kasir & Kitchen** | `siti` / `siti@kasirku.com` | `password123` |

---

## 🌟 Masalah, Target, dan Solusi

### 1. Masalah
1. **Pencatatan Manual Rawan Kesalahan**: Transaksi penjualan, penghitungan kembalian/diskon, presensi, dan pergantian shift yang masih dicatat manual berisiko tinggi menimbulkan human-error.
2. **Kurangnya Transparansi & Akuntabilitas Karyawan**: Pemilik usaha kesulitan memastikan siapa kasir yang bertugas pada tiap transaksi serta memverifikasi kehadiran dan lokasi kerja kasir secara nyata.
3. **Selisih Kas Saat Serah Terima Shift**: Sering terjadi ketidaksesuaian antara uang tunai fisik di laci kasir dengan total penjualan di catatan saat tutup shift.
4. **Keterbatasan Akses Lintas Perangkat**: Aplikasi kasir konvensional sering hanya nyaman di satu ukuran layar atau sulit digunakan di smartphone, tablet, maupun browser desktop secara bersamaan.

### 2. Target
1. **UMKM, Kafe, Restoran, dan Toko Ritel**: Menyediakan aplikasi kasir (*Point of Sale*) yang cepat, ringan, dan mudah dioperasikan oleh kasir maupun pemilik usaha.
2. **Multi-Perangkat & Multi-Platform**: Mendukung penggunaan di smartphone (Android & iOS, portrait/landscape), tablet, hingga web desktop dalam satu codebase.
3. **Keamanan & Keandalan Operasional**: Menjaga sesi login kasir tetap aman (token terenkripsi, biometrik, dan batas sesi 12 jam) serta memastikan data operasional tetap aman saat aplikasi masuk *background* maupun kondisi jaringan tidak stabil.

### 3. Solusi
1. **Kasir Digital Terintegrasi**: Pemilihan menu cepat, catatan per item, diskon otomatis, pembayaran Tunai (hitung kembalian) maupun QRIS, serta pembuatan **Nota Digital** yang dapat dibagikan langsung.
2. **Manajemen Shift & Rekonsiliasi Kas Otomatis**: Input modal awal laci (*Opening Cash*), rekap penjualan Tunai & QRIS secara real-time, serta verifikasi uang fisik saat tutup shift (*Closing Cash*) dengan deteksi selisih otomatis.
3. **Presensi Berbasis Bukti Kamera & GPS**: Clock-In dan Clock-Out menggunakan kamera langsung (*timestamp watermark*) serta verifikasi koordinat lokasi outlet (`Latitude`, `Longitude`, `Akurasi`).
4. **Notifikasi & Navigasi Responsif**: Notifikasi perangkat otomatis saat pesanan selesai yang langsung mengarahkan ke detail struk di Riwayat, serta tampilan adaptif (Bottom Tab Bar di HP, Sidebar & Grid Multi-Kolom di Tablet/Web Desktop).

---

## 📱 Core Fitur Terbaru

### 1. Kasir (Point of Sale)
- Filter kategori menu (*Semua, Makanan, Minuman, Snack, Paket*) dan pencarian menu real-time.
- Tampilan adaptif: daftar 1 kolom di HP portrait dan grid multi-kolom (2–3 kolom) di Tablet, Landscape, dan Web Desktop.
- Kontrol kuantitas (`+` / `-`), deteksi batas stok, dan catatan kustom per item (*misal: "Kurang manis", "Pedas"*).
- **Sensor Akselerometer (*Shake to Clear*)**: Goyangkan perangkat untuk mengosongkan keranjang belanja dengan konfirmasi aman, disertai umpan balik getar (*haptic*).
- Floating Bar Keranjang & Drawer Keranjang lengkap.
- Pembayaran fleksibel:
  - **Tunai / Cash**: Tombol pecahan uang cepat (*Uang Pas, Rp 20.000, Rp 50.000, Rp 100.000*), input nominal kustom, dan hitung uang kembalian otomatis.
  - **QRIS Digital**: Tampilan kode QRIS lengkap dengan nominal pembayaran dan fitur perbesar QR.
  - Fitur diskon persentase (*Normal, 5%, 10%, 15%*).

### 2. Nota Digital & Notifikasi Pesanan Selesai
- Desain struk belanja digital bergaya thermal receipt lengkap dengan info outlet, nomor nota unik, tanggal & waktu, nama kasir, shift, rincian item, diskon, dan metode pembayaran.
- Tombol **Bagikan Nota** via native Share dialog (WhatsApp, Notes, dll.).
- **Device Notification (`expo-notifications`)**: Saat transaksi selesai, sistem memicu notifikasi perangkat dan banner in-app; mengetuk notifikasi langsung mengarahkan kasir ke tab **Riwayat** dan membuka struk transaksi terkait.

### 3. Katalog Menu & Harga
- Daftar menu tervirtualisasi (`FlatList`) beserta harga jual, harga modal, dan sisa stok.
- Tambah, edit, dan hapus menu dengan dialog konfirmasi serta toggle ketersediaan cepat (*Tersedia / Habis*).
- Penanganan status API lengkap (*Loading, Retrying, Empty, Timeout, Offline, Error 4xx/5xx*).

### 4. Manajemen Shift & Rekonsiliasi Kas
- Informasi shift aktif (*Pagi, Siang, Malam*), jam mulai, dan kasir yang bertugas.
- Perhitungan otomatis **Uang Seharusnya di Laci** (*Modal Awal + Penjualan Tunai*).
- **Tutup Shift & Rekap Kasir**: Input uang fisik aktual di laci dengan deteksi selisih otomatis (*Kas Sesuai, Kelebihan Kas, atau Kekurangan Kas*), catatan serah terima, dan riwayat shift.

### 5. Presensi Kamera & Lokasi Outlet (GPS)
- Jam digital real-time (*Live Clock*) dan deteksi otomatis status *Tepat Waktu* atau *Terlambat* saat Clock-In, serta perhitungan durasi kerja saat Clock-Out.
- **Kamera Presensi (`expo-camera`)**: Pengambilan foto bukti kehadiran dengan panduan bingkai wajah, switch kamera depan/belakang, dan watermark waktu + identitas kasir secara live.
- **Lokasi Outlet (`expo-location`)**: Mengambil koordinat GPS (*Latitude, Longitude, Akurasi*) dengan penanganan izin lokasi yang aman.
- Log riwayat kehadiran pekerja lengkap dengan preview foto bukti presensi.

### 6. Riwayat Transaksi & Ringkasan Keuangan
- Ringkasan total omset, jumlah order, total penjualan Tunai, dan total QRIS.
- Filter transaksi (*Semua, Tunai, QRIS*) dengan layout adaptif 1–2 kolom.
- Ketuk kartu transaksi mana saja untuk membuka kembali **Nota Digital**.

### 7. Otentikasi, Biometrik, Sesi 12 Jam & Dual-Storage
- **Login, Registrasi & Biometrik (`expo-local-authentication`)**: Login menggunakan username/email + password atau verifikasi biometrik perangkat (Face ID / Sidik Jari), dilengkapi sensor getar saat kata sandi salah.
- **Batas Sesi 12 Jam & Auto-Logout**: Token JWT dan sesi login berlaku 12 jam; jika melewati batas waktu saat aplikasi dibuka ulang atau kembali dari *background*, sistem otomatis logout, menampilkan notifikasi *"Sesi Login Berakhir"*, dan mengarahkan kembali ke halaman Login.
- **Switch Akun Kasir**: Supervisor dapat beralih akun langsung, sedangkan non-supervisor wajib verifikasi kata sandi.
- **Arsitektur Dual Storage**:
  - 🔐 **Secure Storage (`expo-secure-store`)**: Menyimpan token JWT, sesi login, dan data biometrik terenkripsi di Keystore/Keychain.
  - 💾 **Local Storage (`AsyncStorage`)**: Menyimpan katalog menu, riwayat shift, transaksi, presensi, dan preferensi aplikasi.

### 8. Tentang Aplikasi & Informasi Perangkat (`AboutScreen`)
- Menampilkan logo resmi **KasirKu**, `Application ID` (`com.kasirku.app`), `App Version`, `Build Number`, mode `Environment` (*Development / Production*), dan nama outlet aktif.
- Menampilkan **Informasi Perangkat (`expo-device`)** yang sedang digunakan (*Model Perangkat, Merek/Manufaktur, Sistem Operasi, dan Tipe Akses*).

### 9. State Management, App Lifecycle, Optimasi Performa & Production Readiness
- **Global State & Lifecycle (`KasirContext` + `AppState`)**: Sinkronisasi state lintas halaman, persistensi otomatis saat *background/inactive*, dan pemulihan state (*rehydration*) setelah aplikasi ditutup paksa.
- **Optimasi Performa**: Penggunaan `FlatList`, `React.memo`, `useMemo`, `useCallback`, serta cleanup seluruh listener dan timer untuk mencegah *memory leak*.
- **Stabilitas & Release (`ErrorBoundary`, `env.js`, `eas.json`)**: Penangkap error global agar aplikasi tidak force-close, pemisahan environment Development/Production, serta konfigurasi build **Expo EAS** (Android APK/AAB & iOS IPA).

---

## 📁 Struktur Folder Proyek

```
try_mobile/
├── assets/                  # Icon dan asset visual
├── src/
│   ├── constants/
│   │   ├── initialData.js   # Data awal produk, pekerja, info toko
│   │   └── theme.js         # Sistem warna, tipografi, bayangan (shadow)
│   ├── services/
│   │   ├── jwt.js           # Generator & Verifikator standar JWT (Header.Payload.Signature)
│   │   ├── api.js           # API Service, Client interceptor, & Protected Endpoint
│   │   ├── storage.js       # Local Storage (AsyncStorage) untuk operasional offline
│   │   └── secureStorage.js # Secure Storage (Hardware Keystore/Keychain) untuk access_token
│   ├── components/
│   │   ├── Header.js        # Header atas dengan profil kasir, logout & status shift
│   │   ├── ProductCard.js   # Kartu produk dengan kontrol jumlah & stok
│   │   ├── CartModal.js     # Drawer keranjang pesanan
│   │   ├── PaymentModal.js  # Modal pembayaran Tunai & QRIS
│   │   └── ReceiptModal.js  # Modal Nota Digital + Fitur Share
│   ├── screens/
│   │   ├── AuthScreen.js    # Layar Autentikasi (Login, Register & Modal Token Diterima)
│   │   ├── KasirScreen.js   # Layar Kasir POS utama
│   │   ├── MenuScreen.js    # Layar Manajemen Menu & Harga (Toggle Responsif & Sync API)
│   │   ├── ShiftScreen.js   # Layar Buka & Tutup Shift (Rekonsiliasi Kas)
│   │   ├── PresensiScreen.js# Layar Presensi Masuk & Pulang Pekerja
│   │   └── RiwayatScreen.js # Layar Riwayat Transaksi & Ringkasan Omset
├── App.js                   # State Utama, Navigasi Tab, Uji Coba Token & Log Console
├── app.json                 # Konfigurasi Expo
├── babel.config.js          # Babel preset Expo
└── package.json             # Dependensi proyek
```

---

## 🔐 Implementasi Token Authentication (Sesuai Materi Kuliah)

Aplikasi telah mengimplementasikan arsitektur keamanan API berbasis token sesuai Task 01, Task 02, dan Task 03:

### 1. Task 01 – Login & Store Access Token (SecureStore)
- Pengguna memasukkan username/email dan password di layar Login.
- Request dikirimkan ke endpoint `POST /login`.
- Server mengembalikan response JSON berisi `access_token` (format standar JWT: `Header.Payload.Signature`) dan data user.
- Token disimpan secara aman di perangkat menggunakan `SecureStore` (Hardware Keystore di Android / Keychain di iOS) dengan key `"access_token"`.
- Muncul modal konfirmasi *"Login Berhasil: Token berhasil diterima dan disimpan"* lengkap dengan preview token.

### 2. Task 02 – Attach Token to Protected API Request
- Saat membuka katalog menu atau memuat data, aplikasi mengambil token dari SecureStore:
  `const token = await SecureStore.getItemAsync("access_token");`
- Token dikirimkan melalui header `Authorization`:
  `Authorization: Bearer <access_token>`
- Server memvalidasi tanda tangan (signature) dan masa berlaku (*exp*) token:
  - **Jika token valid**: Mengembalikan data menu (HTTP 200 OK).
  - **Jika tanpa token / tidak valid**: Server menolak dengan status HTTP 401 Unauthorized.

### 3. Task 03 – Protect Session & Logout (Hapus Token)
- Pengguna dapat keluar kapan saja dengan menekan tombol Logout di Header atau Modal Profil.
- Token dihapus secara permanen dari SecureStore:
  `await SecureStore.deleteItemAsync("access_token");`
- State `authSession` direset menjadi `null` dan aplikasi secara otomatis kembali ke layar Login (*Unauthenticated*).

---

## ⚡ Implementasi Sprint 05 – Error Handling, Loading, Timeout, & Offline

Sesuai materi **Sprint 05 Mobile Programming** (TASK 01, TASK 02, TASK 03, dan FINAL CHECKLIST), aplikasi KasirKu telah dilengkapi dengan penanganan kondisi API dan jaringan yang tangguh:

### 1. Task 01 – Handle API Error (2xx, 4xx, 5xx, & Network)
- **Status 2xx (Success)**: Menampilkan katalog menu dan daftar harga ketika request berhasil diterima.
- **Status 4xx (Client Error)**: Menangani error client seperti `404 Not Found` atau `401 Unauthorized`. Menampilkan ilustrasi peringatan merah *"Data tidak ditemukan. Menu yang Anda cari tidak tersedia. (404 Not Found)"* disertai tombol *"Coba Lagi"*. Data tidak ditampilkan saat gagal.
- **Status 5xx (Server Error)**: Menangani gangguan server seperti `500 Internal Server Error`. Menampilkan icon stack server rusak *"Terjadi kesalahan pada server. Server sedang mengalami gangguan. Silakan coba lagi nanti. (500 Internal Server Error)"* disertai tombol *"Coba Lagi"*.
- **Response Diperiksa**: Menggunakan kode standar:
  ```javascript
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }
  const data = await response.json();
  ```

### 2. Task 02 – Loading, Error & Retry Flow
- **Alur Request**: `REQUEST -> LOADING -> ERROR -> RETRY -> REQUEST AGAIN`.
- **Loading State**: Spinner animasi lingkaran + teks *"Memuat data... Mohon tunggu sebentar."*.
- **Retrying State**: Ketika tombol *"Coba Lagi"* ditekan, tampilan bertransisi ke *"Mencoba lagi... Mengambil data terbaru."*.
- **Retry Mechanism**: Mengirim ulang request ke API secara otomatis tanpa perlu restart aplikasi.

### 3. Task 03 – Handle Offline & Feedback Jaringan
- **Alur Offline**: `REQUEST -> NO INTERNET -> OFFLINE STATE -> USER FEEDBACK -> RETRY`.
- **Offline State**: Icon Wi-Fi silang merah + teks *"Tidak ada koneksi internet. Periksa koneksi Anda dan coba lagi."* + tombol *"Coba Lagi"*.
- **Offline Banner Global**: Banner merah melayang di bawah Header pada seluruh halaman saat offline terdeteksi.
- **Auto Reconnect / Retry**: Menampilkan *"Mencoba lagi... Menghubungkan ke internet."* lalu memuat data normal saat koneksi kembali aktif.

### 4. Sprint 05 – Integrasi Langsung Pada Siklus Hidup Aplikasi
Fitur error handling, loading, timeout, dan offline diterapkan secara langsung pada siklus hidup aplikasi (*natural & native application lifecycle*):
- **Deteksi Jaringan Nyata**: Aplikasi mendeteksi status internet HP/Browser secara langsung. Jika Wi-Fi atau data seluler dimatikan, aplikasi langsung menampilkan **Offline State View** dan **Banner Global Offline**.
- **Pull to Refresh**: Pengguna dapat menarik layar ke bawah (*pull-to-refresh*) untuk memuat ulang data terbaru dari API.
- **Empty State Alami**: Jika belum ada menu di database lokal, aplikasi otomatis menampilkan ilustrasi kotak kosong (*"Belum ada data"*) dan tombol *"Muat Menu Bawaan"*.
- **Timeout Otomatis**: Jika request melebihi batas waktu 4 detik, request dibatalkan (*Abort*) dan memicu tampilan *"Waktu permintaan habis"*.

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
   *(Tekan `w` untuk membuka di browser Web Desktop, atau scan QR Code menggunakan **Expo Go** di Android/iOS).*

---

## 📦 Rilis APK & Bundle Web

- **Unduh `app.apk` versi terbaru** dan **`web-dist.zip`** pada halaman **GitHub Releases** repository ini.
- Untuk membuat bundle web statis secara lokal:
  ```bash
  npx expo export --platform web
  npx serve dist
  ```

---

## 🎬 Video Marketing & Pameran

- **Instagram (Publik):** *(Tambahkan link Instagram Reels/Feed Anda di sini setelah diunggah dengan mention/tag `gitkarya.rajatransform.com`)*
