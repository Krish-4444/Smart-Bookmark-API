import { PrismaClient } from "@prisma/client";
import { CreateFolderInput, UpdateFolderInput, CreateFolderSchema, UpdateFolderSchema } from "../validators/folderValidator";
import { createGraphQLError, handleValidationError, ErrorCode } from "../utils/errors";

export class FolderService {
  constructor(private prisma: PrismaClient) {}

  async getFolders(parentId?: string | null) {
    const where = parentId === undefined ? {} : { parentId };
    return this.prisma.folder.findMany({
      where,
      orderBy: { name: "asc" },
    });
  }

  async getFolderById(id: string) {
    const folder = await this.prisma.folder.findUnique({
      where: { id },
      include: {
        children: true,
      },
    });

    if (!folder) {
      throw createGraphQLError(`Folder with ID '${id}' not found`, ErrorCode.NOT_FOUND);
    }

    return folder;
  }

  async createFolder(input: CreateFolderInput) {
    const validationResult = CreateFolderSchema.safeParse(input);
    if (!validationResult.success) {
      throw handleValidationError(validationResult.error);
    }

    const { name, description, parentId } = validationResult.data;

    if (parentId) {
      const parentExists = await this.prisma.folder.findUnique({ where: { id: parentId } });
      if (!parentExists) {
        throw createGraphQLError(`Parent folder with ID '${parentId}' does not exist`, ErrorCode.NOT_FOUND);
      }
    }

    return this.prisma.folder.create({
      data: {
        name,
        description,
        parentId,
      },
    });
  }

  async updateFolder(input: UpdateFolderInput) {
    const validationResult = UpdateFolderSchema.safeParse(input);
    if (!validationResult.success) {
      throw handleValidationError(validationResult.error);
    }

    const { id, name, description, parentId } = validationResult.data;

    await this.getFolderById(id);

    if (parentId) {
      if (parentId === id) {
        throw createGraphQLError("A folder cannot be its own parent", ErrorCode.BAD_USER_INPUT);
      }
      const parentExists = await this.prisma.folder.findUnique({ where: { id: parentId } });
      if (!parentExists) {
        throw createGraphQLError(`Parent folder with ID '${parentId}' does not exist`, ErrorCode.NOT_FOUND);
      }
    }

    return this.prisma.folder.update({
      where: { id },
      data: {
        ...(name !== undefined && { name }),
        ...(description !== undefined && { description }),
        ...(parentId !== undefined && { parentId }),
      },
    });
  }

  async deleteFolder(id: string) {
    await this.getFolderById(id);

    return this.prisma.folder.delete({
      where: { id },
    });
  }
}
