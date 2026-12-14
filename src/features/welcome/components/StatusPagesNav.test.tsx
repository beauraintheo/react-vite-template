import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { renderWithRouter } from "@/test/renderWithRouter";

import { StatusPagesNav } from "./StatusPagesNav";

describe("StatusPagesNav", () => {
  it("links to the error, pending and not found pages", async () => {
    renderWithRouter(<StatusPagesNav />);

    const nav = await screen.findByRole("navigation", { name: "Pages d'état" });

    expect(nav).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Page d'erreur" })).toHaveAttribute(
      "href",
      "/demo/error",
    );
    expect(screen.getByRole("link", { name: "Page de chargement" })).toHaveAttribute(
      "href",
      "/demo/pending",
    );
    expect(screen.getByRole("link", { name: "Page 404" })).toHaveAttribute(
      "href",
      "/page-inexistante",
    );
  });
});
