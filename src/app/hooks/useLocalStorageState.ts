'use client'

import { useEffect, useState } from "react";

export function useLocalStorageState<T>(key: string, defaultValue: T) {
  const [state, setState] = useState<T>(() => {
    if (typeof window === 'undefined') return defaultValue;

    const stored = localStorage.getItem(key);
    console.log(stored, 'stored value');

    if (!stored) return defaultValue;

    try {
      return JSON.parse(stored);
    } catch {
      return stored as unknown as T; // fallback for plain strings like "grid"
    }
  });

  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(state));
  }, [key, state]);

  return [state, setState] as const;
}