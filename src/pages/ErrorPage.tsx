import { type ErrorComponentProps, useRouter } from "@tanstack/react-router";
import type { ReactElement } from "react";

import { Button } from "@/components/ui/Button";

export const ErrorPage = ({ error }: ErrorComponentProps): ReactElement => {
  const router = useRouter();

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 p-8" role="alert">
      <h1 className="font-bold text-2xl">Une erreur est survenue</h1>
      <p className="text-muted-foreground">
        {error instanceof Error ? error.message : "Erreur inconnue"}
      </p>
      <Button onClick={(): Promise<void> => router.invalidate()}>Réessayer</Button>
    </main>
  );
};
