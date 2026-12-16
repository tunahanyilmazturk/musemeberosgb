import { useState } from "react";

import {
  DEMO_PASSWORD,
  DEMO_USERNAME,
  PASSWORD_STORAGE_KEY,
  SESSION_STORAGE_KEY,
} from "@/features/auth/auth.constants";
import { findMemberByUsername } from "@/features/team/data/team-data";
import { readStorage, removeStorage, writeStorage } from "@/lib/storage";

function normalizeUsername(username: string): string {
  return username.trim().toLowerCase();
}

function readStoredUser(): string | null {
  const storedUser = readStorage(SESSION_STORAGE_KEY);
  if (!storedUser) {
    return null;
  }
  if (storedUser === DEMO_USERNAME) {
    return storedUser;
  }
  const member = findMemberByUsername(storedUser);
  if (member) {
    return member.name;
  }
  removeStorage(SESSION_STORAGE_KEY);
  return null;
}

export function useDemoAuth() {
  const [sessionUser, setSessionUser] = useState<string | null>(readStoredUser);

  function login(
    username: string,
    password: string,
    remember: boolean,
  ): boolean {
    const normalizedUsername = normalizeUsername(username);
    const expectedPassword = readStorage(PASSWORD_STORAGE_KEY) ?? DEMO_PASSWORD;
    const isDemoUser =
      normalizedUsername === DEMO_USERNAME && password === expectedPassword;

    const member = isDemoUser
      ? undefined
      : findMemberByUsername(normalizedUsername);
    const isMemberUser =
      member !== undefined &&
      member.password !== undefined &&
      member.password !== "" &&
      password === member.password;

    if (!isDemoUser && !isMemberUser) {
      return false;
    }

    if (remember) {
      writeStorage(SESSION_STORAGE_KEY, normalizedUsername);
    } else {
      removeStorage(SESSION_STORAGE_KEY);
    }

    setSessionUser(
      isDemoUser ? normalizedUsername : (member?.name ?? normalizedUsername),
    );
    return true;
  }

  function logout() {
    removeStorage(SESSION_STORAGE_KEY);
    setSessionUser(null);
  }

  return { sessionUser, login, logout };
}
