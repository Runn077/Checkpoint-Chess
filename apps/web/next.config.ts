import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Next.js would otherwise write its own AGENTS.md. Our rules live in CLAUDE.md.
  agentRules: false,
  experimental: { agentUpgrade: false },
};

export default nextConfig;
