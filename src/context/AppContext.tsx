"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import type { UserProfile } from "@/types";

interface ToastItem {
  id: string;
  message: string;
  type: "success" | "error" | "info";
}

interface AppContextValue {
  user: UserProfile | null;
  bookmarks: string[];
  loadingUser: boolean;
  darkMode: boolean;
  toggleDarkMode: () => void;
  refreshUser: () => Promise<void>;
  setBookmarks: React.Dispatch<React.SetStateAction<string[]>>;
  logout: () => Promise<void>;
  toast: (message: string, type?: "success" | "error" | "info") => void;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [bookmarks, setBookmarks] = useState<string[]>([]);
  const [loadingUser, setLoadingUser] = useState(true);
  const [darkMode, setDarkMode] = useState(false);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const toast = useCallback((message: string, type: "success" | "error" | "info" = "info") => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3800);
  }, []);

  const refreshUser = useCallback(async () => {
    try {
      const res = await fetch("/api/auth/me", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setUser(data.user || null);
        setBookmarks(data.bookmarks || []);
      }
    } catch {
      // ignore network error on mount
    } finally {
      setLoadingUser(false);
    }
  }, []);

  useEffect(() => {
    refreshUser();
    const savedTheme = localStorage.getItem("engibuddy_theme");
    const isDark = savedTheme === "dark";
    setDarkMode(isDark);
    document.documentElement.classList.toggle("dark", isDark);
  }, [refreshUser]);

  const toggleDarkMode = useCallback(() => {
    setDarkMode((prev) => {
      const next = !prev;
      localStorage.setItem("engibuddy_theme", next ? "dark" : "light");
      document.documentElement.classList.toggle("dark", next);
      return next;
    });
  }, []);

  const logout = useCallback(async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    setBookmarks([]);
    toast("Signed out successfully", "info");
  }, [toast]);

  return (
    <AppContext.Provider
      value={{
        user,
        bookmarks,
        loadingUser,
        darkMode,
        toggleDarkMode,
        refreshUser,
        setBookmarks,
        logout,
        toast,
      }}
    >
      {children}
      {/* Global Toast Stack */}
      <div className="fixed right-4 bottom-20 z-50 flex flex-col gap-2 sm:bottom-5">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`animate-fade-up max-w-sm rounded-xl border px-4 py-3 text-sm font-medium shadow-lg backdrop-blur-md ${
              t.type === "success"
                ? "border-emerald-200 bg-emerald-50 text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/90 dark:text-emerald-100"
                : t.type === "error"
                ? "border-red-200 bg-red-50 text-red-900 dark:border-red-800 dark:bg-red-950/90 dark:text-red-100"
                : "border-blue-200 bg-white text-slate-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            }`}
          >
            {t.message}
          </div>
        ))}
      </div>
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside AppProvider");
  return ctx;
}
