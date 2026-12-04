import { fileURLToPath } from "url";
import { dirname } from "path";

const projectRoot = dirname(fileURLToPath(import.meta.url));

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // three.js ships untranspiled ESM examples; let Next transpile them.
  transpilePackages: ["three"],
  // A stray lockfile sits in the parent folder; pin the tracing root here.
  outputFileTracingRoot: projectRoot,
};

export default nextConfig;
