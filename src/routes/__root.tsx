import { TanStackDevtools } from "@tanstack/react-devtools";
import { ReactQueryDevtoolsPanel } from "@tanstack/react-query-devtools";
import { createRootRouteWithContext, HeadContent, Outlet } from "@tanstack/react-router";
import { TanStackRouterDevtoolsPanel } from "@tanstack/react-router-devtools";
import type { ReactElement } from "react";

import { ThemeToggle } from "@/components/ThemeToggle";
import { env } from "@/lib/env";
import type { RouterContext } from "@/router";

import "@/styles.css";

const RootLayout = (): ReactElement => (
  <>
    <HeadContent />

    <header className="fixed top-0 right-0 p-4">
      <ThemeToggle />
    </header>

    <Outlet />
    <TanStackDevtools
      config={{ position: "bottom-right" }}
      plugins={[
        { name: "TanStack Router", render: <TanStackRouterDevtoolsPanel /> },
        { name: "TanStack Query", render: <ReactQueryDevtoolsPanel /> },
      ]}
    />
  </>
);

export const Route = createRootRouteWithContext<RouterContext>()({
  component: RootLayout,
  head: () => ({
    meta: [
      { title: env.VITE_APP_NAME },
      { content: `${env.VITE_APP_NAME}, application web.`, name: "description" },
    ],
  }),
});
