import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.join(__dirname, '..', 'data');
const STORE_PATH = path.join(DATA_DIR, 'store.json');

const DEFAULT_STORE = {
  wishlist: ['pangong-tso', 'udaipur-pichola'],
  savedTrips: [
    {
      id: 'trip-seed-1',
      destinationId: 'udaipur-pichola',
      destinationName: 'Udaipur',
      state: 'Rajasthan',
      originCity: 'Mumbai',
      days: 4,
      travelers: 2,
      tier: 'mid',
      transportMode: 'flight',
      totalInr: 34800,
      imageUrl: 'https://images.unsplash.com/photo-1599661046289-e31897846e41?auto=format&fit=crop&w=1200&q=80',
      createdAt: new Date().toISOString(),
    },
  ],
  recentScans: [],
};

function readStore() {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (!fs.existsSync(STORE_PATH)) {
      fs.writeFileSync(STORE_PATH, JSON.stringify(DEFAULT_STORE, null, 2), 'utf8');
      return structuredClone(DEFAULT_STORE);
    }
    const raw = fs.readFileSync(STORE_PATH, 'utf8');
    return { ...structuredClone(DEFAULT_STORE), ...JSON.parse(raw) };
  } catch {
    return structuredClone(DEFAULT_STORE);
  }
}

function writeStore(nextStore) {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(STORE_PATH, JSON.stringify(nextStore, null, 2), 'utf8');
  } catch {
    // Ignore disk write errors in read-only edge environments
  }
}

export function getWishlist() {
  return readStore().wishlist;
}

export function toggleWishlist(destinationId) {
  const store = readStore();
  const exists = store.wishlist.includes(destinationId);
  store.wishlist = exists
    ? store.wishlist.filter((id) => id !== destinationId)
    : [destinationId, ...store.wishlist];
  writeStore(store);
  return store.wishlist;
}

export function getSavedTrips() {
  return readStore().savedTrips;
}

export function addSavedTrip(trip) {
  const store = readStore();
  const created = {
    id: `trip-${Date.now()}`,
    ...trip,
    createdAt: new Date().toISOString(),
  };
  store.savedTrips = [created, ...store.savedTrips].slice(0, 20);
  writeStore(store);
  return created;
}

export function deleteSavedTrip(tripId) {
  const store = readStore();
  store.savedTrips = store.savedTrips.filter((t) => t.id !== tripId);
  writeStore(store);
  return store.savedTrips;
}

export function recordScanHistory(scanSummary) {
  const store = readStore();
  store.recentScans = [
    { id: `scan-${Date.now()}`, ...scanSummary, scannedAt: new Date().toISOString() },
    ...store.recentScans,
  ].slice(0, 12);
  writeStore(store);
  return store.recentScans;
}
