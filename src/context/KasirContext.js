/**
 * KasirContext (Global State Management & App Lifecycle)
 *
 * 1. Cakupan State:
 *    - State Global (Context API): activeEmployee, activeShift, storeInfo, appPreferences,
 *      authSession, appState, dan isHydrated (dipakai lintas halaman: Kasir, Shift, Presensi, Header).
 *    - State Lokal (tetap di masing-masing screen/komponen): input form, modal buka/tutup,
 *      keranjang belanja sementara, dan filter pencarian.
 *
 * 2. State Persistence (Penyimpanan & Pemulihan / Rehydration):
 *    - Data non-sensitif (preferensi outlet, kasir aktif, shift aktif, info toko) disimpan
 *      ke AsyncStorage via StorageService dan dipulihkan saat startup (hydrateGlobalState).
 *    - Data sensitif (JWT access_token, kredensial, sesi auth) tetap disimpan terenkripsi
 *      di SecureStore via AuthService (tidak pernah disimpan di AsyncStorage biasa).
 *
 * 3. App Lifecycle (AppState):
 *    - Memantau transisi 'active' (foreground), 'inactive' (transisi iOS), dan 'background'
 *      (termasuk persiapan sebelum proses terminated).
 *    - Membersihkan listener dengan subscription.remove() pada cleanup useEffect.
 */

