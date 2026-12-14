import { Link } from "@tanstack/react-router";
import type { ReactElement } from "react";

import { Button } from "@/components/ui/Button";

export const StatusPagesNav = (): ReactElement => (
  <nav aria-label="Pages d'état" className="flex flex-wrap gap-2">
    <Button asChild size="sm" variant="secondary">
      <Link to="/demo/error">Page d'erreur</Link>
    </Button>

    <Button asChild size="sm" variant="secondary">
      <Link to="/demo/pending">Page de chargement</Link>
    </Button>

    <Button asChild size="sm" variant="secondary">
      <a href="/page-inexistante">Page 404</a>
    </Button>
  </nav>
);
