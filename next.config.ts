import type { NextConfig } from "next";

const nextConfig: NextConfig = {
    /* config options here */
    async redirects() {
        return [
            { source: "/nationnal", destination: "/national", permanent: true },
            { source: "/capitalciti", destination: "/capital-city", permanent: true },
            { source: "/specialreports", destination: "/special-report", permanent: true },
            { source: "/politisc", destination: "/politics", permanent: true },
            { source: "/internatioal", destination: "/international", permanent: true },
            { source: "/cuntry", destination: "/country", permanent: true },
            { source: "/sporst", destination: "/sports", permanent: true },
            { source: "/cuntry/:path+", destination: "/country/:path+", permanent: true },
            { source: "/sporst/:path+", destination: "/sports/:path+", permanent: true },
            { source: "/archieves", destination: "/archive", permanent: true },
            { source: "/archives", destination: "/archive", permanent: true },
        ];
    },
    // Previous: dev and production both used the default ".next" directory.
    // Keep a production build from replacing a running dev server's files.
    distDir: process.env.NODE_ENV === "development" ? ".next-dev" : ".next",
    images: {
        formats: ["image/webp"],
        qualities: [65, 75, 100],
        minimumCacheTTL: 3600,
        // Previously the image cache used half of free disk space (20 GB observed in production).
        maximumDiskCacheSize: 2 * 1024 * 1024 * 1024,
        remotePatterns: [
            {
                // protocol: "https",
                hostname: "**", // allow all hostnames temporarily
            },
        ],
    },
    typescript: {
        // !! WARN !!
        // Dangerously allow production builds to successfully complete even if
        // your project has type errors.
        // !! WARN !!
        // Previous: ignoreBuildErrors: true,
        ignoreBuildErrors: false,
    },
    eslint: {
        // Warning: This allows production builds to successfully complete even if
        // your project has ESLint errors.
        // Previous: ignoreDuringBuilds: true,
        ignoreDuringBuilds: false,
    },
};

export default nextConfig;
