import { describe, expect, it } from "vitest";

import { queryClient } from "./queryClient";

describe("queryClient", () => {
  it("retries a failed query once", () => {
    expect(queryClient.getDefaultOptions().queries?.retry).toBe(1);
  });

  it("keeps data fresh for one minute", () => {
    expect(queryClient.getDefaultOptions().queries?.staleTime).toBe(60_000);
  });
});
