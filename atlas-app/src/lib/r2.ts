// Cloudflare R2 client for photo uploads.
// R2 is S3-compatible — we use the AWS SDK with a custom endpoint.
//
// Required env vars (add to .env.local and Vercel/Railway settings):
//   R2_ACCOUNT_ID      — Cloudflare account ID
//   R2_ACCESS_KEY_ID   — R2 API token access key
//   R2_SECRET_ACCESS_KEY — R2 API token secret
//   R2_BUCKET_NAME     — e.g. "atlas-uploads-prod"
//   R2_PUBLIC_URL      — public base URL e.g. "https://uploads.atlas.app"
//                        (set after enabling R2 public access or custom domain)

import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3'
import { getSignedUrl } from '@aws-sdk/s3-request-presigner'

export function isR2Configured(): boolean {
  return !!(
    process.env.R2_ACCOUNT_ID &&
    process.env.R2_ACCESS_KEY_ID &&
    process.env.R2_SECRET_ACCESS_KEY &&
    process.env.R2_BUCKET_NAME &&
    process.env.R2_PUBLIC_URL
  )
}

function getR2Client(): S3Client {
  if (!isR2Configured()) throw new Error('R2 is not configured.')
  return new S3Client({
    region: 'auto',
    endpoint: `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
    credentials: {
      accessKeyId: process.env.R2_ACCESS_KEY_ID!,
      secretAccessKey: process.env.R2_SECRET_ACCESS_KEY!,
    },
  })
}

export interface PresignedUpload {
  uploadUrl: string   // PUT directly to this URL from the browser
  publicUrl: string   // Permanent URL of the uploaded file
  key: string         // Object key in the bucket
}

// Generate a presigned PUT URL so the browser uploads directly to R2.
// The server never touches the file bytes.
export async function createPresignedUpload(
  key: string,
  contentType: string,
  expiresInSeconds = 120
): Promise<PresignedUpload> {
  const client = getR2Client()
  const bucket = process.env.R2_BUCKET_NAME!

  const command = new PutObjectCommand({
    Bucket: bucket,
    Key: key,
    ContentType: contentType,
  })

  const uploadUrl = await getSignedUrl(client, command, { expiresIn: expiresInSeconds })
  const publicUrl = `${process.env.R2_PUBLIC_URL!.replace(/\/$/, '')}/${key}`

  return { uploadUrl, publicUrl, key }
}
