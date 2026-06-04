import { ReactNode } from "react";

export function DataTableShell({
  children,
  maxHeight = 520,
  footer,
}: {
  children: ReactNode;
  maxHeight?: number;
  footer?: ReactNode;
}) {
  return (
    <div className="rounded-2xl bg-white border border-slate-200 overflow-hidden">
      <div className="overflow-auto" style={{ maxHeight, overscrollBehavior: "auto" }}>
        {children}
      </div>
      {footer && (
        <div className="px-4 py-2.5 border-t border-slate-100 bg-slate-50/60 text-xs text-slate-500">
          {footer}
        </div>
      )}
    </div>
  );
}

export function StickyTable({ children }: { children: ReactNode }) {
  return <table className="w-full text-sm border-separate border-spacing-0">{children}</table>;
}

export function StickyTHead({ children }: { children: ReactNode }) {
  return (
    <thead className="bg-slate-50 text-slate-500 sticky top-0 z-10">
      {children}
    </thead>
  );
}

export function Th({
  children,
  className = "",
  align = "left",
}: {
  children: ReactNode;
  className?: string;
  align?: "left" | "right" | "center";
}) {
  return (
    <th
      className={`py-3 px-4 border-b border-slate-200 bg-slate-50 text-${align} ${className}`}
      style={{ fontWeight: 500 }}
    >
      {children}
    </th>
  );
}
