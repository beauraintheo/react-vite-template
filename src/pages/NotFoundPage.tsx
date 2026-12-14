import { Link } from "@tanstack/react-router";
import type { ReactElement } from "react";

import { Button } from "@/components/ui/Button";

export const NotFoundPage = (): ReactElement => (
  <main className="flex min-h-screen flex-col items-center justify-center gap-4 p-8">
    <h1 className="font-bold text-2xl">Page introuvable</h1>
    <Button asChild variant="outline">
      <Link to="/">Retour à l'accueil</Link>
    </Button>
  </main>
);
