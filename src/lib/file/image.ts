import sharp from "sharp";

export interface ProcessImageOptions {
  width?: number;
  height?: number;
  quality?: number;
  format?: "webp" | "jpeg" | "png";
}

export async function processImage(
  buffer: Buffer,
  options: ProcessImageOptions = {}
): Promise<Buffer> {
  let pipeline = sharp(buffer);

  // Resize if width or height is provided
  if (options.width || options.height) {
    pipeline = pipeline.resize({
      width: options.width,
      height: options.height,
      fit: "inside", // Maintain aspect ratio
      withoutEnlargement: true,
    });
  }

  // Convert to specific format or default to webp
  const format = options.format || "webp";
  const quality = options.quality || 80;

  if (format === "webp") {
    pipeline = pipeline.webp({ quality });
  } else if (format === "jpeg") {
    pipeline = pipeline.jpeg({ quality });
  } else if (format === "png") {
    pipeline = pipeline.png({ quality: Math.min(quality, 100) });
  }

  return await pipeline.toBuffer();
}
