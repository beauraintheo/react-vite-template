import {
  createMemoryHistory,
  createRootRoute,
  createRouter,
  RouterProvider,
} from "@tanstack/react-router";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ReactElement } from "react";
import { describe, expect, it, vi } from "vitest";

import { ErrorPage } from "./ErrorPage";

const renderFailingRoute = (load: () => string): void => {
  const router = createRouter({
    defaultErrorComponent: ErrorPage,
    history: createMemoryHistory({ initialEntries: ["/"] }),
    routeTree: createRootRoute({
      component: (): ReactElement => <p>Chargé</p>,
      loader: load,
    }),
  });
  render(<RouterProvider router={router} />);
};

describe("ErrorPage", () => {
  it("shows the error message", async () => {
    renderFailingRoute(() => {
      throw new Error("Boom");
    });

    expect(await screen.findByRole("alert")).toHaveTextContent("Boom");
  });

  it("falls back to a generic message for non-Error values", async () => {
    renderFailingRoute(() => {
      throw "nope";
    });

    expect(await screen.findByText("Erreur inconnue")).toBeInTheDocument();
  });

  it("reruns the loader when the user retries", async () => {
    const load = vi
      .fn<() => string>()
      .mockImplementationOnce(() => {
        throw new Error("Boom");
      })
      .mockReturnValue("ok");
    renderFailingRoute(load);

    await userEvent.setup().click(await screen.findByRole("button", { name: "Réessayer" }));

    expect(await screen.findByText("Chargé")).toBeInTheDocument();
  });
});
