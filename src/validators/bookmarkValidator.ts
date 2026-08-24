import { z } from "zod";

export const CreateBookmarkSchema = z.object({
  title: z.string().trim().min(1, "Title is required").max(200, "Title too long"),
  url: z.string().trim().url("Invalid URL format"),
  description: z.string().trim().max(500, "Description too long").optional().nullable(),
  folderId: z.string().uuid("Invalid folder ID").optional().nullable(),
});

export const UpdateBookmarkSchema = z.object({
  id: z.string().uuid("Invalid bookmark ID"),
  title: z.string().trim().min(1, "Title cannot be empty").max(200, "Title too long").optional(),
  url: z.string().trim().url("Invalid URL format").optional(),
  description: z.string().trim().max(500, "Description too long").optional().nullable(),
  folderId: z.string().uuid("Invalid folder ID").optional().nullable(),
});

export const MoveBookmarkSchema = z.object({
  id: z.string().uuid("Invalid bookmark ID"),
  folderId: z.string().uuid("Invalid destination folder ID").optional().nullable(),
});

export type CreateBookmarkInput = z.infer<typeof CreateBookmarkSchema>;
export type UpdateBookmarkInput = z.infer<typeof UpdateBookmarkSchema>;
export type MoveBookmarkInput = z.infer<typeof MoveBookmarkSchema>;
