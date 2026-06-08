import { MMKV } from 'react-native-mmkv';

export const storage = new MMKV();

export function initMMKV(): void {
  // MMKV auto-initializes; this is a no-op wrapper for clarity
}

export function setStorageItem(key: string, value: unknown): void {
  storage.set(key, JSON.stringify(value));
}

export function getStorageItem<T>(key: string): T | null {
  const value = storage.getString(key);
  if (!value) return null;
  try {
    return JSON.parse(value) as T;
  } catch {
    return null;
  }
}

export function deleteStorageItem(key: string): void {
  storage.delete(key);
}
