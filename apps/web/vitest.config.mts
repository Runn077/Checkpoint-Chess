import { defineConfig } from "vitest/config";

export default defineConfig({
  // Lets tests use the "@/" imports from tsconfig.json.
  resolve: { tsconfigPaths: true },
});
