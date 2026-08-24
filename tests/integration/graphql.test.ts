import { describe, expect, it, beforeAll, afterAll } from "bun:test";
import { yoga } from "../../src/index";
import { prisma } from "../../src/db";

describe("GraphQL API Integration Tests (PostgreSQL)", () => {
  beforeAll(async () => {
    // Ensure DB tables exist or clean state
    await prisma.bookmark.deleteMany();
    await prisma.folder.deleteMany();
  });

  afterAll(async () => {
    await prisma.bookmark.deleteMany();
    await prisma.folder.deleteMany();
    await prisma.$disconnect();
  });

  it("should create a folder, create a bookmark, move bookmark, and query nested folder bookmarks", async () => {
    // 1. Create Folder
    const createFolderMutation = {
      query: `
        mutation CreateFolder($input: CreateFolderInput!) {
          createFolder(input: $input) {
            id
            name
            description
          }
        }
      `,
      variables: {
        input: {
          name: "Work Projects",
          description: "All work related bookmarks",
        },
      },
    };

    const res1 = await yoga.fetch("http://localhost:4000/graphql", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(createFolderMutation),
    });

    const folderResult = await res1.json();
    expect(folderResult.errors).toBeUndefined();
    const folderId = folderResult.data.createFolder.id;
    expect(folderId).toBeDefined();
    expect(folderResult.data.createFolder.name).toBe("Work Projects");

    // 2. Create Bookmark
    const createBookmarkMutation = {
      query: `
        mutation CreateBookmark($input: CreateBookmarkInput!) {
          createBookmark(input: $input) {
            id
            title
            url
            folderId
          }
        }
      `,
      variables: {
        input: {
          title: "GitHub Repository",
          url: "https://github.com",
          folderId: null,
        },
      },
    };

    const res2 = await yoga.fetch("http://localhost:4000/graphql", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(createBookmarkMutation),
    });

    const bookmarkResult = await res2.json();
    expect(bookmarkResult.errors).toBeUndefined();
    const bookmarkId = bookmarkResult.data.createBookmark.id;
    expect(bookmarkId).toBeDefined();
    expect(bookmarkResult.data.createBookmark.folderId).toBeNull();

    // 3. Move Bookmark to Folder
    const moveBookmarkMutation = {
      query: `
        mutation MoveBookmark($input: MoveBookmarkInput!) {
          moveBookmark(input: $input) {
            id
            folderId
            folder {
              id
              name
            }
          }
        }
      `,
      variables: {
        input: {
          id: bookmarkId,
          folderId: folderId,
        },
      },
    };

    const res3 = await yoga.fetch("http://localhost:4000/graphql", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(moveBookmarkMutation),
    });

    const moveResult = await res3.json();
    expect(moveResult.errors).toBeUndefined();
    expect(moveResult.data.moveBookmark.folderId).toBe(folderId);
    expect(moveResult.data.moveBookmark.folder.name).toBe("Work Projects");

    // 4. Query Folder with nested Bookmarks & Cursor Pagination
    const folderQuery = {
      query: `
        query GetFolder($id: ID!) {
          folder(id: $id) {
            id
            name
            bookmarks(first: 5) {
              totalCount
              edges {
                cursor
                node {
                  id
                  title
                  url
                }
              }
              pageInfo {
                hasNextPage
                hasPreviousPage
              }
            }
          }
        }
      `,
      variables: { id: folderId },
    };

    const res4 = await yoga.fetch("http://localhost:4000/graphql", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(folderQuery),
    });

    const queryResult = await res4.json();
    expect(queryResult.errors).toBeUndefined();
    expect(queryResult.data.folder.bookmarks.totalCount).toBe(1);
    expect(queryResult.data.folder.bookmarks.edges[0].node.title).toBe("GitHub Repository");

    // 5. Search Bookmarks by Title
    const searchQuery = {
      query: `
        query Search($query: String!) {
          searchBookmarks(query: $query) {
            totalCount
            edges {
              node {
                id
                title
              }
            }
          }
        }
      `,
      variables: { query: "GitHub" },
    };

    const res5 = await yoga.fetch("http://localhost:4000/graphql", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(searchQuery),
    });

    const searchResult = await res5.json();
    expect(searchResult.errors).toBeUndefined();
    expect(searchResult.data.searchBookmarks.totalCount).toBe(1);
  });
});
