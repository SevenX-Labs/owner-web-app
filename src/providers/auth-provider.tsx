"use client";
import { createContext, useContext, useEffect, useState } from "react";
import { session, UNAUTHORIZED_EVENT } from "@/lib/session";
import { ownerService } from "@/services/owner.service";
import type { Owner } from "@/types";

type AuthState = {
  user: Owner | null;
  ready: boolean;
  setSession: (token: string, user: Owner) => void;
  logout: () => void;
};

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<Owner | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const handleUnauthorized = () => {
      setUser(null);
    };
    window.addEventListener(UNAUTHORIZED_EVENT, handleUnauthorized);

    const token = session.getToken();
    const cached = session.getUser();

    if (!token) {
      session.clear();
      setReady(true);
      return () => window.removeEventListener(UNAUTHORIZED_EVENT, handleUnauthorized);
    }

    if (cached) {
      setUser(cached);
    }
    setReady(true);

    ownerService
      .profile()
      .then((res) => {
        const profile = res.data || res;
        if (profile && profile.name) {
          const updatedUser = {
            ...cached,
            name: profile.name,
            email: profile.email,
            contactNumber: profile.contactNumber,
            ownerProfile: profile,
          };
          setUser(updatedUser);
          const currentToken = session.getToken();
          if (currentToken) {
            session.set(currentToken, updatedUser);
          }
        }
      })
      .catch((err) => {
        if (err?.response?.status === 401) {
          session.clear();
          setUser(null);
        }
      });

    return () => window.removeEventListener(UNAUTHORIZED_EVENT, handleUnauthorized);
  }, []);

  const setSession = (token: string, next: Owner) => {
    session.set(token, next);
    setUser(next);
  };

  const logout = () => {
    session.clear();
    setUser(null);
  };
  return (
    <AuthContext.Provider value={{ user, ready, setSession, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
export const useAuth = () => {
  const value = useContext(AuthContext);
  if (!value) throw new Error("useAuth must be used inside AuthProvider");
  return value;
};
