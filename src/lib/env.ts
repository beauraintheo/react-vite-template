import { z } from "zod";

const envSchema = z.object({
  VITE_APP_NAME: z.string().min(1),
});

export type Env = z.infer<typeof envSchema>;

export const parseEnv = (source: Record<string, unknown>): Env => envSchema.parse(source);

export const env = parseEnv(import.meta.env);
