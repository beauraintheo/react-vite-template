import { createFileRoute } from "@tanstack/react-router";

import { WelcomePage, welcomeQueryOptions } from "@/features/welcome";
import { env } from "@/lib/env";

export const Route = createFileRoute("/")({
  component: WelcomePage,
  head: () => ({
    meta: [{ title: `Accueil · ${env.VITE_APP_NAME}` }],
  }),
  loader: ({ context }) =>
    context.queryClient.query({ ...welcomeQueryOptions, staleTime: "static" }),
});
