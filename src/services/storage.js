import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  INITIAL_PRODUCTS,
  INITIAL_EMPLOYEES,
  INITIAL_STORE_INFO,
  INITIAL_TRANSACTIONS,
  INITIAL_SHIFT_HISTORY,
  INITIAL_ATTENDANCE,
} from '../constants/initialData';

const KEYS = {
  PRODUCTS: '@kasirku_products',
  EMPLOYEES: '@kasirku_employees',
  ACTIVE_EMPLOYEE: '@kasirku_active_employee',
  ACTIVE_SHIFT: '@kasirku_active_shift',
  SHIFT_HISTORY: '@kasirku_shift_history',
  ATTENDANCE: '@kasirku_attendance',
  TRANSACTIONS: '@kasirku_transactions',
  STORE_INFO: '@kasirku_store_info',
  LOGIN_HISTORY: '@kasirku_login_history',
  APP_PREFERENCES: '@kasirku_app_preferences',
};

const DEFAULT_PREFERENCES = {
  soundEffects: true,
  autoSyncOnResume: true,
  compactReceipt: false,
  lastActiveAt: null,
};

// Memory fallback in case storage has issues or is initializing
let memoryStorage = {};

const safeGet = async (key, fallback) => {
  try {
    const raw = await AsyncStorage.getItem(key);
    if (raw) return JSON.parse(raw);
    if (memoryStorage[key]) return memoryStorage[key];
    return fallback;
  } catch (e) {
    console.warn(`Storage get error for ${key}:`, e);
    return memoryStorage[key] || fallback;
  }
};

