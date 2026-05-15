const memory = new Map<string, string>();

export const safeStorage = {
  getItem(key: string): string | null {
    try {
      if (typeof window !== "undefined" && typeof window.localStorage?.getItem === "function") {
        return window.localStorage.getItem(key);
      }
    } catch {
      return memory.get(key) ?? null;
    }
    return memory.get(key) ?? null;
  },
  setItem(key: string, value: string): void {
    try {
      if (typeof window !== "undefined" && typeof window.localStorage?.setItem === "function") {
        window.localStorage.setItem(key, value);
        return;
      }
    } catch {
      memory.set(key, value);
      return;
    }
    memory.set(key, value);
  },
  removeItem(key: string): void {
    try {
      if (typeof window !== "undefined" && typeof window.localStorage?.removeItem === "function") {
        window.localStorage.removeItem(key);
        return;
      }
    } catch {
      memory.delete(key);
      return;
    }
    memory.delete(key);
  }
};
