/**
 * Standardized Error Handler (Detect -> Classify -> Inform User -> Recover)
 * Mengubah berbagai jenis error (timeout, offline, API 4xx/5xx, invalid response, unexpected)
 * menjadi pesan bahasa Indonesia yang ramah tanpa membocorkan stack trace / detail sensitif.
 */

export function classifyAndFormatError(error, fallbackContext = 'memproses data') {
  if (!error) {
    return {
      category: 'unexpected',
      title: 'Terjadi Kesalahan',
      message: `Gagal ${fallbackContext}. Silakan coba lagi.`,
      canRetry: true,
    };
  }

  // 1. Offline / Network Error
  if (
    error.type === 'offline' ||
    error.isOffline ||
    error.message?.includes('Network request failed') ||
    error.message?.includes('Failed to fetch')
  ) {
    return {
      category: 'offline',
      title: 'Tidak Ada Koneksi Internet',
      message: 'Periksa koneksi Wi-Fi atau data seluler Anda, lalu coba lagi.',
      canRetry: true,
    };
  }

  // 2. Timeout
  if (error.type === 'timeout' || error.isTimeout || error.name === 'AbortError') {
    return {
      category: 'timeout',
      title: 'Waktu Permintaan Habis',
      message: 'Server terlalu lama merespons. Silakan periksa jaringan dan coba lagi.',
      canRetry: true,
    };
  }

  // 3. Invalid Response / Data Format Error
  if (
    error.name === 'SyntaxError' ||
    error.type === 'invalid_response' ||
    error.message?.includes('JSON')
  ) {
    return {
      category: 'invalid_response',
      title: 'Format Data Tidak Sesuai',
      message: `Data yang diterima saat ${fallbackContext} tidak lengkap. Silakan muat ulang.`,
      canRetry: true,
    };
  }

  // 4. API Failure (4xx / 5xx)
  if (error.status >= 400 && error.status < 500) {
    return {
      category: '4xx',
      title: error.status === 401 ? 'Sesi Berakhir' : 'Permintaan Tidak Dapat Diproses',
      message:
        error.status === 401
          ? 'Sesi login Anda telah berakhir. Silakan masuk kembali.'
          : error.friendlyMessage || `Gagal ${fallbackContext}. Periksa kembali input Anda.`,
      canRetry: error.status !== 401,
    };
  }

  if (error.status >= 500) {
    return {
      category: '5xx',
      title: 'Gangguan Server',
      message: 'Layanan server sedang mengalami gangguan sementara. Silakan coba beberapa saat lagi.',
      canRetry: true,
    };
  }

  // 5. Unexpected Error (tanpa membocorkan stack trace / detail internal)
  return {
    category: 'unexpected',
    title: 'Terjadi Kendala Sementara',
    message: `Tidak dapat ${fallbackContext} saat ini. Silakan coba lagi.`,
    canRetry: true,
  };
}

/**
 * Validasi aman terhadap payload array dari API/Storage agar UI tidak crash.
 */
export function ensureArrayPayload(data) {
  return Array.isArray(data) ? data : [];
}
