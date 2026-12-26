import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Next.js would otherwise write its own AGENTS.md. Our rules live in CLAUDE.md.
  agentRules: false,
  experimental: { agentUpgrade: false },
  turbopack: {
    rules: {
      // Imports the chess pieces as text, so they are part of the app's code.
      // As files, a piece was downloaded again each time it moved, and stayed
      // invisible if that failed.
      "*.svg": {
        condition: { path: "**/features/board/pieces/*.svg" },
        type: "text",
      },
    },
  },
};

export default nextConfig;
