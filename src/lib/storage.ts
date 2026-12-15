// Eski bir depolama anahtarını yeni anahtara taşır. Yeni anahtar doluysa dokunmaz.
export function migrateStorageKey(fromKey: string, toKey: string) {
  try {
    if (localStorage.getItem(toKey) != null) {
      return;
    }
    const legacy = localStorage.getItem(fromKey);
    if (legacy != null) {
      localStorage.setItem(toKey, legacy);
    }
  } catch {
    // Depolama kullanılamadığında geçiş sessizce atlanır.
  }
}

export function readStorage(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function writeStorage(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Depolama kullanılamadığında uygulama çalışmaya devam eder.
  }
}

export function removeStorage(key: string) {
  try {
    localStorage.removeItem(key);
  } catch {
    // Depolama kullanılamadığında uygulama çalışmaya devam eder.
  }
}
