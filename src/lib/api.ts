import axios from "axios";
import { API_BASE_URL, API_TIMEOUT_MS } from "@/constants";
import { session, UNAUTHORIZED_EVENT } from "@/lib/session";

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: { "Content-Type": "application/json", Accept: "application/json" },
  timeout: API_TIMEOUT_MS,
});

api.interceptors.request.use((config) => {
  const token = session.getToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status;
    const url: string = error?.config?.url || "";
    const isAuthAttempt =
      url.includes("/auth/owner/login") ||
      url.includes("/auth/owner/verify-otp") ||
      url.includes("/auth/owner/resend-otp");

    if (status === 401 && !isAuthAttempt && typeof window !== "undefined") {
      session.clear();
      window.dispatchEvent(new Event(UNAUTHORIZED_EVENT));
      const path = window.location.pathname;
      if (path !== "/login" && path !== "/otp") {
        window.location.replace("/login");
      }
    }
    return Promise.reject(error);
  },
);

export const responseData = <T>(response: { data: T }) => response.data;
