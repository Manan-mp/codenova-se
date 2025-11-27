import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { UserPreferences } from "@shared/schema";

type Theme = "light" | "dark" | "high-contrast-light" | "high-contrast-dark";
type FontSize = "small" | "medium" | "large";
type FontFamily = "jetbrains" | "fira" | "opendyslexic";

interface ThemeContextType {
  theme: Theme;
  fontSize: FontSize;
  fontFamily: FontFamily;
  setTheme: (theme: Theme) => void;
  setFontSize: (size: FontSize) => void;
  setFontFamily: (family: FontFamily) => void;
  applyPreferences: (preferences: UserPreferences) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<Theme>(() => {
    if (typeof window !== "undefined") {
      const stored = localStorage.getItem("codenova-theme") as Theme;
      if (stored) return stored;
      return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    }
    return "dark";
  });

  const [fontSize, setFontSizeState] = useState<FontSize>(() => {
    if (typeof window !== "undefined") {
      return (localStorage.getItem("codenova-font-size") as FontSize) || "medium";
    }
    return "medium";
  });

  const [fontFamily, setFontFamilyState] = useState<FontFamily>(() => {
    if (typeof window !== "undefined") {
      return (localStorage.getItem("codenova-font-family") as FontFamily) || "jetbrains";
    }
    return "jetbrains";
  });

  useEffect(() => {
    const root = document.documentElement;
    
    // Remove all theme classes
    root.classList.remove("light", "dark", "high-contrast-light", "high-contrast-dark");
    
    // Add current theme class
    root.classList.add(theme);
    
    localStorage.setItem("codenova-theme", theme);
  }, [theme]);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove("font-size-small", "font-size-medium", "font-size-large");
    root.classList.add(`font-size-${fontSize}`);
    localStorage.setItem("codenova-font-size", fontSize);
  }, [fontSize]);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove("font-jetbrains", "font-fira", "font-opendyslexic");
    root.classList.add(`font-${fontFamily}`);
    localStorage.setItem("codenova-font-family", fontFamily);
  }, [fontFamily]);

  const setTheme = (newTheme: Theme) => {
    setThemeState(newTheme);
  };

  const setFontSize = (size: FontSize) => {
    setFontSizeState(size);
  };

  const setFontFamily = (family: FontFamily) => {
    setFontFamilyState(family);
  };

  const applyPreferences = (preferences: UserPreferences) => {
    if (preferences.theme) setThemeState(preferences.theme);
    if (preferences.fontSize) setFontSizeState(preferences.fontSize);
    if (preferences.fontFamily) setFontFamilyState(preferences.fontFamily);
  };

  return (
    <ThemeContext.Provider
      value={{
        theme,
        fontSize,
        fontFamily,
        setTheme,
        setFontSize,
        setFontFamily,
        applyPreferences,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }
  return context;
}
