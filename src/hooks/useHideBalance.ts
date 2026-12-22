import { useState, useCallback } from "react";

const HIDE_BALANCE_KEY = "kantiarta_hide_balance";

function readInitialHideBalance(): boolean {
  try {
    if (typeof window === "undefined" || typeof window.localStorage === "undefined") {
      return false;
    }
    return window.localStorage.getItem(HIDE_BALANCE_KEY) === "true";
  } catch {
    return false;
  }
}

export function useHideBalance() {
  const [hideBalance, setHideBalance] = useState<boolean>(readInitialHideBalance);

  const toggleHideBalance = useCallback(() => {
    setHideBalance((prev) => {
      const next = !prev;
      try {
        if (typeof window !== "undefined" && typeof window.localStorage !== "undefined") {
          window.localStorage.setItem(HIDE_BALANCE_KEY, String(next));
        }
      } catch {
        // Ignore storage quota or restricted-mode errors
      }
      return next;
    });
  }, []);

  return { hideBalance, toggleHideBalance };
}
