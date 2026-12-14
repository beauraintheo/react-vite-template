import { QueryClient } from "@tanstack/react-query";
import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { renderWithRouter } from "@/test/renderWithRouter";

import { welcomeQueryOptions } from "./queries";
import type { Welcome } from "./schemas";
import { WelcomePage } from "./WelcomePage";

const welcome: Welcome = {
  stack: ["React 19"],
  title: "React Vite Template",
};

describe("WelcomePage", () => {
  it("renders the welcome card and the status pages nav from the query cache", async () => {
    const queryClient = new QueryClient();
    queryClient.setQueryData(welcomeQueryOptions.queryKey, welcome);

    renderWithRouter(<WelcomePage />, queryClient);

    expect(await screen.findByRole("main")).toBeInTheDocument();
    expect(screen.getByRole("navigation", { name: "Pages d'état" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "React Vite Template" })).toBeInTheDocument();
  });
});
