import { useState } from "react";

import {
  DEMO_PASSWORD,
  DEMO_USERNAME,
  PASSWORD_STORAGE_KEY,
  SESSION_STORAGE_KEY,
} from "@/features/auth/auth.constants";
import { readStorage, removeStorage, writeStorage } from "@/lib/storage";

function readStoredUser(): string | null {
  const storedUser = readStorage(SESSION_STORAGE_KEY);
  if (storedUser === DEMO_USERNAME) {
    return storedUser;
  }
  if (storedUser) {
    removeStorage(SESSION_STORAGE_KEY);
  }
  return null;
}

export function useDemoAuth() {
  const [sessionUser, setSessionUser] = useState<string | null>(readStoredUser);

  function login(
    username: string,
    password: string,
    remember: boolean,
  ): boolean {
    const normalizedUsername = username.trim().toLowerCase();
    const expectedPassword = readStorage(PASSWORD_STORAGE_KEY) ?? DEMO_PASSWORD;
    const isDemoUser =
      normalizedUsername === DEMO_USERNAME && password === expectedPassword;

    if (!isDemoUser) {
      return false;
    }

    if (remember) {
      writeStorage(SESSION_STORAGE_KEY, normalizedUsername);
    } else {
      removeStorage(SESSION_STORAGE_KEY);
    }

    setSessionUser(normalizedUsername);
    return true;
  }

  function logout() {
    removeStorage(SESSION_STORAGE_KEY);
    setSessionUser(null);
  }

  return { sessionUser, login, logout };
}
