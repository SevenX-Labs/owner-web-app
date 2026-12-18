"use client";
import Cookies from "js-cookie";
import { TOKEN_KEY, USER_KEY } from "@/constants";
import type { Owner } from "@/types";

export const UNAUTHORIZED_EVENT = "turfzy-owner-unauthorized";

export const session = {
  getToken: (): string | null => {
    if (typeof window === "undefined") return null;
    const cookieToken = Cookies.get(TOKEN_KEY);
    if (cookieToken) return cookieToken;
    const cachedUser = session.getUser();
    return typeof cachedUser?.accessToken === "string" && cachedUser.accessToken
      ? cachedUser.accessToken
      : null;
  },
  set(token: string, user: Owner) {
    if (typeof window === "undefined") return;
    Cookies.set(TOKEN_KEY, token, {
      path: "/",
      sameSite: "lax",
      secure: location.protocol === "https:",
      expires: 30,
    });
    localStorage.setItem(
      USER_KEY,
      JSON.stringify({ ...user, accessToken: user.accessToken || token }),
    );
  },
  getUser: (): Owner | null => {
    if (typeof window === "undefined") return null;
    try {
      const raw = localStorage.getItem(USER_KEY);
      return raw ? (JSON.parse(raw) as Owner) : null;
    } catch {
      return null;
    }
  },
  clear() {
    if (typeof window === "undefined") return;
    Cookies.remove(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  },
};
