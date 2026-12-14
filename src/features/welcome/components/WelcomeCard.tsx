import type { ReactElement } from "react";

import { Button } from "@/components/ui/Button";

import type { Welcome } from "../schemas";

type WelcomeCardProps = {
  welcome: Welcome;
};

export const WelcomeCard = ({ welcome }: WelcomeCardProps): ReactElement => (
  <section className="flex max-w-xl flex-col gap-4 rounded-lg border p-6">
    <h1 className="font-bold text-3xl">{welcome.title}</h1>

    <ul className="flex flex-wrap gap-2">
      {welcome.stack.map((item) => (
        <li key={item} className="rounded-md bg-secondary px-2 py-1 text-sm">
          {item}
        </li>
      ))}
    </ul>

    <Button asChild variant="outline">
      <a href="https://tanstack.com/router" rel="noreferrer" target="_blank">
        Documentation
      </a>
    </Button>
  </section>
);
