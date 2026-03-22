import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  // Allow remote dev host(s) for HMR and dev resources
  allowedDevOrigins: [
    // common forms: with protocol + port
    'http://192.168.254.148:3000',
    'http://localhost:3000',
    'http://127.0.0.1:3000',
    // with protocol but no port (some browsers omit port in origin)
    'http://192.168.254.148',
    // raw host forms (Next dev may match these)
    '192.168.254.148',
    '192.168.254.148:3000',
  ],
};

export default nextConfig;
