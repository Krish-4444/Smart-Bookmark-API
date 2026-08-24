import { describe, expect, it } from "bun:test";
import { encodeCursor, decodeCursor } from "../../src/utils/cursor";
import { CreateBookmarkSchema } from "../../src/validators/bookmarkValidator";
import { CreateFolderSchema } from "../../src/validators/folderValidator";

describe("Cursor Utilities", () => {
  it("should encode and decode cursor payload correctly", () => {
    const payload = { id: "123-uuid", createdAt: new Date().toISOString() };
    const encoded = encodeCursor(payload);
    expect(encoded).toBeTypeOf("string");

    const decoded = decodeCursor(encoded);
    expect(decoded).not.toBeNull();
    expect(decoded?.id).toBe("123-uuid");
    expect(decoded?.createdAt).toBe(payload.createdAt);
  });

  it("should return null for invalid cursor string", () => {
    const decoded = decodeCursor("invalid-base64-string-!!!");
    expect(decoded).toBeNull();
  });
});

describe("Input Validation", () => {
  it("should validate a valid bookmark creation input", () => {
    const valid = {
      title: "Google Search",
      url: "https://google.com",
      description: "Search engine",
    };

    const result = CreateBookmarkSchema.safeParse(valid);
    expect(result.success).toBe(true);
  });

  it("should fail bookmark validation for invalid URL format", () => {
    const invalid = {
      title: "Invalid URL Bookmark",
      url: "not-a-valid-url",
    };

    const result = CreateBookmarkSchema.safeParse(invalid);
    expect(result.success).toBe(false);
  });

  it("should validate a valid folder creation input", () => {
    const valid = {
      name: "Engineering",
      description: "Engineering bookmarks",
    };

    const result = CreateFolderSchema.safeParse(valid);
    expect(result.success).toBe(true);
  });

  it("should fail folder validation for empty folder name", () => {
    const invalid = {
      name: "   ",
    };

    const result = CreateFolderSchema.safeParse(invalid);
    expect(result.success).toBe(false);
  });
});
