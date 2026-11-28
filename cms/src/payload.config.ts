import { postgresAdapter } from '@payloadcms/db-postgres'
import { s3Storage } from '@payloadcms/storage-s3'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import path from 'path'
import { buildConfig } from 'payload'
import { fileURLToPath } from 'url'
import sharp from 'sharp'

import { Users } from './collections/Users'
import { Media } from './collections/Media'
import { Projects } from './collections/Projects'
import { Testimonials } from './collections/Testimonials'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

export default buildConfig({
  admin: {
    user: Users.slug,
    importMap: {
      baseDir: path.resolve(dirname),
    },
  },
  collections: [Projects, Testimonials, Media, Users],
  // The static portfolio site reads /api/projects from these origins.
  cors: (process.env.SITE_ORIGINS || '').split(',').map((o) => o.trim()).filter(Boolean),
  editor: lexicalEditor(),
  secret: process.env.PAYLOAD_SECRET || '',
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  // Neon Lakebase Postgres via node-postgres (a long-running Node server keeps a pool).
  // App traffic uses the pooled DATABASE_URL. Schema changes go through migrations,
  // run against DATABASE_URL_UNPOOLED (see `npm run migrate`), so dev push is off.
  db: postgresAdapter({
    pool: { connectionString: process.env.DATABASE_URL, max: 10 },
    push: false,
    migrationDir: path.resolve(dirname, 'migrations'),
  }),
  sharp,
  plugins: [
    // Neon Object Storage (S3-compatible, path-style). Media uploads land in the
    // private "uploads" bucket declared in neon.ts; Payload serves them through
    // its own access-controlled /api/media/file route.
    s3Storage({
      collections: { media: true },
      bucket: 'uploads',
      config: {
        forcePathStyle: true,
        endpoint: process.env.AWS_ENDPOINT_URL_S3,
        region: process.env.AWS_REGION,
        credentials: {
          accessKeyId: process.env.AWS_ACCESS_KEY_ID || '',
          secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || '',
        },
      },
    }),
  ],
})
