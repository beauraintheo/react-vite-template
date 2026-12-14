import { queryOptions } from "@tanstack/react-query";

import { type Welcome, welcomeSchema } from "./schemas";

const fetchWelcome = (): Promise<Welcome> =>
  Promise.resolve(
    welcomeSchema.parse({
      stack: ["React 19", "TanStack Router", "TanStack Query", "Tailwind CSS", "shadcn/ui", "Zod"],
      title: "React Vite Template",
    }),
  );

export const welcomeQueryOptions = queryOptions({
  queryFn: fetchWelcome,
  queryKey: ["welcome"],
});
