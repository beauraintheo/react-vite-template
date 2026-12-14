import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/demo/error")({
  loader: (): never => {
    throw new Error("Erreur de démonstration levée par le loader.");
  },
});
