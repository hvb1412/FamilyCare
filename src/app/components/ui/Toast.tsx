import { useEffect, useState } from "react";
import { CheckCircle2, Undo2, X } from "lucide-react";

export type ToastTone = "success" | "info" | "warning" | "danger";

export type ToastItem = {
  id: number;
  message: string;
  tone?: ToastTone;
  undoLabel?: string;
  onUndo?: () => void;
  durationMs?: number;
};

const toneStyle: Record<ToastTone, string> = {
  success: "bg-slate-900 text-white",
  info:    "bg-sky-900 text-white",
  warning: "bg-amber-600 text-white",
  danger:  "bg-red-600 text-white",
};

export function ToastView({ item, onDismiss }: { item: ToastItem; onDismiss: (id: number) => void }) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const showT = window.setTimeout(() => setVisible(true), 10);
    const dur = item.durationMs ?? (item.onUndo ? 5000 : 2400);
    const hideT = window.setTimeout(() => {
      setVisible(false);
      window.setTimeout(() => onDismiss(item.id), 180);
    }, dur);
    return () => {
      window.clearTimeout(showT);
      window.clearTimeout(hideT);
    };
  }, [item.id]);

  return (
    <div
      className={`px-4 py-2.5 rounded-xl shadow-lg flex items-center gap-3 transition-all duration-200 ${toneStyle[item.tone ?? "success"]}`}
      style={{
        transform: visible ? "translateY(0) scale(1)" : "translateY(8px) scale(0.98)",
        opacity: visible ? 1 : 0,
      }}
    >
      <CheckCircle2 className="w-4 h-4 shrink-0" />
      <span className="text-sm" style={{ fontWeight: 500 }}>{item.message}</span>
      {item.onUndo && (
        <button
          onClick={() => {
            item.onUndo?.();
            setVisible(false);
            window.setTimeout(() => onDismiss(item.id), 180);
          }}
          className="ml-2 inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-white/15 hover:bg-white/25 text-xs"
          style={{ fontWeight: 600 }}
        >
          <Undo2 className="w-3.5 h-3.5" /> {item.undoLabel ?? "Hoàn tác"}
        </button>
      )}
      <button
        onClick={() => {
          setVisible(false);
          window.setTimeout(() => onDismiss(item.id), 180);
        }}
        className="ml-1 w-6 h-6 rounded-md inline-flex items-center justify-center hover:bg-white/15"
        aria-label="Đóng"
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}

export function ToastHost({ items, onDismiss }: { items: ToastItem[]; onDismiss: (id: number) => void }) {
  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[1000] flex flex-col items-center gap-2 pointer-events-none">
      {items.map((it) => (
        <div key={it.id} className="pointer-events-auto">
          <ToastView item={it} onDismiss={onDismiss} />
        </div>
      ))}
    </div>
  );
}

export function useToasts() {
  const [items, setItems] = useState<ToastItem[]>([]);
  const push = (t: Omit<ToastItem, "id">) => {
    const id = Date.now() + Math.random();
    setItems((arr) => [...arr, { ...t, id }]);
  };
  const dismiss = (id: number) => setItems((arr) => arr.filter((x) => x.id !== id));
  return { items, push, dismiss };
}
