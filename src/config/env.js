/**
 * Konfigurasi Environment Terpusat (Development vs Production)
 *
 * Aturan Keamanan:
 * - Hanya variabel publik non-sensitif (EXPO_PUBLIC_*) yang boleh dibaca di client.
 * - Jangan pernah menyimpan API secret, private key, atau kredensial di file ini atau .env client.
 */

const rawEnv = process.env.EXPO_PUBLIC_APP_ENV || (__DEV__ ? 'development' : 'production');
const isProduction = rawEnv === 'production' && !__DEV__;

const rawApiUrl = process.env.EXPO_PUBLIC_API_URL || 'https://api.kasirku.id';

// Pastikan endpoint produksi selalu menggunakan HTTPS
const resolvedApiBaseUrl =
  isProduction && rawApiUrl.startsWith('http://')
    ? rawApiUrl.replace('http://', 'https://')
    : rawApiUrl;

export const ENV = {
  appEnv: isProduction ? 'production' : 'development',
  isDev: !isProduction,
  isProd: isProduction,
  apiBaseUrl: resolvedApiBaseUrl,
  apiTimeoutMs: 4000,
  // Nonaktifkan verbose debug logging di production agar tidak membocorkan detail/token
  enableVerboseLogs: !isProduction,
};
