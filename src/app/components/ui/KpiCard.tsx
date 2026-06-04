import { TrendingUp, TrendingDown } from "lucide-react";

type Tone = "sky" | "emerald" | "violet" | "amber" | "rose" | "slate";

const TONE: Record<Tone, { iconBg: string; stroke: string; fill: string; deltaUp: string; deltaDown: string }> = {
  sky:     { iconBg: "bg-sky-50 text-sky-600",         stroke: "#0EA5E9", fill: "rgba(14,165,233,0.12)", deltaUp: "text-emerald-600", deltaDown: "text-rose-600" },
  emerald: { iconBg: "bg-emerald-50 text-emerald-600", stroke: "#10B981", fill: "rgba(16,185,129,0.12)", deltaUp: "text-emerald-600", deltaDown: "text-rose-600" },
  violet:  { iconBg: "bg-violet-50 text-violet-600",   stroke: "#7C3AED", fill: "rgba(124,58,237,0.12)", deltaUp: "text-emerald-600", deltaDown: "text-rose-600" },
  amber:   { iconBg: "bg-amber-50 text-amber-600",     stroke: "#F59E0B", fill: "rgba(245,158,11,0.12)", deltaUp: "text-emerald-600", deltaDown: "text-rose-600" },
  rose:    { iconBg: "bg-rose-50 text-rose-600",       stroke: "#F43F5E", fill: "rgba(244,63,94,0.12)",  deltaUp: "text-emerald-600", deltaDown: "text-rose-600" },
  slate:   { iconBg: "bg-slate-100 text-slate-600",    stroke: "#64748B", fill: "rgba(100,116,139,0.12)", deltaUp: "text-emerald-600", deltaDown: "text-rose-600" },
};

function Sparkline({ data, stroke, fill }: { data: number[]; stroke: string; fill: string }) {
  if (!data.length) return null;
  const w = 80, h = 28;
  const max = Math.max(...data), min = Math.min(...data);
  const range = max - min || 1;
  const pts = data.map((v, i) => {
    const x = (i / (data.length - 1)) * w;
    const y = h - ((v - min) / range) * h;
    return [x, y];
  });
  const path = pts.map(([x, y], i) => `${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
  const area = `${path} L${w},${h} L0,${h} Z`;
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="shrink-0" aria-hidden>
      <path d={area} fill={fill} />
      <path d={path} fill="none" stroke={stroke} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function KpiCard({
  tone = "sky",
  icon,
  label,
  value,
  delta,
  deltaLabel,
  spark,
  emphasis,
}: {
  tone?: Tone;
  icon?: React.ReactNode;
  label: string;
  value: string | number;
  delta?: number;          // %
  deltaLabel?: string;     // override "+12% vs tuần trước"
  spark?: number[];
  emphasis?: boolean;      // red/urgent ring
}) {
  const t = TONE[tone];
  const cardCls = emphasis
    ? "bg-rose-50/60 border-rose-200 ring-1 ring-rose-100"
    : "bg-white border-slate-200";
  const deltaUp = delta != null && delta >= 0;
  return (
    <div className={`rounded-2xl border p-4 shadow-sm ${cardCls}`}>
      <div className="flex items-start justify-between gap-2">
        {icon && (
          <span className={`w-9 h-9 rounded-xl flex items-center justify-center ${t.iconBg}`}>
            {icon}
          </span>
        )}
        {spark && spark.length > 1 && <Sparkline data={spark} stroke={t.stroke} fill={t.fill} />}
      </div>
      <div className="mt-3 text-slate-900 tabular-nums" style={{ fontSize: "26px", fontWeight: 700, lineHeight: 1.1 }}>
        {value}
      </div>
      <div className="mt-1 flex items-center justify-between gap-2">
        <div className="text-sm text-slate-600 truncate" style={{ fontWeight: 500 }}>{label}</div>
        {(delta != null || deltaLabel) && (
          <div className={`flex items-center gap-0.5 text-xs shrink-0 ${deltaUp ? t.deltaUp : t.deltaDown}`} style={{ fontWeight: 600 }}>
            {deltaUp ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
            {deltaLabel ?? `${deltaUp ? "+" : ""}${delta}%`}
          </div>
        )}
      </div>
    </div>
  );
}
