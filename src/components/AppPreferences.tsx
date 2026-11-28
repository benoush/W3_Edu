"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

export type Language = "fr" | "en";
export type Theme = "dark" | "light";

interface AppPreferencesValue {
  language: Language;
  setLanguage: (language: Language) => void;
  theme: Theme;
  setTheme: (theme: Theme) => void;
}

const AppPreferencesContext = createContext<AppPreferencesValue | null>(null);

export function AppPreferencesProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState<Language>("fr");
  const [theme, setTheme] = useState<Theme>("dark");
  const [preferencesLoaded, setPreferencesLoaded] = useState(false);

  useEffect(() => {
    const savedLanguage = window.localStorage.getItem("w3-language");
    const savedTheme = window.localStorage.getItem("w3-theme");

    if (savedLanguage === "fr" || savedLanguage === "en") {
      setLanguage(savedLanguage);
    }
    if (savedTheme === "dark" || savedTheme === "light") {
      setTheme(savedTheme);
    }
    setPreferencesLoaded(true);
  }, []);

  useEffect(() => {
    document.documentElement.lang = language;
    if (preferencesLoaded) {
      window.localStorage.setItem("w3-language", language);
    }
  }, [language, preferencesLoaded]);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    if (preferencesLoaded) {
      window.localStorage.setItem("w3-theme", theme);
    }
  }, [theme, preferencesLoaded]);

  return (
    <AppPreferencesContext.Provider
      value={{ language, setLanguage, theme, setTheme }}
    >
      {children}
    </AppPreferencesContext.Provider>
  );
}

export function useAppPreferences() {
  const value = useContext(AppPreferencesContext);
  if (!value) {
    throw new Error(
      "useAppPreferences must be used within AppPreferencesProvider"
    );
  }
  return value;
}
