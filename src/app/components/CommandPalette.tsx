import { useEffect, useMemo, useRef, useState } from "react";
import {
  Search,
  Calendar,
  Users,
  FileEdit,
  Bell,
  User as UserIcon,
  ClipboardList,
  Pill,
  ArrowUp,
  ArrowDown,
  CornerDownLeft,
} from "lucide-react";

type ResultType = "patient" | "appointment" | "record" | "prescription";

type Result = {
  id: string;
  type: ResultType;
  title: string;
  meta: string;
};

const SAMPLE: Result[] = [
  { id: "p1", type: "patient",      title: "Trần Thị Hoa",        meta: "BA-2026-0142 · Đang chờ khám" },
  { id: "p2", type: "patient",      title: "Trần Văn Minh",       meta: "BA-2026-0098 · Lần khám cuối: 20/05" },
  { id: "a1", type: "appointment",  title: "Tái khám - Trần Thị Hoa", meta: "Hôm nay 09:00 · Phòng 3" },
  { id: "r1", type: "record",       title: "Hồ sơ BA-2026-0142",  meta: "Trần Thị Hoa · Cập nhật 08:32" },
  { id: "rx1", type: "prescription", title: "Đơn thuốc #DT-0892", meta: "Trần Thị Hoa · Ngày 28/05" },
];

const TYPE_META: Record<ResultType, { icon: React.ReactNode; label: string; tone: string }> = {
  patient:      { icon: <UserIcon className="w-4 h-4" />,       label: "Bệnh nhân", tone: "bg-sky-50 text-sky-700 border-sky-100" },
  appointment:  { icon: <Calendar className="w-4 h-4" />,       label: "Lịch hẹn",  tone: "bg-violet-50 text-violet-700 border-violet-100" },
  record:       { icon: <ClipboardList className="w-4 h-4" />,  label: "Hồ sơ",     tone: "bg-emerald-50 text-emerald-700 border-emerald-100" },
  prescription: { icon: <Pill className="w-4 h-4" />,           label: "Kê đơn",    tone: "bg-amber-50 text-amber-700 border-amber-100" },
};

const ICON_BG: Record<ResultType, string> = {
  patient:      "bg-sky-100 text-sky-600",
  appointment:  "bg-violet-100 text-violet-600",
  record:       "bg-emerald-100 text-emerald-600",
  prescription: "bg-amber-100 text-amber-600",
};

type QuickAction = {
  id: string;
  icon: React.ReactNode;
  label: string;
  shortcut: string[];
  badge?: { text: string; tone: "red" };
};

const QUICK_ACTIONS: QuickAction[] = [
  { id: "today",     icon: <Calendar className="w-4 h-4" />, label: "Xem lịch hôm nay",   shortcut: ["G", "L"] },
  { id: "patients",  icon: <Users className="w-4 h-4" />,    label: "Danh sách bệnh nhân", shortcut: ["G", "B"] },
  { id: "prescribe", icon: <FileEdit className="w-4 h-4" />, label: "Kê đơn mới",          shortcut: ["G", "K"] },
  { id: "notifs",    icon: <Bell className="w-4 h-4" />,     label: "Thông báo chưa đọc",  shortcut: ["G", "N"], badge: { text: "3 mới", tone: "red" } },
];

