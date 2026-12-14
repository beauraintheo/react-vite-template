import { z } from "zod";

export const THEME_STORAGE_KEY = "theme";
export const THEME_CHANGE_EVENT = "theme-change";

const themeSchema = z.enum(["light", "dark", "system"]);

export type Theme = z.infer<typeof themeSchema>;
export type ResolvedTheme = Exclude<Theme, "system">;

export const THEMES = themeSchema.options;

const DARK_QUERY = "(prefers-color-scheme: dark)";

export const parseTheme = (value: unknown): Theme => {
  const result = themeSchema.safeParse(value);
  return result.success ? result.data : "system";
};

export const resolveTheme = (theme: Theme, prefersDark: boolean): ResolvedTheme => {
  if (theme === "system") {
    return prefersDark ? "dark" : "light";
  }

  return theme;
};

const NEXT_THEME: Record<Theme, Theme> = {
  dark: "system",
  light: "dark",
  system: "light",
};

export const nextTheme = (theme: Theme): Theme => NEXT_THEME[theme];

export const getStoredTheme = (): Theme => parseTheme(localStorage.getItem(THEME_STORAGE_KEY));

const prefersDark = (): boolean => window.matchMedia(DARK_QUERY).matches;

export const applyTheme = (theme: Theme): void => {
  const resolved = resolveTheme(theme, prefersDark());

  document.documentElement.classList.toggle("dark", resolved === "dark");
  document.documentElement.style.colorScheme = resolved;
};

export const storeTheme = (theme: Theme): void => {
  localStorage.setItem(THEME_STORAGE_KEY, theme);
  applyTheme(theme);
  window.dispatchEvent(new Event(THEME_CHANGE_EVENT));
};

export const subscribeTheme = (onChange: () => void): (() => void) => {
  const media = window.matchMedia(DARK_QUERY);
  const onSystemChange = (): void => {
    applyTheme(getStoredTheme());
    onChange();
  };

  window.addEventListener(THEME_CHANGE_EVENT, onChange);
  window.addEventListener("storage", onSystemChange);
  media.addEventListener("change", onSystemChange);

  return () => {
    window.removeEventListener(THEME_CHANGE_EVENT, onChange);
    window.removeEventListener("storage", onSystemChange);
    media.removeEventListener("change", onSystemChange);
  };
};
