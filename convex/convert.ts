"use node";

import { v } from "convex/values";
import { action } from "./_generated/server";
import { api } from "./_generated/api";
import { Jimp, JimpMime } from "jimp";
import convert from "heic-convert";

export const processImage = action({
  args: {
    imageId: v.id("images"),
  },
  handler: async (ctx, args) => {
    const image = await ctx.runQuery(api.images.getStatus, { imageId: args.imageId });
    if (!image) throw new Error("Image not found");

    try {
      await ctx.runMutation(api.images.updateStatus, {
        imageId: args.imageId,
        status: "converting",
        progress: 10,
      });

      // Fetch the original file from storage
      const fileResponse = await ctx.storage.get(image.storageId);
      if (!fileResponse) throw new Error("File not found in storage");
      
      const buffer = Buffer.from(await fileResponse.arrayBuffer());
      
      // Handle HEIC specifically if needed
      let inputBuffer = buffer;
      if (image.originalFormat.toLowerCase() === "heic" || image.filename.toLowerCase().endsWith(".heic")) {
        inputBuffer = Buffer.from(await convert({
          buffer: buffer,
          format: 'JPEG',
          quality: 1
        }));
      }

      await ctx.runMutation(api.images.updateStatus, {
        imageId: args.imageId,
        status: "converting",
        progress: 30,
      });

      // Process with Jimp
      const jimpImage = await Jimp.read(inputBuffer);

      // Resize if needed
      if (image.options.maxWidth || image.options.maxHeight) {
        jimpImage.scaleToFit({
          width: image.options.maxWidth || Infinity,
          height: image.options.maxHeight || Infinity
        });
      }

      // Convert to target format
      const targetFormat = image.targetFormat.toLowerCase();
      let mimeType: any = JimpMime.jpeg;
      if (targetFormat === "png") {
        mimeType = JimpMime.png;
      } else if (targetFormat === "bmp") {
        mimeType = JimpMime.bmp;
      }
      
      // Note: Jimp doesn't support WebP, so we fallback to PNG if WebP was requested
      if (targetFormat === "webp") {
        mimeType = JimpMime.png;
      }

      if (mimeType === JimpMime.jpeg) {
        jimpImage.quality(image.options.quality || 80);
      }

      const processedBuffer = await jimpImage.getBuffer(mimeType);

      await ctx.runMutation(api.images.updateStatus, {
        imageId: args.imageId,
        status: "converting",
        progress: 80,
      });

      // Upload the converted file
      const convertedStorageId = await ctx.storage.store(new Blob([processedBuffer]));

      await ctx.runMutation(api.images.updateStatus, {
        imageId: args.imageId,
        status: "completed",
        progress: 100,
        convertedStorageId,
      });

    } catch (error: any) {
      console.error("Conversion failed:", error);
      await ctx.runMutation(api.images.updateStatus, {
        imageId: args.imageId,
        status: "error",
        progress: 0,
        error: error.message || "Unknown conversion error",
      });
    }
  },
});
