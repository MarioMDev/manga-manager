import { useEffect, useState, useCallback } from "react";
import type { Serie, VolState } from "../lib/types";
import { getAllSeriesWithVolumes, deleteSeries, createSeries } from "../lib/series";
import { normaliseVS } from "../lib/utils";
import { SerieCard } from "./SerieCard";
import { DetailModal } from "./DetailModal";
import { FormModal } from "./FormModal";

type Filter = "all" | "FINALIZADO" | "EN EMISION" | "COMPLETO" | "INCOMPLETO" | "SHOPPING" | "PEDIDO";
type View = "grid" | "list" | "cover";
type Sort = "alpha" | "pct-asc" | "pct-desc" | "editorial" | "estado";

export function SerieGrid() {
  const [series, setSeries] = useState<Serie[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterBy, setFilterBy] = useState<Filter>("all");
  const [searchQ, setSearchQ] = useState("");
  const [sortBy, setSortBy] = useState<Sort>("alpha");
  const [view, setView] = useState<View>("grid");
  const [detailId, setDetailId] = useState<number | null>(null);
  const [editId, setEditId] = useState<number | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [toast, setToast] = useState<{ msg: string; type: string } | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    const data = await getAllSeriesWithVolumes();
    setSeries(data);
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  useEffect(() => {
    if (toast) {
      const t = setTimeout(() => setToast(null), 2800);
      return () => clearTimeout(t);
    }
  }, [toast]);

  const filtered = series.reduce<{ s: Serie; i: number }[]>((a, s, i) => {
    const ms = !searchQ || [s.titulo, s.autor, s.editorial].some((f) => f.toLowerCase().includes(searchQ));
    let mf: boolean;
    if (filterBy === "SHOPPING") mf = s.volumes.some((v) => v.estado === 3);
    else if (filterBy === "PEDIDO") mf = s.volumes.some((v) => v.estado === 2);
    else mf = filterBy === "all" || s.estado_manga === filterBy || s.estado_col === filterBy;
    if (ms && mf) a.push({ s, i });
    return a;
  }, []);

  const sorters: Record<Sort, (a: { s: Serie }, b: { s: Serie }) => number> = {
    alpha: (a, b) => a.s.titulo.localeCompare(b.s.titulo, "es"),
    "pct-asc": (a, b) => {
      const oa = a.s.volumes.filter((v) => v.estado === 1).length;
      const ob = b.s.volumes.filter((v) => v.estado === 1).length;
      return (oa / a.s.total_vols) - (ob / b.s.total_vols);
    },
    "pct-desc": (a, b) => {
      const oa = a.s.volumes.filter((v) => v.estado === 1).length;
      const ob = b.s.volumes.filter((v) => v.estado === 1).length;
      return (ob / b.s.total_vols) - (oa / a.s.total_vols);
    },
    editorial: (a, b) => a.s.editorial.localeCompare(b.s.editorial, "es"),
    estado: (a, b) => a.s.estado_manga.localeCompare(b.s.estado_manga, "es"),
  };
  const sorted = filtered.sort(sorters[sortBy]);

  const stats = {
    total: series.length,
    tomos: series.reduce((s, m) => s + m.volumes.filter((v) => v.estado === 1).length, 0),
    completas: series.filter((s) => s.estado_col === "COMPLETO").length,
    emision: series.filter((s) => s.estado_manga === "EN EMISION").length,
    pedidos: series.reduce((s, m) => s + m.volumes.filter((v) => v.estado === 2).length, 0),
    disponibles: series.reduce((s, m) => s + m.volumes.filter((v) => v.estado === 3).length, 0),
    sinstock: series.reduce((s, m) => s + m.volumes.filter((v) => v.estado === 4).length, 0),
  };

  const handleDelete = async () => {
    if (deleteId === null) return;
    const ok = await deleteSeries(deleteId);
    if (ok) {
      setToast({ msg: "Serie eliminada", type: "error" });
      load();
    }
    setDeleteId(null);
  };

  const handleExport = () => {
    const payload = {
      version: 2,
      data: series.map((s) => ({
        titulo: s.titulo,
        autor: s.autor,
        editorial: s.editorial,
        estadoManga: s.estado_manga,
        estadoCol: s.estado_col,
        totalVols: s.total_vols,
        nota: s.nota,
        volStates: s.volumes.reduce((acc, v) => ({ ...acc, [v.numero]: v.estado }), {} as Record<string, number>),
      })),
      covers: {},
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `mangas_david_${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };

  const handleImport = () => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = ".json";
    input.onchange = async (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;
      try {
        const text = await file.text();
        const payload = JSON.parse(text);
        if (!payload.data || !Array.isArray(payload.data)) throw new Error("Formato inválido");
        if (!confirm(`¿Importar ${payload.data.length} series? Esto reemplazará tu colección actual.`)) return;
        const backup = series.map(s => ({ ...s, volumes: [...s.volumes] }));
        try {
          for (const s of series) await deleteSeries(s.id);
          for (const entry of payload.data) {
            await createSeries({
              titulo: entry.titulo,
              autor: entry.autor,
              editorial: entry.editorial,
              estado_manga: entry.estadoManga ?? entry.estado_manga,
              total_vols: entry.totalVols ?? entry.total_vols,
              nota: entry.nota || "",
              vol_states: normaliseVS(entry.volStates ?? entry.vol_states) as Record<number, VolState>,
            });
          }
          load();
          setToast({ msg: `${payload.data.length} series importadas`, type: "success" });
        } catch {
          for (const s of backup) {
            await createSeries({
              titulo: s.titulo,
              autor: s.autor,
              editorial: s.editorial,
              estado_manga: s.estado_manga,
              total_vols: s.total_vols,
              nota: s.nota,
              vol_states: s.volumes.reduce((acc, v) => ({ ...acc, [v.numero]: v.estado }), {} as Record<string, number>) as Record<number, VolState>,
            });
          }
          load();
          setToast({ msg: "Error al importar — se restauró la colección anterior", type: "error" });
        }
      } catch {
        setToast({ msg: "Error al importar", type: "error" });
      }
    };
    input.click();
  };

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (e.key === "Escape") { setDetailId(null); setEditId(null); setDeleteId(null); }
    if (e.key === "/" && document.activeElement?.tagName !== "INPUT") {
      e.preventDefault();
      document.querySelector<HTMLInputElement>("[data-search]")?.focus();
    }
  }, []);

  useEffect(() => {
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [handleKeyDown]);

  if (loading) {
    return <div className="flex items-center justify-center py-32"><div className="h-8 w-8 animate-spin rounded-full border-2 border-[var(--color-accent)] border-t-transparent" /></div>;
  }

  return (
    <>
      {/* Stats bar */}
      <div className="flex gap-3 flex-wrap items-center" id="statsBar">
        {[
          { num: stats.total, label: "Series", color: "text-[var(--color-accent)]" },
          { num: stats.tomos, label: "Tomos", color: "text-[var(--color-accent-3)]" },
          { num: stats.completas, label: "Completas", color: "text-green-400" },
          { num: stats.emision, label: "En emisión", color: "text-amber-400" },
          ...(stats.pedidos ? [{ num: stats.pedidos, label: "Pedidos", color: "text-yellow-600" }] : []),
          ...(stats.disponibles ? [{ num: stats.disponibles, label: "Disponibles", color: "text-purple-600" }] : []),
        ].map((s) => (
          <div key={s.label} className="stat-chip flex flex-col items-center px-[18px] py-2.5 border border-[#503c78]/50 rounded bg-[rgba(10,10,18,.8)] backdrop-blur-sm min-w-[76px]" style={{ boxShadow: "0 4px 24px rgba(0,0,0,.6), inset 0 1px 0 rgba(255,255,255,.05)" }}>
            <span className={`text-[26px] font-bold font-serif leading-none ${s.color}`} style={{ textShadow: `0 0 16px ${s.color === "text-[var(--color-accent)]" ? "rgba(232,55,63,.5)" : s.color === "text-[var(--color-accent-3)]" ? "rgba(79,195,247,.4)" : s.color === "text-green-400" ? "rgba(34,197,94,.4)" : "rgba(245,163,35,.4)"}` }}>{s.num}</span>
            <span className="text-[9px] tracking-widest uppercase text-[var(--color-text-dim)] mt-1">{s.label}</span>
          </div>
        ))}
      </div>

      {/* Controls */}
      <div className="controls">
        <div className="relative flex-1 min-w-[180px] max-w-[320px]">
          <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-base text-[var(--color-text-dim)] pointer-events-none">⌕</span>
          <input
            data-search
            value={searchQ}
            onChange={(e) => setSearchQ(e.target.value.toLowerCase().trim())}
            className="w-full rounded border border-[var(--color-border)] bg-[var(--color-surface)] py-2 pl-[34px] pr-3 text-[12px] text-[var(--color-text)] font-mono outline-none transition-colors focus:border-[var(--color-accent)]"
            placeholder="Buscar título, autor…"
            aria-label="Buscar series"
          />
        </div>
        {(["all", "FINALIZADO", "EN EMISION", "COMPLETO", "INCOMPLETO", "SHOPPING", "PEDIDO"] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilterBy(f)}
            className={`filter-btn ${filterBy === f ? (f === "SHOPPING" ? "active-blue" : f === "PEDIDO" ? "active-amber" : f === "FINALIZADO" ? "active-blue" : f === "EN EMISION" ? "active-amber" : f === "COMPLETO" ? "active-green" : f === "INCOMPLETO" ? "active" : "active") : ""} ${f === "SHOPPING" || f === "PEDIDO" ? "hidden sm:inline-flex" : ""}`}
            aria-label={`Filtrar por ${f === "all" ? "todos" : f}`}
          >
            {f === "all" ? "Todos" : f === "SHOPPING" ? <><span aria-hidden="true">🛒</span> Lista de compra{stats.disponibles > 0 ? ` (${stats.disponibles})` : ""}</> : f === "PEDIDO" ? <><span aria-hidden="true">📦</span> Pedido{stats.pedidos > 0 ? ` (${stats.pedidos})` : ""}</> : f}
          </button>
        ))}
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as Sort)}
          className="rounded border border-[var(--color-border)] bg-[var(--color-surface)] px-2.5 py-2 text-[10px] text-[var(--color-text-dim)] font-mono outline-none cursor-pointer appearance-none"
          style={{ backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='6'%3E%3Cpath d='M0 0l5 6 5-6z' fill='%237a7a99'/%3E%3C/svg%3E\")", backgroundRepeat: "no-repeat", backgroundPosition: "right 8px center", paddingRight: 24 }}
        >
          <option value="alpha">A–Z</option>
          <option value="pct-asc">% completado ↑</option>
          <option value="pct-desc">% completado ↓</option>
          <option value="editorial">Editorial</option>
          <option value="estado">Estado manga</option>
        </select>
        <button onClick={() => { setEditId(null); setDetailId(null); }} className="btn-add-new">+ Nueva serie</button>
        <button onClick={handleExport} className="btn-add-new !bg-[var(--color-surface)] !border-[var(--color-border)] !text-[var(--color-text-dim)]" title="Exportar colección">↓ Exportar</button>
        <button onClick={handleImport} className="btn-add-new !bg-[var(--color-surface)] !border-[var(--color-border)] !text-[var(--color-text-dim)]" title="Importar colección">↑ Importar</button>
        <div className="ml-auto flex gap-1">
          {(["grid", "list", "cover"] as const).map((v) => (
            <button
              key={v}
              onClick={() => setView(v)}
              className={`view-btn ${view === v ? "active" : ""}`}
              aria-label={`Vista ${v === "grid" ? "cuadrícula" : v === "list" ? "lista" : "portadas"}`}
            >
              <span aria-hidden="true">{v === "grid" ? "⊞" : v === "list" ? "≡" : "🖼"}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Result info */}
      <div className="result-info">{sorted.length} serie{sorted.length !== 1 ? "s" : ""} encontrada{sorted.length !== 1 ? "s" : ""}</div>

      {/* Grid */}
      <div className={`manga-grid ${view === "list" ? "list-view" : view === "cover" ? "cover-view" : ""} ${filterBy === "SHOPPING" ? "highlight-shop" : filterBy === "PEDIDO" ? "highlight-pedido" : ""}`}>
        {sorted.length === 0 ? (
          <div className="empty">
            <div className="empty-icon">{filterBy === "SHOPPING" ? "🛒" : filterBy === "PEDIDO" ? "📦" : "📚"}</div>
            <span>{filterBy === "SHOPPING" ? "¡Ningún tomo marcado como disponible para comprar!" : filterBy === "PEDIDO" ? "¡Ningún tomo marcado como pedido pendiente!" : "No se encontraron series"}</span>
            <div className="empty-sub">{filterBy === "SHOPPING" ? "Revisa los tomos marcados como disponibles" : filterBy === "PEDIDO" ? "Ningún tomo con pedido pendiente" : "Añade series con el botón +Nueva serie"}</div>
          </div>
        ) : (
          sorted.map(({ s }, fi) => (
            <SerieCard key={s.id} serie={s} index={fi} view={view} onDetail={setDetailId} onEdit={(id) => { setEditId(id); setDetailId(null); }} onDelete={setDeleteId} />
          ))
        )}
      </div>

      {/* Modals */}
      <DetailModal serieId={detailId} onClose={() => setDetailId(null)} onEdit={(id) => { setEditId(id); setDetailId(null); }} onDelete={setDeleteId} onChanged={load} />

      <FormModal editId={editId} onClose={() => setEditId(null)} onSaved={load} />

      {/* Delete confirm */}
      {deleteId !== null && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 p-5 backdrop-blur-sm" onClick={(e) => { if (e.target === e.currentTarget) setDeleteId(null); }}>
          <div className="w-full max-w-[420px] rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)]">
            <div className="px-6 pb-4 pt-7 text-center">
              <div className="mb-4 text-4xl">🗑️</div>
              <div className="mb-2 font-serif text-lg font-bold">¿Eliminar esta serie?</div>
              <div className="text-[12px] leading-relaxed text-[var(--color-text-dim)]">Esta acción <em>no se puede deshacer</em>.</div>
            </div>
            <div className="flex items-center justify-center gap-2.5 px-6 pb-6">
              <button onClick={() => setDeleteId(null)} className="rounded border border-[var(--color-border)] bg-[var(--color-surface-2)] px-[18px] py-2.5 text-[10px] tracking-wider uppercase text-[var(--color-text-dim)] hover:border-[var(--color-text-dim)] hover:text-[var(--color-text)] transition-colors">Cancelar</button>
              <button onClick={handleDelete} className="rounded border border-[var(--color-accent)] bg-[var(--color-accent)] px-6 py-2.5 text-[10px] tracking-wider uppercase text-white hover:brightness-110 transition-colors">Sí, eliminar</button>
            </div>
          </div>
        </div>
      )}

      {/* Toast */}
      {toast && (
        <div className="fixed bottom-7 right-7 z-[999] rounded border border-current px-[18px] py-3 text-[11px] tracking-wider bg-[var(--color-surface)] flex items-center gap-3 pointer-events-auto" style={{ color: toast.type === "success" ? "var(--color-completo)" : toast.type === "error" ? "var(--color-accent)" : "var(--color-accent-3)" }}>
          <span>{toast.msg}</span>
        </div>
      )}
    </>
  );
}
