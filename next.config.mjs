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
    // Artwork barely changes, so browsers may keep it for a month (only live: while developing, changes show at once).
    async headers() {
        if (process.env.NODE_ENV !== "production") return [];
        return ["/images/:file*", "/valorant/:dir(agents|maps)/:file(.+\\.webp)"].map((source) => ({
            source, headers: [{ key: "Cache-Control", value: "public, max-age=2592000, stale-while-revalidate=31536000" }],
        }));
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
