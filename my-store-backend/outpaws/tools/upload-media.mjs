/**
 * Upload the resized product photos to the media bucket.
 *
 *   AWS_PROFILE=outpaws node my-store-backend/outpaws/tools/upload-media.mjs         # dry run
 *   AWS_PROFILE=outpaws node my-store-backend/outpaws/tools/upload-media.mjs --push  # upload
 *
 * Credentials come from the shared AWS profile — never argv, never printed.
 * Keys are predictable (static/<name>.jpg) so the catalogue script can
 * reference them before and after upload. Public read comes from the bucket
 * policy on static/*, so no per-object ACL (the bucket has ACLs disabled).
 */
import { S3Client, PutObjectCommand, HeadObjectCommand } from '@aws-sdk/client-s3'
import { readFile, readdir } from 'node:fs/promises'
import { dirname, extname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const HERE = dirname(fileURLToPath(import.meta.url))
const BUCKET = 'outpaws-media'
const REGION = 'us-east-2'
const PREFIX = 'static'
const SRC = join(HERE, '..', '..', '..', 'img-web')
const PUSH = process.argv.includes('--push')

const CONTENT_TYPES = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
}

const client = new S3Client({ region: REGION })
const files = (await readdir(SRC)).filter((f) => CONTENT_TYPES[extname(f).toLowerCase()])
console.log(`${PUSH ? 'uploading' : 'DRY RUN — would upload'} ${files.length} files to s3://${BUCKET}/${PREFIX}/`)

let uploaded = 0
for (const file of files) {
  const key = `${PREFIX}/${file}`
  const body = await readFile(join(SRC, file))
  if (!PUSH) {
    console.log(`  ${key}  ${(body.length / 1024).toFixed(0)} KB`)
    continue
  }
  try {
    await client.send(new HeadObjectCommand({ Bucket: BUCKET, Key: key }))
    console.log(`  skip (exists): ${key}`)
    continue
  } catch {
    /* not present yet */
  }
  await client.send(
    new PutObjectCommand({
      Bucket: BUCKET,
      Key: key,
      Body: body,
      ContentType: CONTENT_TYPES[extname(file).toLowerCase()],
      CacheControl: 'public, max-age=2592000',
      ServerSideEncryption: 'AES256',
    })
  )
  uploaded++
  console.log(`  uploaded: https://${BUCKET}.s3.${REGION}.amazonaws.com/${key}`)
}
console.log(PUSH ? `done, ${uploaded} new object(s)` : 'dry run only — pass --push to upload')
