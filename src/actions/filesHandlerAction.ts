/* eslint-disable @typescript-eslint/no-explicit-any */
'use server'


import { getServerAuthSession } from "@/lib/auth/utils";
import { ProcessImageOptions } from "@/lib/file/image";
import { deleteFileFromR2, fileExistsInR2, getFileMetadata, getPublicUrl, overwriteFileInR2 } from "@/lib/file/r2";
import { uploadFilesToR2 } from "@/lib/file/storage";

export type FileAction = "upload" | "replace" | "delete" | "exists" | "metadata";
export interface FileType {
  id?: string;
  key: string;
  url: string;
  name: string;
  size?: number;
  type?: string;
  isActive?: boolean;
  uploadedAt?: string;
}
export interface FileActionPayload {
  action: FileAction;
  key: string;        // Required for single file actions
  file?: File;        // For replace

}

export interface FileActionResult {
  success: boolean;
  error?: string;
  data?: any;
}

/**
 * Handle single-file R2 actions + database integration
 */
export async function fileAction(payload: FileActionPayload): Promise<FileActionResult> {
  const { action, key, file } = payload;

  if (!key) return { success: false, error: "Key is required" };

  // Get current user session
  const session = await getServerAuthSession();
  if (!session || !session.user) return { success: false, error: "unauthorized" };

  try {
    switch (action) {

      case "replace":
        if (!file) return { success: false, error: "File is required for replace" };
        await overwriteFileInR2(file, key);
        return { success: true, data: { key, url: getPublicUrl(key) } };

      case "delete":
        // Delete from R2 first
        await deleteFileFromR2(key);

        // Delete from database
        // await prisma.resourceFile.deleteMany({
        //   where: { key },
        // });

        return { success: true, data: { deleted: true, key } };

      case "exists":
        const exists = await fileExistsInR2(key);
        return { success: true, data: { exists, key } };

      case "metadata":
        const metadata = await getFileMetadata(key);
        return { success: true, data: { key, metadata } };

      default:
        return { success: false, error: `Unsupported action: ${action}` };
    }
  } catch (err: any) {
    return { success: false, error: err?.message || "File action failed" };
  }
}



interface UploadFileOptions {
  files: File[];
  folderName?: 'uploads' | 'demo';
  courseId?: string;
  imageOptions?: ProcessImageOptions;
}
interface UploadFilesResult {
  success: boolean;
  error?: string;
  files?: FileType[];
}
/**
 * Upload one or more files to R2 with automatically generated unique keys
 * @param files Array of File objects
 * @param folderPath Folder to store files in. Default is "/uploads"
 *   Allowed paths: "/uploads", "/chatbot", "ai/images"
 * @returns Array of uploaded files with { key, url }
 * 
 * Output example:
 * [
  {
    "key": "/uploads/5e9f3eab-4a87-4a62-8c9b-123456789abc-photo.png",
    "url": "https://<your-r2-domain>/uploads/5e9f3eab-4a87-4a62-8c9b-123456789abc-photo.png"
  },
  ]
 */


export async function uploadFilesAction({
  files,
  folderName = "demo",
  imageOptions,
}: UploadFileOptions): Promise<UploadFilesResult> {
  if (!files || files.length === 0) {
    return {
      success: false,
      error: "At least one file is required",
    };
  }

  const session = await getServerAuthSession();

  // if (!session?.user) {
  //   return {
  //     success: false,
  //     error: "Unauthorized",
  //   };
  // }

  try {
    const uploadedFiles = await uploadFilesToR2({
      files,
      folderName,
      imageOptions,
    });

    const savedFiles = await Promise.all(
      uploadedFiles.map(async (file) => {
        // const record = await prisma.resourceFile.create({
        //   data: {
        //     key: file.key,
        //     name: file.name,
        //     type: file.type,
        //     url: file.url,
        //     r2_folder_path: folderName,
        //     size: file.size,
        //     ...(courseId ? { courseId } : {}),
        //   },
        //   select: {
        //     id: true,
        //     createdAt: true,
        //   },
        // });

        return {
          //id: record.id,
          key: file.key,
          url: file.url,
          name: file.originalName,
          size: file.size,
          type: file.type,
          //uploadedAt: record.createdAt.toISOString(),
        };
      })
    );

    return {
      success: true,
      files: savedFiles,
    };
  } catch (error: any) {
    console.error("uploadFilesAction:", error);

    return {
      success: false,
      error: error?.message ?? "Upload failed",
    };
  }
}


