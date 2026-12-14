import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { ThemeToggle } from "./ThemeToggle";

describe("ThemeToggle", () => {
  beforeEach(() => {
    vi.stubGlobal(
      "matchMedia",
      vi.fn(() => ({ addEventListener: vi.fn(), matches: false, removeEventListener: vi.fn() })),
    );
  });

  afterEach(() => {
    localStorage.clear();
    document.documentElement.className = "";
    vi.unstubAllGlobals();
  });

  it("cycles from system to light to dark", async () => {
    const user = userEvent.setup();
    render(<ThemeToggle />);

    await user.click(screen.getByRole("button", { name: /thème du système/i }));
    expect(screen.getByRole("button", { name: /thème clair/i })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /thème clair/i }));
    expect(screen.getByRole("button", { name: /thème sombre/i })).toBeInTheDocument();
    expect(document.documentElement).toHaveClass("dark");
  });
});
