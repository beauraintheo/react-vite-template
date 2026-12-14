import viteReact from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [viteReact()],
  resolve: { tsconfigPaths: true },
  test: {
    coverage: {
      exclude: ["src/**/*.test.{ts,tsx}", "src/**/index.ts"],
      include: [
        "src/components/**",
        "src/features/**",
        "src/hooks/**",
        "src/lib/**",
        "src/pages/**",
      ],
      provider: "v8",
      reporter: ["text", "html"],
      thresholds: {
        branches: 80,
        functions: 80,
        lines: 80,
        statements: 80,
      },
    },
    environment: "jsdom",
    include: ["src/**/*.test.{ts,tsx}"],
    setupFiles: ["./src/test/setup.ts"],
  },
});
