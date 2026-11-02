import { loadEnv, defineConfig } from '@medusajs/framework/utils'

loadEnv(process.env.NODE_ENV || 'development', process.cwd())

/* --------------------------------------------------------------------------
 * Redis-backed modules (event bus, workflow engine, cache, locking).
 *
 * Registered ONLY when REDIS_URL is set, so local development without Redis
 * keeps Medusa's built-in defaults (in-memory event bus / workflow engine,
 * in-memory cache and locking). In production the Docker Compose stack always
 * sets REDIS_URL, so every module shares the single Redis container.
 *
 * IMPORTANT — package paths. This installation resolves module keys from the
 * modules-sdk bundled inside @medusajs/utils, whose REVERSED_MODULE_PACKAGE_NAMES
 * map only knows the CORE-BUNDLED paths (@medusajs/medusa/*). The standalone
 * @medusajs/event-bus-redis etc. are NOT in that map and their services lack a
 * __joinerConfig, so registering them throws "doesn't have a serviceName".
 * Use the core-bundled paths below. Each shares a key with a default module
 * (event_bus / workflows / cache / locking) and later entries win, so they
 * cleanly override the in-memory defaults.
 *
 * Option keys (verified against each module's compiled loader):
 *   - @medusajs/medusa/event-bus-redis        { redisUrl }
 *   - @medusajs/medusa/workflow-engine-redis  { redis: { redisUrl } }  (nested)
 *   - @medusajs/medusa/cache-redis            { redisUrl }
 *   - @medusajs/medusa/locking + locking-redis provider  { redisUrl }
 * ------------------------------------------------------------------------ */
const redisUrl = process.env.REDIS_URL

const redisModules = redisUrl
  ? [
      {
        resolve: '@medusajs/medusa/event-bus-redis',
        options: { redisUrl },
      },
      {
        resolve: '@medusajs/medusa/workflow-engine-redis',
        options: { redis: { redisUrl } },
      },
      {
        resolve: '@medusajs/medusa/cache-redis',
        options: { redisUrl },
      },
      {
        resolve: '@medusajs/medusa/locking',
        options: {
          providers: [
            {
              id: 'locking-redis',
              resolve: '@medusajs/medusa/locking-redis',
              is_default: true,
              options: { redisUrl },
            },
          ],
        },
      },
    ]
  : []

/* --------------------------------------------------------------------------
 * File provider.
 *
 * Local by default: uploads are written to apps/backend/static and served back
 * from BACKEND_PUBLIC_URL (defaults to http://localhost:9000/static for local
 * dev). In production set BACKEND_PUBLIC_URL to the public API base — e.g.
 * https://api.<domain>/static — so upload URLs are not localhost.
 *
 * Optional S3: enabled only when BOTH FILE_S3_BUCKET and FILE_S3_REGION are set.
 * All FILE_S3_* vars are optional (names only, for later).
 * ------------------------------------------------------------------------ */
const s3Bucket = process.env.FILE_S3_BUCKET
const s3Region = process.env.FILE_S3_REGION
const useS3 = Boolean(s3Bucket && s3Region)

const fileProvider = useS3
  ? {
      resolve: '@medusajs/medusa/file-s3',
      id: 's3',
      options: {
        file_url: process.env.FILE_S3_FILE_URL,
        region: s3Region,
        bucket: s3Bucket,
        prefix: process.env.FILE_S3_PREFIX,
        authentication_method: process.env.FILE_S3_AUTH_METHOD,
        access_key_id: process.env.FILE_S3_ACCESS_KEY_ID,
        secret_access_key: process.env.FILE_S3_SECRET_ACCESS_KEY,
        session_token: process.env.FILE_S3_SESSION_TOKEN,
        endpoint: process.env.FILE_S3_ENDPOINT,
      },
    }
  : {
      resolve: '@medusajs/medusa/file-local',
      id: 'local',
      options: {
        // Public base URL used to build file/upload URLs returned to the client.
        backend_url:
          process.env.BACKEND_PUBLIC_URL || 'http://localhost:9000/static',
      },
    }

module.exports = defineConfig({
  projectConfig: {
    databaseUrl: process.env.DATABASE_URL,
    http: {
      storeCors: process.env.STORE_CORS!,
      adminCors: process.env.ADMIN_CORS!,
      authCors: process.env.AUTH_CORS!,
      jwtSecret: process.env.JWT_SECRET,
      cookieSecret: process.env.COOKIE_SECRET,
    }
  },
  modules: [
    {
      resolve: '@medusajs/medusa/file',
      options: { providers: [fileProvider] },
    },
    ...redisModules,
  ],
})
