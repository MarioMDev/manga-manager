import { describe, it, expect } from "vitest";
import { pct, notaCls, normaliseVS, VOL_STATE_LABELS } from "./utils";

describe("pct", () => {
  it("returns 0 when total is 0", () => {
    expect(pct(5, 0)).toBe(0);
  });

  it("returns 0 when owned is 0", () => {
    expect(pct(0, 10)).toBe(0);
  });

  it("returns 50 for 5/10", () => {
    expect(pct(5, 10)).toBe(50);
  });

  it("returns 100 when owned equals total", () => {
    expect(pct(10, 10)).toBe(100);
  });

  it("rounds correctly", () => {
    expect(pct(1, 3)).toBe(33);
    expect(pct(2, 3)).toBe(67);
  });
});

describe("notaCls", () => {
  it('returns green class for "COMPRADO"', () => {
    expect(notaCls("COMPRADO")).toBe("bg-green-900/30 text-green-400");
  });

  it('returns cyan class for "PEDIDO"', () => {
    expect(notaCls("PEDIDO")).toBe("bg-cyan-900/20 text-cyan-400");
  });

  it('returns red class for "SIN STOCK"', () => {
    expect(notaCls("SIN STOCK")).toBe("bg-red-900/20 text-red-400");
  });

  it('returns amber class for "DISPONIBLES PARA COMPRAR"', () => {
    expect(notaCls("DISPONIBLES PARA COMPRAR")).toBe("bg-amber-900/20 text-amber-400");
  });

  it('returns green class for "COMPLETO"', () => {
    expect(notaCls("COMPLETO")).toBe("bg-green-900/30 text-green-400");
  });

  it("is case-insensitive", () => {
    expect(notaCls("comprado")).toBe("bg-green-900/30 text-green-400");
  });

  it('returns empty string for empty string', () => {
    expect(notaCls("")).toBe("");
  });

  it('returns empty string for unknown value', () => {
    expect(notaCls("UNKNOWN")).toBe("");
  });
});

describe("normaliseVS", () => {
  it("returns empty object for undefined", () => {
    expect(normaliseVS(undefined)).toEqual({});
  });

  it("converts string keys to number keys", () => {
    expect(normaliseVS({ "1": 1, "2": 2, "3": 3 })).toEqual({ 1: 1, 2: 2, 3: 3 });
  });

  it("drops values <= 0", () => {
    expect(normaliseVS({ "1": 0, "2": -1, "3": 1 })).toEqual({ 3: 1 });
  });
});

describe("VOL_STATE_LABELS", () => {
  it("has 5 entries", () => {
    expect(VOL_STATE_LABELS).toHaveLength(5);
  });

  it("has expected labels", () => {
    expect(VOL_STATE_LABELS[0]).toBe("Sin estado");
    expect(VOL_STATE_LABELS[1]).toBe("En colección");
    expect(VOL_STATE_LABELS[2]).toBe("Pedido (pendiente)");
    expect(VOL_STATE_LABELS[3]).toBe("Disponible para comprar");
    expect(VOL_STATE_LABELS[4]).toBe("Sin stock");
  });
});
