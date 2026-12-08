import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      { source: "/docs/java-spring-roadmap", destination: "/docs/spring-boot", permanent: true },
    ];
  },
};

export default nextConfig;
