import { deriveOwned, deriveEstadoCol } from "./types";
import type { Serie, Volume, SerieInput, VolState, EstadoCol } from "./types";
import { getSeedData } from "./seed";

const isBrowser = typeof window !== "undefined";

let dbModule: typeof import("./db") | null = null;
let syncModule: typeof import("./sync") | null = null;
let seedingPromise: Promise<void> | null = null;
let _idSeq = 0;

function nextId(): number {
  return Date.now() * 1000 + (_idSeq++ % 1000);
}

async function ensureBrowser() {
  if (!isBrowser) return false;
  if (!dbModule) dbModule = await import("./db");
  if (!syncModule) syncModule = await import("./sync");
  if (!seedingPromise) {
    seedingPromise = (async () => {
      const count = await dbModule!.db.series.count();
      if (count === 0) {
        await syncModule!.seedLocalDB();
      }
    })();
  }
  try {
    await seedingPromise;
  } catch (e) {
    seedingPromise = null;
    throw e;
  }
  return true;
}

export async function seedIfEmpty(): Promise<void> {
  if (!isBrowser) return;
  await ensureBrowser();
}

export async function getAllSeries(): Promise<Serie[]> {
  if (!(await ensureBrowser())) return [];
  return dbModule!.db.series.orderBy("titulo").toArray();
}

export async function getAllSeriesWithVolumes(): Promise<Serie[]> {
  if (!(await ensureBrowser())) return [];
  const series = await dbModule!.db.series.orderBy("titulo").toArray();
  for (const s of series) {
    s.volumes = await dbModule!.db.volumes.where("serie_id").equals(s.id).toArray();
  }
  return series;
}

export async function getSeriesById(id: number): Promise<Serie | null> {
  if (!(await ensureBrowser())) return null;
  const s = await dbModule!.db.series.get(id);
  if (!s) return null;
  s.volumes = await dbModule!.db.volumes.where("serie_id").equals(id).toArray();
  return s;
}

export async function createSeries(input: SerieInput): Promise<Serie> {
  await ensureBrowser();
  if (input.total_vols < 1 || input.total_vols > 500) {
    throw new Error("total_vols debe estar entre 1 y 500");
  }
  const db = dbModule!.db;
  const sync = syncModule!;
  const owned = Object.entries(input.vol_states)
    .filter(([, s]) => s === 1).map(([k]) => +k);
  const estadoCol: EstadoCol = deriveEstadoCol(owned, input.total_vols);
  const now = new Date().toISOString();
  const id = nextId();
  const serie: Serie = {
    id, titulo: input.titulo, autor: input.autor, editorial: input.editorial,
    estado_manga: input.estado_manga, estado_col: estadoCol,
    total_vols: input.total_vols, nota: input.nota, cover_url: null,
    created_at: now, volumes: [],
  };
  await db.series.add(serie);
  const volumes: Volume[] = [];
  for (let v = 1; v <= input.total_vols; v++) {
    const estado = input.vol_states[v] ?? 0;
    if (estado > 0) {
      volumes.push({ id: nextId(), serie_id: id, numero: v, estado: estado as VolState });
    }
  }
  if (volumes.length > 0) await db.volumes.bulkAdd(volumes);
  serie.volumes = volumes;
  await db.syncQueue.add({
    operation: "create", table: "series",
    data: { id, titulo: input.titulo, autor: input.autor, editorial: input.editorial,
      estado_manga: input.estado_manga, estado_col: estadoCol,
      total_vols: input.total_vols, nota: input.nota, cover_url: null, created_at: now },
    createdAt: now, retries: 0,
  });
  await db.syncQueue.add({
    operation: "update", table: "volumes", serieId: id,
    data: volumes.map((v) => ({ serie_id: id, numero: v.numero, estado: v.estado })),
    createdAt: now, retries: 0,
  });
  sync.queueSync();
  return serie;
}

