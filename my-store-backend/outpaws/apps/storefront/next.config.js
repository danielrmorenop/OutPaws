const checkEnvVariables = require("./check-env-variables")

checkEnvVariables()

const path = require("path")

/**
 * Medusa Cloud-related environment variables
 */
const S3_HOSTNAME = process.env.MEDUSA_CLOUD_S3_HOSTNAME
const S3_PATHNAME = process.env.MEDUSA_CLOUD_S3_PATHNAME

/**
 * Single-React guard for the storefront production build.
 *
 * This is a two-app npm workspace: the backend (Medusa) is React 18 and this
 * storefront (Next 15) is React 19. npm therefore keeps TWO physical copies of
 * React — `outpaws/node_modules/react` (18.3.1, the root devDependency that the
 * backend wants) and `apps/storefront/node_modules/react` (19.0.5, this app).
 * Hoisted shared packages such as `@medusajs/icons` live at the workspace root
 * and, by Node resolution, import the root's React 18. When the React 19
 * storefront build then renders one of those icons, the element's `$$typeof`
 * comes from a different React runtime and React 19 rejects it with
 * "Objects are not valid as a React child" (minified error #31) — which only
 * surfaces during the production SSG prerender of the 404/500 pages.
 *
 * Aliasing `react`/`react-dom` to THIS app's copy (pointing at the directory,
 * so `react/jsx-runtime` & co. still resolve) forces the whole build to exactly
 * one React. It is scoped to the storefront and does not affect the backend.
 */
const storefrontNm = path.resolve(__dirname, "node_modules")

/**
 * @type {import('next').NextConfig}
 */
const nextConfig = {
  reactStrictMode: true,
  logging: {
    fetches: {
      fullUrl: true,
    },
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
    remotePatterns: [
      {
        protocol: "http",
        hostname: "localhost",
      },
      {
        protocol: "https",
        hostname: "*.s3.*.amazonaws.com",
      },
      {
        protocol: "https",
        hostname: "*.s3.amazonaws.com",
      },
      ...(S3_HOSTNAME && S3_PATHNAME
        ? [
            {
              protocol: "https",
              hostname: S3_HOSTNAME,
              pathname: S3_PATHNAME,
            },
          ]
        : []),
    ],
  },
  webpack: (config, { isServer }) => {
    // Keep Next's own aliases; just force react / react-dom to this app's copy.
    config.resolve.alias = {
      ...config.resolve.alias,
      react: path.join(storefrontNm, "react"),
      "react-dom": path.join(storefrontNm, "react-dom"),
    }
    return config
  },
}

module.exports = nextConfig
