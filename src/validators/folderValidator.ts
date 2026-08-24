import { z } from "zod";

export const CreateFolderSchema = z.object({
  name: z.string().trim().min(1, "Folder name is required").max(100, "Folder name too long"),
  description: z.string().trim().max(500, "Description too long").optional().nullable(),
  parentId: z.string().uuid("Invalid parent folder ID").optional().nullable(),
});

export const UpdateFolderSchema = z.object({
  id: z.string().uuid("Invalid folder ID"),
  name: z.string().trim().min(1, "Folder name cannot be empty").max(100, "Folder name too long").optional(),
  description: z.string().trim().max(500, "Description too long").optional().nullable(),
  parentId: z.string().uuid("Invalid parent folder ID").optional().nullable(),
});

export type CreateFolderInput = z.infer<typeof CreateFolderSchema>;
export type UpdateFolderInput = z.infer<typeof UpdateFolderSchema>;
