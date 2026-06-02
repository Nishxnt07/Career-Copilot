import { PutObjectCommand, DeleteObjectCommand, GetObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { s3Client, S3_BUCKET } from '../config/s3';
import { randomUUID } from 'crypto';

function generateKey(userId: string, originalName: string): string {
  const ext = originalName.split('.').pop() || 'pdf';
  return `resumes/${userId}/${randomUUID()}.${ext}`;
}

export async function uploadToS3(
  buffer: Buffer,
  userId: string,
  originalName: string,
  mimeType: string
): Promise<{ key: string; url: string }> {
  const key = generateKey(userId, originalName);
  await s3Client.send(
    new PutObjectCommand({
      Bucket: S3_BUCKET,
      Key: key,
      Body: buffer,
      ContentType: mimeType,
    })
  );
  const url = `https://${S3_BUCKET}.s3.${process.env.AWS_REGION || 'us-east-1'}.amazonaws.com/${key}`;
  return { key, url };
}

export async function getSignedDownloadUrl(key: string, expiresIn = 3600): Promise<string> {
  const command = new GetObjectCommand({ Bucket: S3_BUCKET, Key: key });
  return getSignedUrl(s3Client, command, { expiresIn });
}

export async function deleteFromS3(key: string): Promise<void> {
  await s3Client.send(new DeleteObjectCommand({ Bucket: S3_BUCKET, Key: key }));
}

// Local fallback when S3 not configured
export async function uploadLocal(
  buffer: Buffer,
  userId: string,
  originalName: string
): Promise<{ key: string; url: string }> {
  const fs = await import('fs/promises');
  const path = await import('path');
  const uploadDir = path.join(process.cwd(), 'uploads', userId);
  await fs.mkdir(uploadDir, { recursive: true });
  const fileName = `${Date.now()}-${originalName}`;
  const filePath = path.join(uploadDir, fileName);
  await fs.writeFile(filePath, buffer);
  return {
    key: `local/${userId}/${fileName}`,
    url: `/uploads/${userId}/${fileName}`,
  };
}

export async function uploadFile(
  buffer: Buffer,
  userId: string,
  originalName: string,
  mimeType: string
): Promise<{ key: string; url: string }> {
  if (process.env.AWS_ACCESS_KEY_ID && process.env.AWS_SECRET_ACCESS_KEY) {
    return uploadToS3(buffer, userId, originalName, mimeType);
  }
  return uploadLocal(buffer, userId, originalName);
}

/** Read resume file from local storage (dev fallback) */
export async function readResumeBuffer(s3Key: string): Promise<Buffer | null> {
  if (!s3Key.startsWith('local/')) {
    return null;
  }
  const path = await import('path');
  const fs = await import('fs/promises');
  const relative = s3Key.replace(/^local\//, '');
  const filePath = path.join(process.cwd(), 'uploads', relative);
  try {
    return await fs.readFile(filePath);
  } catch {
    return null;
  }
}
