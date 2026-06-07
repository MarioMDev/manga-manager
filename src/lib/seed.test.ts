import { describe, it, expect } from "vitest";
import { getSeedData } from "./seed";

describe("getSeedData", () => {
  it("returns 33 entries", () => {
    expect(getSeedData()).toHaveLength(33);
  });

  it("each entry has required fields", () => {
    for (const serie of getSeedData()) {
      expect(serie.id).toBeGreaterThan(0);
      expect(serie.titulo).toBeTruthy();
      expect(serie.autor).toBeTruthy();
      expect(serie.editorial).toBeTruthy();
      expect(["FINALIZADO", "EN EMISION"]).toContain(serie.estado_manga);
      expect(["COMPLETO", "INCOMPLETO"]).toContain(serie.estado_col);
      expect(serie.total_vols).toBeGreaterThan(0);
      expect(serie.volumes).toBeDefined();
    }
  });

  it("volume count matches total_vols", () => {
    for (const serie of getSeedData()) {
      expect(serie.volumes).toHaveLength(serie.total_vols);
    }
  });

  it("volumes are 1-indexed consecutively", () => {
    for (const serie of getSeedData()) {
      serie.volumes.forEach((v, i) => {
        expect(v.numero).toBe(i + 1);
        expect(v.serie_id).toBe(serie.id);
      });
    }
  });

  it("cover_url is null for all", () => {
    for (const serie of getSeedData()) {
      expect(serie.cover_url).toBeNull();
    }
  });

  it("created_at is a valid ISO string", () => {
    for (const serie of getSeedData()) {
      expect(new Date(serie.created_at).toISOString()).toBe(serie.created_at);
    }
  });
});
