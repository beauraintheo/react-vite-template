import { describe, expect, it } from "vitest";

import { parseEnv } from "./env";

describe("parseEnv", () => {
  it("returns the validated variables", () => {
    expect(parseEnv({ VITE_APP_NAME: "App" })).toEqual({ VITE_APP_NAME: "App" });
  });

  it("throws when a variable is missing", () => {
    expect(() => parseEnv({})).toThrow();
  });
});
