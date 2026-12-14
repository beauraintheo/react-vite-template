import { z } from "zod";

export const welcomeSchema = z.object({
  stack: z.array(z.string().min(1)).nonempty(),
  title: z.string().min(1),
});

export type Welcome = z.infer<typeof welcomeSchema>;
