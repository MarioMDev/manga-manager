import { VOL_STATE_LABELS } from "../lib/utils";
import type { VolState } from "../lib/types";

interface Props {
  total: number;
  states: Record<number, VolState>;
  onChange: (volNum: number) => void;
  size?: "sm" | "md";
}

const stateColors: Record<VolState, string> = {
  0: "bg-[var(--color-surface-2)] border border-[var(--color-border)] text-[var(--color-text-dim)]",
  1: "bg-green-600 text-white shadow-[0_0_8px_rgba(22,163,74,.35)]",
  2: "bg-yellow-600 text-white shadow-[0_0_8px_rgba(202,138,4,.35)]",
  3: "bg-purple-600 text-white shadow-[0_0_8px_rgba(124,58,237,.35)]",
  4: "bg-red-600 text-white shadow-[0_0_8px_rgba(220,38,38,.35)]",
};

export function VolumeToggle({ total, states, onChange, size = "md" }: Props) {
  const dim = size === "sm" ? "w-[30px] h-[30px] text-[9px]" : "w-[34px] h-[34px] text-[10px]";
  return (
    <div className="flex flex-wrap gap-[5px]">
      {Array.from({ length: total }, (_, i) => i + 1).map((v) => {
        const state = (states[v] ?? 0) as VolState;
        return (
          <button
            key={v}
            type="button"
            onClick={() => onChange(v)}
            className={`${dim} rounded-[4px] flex items-center justify-center font-bold font-mono cursor-pointer transition-transform duration-100 hover:scale-110 ${stateColors[state]}`}
            title={VOL_STATE_LABELS[state]}
          >
            {v}
          </button>
        );
      })}
    </div>
  );
}
