import { useEffect, useState } from "react";
import type { Serie } from "../lib/types";
import { pct, VOL_STATE_LABELS, notaCls } from "../lib/utils";
import { getSeriesById, toggleVolume } from "../lib/series";
import { VolumeToggle } from "./VolumeToggle";
import type { VolState } from "../lib/types";

interface Props {
  serieId: number | null;
  onClose: () => void;
  onEdit: (id: number) => void;
  onDelete: (id: number) => void;
  onChanged: () => void;
}

export function DetailModal({ serieId, onClose, onEdit, onDelete, onChanged }: Props) {
  const [serie, setSerie] = useState<Serie | null>(null);

  useEffect(() => {
    if (serieId) getSeriesById(serieId).then(setSerie);
    else setSerie(null);
  }, [serieId]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [onClose]);

  if (!serieId || !serie) return null;

  const owned = serie.volumes.filter((v) => v.estado === 1).length;
  const p = pct(owned, serie.total_vols);
  const full = p === 100;
  const vs: Record<number, VolState> = {};
  serie.volumes.forEach((v) => { vs[v.numero] = v.estado as VolState; });
  const miss: number[] = [];
  for (let v = 1; v <= serie.total_vols; v++) {
    if (!owned || !serie.volumes.find((vol) => vol.numero === v && vol.estado === 1)) miss.push(v);
  }
  const nc = notaCls(serie.nota);

  const handleToggle = async (volNum: number) => {
    const updated = await toggleVolume(serie.id, volNum);
    if (updated) setSerie(updated);
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 p-5 backdrop-blur-sm" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="w-full max-w-[660px] max-h-[92vh] overflow-y-auto rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)]" style={{ overscrollBehavior: "contain" }}>
        <div className="sticky top-0 z-10 flex items-start justify-between gap-3.5 border-b border-[var(--color-border)] bg-[var(--color-surface)] px-6 py-5">
          <div>
            <div className="font-serif text-xl font-black leading-tight">{serie.titulo}</div>
            <div className="mt-0.5 text-[10px] text-[var(--color-text-dim)]">{serie.autor} · {serie.editorial}</div>
          </div>
          <div className="flex flex-shrink-0 items-center gap-1.5">
            <button onClick={() => onEdit(serie.id)} className="rounded border border-cyan-700/30 bg-cyan-900/10 px-3 py-1.5 text-[9px] tracking-wider uppercase text-cyan-400 hover:bg-cyan-900/20 transition-colors">✎ Editar</button>
            <button onClick={() => onDelete(serie.id)} className="rounded border border-red-700/30 bg-red-900/10 px-3 py-1.5 text-[9px] tracking-wider uppercase text-red-400 hover:bg-red-900/20 transition-colors">🗑 Eliminar</button>
            <button onClick={onClose} className="flex h-[30px] w-[30px] items-center justify-center rounded border border-[var(--color-border)] bg-[var(--color-surface-2)] text-[13px] text-[var(--color-text-dim)] hover:bg-[var(--color-accent)] hover:text-white hover:border-[var(--color-accent)] transition-colors">✕</button>
          </div>
        </div>
        <div className="p-6">
          <div className="mb-5 flex gap-[18px] items-start">
            <div className="w-[110px] flex-shrink-0 aspect-[2/3] rounded overflow-hidden border border-[var(--color-border)] bg-[var(--color-surface-2)]">
              {serie.cover_url ? (
                <img src={serie.cover_url} alt={`Portada de ${serie.titulo}`} className="h-full w-full object-cover" />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-[28px] text-[var(--color-text-dim)] opacity-30">📚</div>
              )}
            </div>
            <div className="min-w-0 flex-1">
              <div className="mb-[18px] flex flex-wrap gap-2.5">
                <span className={`badge ${serie.estado_manga === "FINALIZADO" ? "badge-finalizado" : "badge-emision"}`}>{serie.estado_manga}</span>
                <span className={`badge ${serie.estado_col === "COMPLETO" ? "badge-completo" : "badge-incompleto"}`}>{serie.estado_col}</span>
                <span className="badge badge-editorial">{serie.editorial}</span>
                {serie.nota && <span className={`nota-chip ${nc}`}>{serie.nota}</span>}
              </div>
              <div className="mb-1.5 flex justify-between text-[9px] tracking-widest uppercase text-[var(--color-text-dim)]">
                <span>Progreso</span>
                <span className={full ? "text-green-500" : "text-[var(--color-accent)]"}>{owned}/{serie.total_vols} · {p}%</span>
              </div>
              <div className="mb-5 h-[5px] rounded-full bg-[var(--color-surface-2)] overflow-hidden">
                <div className={`h-full rounded-full transition-all duration-500 ${full ? "bg-gradient-to-r from-green-500 to-green-300" : "bg-gradient-to-r from-[var(--color-accent)] to-[var(--color-accent-2)]"}`} style={{ width: `${p}%` }} />
              </div>
            </div>
          </div>

          <div className="mb-3 flex flex-wrap gap-2 text-[9px] text-[var(--color-text-dim)]">
            {([0, 1, 2, 3, 4] as const).map((s) => (
              <div key={s} className="flex items-center gap-1">
                <div className={`h-3 w-3 rounded ${s === 0 ? "bg-[var(--color-surface-2)] border border-[var(--color-border)]" : s === 1 ? "bg-green-600" : s === 2 ? "bg-yellow-600" : s === 3 ? "bg-purple-600" : "bg-red-600"}`} />
                <span>{VOL_STATE_LABELS[s]}</span>
              </div>
            ))}
          </div>
          <div className="mb-1.5 text-[9px] tracking-widest uppercase text-[var(--color-text-dim)]">Toca un tomo para rotar su estado</div>
          <VolumeToggle total={serie.total_vols} states={vs} onChange={handleToggle} />

          {miss.length > 0 ? (
            <>
              <div className="mb-2.5 mt-[18px] text-[9px] tracking-widest uppercase text-[var(--color-text-dim)]">Faltan {miss.length} tomo{miss.length !== 1 ? "s" : ""}</div>
              <div className="flex flex-wrap gap-[5px]">
                {miss.map((v) => (
                  <span key={v} className="rounded border border-amber-600/30 bg-amber-900/10 px-2 py-0.5 text-[10px] text-amber-500">Vol.{v}</span>
                ))}
              </div>
            </>
          ) : (
            <p className="mt-3 text-[11px] text-green-500">✓ Colección completa</p>
          )}
        </div>
      </div>
    </div>
  );
}
