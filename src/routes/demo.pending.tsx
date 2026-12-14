import { createFileRoute, redirect } from "@tanstack/react-router";

const DEMO_DELAY_MS = 3000;

export const Route = createFileRoute("/demo/pending")({
  loader: async (): Promise<never> => {
    await new Promise((resolve) => setTimeout(resolve, DEMO_DELAY_MS));
    throw redirect({ to: "/" });
  },
});
