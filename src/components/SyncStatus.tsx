import { useEffect, useState } from "react";
import { onSyncStatus, getSyncStatus, syncNow } from "../lib/sync";

export function SyncStatus() {
  const [status, setStatus] = useState(getSyncStatus());
  useEffect(() => onSyncStatus(setStatus), []);

  if (status === "idle") return null;

  return (
    <button
      onClick={() => syncNow()}
      className="fixed bottom-4 left-4 z-50 flex items-center gap-2 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-1.5 text-[10px] tracking-wider uppercase shadow-lg"
      style={{ color: status === "syncing" ? "var(--color-accent-3)" : "var(--color-accent)" }}
      title="Estado de sincronización"
    >
      <span
        className={`inline-block h-2 w-2 rounded-full ${status === "syncing" ? "animate-pulse bg-blue-400" : "bg-red-400"}`}
      />
      {status === "syncing" ? "Sincronizando…" : "Error de sincronización"}
    </button>
  );
}
