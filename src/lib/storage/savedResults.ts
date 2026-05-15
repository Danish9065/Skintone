import type { SavedPalette } from "../../types";
import { safeStorage } from "./safeStorage";

const storageKey = "aurapalette.saved-palettes";

export function getSavedPalettes(): SavedPalette[] {
  try {
    const raw = safeStorage.getItem(storageKey);
    return raw ? (JSON.parse(raw) as SavedPalette[]) : [];
  } catch {
    return [];
  }
}

export function savePalette(result: SavedPalette): SavedPalette[] {
  const current = getSavedPalettes().filter((item) => item.id !== result.id);
  const next = [result, ...current].slice(0, 24);
  safeStorage.setItem(storageKey, JSON.stringify(next));
  return next;
}

export function deletePalette(id: string): SavedPalette[] {
  const next = getSavedPalettes().filter((item) => item.id !== id);
  safeStorage.setItem(storageKey, JSON.stringify(next));
  return next;
}

export function toggleFavorite(id: string): SavedPalette[] {
  const next = getSavedPalettes().map((item) => (item.id === id ? { ...item, favorite: !item.favorite } : item));
  safeStorage.setItem(storageKey, JSON.stringify(next));
  return next;
}

export function clearSavedPalettes(): void {
  safeStorage.removeItem(storageKey);
}
