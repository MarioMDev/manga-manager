import { describe, it, expect } from "vitest";
import { deriveOwned, deriveEstadoCol } from "./types";
import type { Volume } from "./types";

describe("deriveOwned", () => {
  it("filters volumes with estado === 1", () => {
    const volumes: Volume[] = [
      { id: 1, serie_id: 1, numero: 1, estado: 1 },
      { id: 2, serie_id: 1, numero: 2, estado: 2 },
      { id: 3, serie_id: 1, numero: 3, estado: 1 },
    ];
    expect(deriveOwned(volumes)).toEqual([1, 3]);
  });

  it("returns empty array for no owned volumes", () => {
    const volumes: Volume[] = [
      { id: 1, serie_id: 1, numero: 1, estado: 0 },
      { id: 2, serie_id: 1, numero: 2, estado: 3 },
    ];
    expect(deriveOwned(volumes)).toEqual([]);
  });

  it("returns empty array for empty input", () => {
    expect(deriveOwned([])).toEqual([]);
  });

  it("sorts results ascending", () => {
    const volumes: Volume[] = [
      { id: 1, serie_id: 1, numero: 5, estado: 1 },
      { id: 2, serie_id: 1, numero: 2, estado: 1 },
      { id: 3, serie_id: 1, numero: 10, estado: 1 },
    ];
    expect(deriveOwned(volumes)).toEqual([2, 5, 10]);
  });
});

describe("deriveEstadoCol", () => {
  it('returns "COMPLETO" when owned count equals total', () => {
    expect(deriveEstadoCol([1, 2, 3], 3)).toBe("COMPLETO");
  });

  it('returns "COMPLETO" when both are 0', () => {
    expect(deriveEstadoCol([], 0)).toBe("COMPLETO");
  });

  it('returns "INCOMPLETO" when owned count is less than total', () => {
    expect(deriveEstadoCol([1, 2], 3)).toBe("INCOMPLETO");
  });

  it('returns "INCOMPLETO" when owned is empty but total > 0', () => {
    expect(deriveEstadoCol([], 5)).toBe("INCOMPLETO");
  });
});
