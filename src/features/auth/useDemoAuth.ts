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

type StoredSession = {
  displayName: string;
  memberId: number | null;
};

function readStoredSession(): StoredSession | null {
  const storedUser = readStorage(SESSION_STORAGE_KEY);
  if (!storedUser) {
    return null;
  }
  if (storedUser === DEMO_USERNAME) {
    return { displayName: storedUser, memberId: null };
  }
  const member = findMemberByUsername(storedUser);
  if (member) {
    return { displayName: member.name, memberId: member.id };
  }
  removeStorage(SESSION_STORAGE_KEY);
  return null;
}

export function useDemoAuth() {
  const [session, setSession] = useState<StoredSession | null>(
    readStoredSession,
  );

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

    setSession(
      isDemoUser
        ? { displayName: normalizedUsername, memberId: null }
        : {
            displayName: member?.name ?? normalizedUsername,
            memberId: member?.id ?? null,
          },
    );
    return true;
  }

  function logout() {
    removeStorage(SESSION_STORAGE_KEY);
    setSession(null);
  }

  return {
    sessionUser: session?.displayName ?? null,
    sessionMemberId: session?.memberId ?? null,
    login,
    logout,
  };
}
