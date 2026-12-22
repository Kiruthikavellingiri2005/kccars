import { INITIAL_CARS } from '../data/cars';

export const STORAGE_KEYS = {
  USERS: 'Kovai Users',
  CARS: 'Kovai Cars',
  ENQUIRIES: 'Kovai Enquiries',
  TEST_DRIVES: 'Kovai TestDrives',
  SELL_REQUESTS: 'Kovai SellRequests',
  ADMIN_LOGGED_IN: 'Kovai AdminLoggedIn',
  LOGGED_IN_USER: 'Kovai LoggedInUser',
};

export const ADMIN_DEMO_CREDENTIALS = {
  email: 'admin@kovaicars.in',
  password: 'admin123',
};

function safeParse(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

function safeWrite(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
  window.dispatchEvent(new CustomEvent('kovai-storage-change', { detail: { key } }));
}

export function makeRequestId(prefix) {
  return `${prefix}-${Date.now().toString(36).toUpperCase().slice(-5)}-${Math.floor(100 + Math.random() * 900)}`;
}

export function getCars() {
  const stored = safeParse(STORAGE_KEYS.CARS, null);
  if (!Array.isArray(stored) || stored.length === 0) {
    safeWrite(STORAGE_KEYS.CARS, INITIAL_CARS);
    return INITIAL_CARS;
  }
  return stored;
}

export function saveCars(cars) {
  safeWrite(STORAGE_KEYS.CARS, cars);
}

export function getUsers() {
  return safeParse(STORAGE_KEYS.USERS, []);
}

export function saveUsers(users) {
  safeWrite(STORAGE_KEYS.USERS, users);
}

export function getEnquiries() {
  return safeParse(STORAGE_KEYS.ENQUIRIES, []);
}

export function addEnquiry(entry) {
  const list = getEnquiries();
  const next = [entry, ...list];
  safeWrite(STORAGE_KEYS.ENQUIRIES, next);
  return next;
}

export function getTestDrives() {
  return safeParse(STORAGE_KEYS.TEST_DRIVES, []);
}

export function addTestDrive(entry) {
  const list = getTestDrives();
  const next = [entry, ...list];
  safeWrite(STORAGE_KEYS.TEST_DRIVES, next);
  return next;
}

export function updateTestDriveStatus(id, status) {
  const list = getTestDrives().map((item) => (item.id === id ? { ...item, status } : item));
  safeWrite(STORAGE_KEYS.TEST_DRIVES, list);
  return list;
}

export function getSellRequests() {
  return safeParse(STORAGE_KEYS.SELL_REQUESTS, []);
}

export function addSellRequest(entry) {
  const list = getSellRequests();
  const next = [entry, ...list];
  safeWrite(STORAGE_KEYS.SELL_REQUESTS, next);
  return next;
}

export function isAdminLoggedIn() {
  return localStorage.getItem(STORAGE_KEYS.ADMIN_LOGGED_IN) === 'true';
}

export function setAdminLoggedIn(value) {
  localStorage.setItem(STORAGE_KEYS.ADMIN_LOGGED_IN, value ? 'true' : 'false');
  window.dispatchEvent(
    new CustomEvent('kovai-storage-change', { detail: { key: STORAGE_KEYS.ADMIN_LOGGED_IN } })
  );
}

export function getLoggedInUser() {
  return safeParse(STORAGE_KEYS.LOGGED_IN_USER, null);
}

export function setLoggedInUser(user) {
  if (!user) {
    localStorage.removeItem(STORAGE_KEYS.LOGGED_IN_USER);
  } else {
    localStorage.setItem(STORAGE_KEYS.LOGGED_IN_USER, JSON.stringify(user));
  }
  window.dispatchEvent(
    new CustomEvent('kovai-storage-change', { detail: { key: STORAGE_KEYS.LOGGED_IN_USER } })
  );
}

export function seedInitialRequestsIfEmpty() {
  if (getEnquiries().length === 0) {
    safeWrite(STORAGE_KEYS.ENQUIRIES, [
      {
        id: 'ENQ-SEED-101',
        name: 'Karthik Subramanian',
        email: 'karthik.s@example.com',
        phone: '9842211223',
        carName: 'BMW 3 Series',
        message: 'Interested in the 2022 BMW 3 Series. Is extended warranty available?',
        submittedAt: new Date(Date.now() - 86400000 * 2).toLocaleString('en-IN'),
        smtpStatus: 'simulated',
      },
    ]);
  }
  if (getTestDrives().length === 0) {
    safeWrite(STORAGE_KEYS.TEST_DRIVES, [
      {
        id: 'TD-SEED-201',
        name: 'Priya Nair',
        phone: '9894011229',
        email: 'priya.nair@example.com',
        carName: 'Mercedes-Benz C-Class',
        date: '2026-12-26',
        time: '11:00 AM',
        status: 'Pending',
        submittedAt: new Date(Date.now() - 3600000 * 14).toLocaleString('en-IN'),
        smtpStatus: 'simulated',
      },
    ]);
  }
  if (getSellRequests().length === 0) {
    safeWrite(STORAGE_KEYS.SELL_REQUESTS, [
      {
        id: 'SELL-SEED-301',
        name: 'Aravind Raj',
        phone: '9789022334',
        email: 'aravind.r@example.com',
        brand: 'Skoda',
        model: 'Octavia L&K',
        year: '2021',
        fuel: 'Petrol',
        expectedPrice: '2150000',
        status: 'Pending',
        submittedAt: new Date(Date.now() - 3600000 * 28).toLocaleString('en-IN'),
        smtpStatus: 'simulated',
      },
    ]);
  }
}
