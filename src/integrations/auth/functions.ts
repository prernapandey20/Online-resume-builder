import { createIsomorphicFn } from "@tanstack/react-start";
import { getRequestHeaders } from "@tanstack/react-start/server";

import type { AuthSession } from "./types";

import { authClient } from "./client";
import { auth } from "./config";

const LOCAL_DEV_USER_ID = "00000000-0000-4000-8000-000000000001";

function getLocalDevSession(): AuthSession {
  const now = new Date();
  const expiresAt = new Date(now.getTime() + 1000 * 60 * 60 * 24 * 365);

  return {
    session: {
      id: "00000000-0000-4000-8000-000000000010",
      token: "local-dev-session-token",
      userId: LOCAL_DEV_USER_ID,
      ipAddress: null,
      userAgent: "local-dev",
      impersonatedBy: null,
      createdAt: now,
      updatedAt: now,
      expiresAt,
    },
    user: {
      id: LOCAL_DEV_USER_ID,
      name: "Local Dev",
      email: "local-dev@reactive-resume.local",
      emailVerified: true,
      username: "localdev",
      displayUsername: "localdev",
      image: null,
      twoFactorEnabled: false,
      role: "user",
      banned: false,
      banReason: null,
      banExpires: null,
      createdAt: now,
      updatedAt: now,
      lastActiveAt: now,
    },
  } as AuthSession;
}

function isLocalAuthBypassEnabled() {
  if (typeof window !== "undefined") return import.meta.env.DEV;
  return process.env.NODE_ENV !== "production";
}

export const getSession = createIsomorphicFn()
  .client(async (): Promise<AuthSession | null> => {
    if (isLocalAuthBypassEnabled()) return getLocalDevSession();

    const { data, error } = await authClient.getSession();
    if (error) return null;
    return data as AuthSession;
  })
  .server(async (): Promise<AuthSession | null> => {
    if (isLocalAuthBypassEnabled()) return getLocalDevSession();

    const result = await auth.api.getSession({ headers: getRequestHeaders() });
    return result as AuthSession | null;
  });
