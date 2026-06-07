import Dexie, { type Table } from "dexie";
import type { Serie, Volume } from "./types";

export interface SyncQueueItem {
  id?: number;
  operation: "create" | "update" | "delete";
  table: "series" | "volumes";
  recordId?: number;
  data?: unknown;
  serieId?: number;
  createdAt: string;
  retries: number;
}

export class MangaDB extends Dexie {
  series!: Table<Serie, number>;
  volumes!: Table<Volume, number>;
  syncQueue!: Table<SyncQueueItem, number>;

  constructor() {
    super("MangaDB");
    this.version(1).stores({
      series: "++id, titulo, autor, editorial, estado_manga, estado_col, total_vols, nota, cover_url, created_at",
      volumes: "++id, serie_id, numero, estado",
      syncQueue: "++id, operation, table, recordId, createdAt",
    });
  }
}

export const db = new MangaDB();
