import { describe, expect, it } from "vitest";

import { welcomeSchema } from "./schemas";

describe("welcomeSchema", () => {
  it("accepts a title and a non-empty stack", () => {
    const result = welcomeSchema.safeParse({ stack: ["React"], title: "React Vite Template" });

    expect(result.success).toBe(true);
  });

  it("rejects an empty stack", () => {
    const result = welcomeSchema.safeParse({ stack: [], title: "React Vite Template" });

    expect(result.success).toBe(false);
  });

  it("rejects an empty title", () => {
    const result = welcomeSchema.safeParse({ stack: ["React"], title: "" });

    expect(result.success).toBe(false);
  });
});
