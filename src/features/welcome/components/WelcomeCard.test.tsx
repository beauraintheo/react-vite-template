import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import type { Welcome } from "../schemas";
import { WelcomeCard } from "./WelcomeCard";

const welcome: Welcome = {
  stack: ["React 19", "Zod"],
  title: "React Vite Template",
};

describe("WelcomeCard", () => {
  it("renders the title and every stack item", () => {
    render(<WelcomeCard welcome={welcome} />);

    expect(screen.getByRole("heading", { name: "React Vite Template" })).toBeInTheDocument();
    expect(screen.getAllByRole("listitem")).toHaveLength(welcome.stack.length);
    expect(screen.getByRole("link", { name: "Documentation" })).toHaveAttribute(
      "href",
      "https://tanstack.com/router",
    );
  });
});
