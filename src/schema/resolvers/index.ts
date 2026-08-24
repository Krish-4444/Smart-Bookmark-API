import { folderResolvers } from "./folder";
import { bookmarkResolvers } from "./bookmark";

export const resolvers = {
  Query: {
    ...folderResolvers.Query,
    ...bookmarkResolvers.Query,
  },
  Mutation: {
    ...folderResolvers.Mutation,
    ...bookmarkResolvers.Mutation,
  },
  Folder: folderResolvers.Folder,
  Bookmark: bookmarkResolvers.Bookmark,
};
