import { QueryClient } from "@tanstack/react-query";
import { describe, expect, it } from "vitest";

import { welcomeQueryOptions } from "./queries";
import { welcomeSchema } from "./schemas";

describe("welcomeQueryOptions", () => {
  it("uses a stable query key", () => {
    expect(welcomeQueryOptions.queryKey).toEqual(["welcome"]);
  });

  it("resolves data that matches the schema", async () => {
    const queryClient = new QueryClient();

    const data = await queryClient.query(welcomeQueryOptions);

    expect(welcomeSchema.safeParse(data).success).toBe(true);
  });
});
