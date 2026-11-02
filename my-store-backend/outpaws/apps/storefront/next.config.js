const checkEnvVariables = require("./check-env-variables")

checkEnvVariables()

/**
 * Medusa Cloud-related environment variables
 */
const S3_HOSTNAME = process.env.MEDUSA_CLOUD_S3_HOSTNAME
const S3_PATHNAME = process.env.MEDUSA_CLOUD_S3_PATHNAME

/**
 * Single-React note (Next 15.5):
 *
 * This is a two-app npm workspace (backend = React 18, storefront = React 19),
 * so the project carries two physical React copies. Do NOT add a top-level
 * `resolve.alias` for `react`/`react-dom` here: Next 15.5 already routes ALL
 * app-layer code (RSC, SSR, client) to its own vendored React
 * (`next/dist/compiled/react*`) via `createVendoredReactAliases`, and the SSG
 * renderer uses that same instance. Overriding the alias desyncs the app's
 * React instance from the renderer's ("Objects are not valid as a React
 * child" #31 / null-dispatcher hook crashes during `next build`).
 *
 * The workspace root therefore pins React 19.0.5 (root devDependencies in
 * package.json) so any project-level `react` resolution matches the vendored
 * major version, while the backend keeps its nested React 18 under
 * `apps/backend`.
 */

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
}

module.exports = nextConfig
