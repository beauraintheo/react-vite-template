import { useSuspenseQuery } from "@tanstack/react-query";
import type { ReactElement } from "react";

import { StatusPagesNav } from "./components/StatusPagesNav";
import { WelcomeCard } from "./components/WelcomeCard";
import { welcomeQueryOptions } from "./queries";

export const WelcomePage = (): ReactElement => {
  const { data } = useSuspenseQuery(welcomeQueryOptions);

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 p-8">
      <WelcomeCard welcome={data} />
      <StatusPagesNav />
    </main>
  );
};
