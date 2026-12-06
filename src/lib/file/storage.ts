import crypto from "node:crypto";

import { processImage, ProcessImageOptions } from "./image";
import { getPublicUrl, uploadBufferToR2, uploadFileToR2 } from "./r2";

export interface UploadToR2Options {
  files: File[];
  folderName?: string;
  imageOptions?: ProcessImageOptions;
}

export interface UploadedR2File {
  key: string;
  url: string;
  name: string;
  originalName: string;
  type: string;
  size: number;
}

export async function uploadFilesToR2({
  files,
  folderName = "learnpilotai",
  imageOptions,
}: UploadToR2Options): Promise<UploadedR2File[]> {
  return Promise.all(
    files.map(async (file) => {
      const uuid = crypto.randomUUID();

      let sanitizedName = file.name.replace(/\s+/g, "-");
      let fileBuffer = Buffer.from(await file.arrayBuffer());
      let mimeType = file.type;

      if (imageOptions && file.type.startsWith("image/")) {
        fileBuffer = await processImage(fileBuffer, imageOptions) as any;

        if (imageOptions.format === "webp" || !imageOptions.format) {
          sanitizedName =
            sanitizedName.replace(/\.[^/.]+$/, "") + ".webp";
          mimeType = "image/webp";
        } else if (imageOptions.format === "jpeg") {
          sanitizedName =
            sanitizedName.replace(/\.[^/.]+$/, "") + ".jpg";
          mimeType = "image/jpeg";
        }
      }

      const key = `${folderName}/${uuid}-${sanitizedName}`;

      if (imageOptions && file.type.startsWith("image/")) {
        await uploadBufferToR2(fileBuffer, key, mimeType);
      } else {
        await uploadFileToR2(file, key);
      }

      return {
        key,
        url: getPublicUrl(key),
        name: sanitizedName,
        originalName: file.name,
        type: mimeType,
        size: fileBuffer.length,
      };
    })
  );
}