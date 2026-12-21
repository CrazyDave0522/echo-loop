import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Keep the repository's AGENTS.md under project control.
  agentRules: false,
  experimental: { agentUpgrade: false },
};

export default nextConfig;
