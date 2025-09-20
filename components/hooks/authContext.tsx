// components/shared/AuthContext.tsx
import React, { createContext, useContext, useState } from "react";

export type AppUser = {
  id_client: number;
  // add more fields later if needed (name, token, etc.)
};

type AuthCtx = {
  user: AppUser | null;
  setUser: (u: AppUser | null) => void;
};

const Ctx = createContext<AuthCtx | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AppUser | null>(null);
  return <Ctx.Provider value={{ user, setUser }}>{children}</Ctx.Provider>;
}

export function useAuth() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useAuth must be used within <AuthProvider>");
  return v;
}
