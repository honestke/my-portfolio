import type { NextConfig } from "next";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseHostname = supabaseUrl ? new URL(supabaseUrl).hostname : undefined;

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      ...(supabaseHostname
        ? [
            {
              protocol: "https" as const,
              hostname: supabaseHostname,
              pathname: "/storage/v1/object/public/**",
            },
          ]
        : []),
      // YouTube thumbnails for video items in the Gallery.
      {
        protocol: "https" as const,
        hostname: "i.ytimg.com",
        pathname: "/vi/**",
      },
    ],
  },
  async redirects() {
    return [
      { source: "/portfolio", destination: "/about", permanent: true },
      // Xavier Imports & Shop now has its own site; old links forward there.
      { source: "/xavier", destination: "https://xavierimports.vercel.app", permanent: true },
      { source: "/xavier/:path*", destination: "https://xavierimports.vercel.app", permanent: true },
    ];
  },
};

export default nextConfig;