import React, { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react';
import { AppState } from 'react-native';
import { StorageService } from '../services/storage';
import { AuthService } from '../services/secureStorage';
import { ApiEventLogs } from '../services/api';

const KasirContext = createContext(null);

export function KasirProvider({ children }) {
  // Global Operational & Session States
  const [isHydrated, setIsHydrated] = useState(false);
  const [authSession, setAuthSession] = useState(null);
  const [sessionExpiredNotice, setSessionExpiredNotice] = useState(false);
  const [activeEmployee, setActiveEmployeeState] = useState(null);
  const [activeShift, setActiveShiftState] = useState(null);
  const [storeInfo, setStoreInfoState] = useState(null);
  const [appPreferences, setAppPreferences] = useState({
    soundEffects: true,
    autoSyncOnResume: true,
    compactReceipt: false,
    lastActiveAt: null,
  });

  // App Lifecycle State ('active' | 'inactive' | 'background')
  const [appState, setAppState] = useState(AppState.currentState || 'active');
  const appStateRef = useRef(AppState.currentState || 'active');
  const [lastLifecycleInfo, setLastLifecycleInfo] = useState({
    state: AppState.currentState || 'active',
    updatedAt: new Date().toISOString(),
  });

  // Refs untuk akses nilai terbaru saat transisi background tanpa re-subscribe listener
  const activeShiftRef = useRef(activeShift);
  const activeEmployeeRef = useRef(activeEmployee);
  const appPreferencesRef = useRef(appPreferences);

  useEffect(() => {
    activeShiftRef.current = activeShift;
  }, [activeShift]);

  useEffect(() => {
    activeEmployeeRef.current = activeEmployee;
  }, [activeEmployee]);

  useEffect(() => {
    appPreferencesRef.current = appPreferences;
  }, [appPreferences]);

  // 1. Hydration / Rehydration saat aplikasi pertama kali dijalankan (atau setelah terminated)
  const hydrateGlobalState = useCallback(async () => {
    try {
      await StorageService.init();
      await AuthService.init();

      // Hanguskan token sesi sebelumnya ketika aplikasi ditutup penuh (terminated) dan dibuka ulang
      const expiredOnClose = await AuthService.expireSessionOnAppClose();

      const [activeEmp, shift, store, prefs] = await Promise.all([
        StorageService.getActiveEmployee(),
        StorageService.getActiveShift(),
        StorageService.getStoreInfo(),
        StorageService.getAppPreferences(),
      ]);

      setActiveEmployeeState(activeEmp || null);
      setActiveShiftState(shift || null);
      setStoreInfoState(store || null);
      if (prefs) setAppPreferences(prefs);
      setAuthSession(null);
      if (expiredOnClose) {
        setSessionExpiredNotice(true);
      }
    } catch (err) {
      console.warn('[KasirContext] Gagal melakukan rehydration state:', err);
    } finally {
      setIsHydrated(true);
    }
  }, []);

  useEffect(() => {
    hydrateGlobalState();
  }, [hydrateGlobalState]);

  // 2. Setter konsisten yang sekaligus menyimpan state non-sensitif ke AsyncStorage
  const setActiveEmployee = useCallback(async (emp) => {
    setActiveEmployeeState(emp);
    if (emp) {
      await StorageService.setActiveEmployee(emp);
    }
  }, []);

  const setActiveShift = useCallback(async (shift) => {
    setActiveShiftState(shift);
    await StorageService.setActiveShift(shift);
  }, []);

  const setStoreInfo = useCallback(async (store) => {
    setStoreInfoState(store);
    if (store) {
      await StorageService.saveStoreInfo(store);
    }
  }, []);

  const updateAppPreferences = useCallback(async (partialPrefs) => {
    const updated = await StorageService.saveAppPreferences(partialPrefs);
    setAppPreferences(updated);
    return updated;
  }, []);

  // 3. AppState Lifecycle Listener ('active', 'inactive', 'background') + Cleanup
  useEffect(() => {
    const handleAppStateChange = async (nextAppState) => {
      const prevState = appStateRef.current;
      appStateRef.current = nextAppState;
      setAppState(nextAppState);

      const nowIso = new Date().toISOString();
      setLastLifecycleInfo({
        previousState: prevState,
        state: nextAppState,
        updatedAt: nowIso,
      });

      if (nextAppState === 'background') {
        // Catat waktu masuk background untuk batas idle POS (15 menit) & simpan state operasional
        try {
          await AuthService.markBackgrounded();
          if (activeShiftRef.current) {
            await StorageService.setActiveShift(activeShiftRef.current);
          }
          if (activeEmployeeRef.current) {
            await StorageService.setActiveEmployee(activeEmployeeRef.current);
          }
          await StorageService.saveAppPreferences({
            ...appPreferencesRef.current,
            lastActiveAt: nowIso,
          });
          ApiEventLogs.add('LIFE', `AppState -> ${nextAppState}`, 'Timer background 15 menit dimulai');
        } catch (err) {
          console.warn('[AppState] Gagal menyimpan state saat background:', err);
        }
      } else if (nextAppState === 'inactive') {
        try {
          if (activeShiftRef.current) {
            await StorageService.setActiveShift(activeShiftRef.current);
          }
          if (activeEmployeeRef.current) {
            await StorageService.setActiveEmployee(activeEmployeeRef.current);
          }
        } catch (err) {}
      } else if (
        nextAppState === 'active' &&
        (prevState === 'background' || prevState === 'inactive')
      ) {
        // Aplikasi kembali aktif (Foreground): cek timeout background (15 menit) & masa berlaku sesi 12 jam
        try {
          const bgExpired = await AuthService.checkBackgroundTimeout();
          const sessionResult = bgExpired ? { expired: true } : await AuthService.getValidSession();
          if (bgExpired || sessionResult?.expired) {
            setAuthSession(null);
            setSessionExpiredNotice(true);
            ApiEventLogs.add(
              'LIFE',
              'Session Expired',
              bgExpired ? 'Background > 15 menit -> auto logout' : 'Sesi melebihi 12 jam -> auto logout'
            );
          }

          if (appPreferencesRef.current?.autoSyncOnResume) {
            const [freshShift, freshEmp, freshStore] = await Promise.all([
              StorageService.getActiveShift(),
              StorageService.getActiveEmployee(),
              StorageService.getStoreInfo(),
            ]);
            if (freshShift !== undefined) setActiveShiftState(freshShift);
            if (freshEmp) setActiveEmployeeState(freshEmp);
            if (freshStore) setStoreInfoState(freshStore);
          }
          ApiEventLogs.add('LIFE', 'AppState -> active', 'Aplikasi kembali aktif (foreground)');
        } catch (err) {
          console.warn('[AppState] Gagal sinkronisasi saat resume:', err);
        }
      }
    };

    const subscription = AppState.addEventListener('change', handleAppStateChange);

    // Cleanup wajib untuk mencegah memory leak saat komponen unmount
    return () => {
      subscription.remove();
    };
  }, []);

  const clearSessionExpiredNotice = useCallback(() => {
    setSessionExpiredNotice(false);
  }, []);

  const value = {
    isHydrated,
    authSession,
    setAuthSession,
    sessionExpiredNotice,
    setSessionExpiredNotice,
    clearSessionExpiredNotice,
    activeEmployee,
    setActiveEmployee,
    activeShift,
    setActiveShift,
    storeInfo,
    setStoreInfo,
    appPreferences,
    updateAppPreferences,
    appState,
    lastLifecycleInfo,
    hydrateGlobalState,
  };

  return <KasirContext.Provider value={value}>{children}</KasirContext.Provider>;
}

export function useKasir() {
  const ctx = useContext(KasirContext);
  if (!ctx) {
    throw new Error('useKasir harus digunakan di dalam <KasirProvider>');
  }
  return ctx;
}
