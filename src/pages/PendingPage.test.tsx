import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { PendingPage } from "./PendingPage";

describe("PendingPage", () => {
  it("announces the loading state", () => {
    render(<PendingPage />);

    expect(screen.getByRole("status")).toHaveTextContent("Chargement…");
    expect(screen.getByRole("main")).toHaveAttribute("aria-busy", "true");
  });
});
