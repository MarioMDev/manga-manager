export type EstadoManga = "FINALIZADO" | "EN EMISION";
export type EstadoCol = "COMPLETO" | "INCOMPLETO";
export type VolState = 0 | 1 | 2 | 3 | 4;
export type Nota =
  | "COMPRADO"
  | "PEDIDO"
  | "SIN STOCK"
  | "DISPONIBLES PARA COMPRAR"
  | "COMPLETO"
  | "";

export interface Volume {
  id: number;
  serie_id: number;
  numero: number;
  estado: VolState;
}

export interface Serie {
  id: number;
  titulo: string;
  autor: string;
  editorial: string;
  estado_manga: EstadoManga;
  estado_col: EstadoCol;
  total_vols: number;
  nota: Nota;
  cover_url: string | null;
  created_at: string;
  volumes: Volume[];
}

export interface SerieInput {
  titulo: string;
  autor: string;
  editorial: string;
  estado_manga: EstadoManga;
  total_vols: number;
  nota: Nota;
  vol_states: Record<number, VolState>;
}

export function deriveOwned(volumes: Volume[]): number[] {
  return volumes
    .filter((v) => v.estado === 1)
    .map((v) => v.numero)
    .sort((a, b) => a - b);
}

export function deriveEstadoCol(owned: number[], total: number): EstadoCol {
  return owned.length === total ? "COMPLETO" : "INCOMPLETO";
}

export interface SeedEntry {
  titulo: string;
  autor: string;
  editorial: string;
  estadoManga: EstadoManga;
  estadoCol: EstadoCol;
  totalVols: number;
  volStates: Record<string, number>;
  nota: Nota;
}
