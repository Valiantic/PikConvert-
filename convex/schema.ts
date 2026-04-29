import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  images: defineTable({
    storageId: v.string(), // Original file in Convex storage
    convertedStorageId: v.optional(v.string()), // Converted file in Convex storage
    filename: v.string(),
    originalFormat: v.string(),
    targetFormat: v.string(),
    status: v.union(
      v.literal("pending"),
      v.literal("converting"),
      v.literal("completed"),
      v.literal("error")
    ),
    progress: v.number(),
    error: v.optional(v.string()),
    options: v.object({
      stripMetadata: v.boolean(),
      quality: v.number(),
      maxWidth: v.optional(v.number()),
      maxHeight: v.optional(v.number()),
    }),
    expiresAt: v.number(), // Timestamp for cleanup
  }).index("by_expiresAt", ["expiresAt"]),
});
