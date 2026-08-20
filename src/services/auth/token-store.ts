import type { AuthTokens } from "@/src/services/auth/member-auth";

// This in-memory implementation deliberately avoids persisting bearer tokens in
// SQLite/localStorage. Add expo-secure-store and replace this adapter when the
// native dependency is available in the build environment.
let tokens: AuthTokens | null = null;

export const tokenStore = {
  async get(): Promise<AuthTokens | null> {
    return tokens;
  },
  async set(nextTokens: AuthTokens) {
    tokens = { ...nextTokens };
  },
  async clear() {
    tokens = null;
  },
};
