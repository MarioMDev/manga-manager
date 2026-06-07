export const VOL_STATE_LABELS = [
  "Sin estado",
  "En colección",
  "Pedido (pendiente)",
  "Disponible para comprar",
  "Sin stock",
];

export function notaCls(n: string): string {
  if (!n) return "";
  const u = n.toUpperCase();
  if (u.includes("COMPRADO")) return "bg-green-900/30 text-green-400";
  if (u.includes("PEDIDO")) return "bg-cyan-900/20 text-cyan-400";
  if (u.includes("SIN STOCK")) return "bg-red-900/20 text-red-400";
  if (u.includes("DISPONIBLE")) return "bg-amber-900/20 text-amber-400";
  if (u === "COMPLETO") return "bg-green-900/30 text-green-400";
  return "";
}

export function pct(owned: number, total: number): number {
  return total > 0 ? Math.round((owned / total) * 100) : 0;
}

export function normaliseVS(raw: Record<string, number> | undefined): Record<number, number> {
  const out: Record<number, number> = {};
  if (!raw) return out;
  Object.entries(raw).forEach(([k, v]) => {
    const n = +v;
    if (n > 0) out[+k] = n;
  });
  return out;
}
