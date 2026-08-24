export interface CursorPayload {
  id: string;
  createdAt?: string;
}

export function encodeCursor(payload: CursorPayload): string {
  const str = JSON.stringify(payload);
  return Buffer.from(str, "utf-8").toString("base64url");
}

export function decodeCursor(cursor: string): CursorPayload | null {
  try {
    const str = Buffer.from(cursor, "base64url").toString("utf-8");
    const parsed = JSON.parse(str);
    if (parsed && typeof parsed.id === "string") {
      return parsed;
    }
    return null;
  } catch (err) {
    return null;
  }
}