export function CommandPalette({
  open,
  onClose,
  onSelect,
}: {
  open: boolean;
  onClose: () => void;
  onSelect?: (item: { kind: "quick" | "result"; id: string }) => void;
}) {
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const items = useMemo(() => {
    if (!query.trim()) return [];
    const q = query.toLowerCase();
    return SAMPLE.filter((r) => r.title.toLowerCase().includes(q) || r.meta.toLowerCase().includes(q));
  }, [query]);

  const list: { kind: "quick" | "result"; id: string }[] = query.trim()
    ? items.map((r) => ({ kind: "result", id: r.id }))
    : QUICK_ACTIONS.map((a) => ({ kind: "quick", id: a.id }));

  useEffect(() => {
    if (open) {
      setQuery("");
      setActive(0);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [open]);

  useEffect(() => setActive(0), [query]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowDown") {
        e.preventDefault();
        setActive((a) => Math.min(a + 1, Math.max(list.length - 1, 0)));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setActive((a) => Math.max(a - 1, 0));
      } else if (e.key === "Enter" && list[active]) {
        e.preventDefault();
        onSelect?.(list[active]);
        onClose();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, list, active, onClose, onSelect]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-start justify-center px-4 pt-[15vh] bg-black/40 animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[560px] bg-white rounded-2xl shadow-2xl overflow-hidden border border-slate-100 animate-in zoom-in-95 fade-in duration-150"
      >
        {/* Search input */}
        <div className="flex items-center gap-3 px-5 h-[52px] border-b border-slate-100">
          <Search className="w-5 h-5 text-slate-400 shrink-0" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tìm bệnh nhân, lịch hẹn, hồ sơ..."
            className="flex-1 bg-transparent outline-none text-slate-800 placeholder:text-slate-400"
            style={{ fontSize: "18px" }}
          />
          <Kbd>Esc</Kbd>
        </div>

        {/* Body */}
        <div className="max-h-[420px] overflow-y-auto py-2">
          {!query.trim() ? (
            <Section title="Truy cập nhanh">
              {QUICK_ACTIONS.map((a, i) => (
                <Row
                  key={a.id}
                  active={active === i}
                  onMouseEnter={() => setActive(i)}
                  onClick={() => {
                    onSelect?.({ kind: "quick", id: a.id });
                    onClose();
                  }}
                >
                  <span className="w-8 h-8 rounded-lg bg-slate-100 text-slate-600 flex items-center justify-center shrink-0">
                    {a.icon}
                  </span>
                  <span className="flex-1 text-slate-800 text-sm" style={{ fontWeight: 500 }}>
                    {a.label}
                  </span>
                  {a.badge && (
                    <span
                      className="px-2 py-0.5 rounded-full bg-red-500 text-white text-[10px]"
                      style={{ fontWeight: 700 }}
                    >
                      {a.badge.text}
                    </span>
                  )}
                  <span className="flex items-center gap-1">
                    {a.shortcut.map((k) => (
                      <Kbd key={k} small>
                        {k}
                      </Kbd>
                    ))}
                  </span>
                </Row>
              ))}
            </Section>
          ) : items.length === 0 ? (
            <div className="px-5 py-10 text-center text-slate-400 text-sm">
              Không tìm thấy kết quả cho "{query}"
            </div>
          ) : (
            <Section title={`Kết quả cho "${query}" · ${items.length}`}>
              {items.map((r, i) => {
                const meta = TYPE_META[r.type];
                return (
                  <Row
                    key={r.id}
                    active={active === i}
                    onMouseEnter={() => setActive(i)}
                    onClick={() => {
                      onSelect?.({ kind: "result", id: r.id });
                      onClose();
                    }}
                  >
                    <span className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${ICON_BG[r.type]}`}>
                      {meta.icon}
                    </span>
                    <div className="flex-1 min-w-0">
                      <div className="text-slate-800 text-sm truncate" style={{ fontWeight: 500 }}>
                        {r.title}
                      </div>
                      <div className="text-slate-500 text-xs truncate">{r.meta}</div>
                    </div>
                    <span
                      className={`px-2 py-0.5 rounded-full border text-[10px] ${meta.tone}`}
                      style={{ fontWeight: 600 }}
                    >
                      {meta.label}
                    </span>
                  </Row>
                );
              })}
            </Section>
          )}
        </div>

        {/* Footer */}
        <div className="h-10 px-4 border-t border-slate-100 bg-slate-50/60 flex items-center justify-between text-[12px] text-slate-400">
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1">
              <Kbd small>
                <ArrowUp className="w-3 h-3" />
              </Kbd>
              <Kbd small>
                <ArrowDown className="w-3 h-3" />
              </Kbd>
              Di chuyển
            </span>
            <span className="flex items-center gap-1">
              <Kbd small>
                <CornerDownLeft className="w-3 h-3" />
              </Kbd>
              Chọn
            </span>
            <span className="flex items-center gap-1">
              <Kbd small>Esc</Kbd>
              Đóng
            </span>
          </div>
          <button className="text-sky-500 hover:text-sky-600" style={{ fontWeight: 500 }}>
            Tìm kiếm nâng cao →
          </button>
        </div>
      </div>
    </div>
  );
}

/* ───────────── helpers ───────────── */
function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="px-2">
      <div
        className="px-3 pt-3 pb-1.5 text-slate-400 uppercase"
        style={{ fontSize: "11px", letterSpacing: "0.08em", fontWeight: 600 }}
      >
        {title}
      </div>
      <div>{children}</div>
    </div>
  );
}

function Row({
  active,
  onMouseEnter,
  onClick,
  children,
}: {
  active: boolean;
  onMouseEnter?: () => void;
  onClick?: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      onMouseEnter={onMouseEnter}
      onClick={onClick}
      className={`w-full h-12 px-3 rounded-lg flex items-center gap-3 transition-colors ${
        active ? "bg-slate-100" : "hover:bg-slate-50"
      }`}
    >
      {children}
    </button>
  );
}

function Kbd({ children, small }: { children: React.ReactNode; small?: boolean }) {
  return (
    <span
      className={`inline-flex items-center justify-center rounded-md bg-slate-100 border border-slate-200 text-slate-500 ${
        small ? "min-w-[20px] h-5 px-1 text-[10px]" : "min-w-[28px] h-6 px-1.5 text-[11px]"
      }`}
      style={{ fontWeight: 600 }}
    >
      {children}
    </span>
  );
}

/* ───────────── Hook for Cmd+K ───────────── */
export function useCommandPalette() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((v) => !v);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  return { open, setOpen };
}
