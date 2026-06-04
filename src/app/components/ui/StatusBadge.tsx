export type StatusKind =
  | "pending"      // amber-strong (awaiting approval)
  | "waiting"      // amber
  | "in-progress"  // sky (with pulse)
  | "done"         // emerald
  | "cancelled"    // slate
  | "urgent"       // red (with pulse)
  | "info";        // violet

const MAP: Record<StatusKind, { label: string; cls: string; dot: string; pulse?: boolean }> = {
  pending:       { label: "Chờ duyệt", cls: "bg-amber-100 text-amber-800 border-amber-300",   dot: "bg-amber-500", pulse: true },
  waiting:       { label: "Đang chờ",  cls: "bg-amber-50 text-amber-700 border-amber-200",     dot: "bg-amber-500" },
  "in-progress": { label: "Đang khám", cls: "bg-sky-50 text-sky-700 border-sky-200",           dot: "bg-sky-500", pulse: true },
  done:          { label: "Đã xong",   cls: "bg-emerald-50 text-emerald-700 border-emerald-200", dot: "bg-emerald-500" },
  cancelled:     { label: "Đã huỷ",    cls: "bg-slate-50 text-slate-500 border-slate-200",     dot: "bg-slate-400" },
  urgent:        { label: "Khẩn cấp",  cls: "bg-red-50 text-red-700 border-red-200",           dot: "bg-red-500", pulse: true },
  info:          { label: "Thông tin", cls: "bg-violet-50 text-violet-700 border-violet-200",  dot: "bg-violet-500" },
};

export function StatusBadge({ status, label }: { status: StatusKind; label?: string }) {
  const m = MAP[status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-xs ${m.cls}`}
      style={{ fontWeight: 500 }}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${m.dot} ${m.pulse ? "animate-pulse" : ""}`} />
      {label ?? m.label}
    </span>
  );
}
