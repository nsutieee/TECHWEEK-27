import 'server-only';
import { S3Client, HeadObjectCommand } from '@aws-sdk/client-s3';
import { createPresignedPost } from '@aws-sdk/s3-presigned-post';

function bucket() {
  if (!process.env.AWS_REGION || !process.env.S3_UPLOAD_BUCKET) throw new Error('Uploads are not configured.');
  return { client: new S3Client({ region: process.env.AWS_REGION }), name: process.env.S3_UPLOAD_BUCKET };
}
export function uploadPolicy(key: string, size: number) {
  return { Key: key, Expires: 120, Fields: { 'Content-Type': 'application/pdf', success_action_status: '204' }, Conditions: [['content-length-range', size, size], ['eq', '$Content-Type', 'application/pdf']] as (['content-length-range', number, number] | ['eq', string, string])[] };
}
export async function signUpload(key: string, size: number) {
  const storage = bucket();
  return createPresignedPost(storage.client, { Bucket: storage.name, ...uploadPolicy(key, size) });
}
export async function verifyUploadedObject(key: string, size: number) {
  const storage = bucket();
  const object = await storage.client.send(new HeadObjectCommand({ Bucket: storage.name, Key: key }));
  return object.ContentLength === size && object.ContentType === 'application/pdf';
}
