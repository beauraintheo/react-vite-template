import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  applyTheme,
  getStoredTheme,
  nextTheme,
  parseTheme,
  resolveTheme,
  storeTheme,
  subscribeTheme,
  THEME_STORAGE_KEY,
} from "./theme";

const mockPrefersDark = (matches: boolean): void => {
  vi.stubGlobal(
    "matchMedia",
    vi.fn(() => ({
      addEventListener: vi.fn(),
      matches,
      removeEventListener: vi.fn(),
    })),
  );
};

describe("theme", () => {
  beforeEach(() => {
    mockPrefersDark(false);
  });

  afterEach(() => {
    localStorage.clear();
    document.documentElement.className = "";
    vi.unstubAllGlobals();
  });

  it("falls back to system for unknown values", () => {
    expect(parseTheme("blue")).toBe("system");
    expect(parseTheme(null)).toBe("system");
    expect(parseTheme("dark")).toBe("dark");
  });

  it("resolves system from the OS preference", () => {
    expect(resolveTheme("system", true)).toBe("dark");
    expect(resolveTheme("system", false)).toBe("light");
    expect(resolveTheme("light", true)).toBe("light");
  });

  it("cycles light, dark, system", () => {
    expect(nextTheme("light")).toBe("dark");
    expect(nextTheme("dark")).toBe("system");
    expect(nextTheme("system")).toBe("light");
  });

  it("applies the dark class and color scheme", () => {
    applyTheme("dark");

    expect(document.documentElement).toHaveClass("dark");
    expect(document.documentElement.style.colorScheme).toBe("dark");
  });

  it("follows the OS preference in system mode", () => {
    mockPrefersDark(true);

    applyTheme("system");

    expect(document.documentElement).toHaveClass("dark");
  });

  it("re-applies the stored theme when the OS preference changes", () => {
    const listeners: Array<() => void> = [];
    const media = {
      addEventListener: (_: string, listener: () => void): void => {
        listeners.push(listener);
      },
      matches: false,
      removeEventListener: vi.fn(),
    };
    vi.stubGlobal(
      "matchMedia",
      vi.fn(() => media),
    );
    localStorage.setItem(THEME_STORAGE_KEY, "system");
    const onChange = vi.fn();
    const unsubscribe = subscribeTheme(onChange);

    media.matches = true;
    listeners.map((listener) => listener());
    unsubscribe();

    expect(document.documentElement).toHaveClass("dark");
    expect(onChange).toHaveBeenCalledOnce();
  });

  it("stores, applies and notifies subscribers", () => {
    const onChange = vi.fn();
    const unsubscribe = subscribeTheme(onChange);

    storeTheme("dark");
    unsubscribe();

    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe("dark");
    expect(getStoredTheme()).toBe("dark");
    expect(document.documentElement).toHaveClass("dark");
    expect(onChange).toHaveBeenCalledOnce();
  });
});
