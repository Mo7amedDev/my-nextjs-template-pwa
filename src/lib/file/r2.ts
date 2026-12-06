'server only'
import { DeleteObjectCommand, S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';

export const r2 = new S3Client({
    region: 'auto',
    endpoint: process.env.R2_ENDPOINT,
    credentials: {
        accessKeyId: process.env.R2_ACCESS_KEY_ID!,
        secretAccessKey: process.env.R2_SECRET_ACCESS_KEY!,
    },
});

// Existing functions
export async function deleteFileFromR2(key: string) {
    if (!key) return;

    await r2.send(
        new DeleteObjectCommand({
            Bucket: process.env.R2_BUCKET_NAME!,
            Key: key,
        })
    );
}

export async function uploadFileToR2(
    file: File,
    key: string
) {

    const buffer = Buffer.from(await file.arrayBuffer());

    await r2.send(
        new PutObjectCommand({
            Bucket: process.env.R2_BUCKET_NAME!,
            Key: key,
            Body: buffer,
            ContentType: file.type,
        })
    );

    return key;
}

export async function uploadBufferToR2(
    buffer: Buffer,
    key: string,
    contentType: string = 'image/png'
) {
    await r2.send(
        new PutObjectCommand({
            Bucket: process.env.R2_BUCKET_NAME!,
            Key: key,
            Body: buffer,
            ContentType: contentType,
        })
    );

    return key;
}

export async function replaceFileInR2({
    oldKey,
    newFile,
    newKey,
}: {
    oldKey?: string;
    newFile: File;
    newKey: string;
}) {
    // 1. Upload new file first (safer)
    await uploadFileToR2(newFile, newKey);

    // 2. Delete old file after successful upload
    if (oldKey) {
        await deleteFileFromR2(oldKey);
    }

    return newKey;
}

export async function overwriteFileInR2(
    file: File,
    key: string
) {
    const buffer = Buffer.from(await file.arrayBuffer());

    await r2.send(
        new PutObjectCommand({
            Bucket: process.env.R2_BUCKET_NAME!,
            Key: key,
            Body: buffer,
            ContentType: file.type,
        })
    );

    return key;
}

// NEW: Generate signed URL for direct upload
export async function generateSignedUploadUrl({
    key,
    contentType,
    contentLength,
    expiresIn = 3600, // 1 hour default
}: {
    key: string;
    contentType: string;
    contentLength: number;
    expiresIn?: number;
}) {
    const putObjectCommand = new PutObjectCommand({
        Bucket: process.env.R2_BUCKET_NAME!,
        Key: key,
        ContentType: contentType,
        ContentLength: contentLength,
    });

    const signedUrl = await getSignedUrl(r2, putObjectCommand, {
        expiresIn,
    });

    return signedUrl;
}

// NEW: Get public URL for file
export function getPublicUrl(key: string): string {
    const publicDomain = process.env.R2_PUBLIC_URL;
    if (publicDomain) {
        return `${publicDomain}/${key}`;
    }

    // Fallback: If no public domain, use the R2 endpoint
    const endpoint = process.env.R2_ENDPOINT;
    const bucketName = process.env.R2_BUCKET_NAME;
    return `${endpoint}/${bucketName}/${key}`;
}

// NEW: Check if file exists in R2
export async function fileExistsInR2(key: string): Promise<boolean> {
    try {
        const { HeadObjectCommand } = await import('@aws-sdk/client-s3');
        await r2.send(
            new HeadObjectCommand({
                Bucket: process.env.R2_BUCKET_NAME!,
                Key: key,
            })
        );
        return true;
    } catch (error: any) {
        if (error.name === 'NotFound') {
            return false;
        }
        throw error;
    }
}

// NEW: Get file metadata from R2
export async function getFileMetadata(key: string) {
    try {
        const { HeadObjectCommand } = await import('@aws-sdk/client-s3');
        const response = await r2.send(
            new HeadObjectCommand({
                Bucket: process.env.R2_BUCKET_NAME!,
                Key: key,
            })
        );

        return {
            contentType: response.ContentType,
            contentLength: response.ContentLength,
            lastModified: response.LastModified,
            etag: response.ETag,
            metadata: response.Metadata,
        };
    } catch (error: any) {
        if (error.name === 'NotFound') {
            return null;
        }
        throw error;
    }
}