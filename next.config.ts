import type { NextConfig } from "next";

const nextConfig: NextConfig = {
    /* config options here */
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

nextConfig.redirects = async () => [{source:"/politic",destination:"/politics",permanent:true},{source:"/sport",destination:"/sports",permanent:true},{source:"/bussiness",destination:"/business",permanent:true},{source:"/healthy",destination:"/health",permanent:true},{source:"/job",destination:"/jobs",permanent:true},{source:"/dhaka",destination:"/country",permanent:true},{source:"/capitalcity",destination:"/capital-city",permanent:true},{source:"/specialreport",destination:"/special-report",permanent:true}];
export default nextConfig;
