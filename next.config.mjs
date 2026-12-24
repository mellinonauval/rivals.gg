/** @type {import('next').NextConfig} */
const nextConfig = {
    compress: true,
    reactStrictMode: true,
    images: {
        // WebP only: AVIF takes several seconds to encode the big agent artwork on a first visit.
        formats: ["image/webp"],
        remotePatterns: [{ protocol: "https", hostname: "media.valorant-api.com" }],
        minimumCacheTTL: 60 * 60 * 24 * 30,
    },
    // Addresses from before the site covered more than one game.
    async redirects() {
        return [
            { source: "/leaderboards", destination: "/the-finals/leaderboards", permanent: true },
            { source: "/player/:id", destination: "/the-finals/player/:id", permanent: true },
            { source: "/meta/:page", destination: "/the-finals/:page", permanent: true },
        ];
    },
};

export default nextConfig;