export async function updateSeries(
  id: number,
  input: Partial<SerieInput> & { vol_states?: Record<number, VolState> }
): Promise<Serie | null> {
  await ensureBrowser();
  const db = dbModule!.db;
  const sync = syncModule!;
  const existing = await db.series.get(id);
  if (!existing) return null;
  const patch: Partial<Serie> = {};
  if (input.titulo !== undefined) patch.titulo = input.titulo;
  if (input.autor !== undefined) patch.autor = input.autor;
  if (input.editorial !== undefined) patch.editorial = input.editorial;
  if (input.estado_manga !== undefined) patch.estado_manga = input.estado_manga;
  if (input.nota !== undefined) patch.nota = input.nota;
  if (input.total_vols !== undefined) patch.total_vols = input.total_vols;
  if (input.vol_states) {
    await db.volumes.where("serie_id").equals(id).delete();
    const volumes: Volume[] = [];
    for (let v = 1; v <= (input.total_vols ?? existing.total_vols); v++) {
      const estado = (input.vol_states[v] ?? 0) as VolState;
      if (estado > 0) volumes.push({ id: nextId(), serie_id: id, numero: v, estado });
    }
    if (volumes.length > 0) await db.volumes.bulkAdd(volumes);
    const owned = deriveOwned(volumes);
    patch.estado_col = deriveEstadoCol(owned, input.total_vols ?? existing.total_vols);
  }
  await db.series.update(id, patch);
  const updated = (await db.series.get(id))!;
  updated.volumes = await db.volumes.where("serie_id").equals(id).toArray();
  const now = new Date().toISOString();
  await db.syncQueue.add({
    operation: "update", table: "series", recordId: id,
    data: { ...updated, volumes: undefined }, createdAt: now, retries: 0,
  });
  if (input.vol_states) {
    await db.syncQueue.add({
      operation: "update", table: "volumes", serieId: id,
      data: updated.volumes.map((v) => ({ serie_id: id, numero: v.numero, estado: v.estado })),
      createdAt: now, retries: 0,
    });
  }
  sync.queueSync();
  return updated;
}

export async function toggleVolume(serieId: number, volNum: number): Promise<Serie | null> {
  await ensureBrowser();
  const db = dbModule!.db;
  const sync = syncModule!;
  const s = await db.series.get(serieId);
  if (!s) return null;
  const existing = await db.volumes.where({ serie_id: serieId, numero: volNum }).first();
  let newEstado: VolState;
  if (!existing) {
    newEstado = 1;
    await db.volumes.add({ id: nextId(), serie_id: serieId, numero: volNum, estado: newEstado });
  } else {
    const cur = existing.estado;
    const next = ((cur + 1) % 5) as VolState;
    if (next === 0) { await db.volumes.delete(existing.id); }
    else { await db.volumes.update(existing.id, { estado: next }); }
    newEstado = next === 0 ? 0 : next;
  }
  const volumes = await db.volumes.where("serie_id").equals(serieId).toArray();
  const owned = deriveOwned(volumes);
  const estadoCol = deriveEstadoCol(owned, s.total_vols);
  await db.series.update(serieId, { estado_col: estadoCol });
  const updated = (await db.series.get(serieId))!;
  updated.volumes = volumes;
  const now = new Date().toISOString();
  await db.syncQueue.add({
    operation: "update", table: "volumes", serieId,
    data: volumes.map((v) => ({ serie_id: serieId, numero: v.numero, estado: v.estado })),
    createdAt: now, retries: 0,
  });
  await db.syncQueue.add({
    operation: "update", table: "series", recordId: serieId,
    data: { ...updated, volumes: undefined }, createdAt: now, retries: 0,
  });
  sync.queueSync();
  return updated;
}

export async function deleteSeries(id: number): Promise<boolean> {
  await ensureBrowser();
  const db = dbModule!.db;
  const sync = syncModule!;
  const exists = await db.series.get(id);
  if (!exists) return false;
  await db.volumes.where("serie_id").equals(id).delete();
  await db.series.delete(id);
  const now = new Date().toISOString();
  await db.syncQueue.add({
    operation: "delete", table: "series", recordId: id, createdAt: now, retries: 0,
  });
  await db.syncQueue.add({
    operation: "delete", table: "volumes", serieId: id, createdAt: now, retries: 0,
  });
  sync.queueSync();
  return true;
}