const safeSet = async (key, value) => {
  try {
    memoryStorage[key] = value;
    await AsyncStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (e) {
    console.warn(`Storage set error for ${key}:`, e);
    return false;
  }
};

export const StorageService = {
  // Initialization & seeding default data if empty
  init: async () => {
    try {
      const existingProducts = await safeGet(KEYS.PRODUCTS, null);
      if (!existingProducts || existingProducts.length === 0) {
        await safeSet(KEYS.PRODUCTS, INITIAL_PRODUCTS);
      }

      const existingEmployees = await safeGet(KEYS.EMPLOYEES, null);
      if (!existingEmployees || existingEmployees.length === 0) {
        await safeSet(KEYS.EMPLOYEES, INITIAL_EMPLOYEES);
      }

      const activeEmp = await safeGet(KEYS.ACTIVE_EMPLOYEE, null);
      if (!activeEmp) {
        await safeSet(KEYS.ACTIVE_EMPLOYEE, INITIAL_EMPLOYEES[0]);
      }

      const store = await safeGet(KEYS.STORE_INFO, null);
      if (!store) {
        await safeSet(KEYS.STORE_INFO, INITIAL_STORE_INFO);
      }

      const existingTx = await safeGet(KEYS.TRANSACTIONS, null);
      if (!existingTx || existingTx.length === 0) {
        await safeSet(KEYS.TRANSACTIONS, INITIAL_TRANSACTIONS);
      }

      const existingShiftHist = await safeGet(KEYS.SHIFT_HISTORY, null);
      if (!existingShiftHist || existingShiftHist.length === 0) {
        await safeSet(KEYS.SHIFT_HISTORY, INITIAL_SHIFT_HISTORY);
      }

      const existingAttend = await safeGet(KEYS.ATTENDANCE, null);
      if (!existingAttend || existingAttend.length === 0) {
        await safeSet(KEYS.ATTENDANCE, INITIAL_ATTENDANCE);
      }

      // Check active shift - if none, start a default morning shift so app is ready to sell
      const activeShift = await safeGet(KEYS.ACTIVE_SHIFT, null);
      if (!activeShift) {
        const defaultShift = {
          id: 'SHIFT-' + Date.now(),
          shiftName: 'Shift Pagi (07:00 - 15:00)',
          employeeName: INITIAL_EMPLOYEES[0].name,
          employeeId: INITIAL_EMPLOYEES[0].id,
          startTime: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
          startDate: new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }),
          openingCash: 100000, // Rp 100.000 modal awal laci
          status: 'ACTIVE',
          totalCashSales: 0,
          totalQrisSales: 0,
          transactionCount: 0,
        };
        await safeSet(KEYS.ACTIVE_SHIFT, defaultShift);
      }
    } catch (e) {
      console.error('StorageService init error:', e);
    }
  },

  // Products
  getProducts: async () => safeGet(KEYS.PRODUCTS, INITIAL_PRODUCTS),
  saveProducts: async (products) => safeSet(KEYS.PRODUCTS, products),

  // Employees
  getEmployees: async () => safeGet(KEYS.EMPLOYEES, INITIAL_EMPLOYEES),
  saveEmployees: async (employees) => safeSet(KEYS.EMPLOYEES, employees),
  addEmployee: async (emp) => {
    const list = await safeGet(KEYS.EMPLOYEES, INITIAL_EMPLOYEES);
    const exists = list.some((e) => e.id === emp.id || e.name.toLowerCase() === emp.name.toLowerCase());
    if (!exists) {
      const updated = [...list, emp];
      await safeSet(KEYS.EMPLOYEES, updated);
      return updated;
    }
    return list;
  },
  getActiveEmployee: async () => safeGet(KEYS.ACTIVE_EMPLOYEE, INITIAL_EMPLOYEES[0]),
  setActiveEmployee: async (emp) => safeSet(KEYS.ACTIVE_EMPLOYEE, emp),

  // Active Shift
  getActiveShift: async () => safeGet(KEYS.ACTIVE_SHIFT, null),
  setActiveShift: async (shift) => safeSet(KEYS.ACTIVE_SHIFT, shift),
  saveActiveShift: async (shift) => safeSet(KEYS.ACTIVE_SHIFT, shift),

  // Shift History
  getShiftHistory: async () => safeGet(KEYS.SHIFT_HISTORY, []),
  addShiftHistory: async (shiftRecord) => {
    const history = await safeGet(KEYS.SHIFT_HISTORY, []);
    const updated = [shiftRecord, ...history];
    await safeSet(KEYS.SHIFT_HISTORY, updated);
    return updated;
  },

  // Attendance (Presensi)
  getAttendance: async () => safeGet(KEYS.ATTENDANCE, []),
  saveAttendance: async (attendanceList) => safeSet(KEYS.ATTENDANCE, attendanceList),
  recordAttendance: async (record) => {
    const list = await safeGet(KEYS.ATTENDANCE, []);
    const updated = [record, ...list];
    await safeSet(KEYS.ATTENDANCE, updated);
    return updated;
  },

  // Transactions
  getTransactions: async () => safeGet(KEYS.TRANSACTIONS, []),
  addTransaction: async (tx) => {
    const list = await safeGet(KEYS.TRANSACTIONS, []);
    const updated = [tx, ...list];
    await safeSet(KEYS.TRANSACTIONS, updated);

    // Update active shift stats if shift is active
    const activeShift = await safeGet(KEYS.ACTIVE_SHIFT, null);
    if (activeShift && activeShift.status === 'ACTIVE') {
      const isCash = tx.paymentMethod === 'TUNAI';
      const newShift = {
        ...activeShift,
        transactionCount: (activeShift.transactionCount || 0) + 1,
        totalCashSales: (activeShift.totalCashSales || 0) + (isCash ? tx.grandTotal : 0),
        totalQrisSales: (activeShift.totalQrisSales || 0) + (!isCash ? tx.grandTotal : 0),
      };
      await safeSet(KEYS.ACTIVE_SHIFT, newShift);
    }

    return updated;
  },

  // Store Info
  getStoreInfo: async () => safeGet(KEYS.STORE_INFO, INITIAL_STORE_INFO),
  saveStoreInfo: async (info) => safeSet(KEYS.STORE_INFO, info),

  // Login History (Akun-akun yang pernah login sebelumnya)
  getLoginHistory: async () => {
    const defaultHistory = [
      {
        id: 'USR-01',
        employeeId: 'EMP-01',
        name: 'Syauqi Iwan',
        username: 'syauqi',
        email: 'syauqi@kasirku.com',
        role: 'Kasir & Barista',
        lastLoginAt: new Date().toISOString(),
      },
      {
        id: 'USR-03',
        employeeId: 'EMP-03',
        name: 'Administrator',
        username: 'admin',
        email: 'admin@kasirku.com',
        role: 'Supervisor & Kasir',
        lastLoginAt: new Date(Date.now() - 3600000).toISOString(),
      },
      {
        id: 'USR-02',
        employeeId: 'EMP-02',
        name: 'Siti Rahma',
        username: 'siti',
        email: 'siti@kasirku.com',
        role: 'Kasir & Kitchen',
        lastLoginAt: new Date(Date.now() - 86400000).toISOString(),
      },
    ];
    return await safeGet(KEYS.LOGIN_HISTORY, defaultHistory);
  },
  recordLoginHistory: async (user) => {
    if (!user) return [];
    const history = await StorageService.getLoginHistory();
    const filtered = (history || []).filter(
      (h) => h.id !== user.id && h.username?.toLowerCase() !== user.username?.toLowerCase()
    );
    const entry = {
      id: user.id,
      employeeId: user.employeeId,
      name: user.name,
      username: user.username,
      email: user.email,
      role: user.role,
      lastLoginAt: new Date().toISOString(),
    };
    const updated = [entry, ...filtered];
    await safeSet(KEYS.LOGIN_HISTORY, updated);
    return updated;
  },

  // App Preferences (Non-sensitive persisted state)
  getAppPreferences: async () => safeGet(KEYS.APP_PREFERENCES, DEFAULT_PREFERENCES),
  saveAppPreferences: async (prefs) => {
    const current = await safeGet(KEYS.APP_PREFERENCES, DEFAULT_PREFERENCES);
    const merged = { ...DEFAULT_PREFERENCES, ...current, ...prefs };
    await safeSet(KEYS.APP_PREFERENCES, merged);
    return merged;
  },

  // Format IDR Helper
  formatIDR: (amount) => {
    const num = Number(amount) || 0;
    return 'Rp ' + num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  },
};
