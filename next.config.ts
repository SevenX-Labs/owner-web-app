import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  reactCompiler: true,
  async rewrites() {
    const rawBase = (
      process.env.NEXT_PUBLIC_API_BASE_URL ||
      process.env.NEXT_PUBLIC_API_URL ||
      "https://turfsy.onrender.com/api/v3"
    ).replace(/\/+$/, "");
    const backendOrigin = rawBase.replace(/\/api\/v\d+$/i, "");
    return [
      {
        source: "/api/:path*",
        destination: `${backendOrigin}/api/:path*`,
      },
    ];
  },
  async redirects() {
    return [
      {
        source: "/dashboard/bookings/:id*",
        destination: "/bookings/:id*",
        permanent: true,
      },
      {
        source: "/dashboard/bookings",
        destination: "/bookings",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
