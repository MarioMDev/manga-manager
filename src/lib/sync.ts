import { db } from "./db";
import { supabase } from "./supabase";
import { isOnline, onNetworkChange } from "./network";
import type { Serie, Volume } from "./types";
import { getSeedData } from "./seed";

type SyncEvent = "syncing" | "idle" | "error";
type SyncListener = (status: SyncEvent, message?: string) => void;
const listeners = new Set<SyncListener>();

let status: SyncEvent = "idle";
let syncing = false;

function setStatus(s: SyncEvent, msg?: string) {
  status = s;
  listeners.forEach((fn) => fn(s, msg));
}

export function onSyncStatus(fn: SyncListener): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function getSyncStatus(): SyncEvent {
  return status;
}

async function pullFromSupabase(): Promise<void> {
  if (!supabase) return;
  const { data: series, error } = await supabase
    .from("series")
    .select("*, volumes(*)")
    .order("titulo", { ascending: true });
  if (error) throw error;
  if (!series) return;
  await db.transaction("rw", [db.series, db.volumes], async () => {
    const existingLocal = await db.series.toArray();
    const remoteIds = new Set(series.map((s: unknown) => (s as Serie).id));
    for (const local of existingLocal) {
      if (!remoteIds.has(local.id)) await db.series.delete(local.id);
    }
    for (const s of series as unknown as Serie[]) {
      await db.series.put(s);
      if (s.volumes) {
        await db.volumes.where("serie_id").equals(s.id).delete();
        await db.volumes.bulkPut(s.volumes);
      }
    }
  });
}

async function pushToSupabase(): Promise<void> {
  if (!supabase) return;
  const queue = await db.syncQueue.orderBy("id").toArray();
  if (queue.length === 0) return;
  for (const item of queue) {
    try {
      if (item.table === "series") {
        if (item.operation === "create" || item.operation === "update") {
          const { error } = await supabase.from("series").upsert(item.data as Record<string, unknown>).select();
          if (error) throw error;
        } else if (item.operation === "delete" && item.recordId) {
          await supabase.from("series").delete().eq("id", item.recordId);
        }
      } else if (item.table === "volumes") {
        if (item.operation === "delete" && item.serieId) {
          await supabase.from("volumes").delete().eq("serie_id", item.serieId);
        } else if ((item.operation === "create" || item.operation === "update") && Array.isArray(item.data)) {
          const sid = item.serieId ?? (item.data[0] as Record<string, unknown> | undefined)?.serie_id as number | undefined;
          if (sid) await supabase.from("volumes").delete().eq("serie_id", sid);
          if (item.data.length > 0) await supabase.from("volumes").insert(item.data);
        }
      }
      await db.syncQueue.delete(item.id!);
    } catch (e) {
      await db.syncQueue.update(item.id!, { retries: item.retries + 1 });
      if (item.retries >= 5) await db.syncQueue.delete(item.id!);
      throw e;
    }
  }
}

export async function syncNow(): Promise<void> {
  if (syncing) return;
  if (!isOnline() || !supabase) return;
  syncing = true;
  setStatus("syncing");
  try {
    await pushToSupabase();
    await pullFromSupabase();
    setStatus("idle");
  } catch (e) {
    setStatus("error", (e as Error).message);
  } finally {
    syncing = false;
  }
}

export function queueSync(): void {
  if (!supabase) return;
  setTimeout(syncNow, 500);
}

onNetworkChange((online) => {
  if (online) syncNow();
});

export async function seedLocalDB(): Promise<void> {
  const count = await db.series.count();
  if (count > 0) return;
  const data = getSeedData();
  const now = new Date().toISOString();
  for (const s of data) {
    const { volumes, ...serie } = s;
    await db.series.add({ ...serie, created_at: now });
    for (const v of volumes) {
      await db.volumes.add({ ...v, serie_id: serie.id });
    }
  }
}
