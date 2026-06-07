import { useEffect, useState } from "react";
import type { Serie, SerieInput, VolState, EstadoManga, Nota } from "../lib/types";
import { getSeriesById, createSeries, updateSeries } from "../lib/series";
import { VOL_STATE_LABELS } from "../lib/utils";

interface Props {
  editId: number | null;
  onClose: () => void;
  onSaved: () => void;
}

const stateColors: Record<VolState, string> = {
  0: "bg-[var(--color-surface-2)] border border-[var(--color-border)] text-[var(--color-text-dim)]",
  1: "bg-green-600 text-white shadow-[0_0_8px_rgba(22,163,74,.4)]",
  2: "bg-yellow-600 text-white shadow-[0_0_8px_rgba(202,138,4,.4)]",
  3: "bg-purple-600 text-white shadow-[0_0_8px_rgba(124,58,237,.4)]",
  4: "bg-red-600 text-white shadow-[0_0_8px_rgba(220,38,38,.4)]",
};

export function FormModal({ editId, onClose, onSaved }: Props) {
  const [titulo, setTitulo] = useState("");
  const [autor, setAutor] = useState("");
  const [editorial, setEditorial] = useState("");
  const [estadoManga, setEstadoManga] = useState<EstadoManga>("EN EMISION");
  const [estadoCol, setEstadoCol] = useState("INCOMPLETO");
  const [totalVols, setTotalVols] = useState(1);
  const [nota, setNota] = useState<Nota>("");
  const [volStates, setVolStates] = useState<Record<number, VolState>>({});
  const [error, setError] = useState("");

  useEffect(() => {
    if (editId) {
      getSeriesById(editId).then((s) => {
        if (!s) return;
        setTitulo(s.titulo);
        setAutor(s.autor);
        setEditorial(s.editorial);
        setEstadoManga(s.estado_manga);
        setEstadoCol(s.estado_col);
        setTotalVols(s.total_vols);
        setNota(s.nota);
        const vs: Record<number, VolState> = {};
        s.volumes.forEach((v) => { vs[v.numero] = v.estado as VolState; });
        setVolStates(vs);
      });
    }
  }, [editId]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "Enter") handleSave();
    };
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [onClose, titulo, autor, editorial, estadoManga, totalVols, nota, volStates]);

  const handleVolClick = (v: number) => {
    setVolStates((prev) => {
      const cur = prev[v] ?? 0;
      const next = ((cur + 1) % 5) as VolState;
      const copy = { ...prev };
      if (next === 0) delete copy[v];
      else copy[v] = next;
      return copy;
    });
  };

  const handleSelAll = () => {
    const vs: Record<number, VolState> = {};
    for (let v = 1; v <= totalVols; v++) vs[v] = 1;
    setVolStates(vs);
  };

  const handleClrAll = () => setVolStates({});

  const ownedCount = Object.values(volStates).filter((s) => s === 1).length;

  const handleSave = async () => {
    setError("");
    if (!titulo.trim() || !autor.trim() || !editorial.trim()) {
      setError("Título, autor y editorial son obligatorios");
      return;
    }
    try {
      const input: SerieInput = {
        titulo: titulo.trim(),
        autor: autor.trim(),
        editorial: editorial.trim(),
        estado_manga: estadoManga,
        total_vols: totalVols,
        nota,
        vol_states: volStates,
      };
      if (editId) {
        await updateSeries(editId, input);
      } else {
        await createSeries(input);
      }
      onSaved();
      onClose();
    } catch {
      setError("Error al guardar");
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 p-5 backdrop-blur-sm" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="w-full max-w-[580px] max-h-[92vh] overflow-y-auto rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)]" style={{ overscrollBehavior: "contain" }}>
        <div className="sticky top-0 z-10 flex items-start justify-between gap-3.5 border-b border-[var(--color-border)] bg-[var(--color-surface)] px-6 py-5">
          <div>
            <div className="font-serif text-xl font-black leading-tight">{editId ? "Editar serie" : "Nueva serie"}</div>
            <div className="mt-0.5 text-[10px] text-[var(--color-text-dim)]">{editId ? "Modifica los datos de la colección" : "Añade una nueva colección a tu registro"}</div>
          </div>
          <button onClick={onClose} className="flex h-[30px] w-[30px] items-center justify-center rounded border border-[var(--color-border)] bg-[var(--color-surface-2)] text-[13px] text-[var(--color-text-dim)] hover:bg-[var(--color-accent)] hover:text-white hover:border-[var(--color-accent)] transition-colors">✕</button>
        </div>
        <div className="p-6">
          <div className="mb-5 grid grid-cols-2 gap-3.5">
            <div className="col-span-2 flex flex-col gap-1.5">
              <label className="text-[9px] tracking-widest uppercase text-[var(--color-text-dim)]">Título *</label>
              <input value={titulo} onChange={(e) => setTitulo(e.target.value)} className="w-full rounded border border-[var(--color-border)] bg-[var(--color-surface-2)] px-3 py-2 text-[12px] text-[var(--color-text)] font-mono outline-none transition-colors focus:border-[var(--color-accent)]" placeholder="Ej: Berserk Maximum" />
            </div>
            <div className="col-span-2 flex flex-col gap-1.5">
              <label className="text-[9px] tracking-widest uppercase text-[var(--color-text-dim)]">Autor(es) *</label>
              <input value={autor} onChange={(e) => setAutor(e.target.value)} className="w-full rounded border border-[var(--color-border)] bg-[var(--color-surface-2)] px-3 py-2 text-[12px] text-[var(--color-text)] font-mono outline-none transition-colors focus:border-[var(--color-accent)]" placeholder="Ej: Kentaro Miura" />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-[9px] tracking-widest uppercase text-[var(--color-text-dim)]">Editorial *</label>
              <input value={editorial} onChange={(e) => setEditorial(e.target.value)} className="w-full rounded border border-[var(--color-border)] bg-[var(--color-surface-2)] px-3 py-2 text-[12px] text-[var(--color-text)] font-mono outline-none transition-colors focus:border-[var(--color-accent)]" placeholder="Ej: Panini Manga" />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-[9px] tracking-widest uppercase text-[var(--color-text-dim)]">Nota</label>
              <select value={nota} onChange={(e) => setNota(e.target.value as Nota)} className="w-full appearance-none rounded border border-[var(--color-border)] bg-[var(--color-surface-2)] px-3 py-2 text-[12px] text-[var(--color-text)] font-mono outline-none transition-colors focus:border-[var(--color-accent)] cursor-pointer">
                <option value="">— Sin nota —</option>
                <option value="COMPRADO">COMPRADO</option>
                <option value="PEDIDO">PEDIDO</option>
                <option value="SIN STOCK">SIN STOCK</option>
                <option value="DISPONIBLES PARA COMPRAR">DISPONIBLES PARA COMPRAR</option>
                <option value="COMPLETO">COMPLETO</option>
              </select>
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-[9px] tracking-widest uppercase text-[var(--color-text-dim)]">Estado del manga</label>
              <select value={estadoManga} onChange={(e) => setEstadoManga(e.target.value as EstadoManga)} className="w-full appearance-none rounded border border-[var(--color-border)] bg-[var(--color-surface-2)] px-3 py-2 text-[12px] text-[var(--color-text)] font-mono outline-none transition-colors focus:border-[var(--color-accent)] cursor-pointer">
                <option value="EN EMISION">EN EMISION</option>
                <option value="FINALIZADO">FINALIZADO</option>
              </select>
            </div>
            <div className="col-span-2 flex flex-col gap-1.5">
              <label className="text-[9px] tracking-widest uppercase text-[var(--color-text-dim)]">Total de tomos publicados</label>
              <div className="flex items-center gap-2.5">
                <input type="number" min={1} max={300} value={totalVols} onChange={(e) => setTotalVols(Math.max(1, Math.min(300, +e.target.value || 1)))} className="w-[72px] rounded border border-[var(--color-border)] bg-[var(--color-surface-2)] px-3 py-2 text-[12px] text-[var(--color-text)] font-mono outline-none transition-colors focus:border-[var(--color-accent)]" />
                <span className="text-[10px] text-[var(--color-text-dim)]">tomos</span>
              </div>
            </div>
            <div className="col-span-2 flex flex-col gap-1.5">
              <label className="text-[9px] tracking-widest uppercase text-[var(--color-text-dim)]">Tomos en mi colección</label>
              <div className="mb-2.5 flex items-center justify-between flex-wrap gap-2.5">
                <span className="text-[10px] text-[var(--color-text-dim)]">{ownedCount} en colección</span>
                <div className="flex gap-1.5">
                  <button type="button" onClick={handleSelAll} className="rounded border border-[var(--color-border)] bg-[var(--color-surface-2)] px-2.5 py-1 text-[9px] tracking-wider uppercase text-[var(--color-text-dim)] hover:border-cyan-500 hover:text-cyan-400 transition-colors">Todos</button>
                  <button type="button" onClick={handleClrAll} className="rounded border border-[var(--color-border)] bg-[var(--color-surface-2)] px-2.5 py-1 text-[9px] tracking-wider uppercase text-[var(--color-text-dim)] hover:border-cyan-500 hover:text-cyan-400 transition-colors">Limpiar</button>
                </div>
              </div>
              <div className="flex flex-wrap gap-[5px]" style={{ maxHeight: 180, overflowY: "auto" }}>
                {Array.from({ length: totalVols }, (_, i) => i + 1).map((v) => {
                  const state = volStates[v] ?? 0;
                  return (
                    <button
                      key={v}
                      type="button"
                      onClick={() => handleVolClick(v)}
                      className={`h-8 w-8 rounded text-[9px] font-bold font-mono cursor-pointer transition-all duration-100 hover:scale-110 hover:z-[2] select-none ${stateColors[state as VolState]}`}
                      title={VOL_STATE_LABELS[state]}
                    >
                      {v}
                    </button>
                  );
                })}
              </div>
              <div className="mt-2.5 flex flex-wrap gap-2 text-[9px] text-[var(--color-text-dim)]">
                {([0, 1, 2, 3, 4] as const).map((s) => (
                  <div key={s} className="flex items-center gap-1">
                    <div className={`h-3 w-3 rounded ${s === 0 ? "bg-[var(--color-surface-2)] border border-[var(--color-border)]" : s === 1 ? "bg-green-600" : s === 2 ? "bg-yellow-600" : s === 3 ? "bg-purple-600" : "bg-red-600"}`} />
                    <span>{VOL_STATE_LABELS[s]}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
          {error && <p className="mb-3 text-[11px] text-[var(--color-accent)]">{error}</p>}
          <div className="flex items-center justify-end gap-2.5 border-t border-[var(--color-border)] pt-4">
            <button onClick={onClose} className="rounded border border-[var(--color-border)] bg-[var(--color-surface-2)] px-[18px] py-2.5 text-[10px] tracking-wider uppercase text-[var(--color-text-dim)] hover:border-[var(--color-text-dim)] hover:text-[var(--color-text)] transition-colors">Cancelar</button>
            <button onClick={handleSave} className="rounded border border-[var(--color-accent)] bg-[var(--color-accent)] px-[22px] py-2.5 text-[10px] tracking-wider uppercase text-white hover:brightness-110 transition-colors">Guardar serie</button>
          </div>
        </div>
      </div>
    </div>
  );
}
