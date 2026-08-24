// src/services/bookmarkService.ts

import { PrismaClient } from "@prisma/client";
import {
  CreateBookmarkInput,
  UpdateBookmarkInput,
  MoveBookmarkInput,
  CreateBookmarkSchema,
  UpdateBookmarkSchema,
  MoveBookmarkSchema,
} from "../validators/bookmarkValidator";
import {
  createGraphQLError,
  handleValidationError,
  ErrorCode,
} from "../utils/errors";
import { encodeCursor, decodeCursor } from "../utils/cursor";

export interface PaginationArgs {
  first?: number | null;
  after?: string | null;
  folderId?: string | null;
  query?: string | null;
}

export class BookmarkService {
  constructor(private prisma: PrismaClient) { }

  async getBookmarkById(id: string) {
    const bookmark = await this.prisma.bookmark.findUnique({
      where: { id },
    });

    if (!bookmark) {
      throw createGraphQLError(
        `Bookmark with ID '${id}' not found`,
        ErrorCode.NOT_FOUND
      );
    }

    return bookmark;
  }

  async getBookmarksConnection(args: PaginationArgs) {
    const { first = 10, after, folderId, query } = args;

    const limit = Math.min(Math.max(first ?? 10, 1), 50);

    const where: Record<string, unknown> = {};

    if (folderId !== undefined && folderId !== null) {
      where.folderId = folderId;
    }

    if (query && query.trim()) {
      where.title = {
        contains: query.trim(),
        mode: "insensitive",
      };
    }

    let cursorFilter: Record<string, unknown> | undefined;

    if (after) {
      const decoded = decodeCursor(after);

      if (!decoded) {
        throw createGraphQLError(
          "Invalid cursor string",
          ErrorCode.BAD_USER_INPUT
        );
      }

      const createdAt = decoded.createdAt
        ? new Date(decoded.createdAt)
        : undefined;

      cursorFilter = {
        OR: [
          {
            createdAt: {
              lt: createdAt,
            },
          },
          {
            createdAt,
            id: {
              lt: decoded.id,
            },
          },
        ],
      };
    }

    const combinedWhere = cursorFilter
      ? {
        AND: [where, cursorFilter],
      }
      : where;

    const totalCount = await this.prisma.bookmark.count({
      where: where as any,
    });

    const items = await this.prisma.bookmark.findMany({
      where: combinedWhere as any,
      orderBy: [
        {
          createdAt: "desc",
        },
        {
          id: "desc",
        },
      ],
      take: limit + 1,
    });

    const hasNextPage = items.length > limit;

    const nodes = hasNextPage ? items.slice(0, limit) : items;

    const edges = nodes.map(
      (node: { id: string; createdAt: Date }) => ({
        cursor: encodeCursor({
          id: node.id,
          createdAt: node.createdAt.toISOString(),
        }),
        node,
      })
    );

    return {
      edges,
      pageInfo: {
        hasNextPage,
        hasPreviousPage: Boolean(after),
        startCursor: edges.length > 0 ? edges[0].cursor : null,
        endCursor:
          edges.length > 0 ? edges[edges.length - 1].cursor : null,
      },
      totalCount,
    };
  }

  async createBookmark(input: CreateBookmarkInput) {
    const validationResult = CreateBookmarkSchema.safeParse(input);

    if (!validationResult.success) {
      throw handleValidationError(validationResult.error);
    }

    const { title, url, description, folderId } = validationResult.data;

    if (folderId) {
      const folder = await this.prisma.folder.findUnique({
        where: { id: folderId },
      });

      if (!folder) {
        throw createGraphQLError(
          `Folder with ID '${folderId}' does not exist`,
          ErrorCode.NOT_FOUND
        );
      }
    }

    return this.prisma.bookmark.create({
      data: {
        title,
        url,
        description,
        folderId,
      },
    });
  }

  async updateBookmark(input: UpdateBookmarkInput) {
    const validationResult = UpdateBookmarkSchema.safeParse(input);

    if (!validationResult.success) {
      throw handleValidationError(validationResult.error);
    }

    const {
      id,
      title,
      url,
      description,
      folderId,
    } = validationResult.data;

    await this.getBookmarkById(id);

    if (folderId) {
      const folder = await this.prisma.folder.findUnique({
        where: { id: folderId },
      });

      if (!folder) {
        throw createGraphQLError(
          `Folder with ID '${folderId}' does not exist`,
          ErrorCode.NOT_FOUND
        );
      }
    }

    return this.prisma.bookmark.update({
      where: { id },
      data: {
        ...(title !== undefined ? { title } : {}),
        ...(url !== undefined ? { url } : {}),
        ...(description !== undefined ? { description } : {}),
        ...(folderId !== undefined ? { folderId } : {}),
      },
    });
  }

  async moveBookmark(input: MoveBookmarkInput) {
    const validationResult = MoveBookmarkSchema.safeParse(input);

    if (!validationResult.success) {
      throw handleValidationError(validationResult.error);
    }

    const { id, folderId } = validationResult.data;

    await this.getBookmarkById(id);

    if (folderId) {
      const folder = await this.prisma.folder.findUnique({
        where: { id: folderId },
      });

      if (!folder) {
        throw createGraphQLError(
          `Folder with ID '${folderId}' does not exist`,
          ErrorCode.NOT_FOUND
        );
      }
    }

    return this.prisma.bookmark.update({
      where: { id },
      data: {
        folderId: folderId ?? null,
      },
    });
  }

  async deleteBookmark(id: string) {
    await this.getBookmarkById(id);

    return this.prisma.bookmark.delete({
      where: { id },
    });
  }
}