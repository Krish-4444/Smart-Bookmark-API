import { GraphQLContext } from "../../types/context";
import { BookmarkService } from "../../services/bookmarkService";

export const bookmarkResolvers = {
  Query: {
    bookmarks: async (
      _: unknown,
      args: { first?: number; after?: string; folderId?: string; query?: string },
      ctx: GraphQLContext
    ) => {
      const service = new BookmarkService(ctx.prisma);
      return service.getBookmarksConnection(args);
    },
    bookmark: async (_: unknown, args: { id: string }, ctx: GraphQLContext) => {
      const service = new BookmarkService(ctx.prisma);
      return service.getBookmarkById(args.id);
    },
    searchBookmarks: async (
      _: unknown,
      args: { query: string; first?: number; after?: string },
      ctx: GraphQLContext
    ) => {
      const service = new BookmarkService(ctx.prisma);
      return service.getBookmarksConnection({
        query: args.query,
        first: args.first,
        after: args.after,
      });
    },
  },
  Mutation: {
    createBookmark: async (_: unknown, args: { input: any }, ctx: GraphQLContext) => {
      const service = new BookmarkService(ctx.prisma);
      return service.createBookmark(args.input);
    },
    updateBookmark: async (_: unknown, args: { input: any }, ctx: GraphQLContext) => {
      const service = new BookmarkService(ctx.prisma);
      return service.updateBookmark(args.input);
    },
    moveBookmark: async (_: unknown, args: { input: any }, ctx: GraphQLContext) => {
      const service = new BookmarkService(ctx.prisma);
      return service.moveBookmark(args.input);
    },
    deleteBookmark: async (_: unknown, args: { id: string }, ctx: GraphQLContext) => {
      const service = new BookmarkService(ctx.prisma);
      return service.deleteBookmark(args.id);
    },
  },
  Bookmark: {
    folder: async (parent: { folderId?: string | null }, _: unknown, ctx: GraphQLContext) => {
      if (!parent.folderId) return null;
      return ctx.prisma.folder.findUnique({ where: { id: parent.folderId } });
    },
  },
};
