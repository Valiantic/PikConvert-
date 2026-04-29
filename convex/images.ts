import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

export const generateUploadUrl = mutation({
  args: {},
  handler: async (ctx) => {
    return await ctx.storage.generateUploadUrl();
  },
});

export const createImage = mutation({
  args: {
    storageId: v.string(),
    filename: v.string(),
    originalFormat: v.string(),
    targetFormat: v.string(),
    options: v.object({
      stripMetadata: v.boolean(),
      quality: v.number(),
    }),
  },
  handler: async (ctx, args) => {
    const imageId = await ctx.db.insert("images", {
      ...args,
      status: "pending",
      progress: 0,
      expiresAt: Date.now() + 15 * 60 * 1000, // 15 minutes
    });
    return imageId;
  },
});

export const getStatus = query({
  args: { imageId: v.id("images") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.imageId);
  },
});

export const updateStatus = mutation({
  args: {
    imageId: v.id("images"),
    status: v.union(
      v.literal("pending"),
      v.literal("converting"),
      v.literal("completed"),
      v.literal("error")
    ),
    progress: v.number(),
    convertedStorageId: v.optional(v.string()),
    error: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const { imageId, ...updates } = args;
    await ctx.db.patch(imageId, updates);
  },
});

export const cleanupExpired = mutation({
  args: {},
  handler: async (ctx) => {
    const now = Date.now();
    const expired = await ctx.db
      .query("images")
      .withIndex("by_expiresAt", (q) => q.lt("expiresAt", now))
      .collect();

    for (const image of expired) {
      await ctx.storage.delete(image.storageId);
      if (image.convertedStorageId) {
        await ctx.storage.delete(image.convertedStorageId);
      }
      await ctx.db.delete(image._id);
    }
  },
});

export const getImageUrl = query({
  args: { storageId: v.string() },
  handler: async (ctx, args) => {
    return await ctx.storage.getUrl(args.storageId);
  },
});
