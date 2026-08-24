export const typeDefs = /* GraphQL */ `
  type Folder {
    id: ID!
    name: String!
    description: String
    parentId: ID
    parent: Folder
    children: [Folder!]!
    bookmarks(first: Int, after: String): BookmarkConnection!
    createdAt: String!
    updatedAt: String!
  }

  type Bookmark {
    id: ID!
    title: String!
    url: String!
    description: String
    folderId: ID
    folder: Folder
    createdAt: String!
    updatedAt: String!
  }

  type PageInfo {
    hasNextPage: Boolean!
    hasPreviousPage: Boolean!
    startCursor: String
    endCursor: String
  }

  type BookmarkEdge {
    cursor: String!
    node: Bookmark!
  }

  type BookmarkConnection {
    edges: [BookmarkEdge!]!
    pageInfo: PageInfo!
    totalCount: Int!
  }

  input CreateFolderInput {
    name: String!
    description: String
    parentId: ID
  }

  input UpdateFolderInput {
    id: ID!
    name: String
    description: String
    parentId: ID
  }

  input CreateBookmarkInput {
    title: String!
    url: String!
    description: String
    folderId: ID
  }

  input UpdateBookmarkInput {
    id: ID!
    title: String
    url: String
    description: String
    folderId: ID
  }

  input MoveBookmarkInput {
    id: ID!
    folderId: ID
  }

  type Query {
    folders(parentId: ID): [Folder!]!
    folder(id: ID!): Folder
    bookmarks(first: Int, after: String, folderId: ID, query: String): BookmarkConnection!
    bookmark(id: ID!): Bookmark
    searchBookmarks(query: String!, first: Int, after: String): BookmarkConnection!
  }

  type Mutation {
    createFolder(input: CreateFolderInput!): Folder!
    updateFolder(input: UpdateFolderInput!): Folder!
    deleteFolder(id: ID!): Folder!

    createBookmark(input: CreateBookmarkInput!): Bookmark!
    updateBookmark(input: UpdateBookmarkInput!): Bookmark!
    moveBookmark(input: MoveBookmarkInput!): Bookmark!
    deleteBookmark(id: ID!): Bookmark!
  }
`;
