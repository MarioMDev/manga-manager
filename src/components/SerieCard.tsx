import { pct, VOL_STATE_LABELS, notaCls } from "../lib/utils";
import type { Serie } from "../lib/types";

interface Props {
  serie: Serie;
  index: number;
  view: "grid" | "list" | "cover";
  onDetail: (id: number) => void;
  onEdit: (id: number) => void;
  onDelete: (id: number) => void;
}

export function SerieCard({ serie, index, view, onDetail, onEdit, onDelete }: Props) {
  const owned = serie.volumes.filter((v) => v.estado === 1).length;
  const p = pct(owned, serie.total_vols);
  const full = p === 100;
  const maxDots = view === "list" ? 18 : 28;

  if (view === "cover") {
    return (
      <div
        className="cover-card"
        style={{
          animation: `fadeIn 0.3s ease ${(index % 12) * 0.03}s both`,
        }}
      >
        <div
          className="relative w-full aspect-[2/3] overflow-hidden bg-[var(--color-surface-2)] cursor-pointer group"
          onClick={() => onDetail(serie.id)}
        >
          {serie.cover_url ? (
            <img src={serie.cover_url} alt={`Portada de ${serie.titulo}`} className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105" />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-[var(--color-text-dim)] opacity-40">
              <span className="text-4xl">📚</span>
              <span className="text-[8px] tracking-wide uppercase opacity-50">Sin portada</span>
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-black/90 opacity-0 group-hover:opacity-100 transition-opacity" />
          <div className="absolute top-2 left-2 flex flex-col gap-1">
            <span className={`text-[7px] tracking-wide uppercase px-[5px] py-[2px] rounded font-bold backdrop-blur-sm ${serie.estado_manga === "FINALIZADO" ? "bg-indigo-500/70 text-white" : "bg-sky-500/70 text-white"}`}>
              {serie.estado_manga === "FINALIZADO" ? "Finalizado" : "En emisión"}
            </span>
          </div>
          <div className={`absolute top-2 right-2 h-2 w-2 rounded-full border-2 border-black/40 ${serie.estado_col === "COMPLETO" ? "bg-green-500" : "bg-amber-500"}`} />
          <div className="absolute bottom-0 left-0 right-0 p-2.5 flex gap-1.5 justify-center translate-y-2 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all">
            <button onClick={(e) => { e.stopPropagation(); onEdit(serie.id); }} className="rounded border border-white/20 bg-white/10 px-2.5 py-1 text-[9px] tracking-wider uppercase text-white backdrop-blur-sm hover:bg-white/20 transition-colors">✎ Editar</button>
            <button onClick={(e) => { e.stopPropagation(); onDelete(serie.id); }} className="rounded border border-white/20 bg-white/10 px-2.5 py-1 text-[9px] tracking-wider uppercase text-white backdrop-blur-sm hover:bg-red-500/50 transition-colors">🗑</button>
          </div>
        </div>
        <div className="flex flex-1 flex-col gap-1 p-3">
          <div className="font-serif text-[11px] font-bold leading-tight text-[var(--color-text)] line-clamp-2 cursor-pointer hover:text-[var(--color-accent)]" onClick={() => onDetail(serie.id)}>
            {serie.titulo}
          </div>
          <div className="truncate text-[9px] text-[var(--color-text-dim)]">{serie.autor}</div>
          <div className="mt-auto flex items-center gap-1.5 pt-1.5">
            <div className="flex-1 h-[2px] rounded-full bg-[var(--color-surface-2)] overflow-hidden">
              <div className={`h-full rounded-full transition-all duration-300 ${full ? "bg-gradient-to-r from-green-500 to-green-300" : "bg-gradient-to-r from-[var(--color-accent)] to-[var(--color-accent-2)]"}`} style={{ width: `${p}%` }} />
            </div>
            <span className="text-[9px] text-[var(--color-text-dim)] min-w-[26px] text-right">{p}%</span>
          </div>
        </div>
      </div>
    );
  }

  const nc = notaCls(serie.nota);

  return (
    <div
      className="manga-card"
      style={{ animation: `fadeIn 0.3s ease ${(index % 8) * 0.04}s both` }}
    >
      <div className="flex items-start gap-2.5 border-b border-[var(--color-border)] p-3.5">
        <div className="h-14 w-[38px] flex-shrink-0 rounded overflow-hidden bg-[var(--color-surface-2)] border border-[var(--color-border)] flex items-center justify-center text-sm text-[var(--color-text-dim)]" data-titulo={serie.titulo}>
          {serie.cover_url ? (
            <img src={serie.cover_url} alt="" className="h-full w-full object-cover" loading="lazy" />
          ) : (
            <span className="opacity-40">📚</span>
          )}
        </div>
        <div className="min-w-0 flex-1">
          <div className="font-serif text-[13px] font-bold leading-tight text-[var(--color-text)] cursor-pointer hover:text-[var(--color-accent)]" onClick={() => onDetail(serie.id)}>
            {serie.titulo}
          </div>
          <div className="truncate text-[10px] text-[var(--color-text-dim)]">{serie.autor}</div>
        </div>
        <div className="flex flex-shrink-0 gap-1">
          <button onClick={() => onEdit(serie.id)} className="card-btn edit" title="Editar">✎</button>
          <button onClick={() => onDelete(serie.id)} className="card-btn del" title="Eliminar">🗑</button>
        </div>
      </div>
      <div className="flex flex-wrap gap-[5px] border-b border-[var(--color-border)] px-3.5 py-2">
        <span className={`badge ${serie.estado_manga === "FINALIZADO" ? "badge-finalizado" : "badge-emision"}`}>{serie.estado_manga}</span>
        <span className={`badge ${serie.estado_col === "COMPLETO" ? "badge-completo" : "badge-incompleto"}`}>{serie.estado_col}</span>
        <span className="badge badge-editorial">{serie.editorial}</span>
      </div>
      <div className="px-3.5 pb-3 pt-2.5">
        <div className="mb-1.5 flex justify-between text-[9px] tracking-widest uppercase text-[var(--color-text-dim)]">
          <span>Tomos</span>
          <span className="text-[var(--color-accent-2)]">{owned}/{serie.total_vols}</span>
        </div>
        <div className="flex flex-wrap gap-[3px]">
          {Array.from({ length: Math.min(serie.total_vols, maxDots) }, (_, i) => i + 1).map((v) => {
            const st = serie.volumes.find((vol) => vol.numero === v)?.estado ?? 0;
            return (
              <div key={v} className="vol-dot" data-state={st} title={VOL_STATE_LABELS[st]}>{v}</div>
            );
          })}
          {serie.total_vols > maxDots && (
            <div className="vol-dot" data-state="0" style={{ width: "auto", padding: "0 5px", fontSize: 7 }}>
              +{serie.total_vols - maxDots}
            </div>
          )}
        </div>
      </div>
      <div className="flex items-center justify-between border-t border-[var(--color-border)] px-3.5 py-2">
        <div className="mr-2.5 flex-1 h-[3px] rounded-full bg-[var(--color-surface-2)] overflow-hidden">
          <div className={`progress-bar-fill ${full ? "full" : ""}`} style={{ width: `${p}%` }} />
        </div>
        <span className="text-[10px] text-[var(--color-text-dim)] min-w-[30px] text-right">{p}%</span>
        {serie.nota && <span className={`nota-chip ${nc}`}>{serie.nota}</span>}
      </div>
    </div>
  );
}
