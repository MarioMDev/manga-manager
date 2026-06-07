import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { MangaDB } from "./db";
import type { Serie, Volume } from "./types";

// Use a dedicated DB instance for each test to avoid cross-contamination
let testDb: MangaDB;

// We'll mock the dynamic imports in series.ts
// But series.ts does dynamic import(), so we can't easily mock those.
// Instead, let's directly test the Dexie operations that series.ts uses.

beforeEach(async () => {
  testDb = new MangaDB();
  // Ensure tables exist
  await testDb.series.clear();
  await testDb.volumes.clear();
  await testDb.syncQueue.clear();
});

afterEach(() => {
  testDb.close();
});

describe("series data operations", () => {
  it("can add and retrieve a serie", async () => {
    const id = 1;
    await testDb.series.add({
      id,
      titulo: "Test Manga",
      autor: "Test Author",
      editorial: "Test Editorial",
      estado_manga: "FINALIZADO",
      estado_col: "COMPLETO",
      total_vols: 5,
      nota: "",
      cover_url: null,
      created_at: new Date().toISOString(),
      volumes: [],
    });
    const result = await testDb.series.get(id);
    expect(result).not.toBeNull();
    expect(result!.titulo).toBe("Test Manga");
  });

  it("can add volumes for a serie", async () => {
    const serieId = 1;
    await testDb.series.add({
      id: serieId, titulo: "Test", autor: "A", editorial: "E",
      estado_manga: "EN EMISION", estado_col: "INCOMPLETO",
      total_vols: 3, nota: "", cover_url: null,
      created_at: new Date().toISOString(), volumes: [],
    });
    const vols: Volume[] = [
      { id: 1, serie_id: serieId, numero: 1, estado: 1 },
      { id: 2, serie_id: serieId, numero: 2, estado: 1 },
      { id: 3, serie_id: serieId, numero: 3, estado: 0 },
    ];
    await testDb.volumes.bulkAdd(vols);

    const stored = await testDb.volumes.where("serie_id").equals(serieId).toArray();
    expect(stored).toHaveLength(3);
  });

  it("can query series ordered by titulo", async () => {
    await testDb.series.bulkAdd([
      { id: 1, titulo: "Z Manga", autor: "A", editorial: "E", estado_manga: "FINALIZADO", estado_col: "COMPLETO", total_vols: 1, nota: "", cover_url: null, created_at: "", volumes: [] },
      { id: 2, titulo: "A Manga", autor: "B", editorial: "F", estado_manga: "EN EMISION", estado_col: "INCOMPLETO", total_vols: 2, nota: "", cover_url: null, created_at: "", volumes: [] },
    ]);
    const results = await testDb.series.orderBy("titulo").toArray();
    expect(results[0].titulo).toBe("A Manga");
    expect(results[1].titulo).toBe("Z Manga");
  });

  it("can delete a serie and its volumes", async () => {
    await testDb.series.add({
      id: 1, titulo: "Test", autor: "A", editorial: "E",
      estado_manga: "FINALIZADO", estado_col: "COMPLETO",
      total_vols: 2, nota: "", cover_url: null,
      created_at: new Date().toISOString(), volumes: [],
    });
    await testDb.volumes.bulkAdd([
      { id: 1, serie_id: 1, numero: 1, estado: 1 },
      { id: 2, serie_id: 1, numero: 2, estado: 1 },
    ]);

    await testDb.volumes.where("serie_id").equals(1).delete();
    await testDb.series.delete(1);

    expect(await testDb.series.get(1)).toBeUndefined();
    expect(await testDb.volumes.where("serie_id").equals(1).toArray()).toHaveLength(0);
  });

  it("sync queue can store and retrieve items", async () => {
    await testDb.syncQueue.add({
      operation: "create", table: "series",
      data: { id: 1, titulo: "New" }, createdAt: new Date().toISOString(), retries: 0,
    });
    const items = await testDb.syncQueue.toArray();
    expect(items).toHaveLength(1);
    expect(items[0].operation).toBe("create");
  });
});

describe("deriveEstadoCol integration", () => {
  it("marks COMPLETO when all volumes are owned", async () => {
    const { deriveEstadoCol, deriveOwned } = await import("./types");
    const volumes: Volume[] = [
      { id: 1, serie_id: 1, numero: 1, estado: 1 },
      { id: 2, serie_id: 1, numero: 2, estado: 1 },
    ];
    const owned = deriveOwned(volumes);
    expect(deriveEstadoCol(owned, 2)).toBe("COMPLETO");
  });
});
