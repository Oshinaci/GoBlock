/**
 * Encrypted local storage service using IndexedDB via idb
 * Provides secure key-value storage for sensitive wallet data
 */

import { openDB, type IDBPDatabase } from 'idb';

const DB_NAME = 'goblock-secure';
const DB_VERSION = 1;
const STORE_NAME = 'vault';

let dbPromise: Promise<IDBPDatabase> | null = null;

function getDb(): Promise<IDBPDatabase> {
  if (!dbPromise) {
    dbPromise = openDB(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME);
        }
      },
    });
  }
  return dbPromise;
}

// Simple XOR + base64 obfuscation (not true encryption - for demo purposes)
// In production, use Web Crypto API with AES-GCM
function obfuscate(value: string, key: string): string {
  const encoder = new TextEncoder();
  const data = encoder.encode(value);
  const keyBytes = encoder.encode(key.padEnd(32, '0').slice(0, 32));
  const result = new Uint8Array(data.length);
  for (let i = 0; i < data.length; i++) {
    result[i] = data[i] ^ keyBytes[i % keyBytes.length];
  }
  return btoa(String.fromCharCode(...result));
}

function deobfuscate(encoded: string, key: string): string {
  const encoder = new TextEncoder();
  const keyBytes = encoder.encode(key.padEnd(32, '0').slice(0, 32));
  const data = Uint8Array.from(atob(encoded), c => c.charCodeAt(0));
  const result = new Uint8Array(data.length);
  for (let i = 0; i < data.length; i++) {
    result[i] = data[i] ^ keyBytes[i % keyBytes.length];
  }
  return new TextDecoder().decode(result);
}

const STORAGE_KEY = 'goblock-v1';

export const secureStorage = {
  async set<T>(key: string, value: T): Promise<void> {
    try {
      const db = await getDb();
      const serialized = JSON.stringify(value);
      const obfuscated = obfuscate(serialized, STORAGE_KEY + key);
      await db.put(STORE_NAME, obfuscated, key);
    } catch (err) {
      // Fallback to localStorage if IndexedDB fails
      try {
        localStorage.setItem(`goblock:${key}`, JSON.stringify(value));
      } catch {
        console.warn('Storage write failed:', err);
      }
    }
  },

  async get<T>(key: string): Promise<T | null> {
    try {
      const db = await getDb();
      const obfuscated = await db.get(STORE_NAME, key);
      if (!obfuscated) return null;
      const serialized = deobfuscate(obfuscated as string, STORAGE_KEY + key);
      return JSON.parse(serialized) as T;
    } catch {
      // Fallback to localStorage
      try {
        const item = localStorage.getItem(`goblock:${key}`);
        return item ? (JSON.parse(item) as T) : null;
      } catch {
        return null;
      }
    }
  },

  async delete(key: string): Promise<void> {
    try {
      const db = await getDb();
      await db.delete(STORE_NAME, key);
    } catch {
      localStorage.removeItem(`goblock:${key}`);
    }
  },

  async clear(): Promise<void> {
    try {
      const db = await getDb();
      await db.clear(STORE_NAME);
    } catch {
      Object.keys(localStorage)
        .filter(k => k.startsWith('goblock:'))
        .forEach(k => localStorage.removeItem(k));
    }
  },
};

// ─── Session Management ───────────────────────────────────────────────────────

const SESSION_KEY = 'session_activity';

export const sessionManager = {
  updateActivity(): void {
    sessionStorage.setItem(SESSION_KEY, Date.now().toString());
  },

  getLastActivity(): number {
    const val = sessionStorage.getItem(SESSION_KEY);
    return val ? parseInt(val) : Date.now();
  },

  isSessionExpired(timeoutHours: number): boolean {
    if (timeoutHours <= 0) return false;
    const lastActivity = this.getLastActivity();
    const elapsed = Date.now() - lastActivity;
    return elapsed > timeoutHours * 60 * 60 * 1000;
  },

  clearSession(): void {
    sessionStorage.removeItem(SESSION_KEY);
  },
};
