import { GraphQLContext } from "../../types/context";
import { FolderService } from "../../services/folderService";
import { BookmarkService } from "../../services/bookmarkService";

export const folderResolvers = {
  Query: {
    folders: async (_: unknown, args: { parentId?: string }, ctx: GraphQLContext) => {
      const service = new FolderService(ctx.prisma);
      return service.getFolders(args.parentId);
    },
    folder: async (_: unknown, args: { id: string }, ctx: GraphQLContext) => {
      const service = new FolderService(ctx.prisma);
      return service.getFolderById(args.id);
    },
  },
  Mutation: {
    createFolder: async (_: unknown, args: { input: any }, ctx: GraphQLContext) => {
      const service = new FolderService(ctx.prisma);
      return service.createFolder(args.input);
    },
    updateFolder: async (_: unknown, args: { input: any }, ctx: GraphQLContext) => {
      const service = new FolderService(ctx.prisma);
      return service.updateFolder(args.input);
    },
    deleteFolder: async (_: unknown, args: { id: string }, ctx: GraphQLContext) => {
      const service = new FolderService(ctx.prisma);
      return service.deleteFolder(args.id);
    },
  },
  Folder: {
    parent: async (parent: { parentId?: string | null }, _: unknown, ctx: GraphQLContext) => {
      if (!parent.parentId) return null;
      return ctx.prisma.folder.findUnique({ where: { id: parent.parentId } });
    },
    children: async (parent: { id: string }, _: unknown, ctx: GraphQLContext) => {
      return ctx.prisma.folder.findMany({ where: { parentId: parent.id }, orderBy: { name: "asc" } });
    },
    bookmarks: async (
      parent: { id: string },
      args: { first?: number; after?: string },
      ctx: GraphQLContext
    ) => {
      const bookmarkService = new BookmarkService(ctx.prisma);
      return bookmarkService.getBookmarksConnection({
        folderId: parent.id,
        first: args.first,
        after: args.after,
      });
    },
  },
};
