import { createContext, use, useCallback, useEffect, useMemo, useState } from "react";
import type { AuthenticatedMember } from "@/src/services/auth/member-auth";
import { memberAuth } from "@/src/services/auth/member-auth";
import { tokenStore } from "@/src/services/auth/token-store";

type AuthState = {
  member: AuthenticatedMember | null;
  isHydrated: boolean;
  completeLogin: (member: AuthenticatedMember) => Promise<void>;
  refreshMember: () => Promise<void>;
  signOut: () => Promise<void>;
};
const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [member, setMember] = useState<AuthenticatedMember | null>(null);
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    async function restore() {
      try {
        const tokens = await tokenStore.get();
        if (!tokens) return;
        const current = await memberAuth.me(tokens.access);
        setMember({ ...current, tokens });
      } catch {
        await tokenStore.clear();
      } finally {
        setIsHydrated(true);
      }
    }
    void restore();
  }, []);

  const completeLogin = useCallback(async (nextMember: AuthenticatedMember) => {
    await tokenStore.set(nextMember.tokens);
    setMember(nextMember);
  }, []);

  const refreshMember = useCallback(async () => {
    const tokens = await tokenStore.get();
    if (!tokens) throw new Error("Your session has expired. Please sign in again.");
    const current = await memberAuth.me(tokens.access);
    setMember({ ...current, tokens: current.tokens ?? tokens });
  }, []);

  const signOut = useCallback(async () => {
    const tokens = await tokenStore.get();
    try {
      if (tokens) await memberAuth.logout(tokens.access);
    } finally {
      await tokenStore.clear();
      setMember(null);
    }
  }, []);

  const value = useMemo(() => ({ member, isHydrated, completeLogin, refreshMember, signOut }), [member, isHydrated]);
  return <AuthContext value={value}>{children}</AuthContext>;
}

export function useAuth() {
  const context = use(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
  return context;
}
