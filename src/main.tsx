import { QueryClientProvider } from "@tanstack/react-query";
import { RouterProvider } from "@tanstack/react-router";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import { queryClient } from "@/lib/queryClient";
import { router } from "@/router";

const rootElement = document.getElementById("app");

if (rootElement === null) {
  throw new Error("Root element #app not found");
}

document.head.querySelector("title")?.remove();

createRoot(rootElement).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  </StrictMode>,
);
