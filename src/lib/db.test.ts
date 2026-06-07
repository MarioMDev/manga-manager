import { describe, it, expect, beforeAll } from "vitest";
import { MangaDB } from "./db";

let testDb: MangaDB;

beforeAll(() => {
  testDb = new MangaDB();
});

describe("MangaDB schema", () => {
  it("creates an instance", () => {
    expect(testDb).toBeInstanceOf(MangaDB);
  });

  it("has series table", () => {
    expect(testDb.series).toBeDefined();
  });

  it("has volumes table", () => {
    expect(testDb.volumes).toBeDefined();
  });

  it("has syncQueue table", () => {
    expect(testDb.syncQueue).toBeDefined();
  });
});
