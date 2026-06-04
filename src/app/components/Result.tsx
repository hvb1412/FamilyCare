import {
  AlertTriangle,
  Home,
  Stethoscope,
  Calendar,
  CheckCircle2,
  ArrowLeft,
  Check,
  Sparkles,
} from "lucide-react";
import type { ViewKey } from "./Sidebar";

export type Severity = "mild" | "moderate" | "severe";

export type SymptomAnalysis = {
  /** Pill-shaped tags shown to the user — ngắn, súc tích */
  symptoms: string[];
  /** Đoạn phân tích AI */
  advice: string;
  /** Chuyên khoa được gợi ý (optional) */
  specialty?: string;
  /** Mức độ */
  severity: Severity;
  /** Thời điểm hoàn tất khảo sát, ISO */
  createdAt: string;
};

const FALLBACK: SymptomAnalysis = {
  symptoms: ["Sốt nhẹ 37.8°C", "Đau đầu", "Mệt mỏi 2 ngày"],
  advice:
    "Dựa trên các triệu chứng bạn mô tả, có thể liên quan đến cảm cúm thông thường. Khuyến nghị nghỉ ngơi tại nhà, theo dõi nhiệt độ và uống đủ nước. Nếu kéo dài hơn 3 ngày hoặc trở nặng, vui lòng liên hệ bác sĩ gia đình.",
  specialty: "Nội tổng quát",
  severity: "mild",
  createdAt: new Date().toISOString(),
};

export function Result({
  go,
  analysis,
}: {
  go: (k: ViewKey) => void;
  analysis?: SymptomAnalysis;
}) {
  const data = analysis ?? FALLBACK;
  const sev = SEVERITY_META[data.severity];
  const time = formatTime(data.createdAt);

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* 1. PAGE HEADER */}
      <div className="space-y-3">
        <button
          onClick={() => go("chatbot")}
          className="inline-flex items-center gap-1.5 text-sm text-slate-600 hover:text-sky-700"
        >
          <ArrowLeft className="w-4 h-4" /> Quay lại tư vấn
        </button>
        <div>
          <h2 className="text-slate-900" style={{ fontSize: 28, fontWeight: 700 }}>
            Kết quả phân tích triệu chứng
          </h2>
          <p className="text-slate-500 mt-1 text-sm">
            Dựa trên cuộc trò chuyện với AI lúc {time}
          </p>
        </div>
      </div>

      {/* 2. PROGRESS STEPPER */}
      <Stepper
        steps={[
          { label: "Mô tả triệu chứng", state: "done" },
          { label: "Kết quả AI", state: "active" },
          { label: "Đặt lịch khám", state: "upcoming" },
        ]}
      />

      {/* 3. MAIN — 2/3 + 1/3 */}
      <div className="grid lg:grid-cols-3 gap-5">
        {/* LEFT 2/3 — Symptom summary */}
        <div className="lg:col-span-2 p-6 rounded-2xl bg-white border border-slate-200 shadow-sm">
          <div className="flex items-center gap-2 mb-3">
            <span className="w-8 h-8 rounded-lg bg-violet-50 text-violet-600 flex items-center justify-center">
              <Sparkles className="w-4 h-4" />
            </span>
            <div>
              <div className="text-slate-900" style={{ fontSize: 15, fontWeight: 600 }}>
                Tóm tắt triệu chứng bạn mô tả
              </div>
              <div className="text-xs text-slate-500">AI tổng hợp từ cuộc trò chuyện vừa rồi</div>
            </div>
          </div>

          {data.symptoms.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-3">
              {data.symptoms.map((s) => (
                <span
                  key={s}
                  className="px-3 py-1.5 rounded-full bg-sky-50 text-sky-700 text-sm border border-sky-100"
                >
                  {s}
                </span>
              ))}
            </div>
          )}

          <p
            className="text-slate-600 mt-4"
            style={{ fontSize: 14, lineHeight: 1.7 }}
          >
            {data.advice}
          </p>

          {data.specialty && (
            <div className="mt-4 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-violet-50 text-violet-700 text-xs border border-violet-100">
              <Sparkles className="w-3 h-3" /> Chuyên khoa gợi ý: {data.specialty}
            </div>
          )}

          <p
            className="mt-5 pt-4 border-t border-slate-100 text-slate-400 italic"
            style={{ fontSize: 12, lineHeight: 1.6 }}
          >
            ⚠ AI không thay thế chẩn đoán y tế. Kết quả mang tính tham khảo.
          </p>
        </div>

        {/* RIGHT 1/3 — Severity */}
        <div
          className={`p-6 rounded-2xl border shadow-sm flex flex-col ${sev.cardBg} ${sev.cardBorder}`}
        >
          <div className={`text-xs ${sev.label}`} style={{ fontWeight: 500 }}>
            Mức độ
          </div>
          <div
            className={`mt-1 ${sev.title}`}
            style={{ fontSize: 22, fontWeight: 700, lineHeight: 1.2 }}
          >
            {sev.headline}
          </div>

          {/* Severity bar */}
          <div className="mt-5">
            <div className="relative h-2 rounded-full bg-white/70 overflow-hidden flex">
              <span className="flex-1 bg-emerald-200/80" />
              <span className="flex-1 bg-amber-200/80" />
              <span className="flex-1 bg-rose-200/80" />
              <span
                className={`absolute top-1/2 -translate-y-1/2 w-3 h-3 rounded-full border-2 border-white shadow ${sev.marker}`}
                style={{ left: `calc(${sev.markerPct}% - 6px)` }}
              />
            </div>
            <div className="flex justify-between text-[11px] text-slate-500 mt-2">
              <span>Nhẹ</span>
              <span>Vừa</span>
              <span>Nặng</span>
            </div>
          </div>

          <div className={`mt-5 inline-flex items-center gap-1.5 self-start px-2.5 py-1 rounded-full text-xs ${sev.badge}`}>
            <CheckCircle2 className="w-3.5 h-3.5" /> {sev.badgeText}
          </div>
        </div>
      </div>

      {/* 4. RECOMMENDED ACTIONS */}
      <div className="space-y-3">
        <h3 className="text-slate-900" style={{ fontSize: 18, fontWeight: 600 }}>
          Hành động được đề xuất
        </h3>
        <div className="grid md:grid-cols-3 gap-4">
          <ActionCard
            tone="emerald"
            icon={<Home className="w-5 h-5" />}
            tag="Khuyến nghị"
            title="Theo dõi tại nhà"
            desc="Nghỉ ngơi, bù nước, theo dõi nhiệt độ 4–6 giờ/lần."
          />
          <ActionCard
            tone="sky"
            icon={<Stethoscope className="w-5 h-5" />}
            tag="Miễn phí"
            title="Liên hệ bác sĩ gia đình"
            desc="Trao đổi với bác sĩ gia đình nếu có lo ngại."
            cta={{ label: "Nhắn tin ngay", variant: "outline", onClick: () => go("patient-messages") }}
          />
          <ActionCard
            tone="orange"
            icon={<Calendar className="w-5 h-5" />}
            tag="Trả phí"
            title="Đặt lịch khám chuyên khoa"
            desc="Khám chuyên sâu khi cần kiểm tra kỹ hơn."
            cta={{ label: "Đặt lịch", variant: "filled", onClick: () => go("booking") }}
            primary
          />
        </div>
      </div>

      {/* 5. DISCLAIMER BANNER */}
      <div className="p-4 rounded-2xl bg-orange-50 border border-orange-100 flex gap-3">
        <AlertTriangle className="w-5 h-5 text-orange-500 shrink-0 mt-0.5" />
        <div className="text-sm text-orange-800 leading-relaxed">
          Chatbot không thay thế chẩn đoán y tế hoặc kê đơn thuốc. Trong trường hợp khẩn cấp, hãy gọi{" "}
          <span style={{ fontWeight: 700 }}>115</span> ngay.
        </div>
      </div>
    </div>
  );
}

/* ─────────────────── Helpers / Subcomponents ─────────────────── */

function Stepper({
  steps,
}: {
  steps: { label: string; state: "done" | "active" | "upcoming" }[];
}) {
  return (
    <ol className="flex items-center gap-2 sm:gap-3">
      {steps.map((s, i) => {
        const isLast = i === steps.length - 1;
        const dot =
          s.state === "done"
            ? "bg-emerald-500 text-white"
            : s.state === "active"
            ? "bg-sky-500 text-white ring-4 ring-sky-100"
            : "bg-slate-200 text-slate-500";
        const text =
          s.state === "done"
            ? "text-emerald-700"
            : s.state === "active"
            ? "text-sky-700"
            : "text-slate-500";
        const line =
          steps[i + 1]?.state === "upcoming"
            ? "bg-slate-200"
            : steps[i + 1]?.state === "active"
            ? "bg-sky-300"
            : "bg-emerald-400";
        return (
          <li key={s.label} className="flex items-center gap-2 sm:gap-3 min-w-0">
            <span
              className={`w-7 h-7 rounded-full flex items-center justify-center text-xs shrink-0 ${dot}`}
              style={{ fontWeight: 700 }}
            >
              {s.state === "done" ? <Check className="w-3.5 h-3.5" /> : i + 1}
            </span>
            <span
              className={`text-sm whitespace-nowrap ${text}`}
              style={{ fontWeight: s.state === "active" ? 600 : 500 }}
            >
              {s.label}
            </span>
            {!isLast && <span className={`hidden sm:block flex-1 h-0.5 rounded-full ${line}`} style={{ minWidth: 24 }} />}
          </li>
        );
      })}
    </ol>
  );
}

function ActionCard({
  icon,
  title,
  desc,
  tag,
  tone,
  cta,
  primary,
}: {
  icon: React.ReactNode;
  title: string;
  desc: string;
  tag: string;
  tone: "sky" | "emerald" | "orange";
  cta?: { label: string; variant: "outline" | "filled"; onClick: () => void };
  primary?: boolean;
}) {
  const map = {
    sky: {
      bg: "bg-sky-50", text: "text-sky-700", border: "border-sky-100",
      iconBg: "bg-sky-100 text-sky-600",
      btnFilled: "bg-sky-500 hover:bg-sky-600 text-white",
      btnOutline: "border-sky-300 text-sky-700 hover:bg-sky-50",
    },
    emerald: {
      bg: "bg-emerald-50", text: "text-emerald-700", border: "border-emerald-100",
      iconBg: "bg-emerald-100 text-emerald-600",
      btnFilled: "bg-emerald-600 hover:bg-emerald-700 text-white",
      btnOutline: "border-emerald-300 text-emerald-700 hover:bg-emerald-50",
    },
    orange: {
      bg: "bg-orange-50", text: "text-orange-700", border: "border-orange-100",
      iconBg: "bg-orange-100 text-orange-600",
      btnFilled: "bg-orange-500 hover:bg-orange-600 text-white",
      btnOutline: "border-orange-300 text-orange-700 hover:bg-orange-50",
    },
  } as const;
  const c = map[tone];

  return (
    <div
      className={`p-5 rounded-2xl bg-white border shadow-sm flex flex-col ${
        primary ? "border-orange-200 ring-1 ring-orange-100" : "border-slate-200"
      }`}
    >
      <div className="flex items-center justify-between">
        <span className={`w-10 h-10 rounded-xl flex items-center justify-center ${c.iconBg}`}>{icon}</span>
        <span className={`text-xs px-2.5 py-1 rounded-full ${c.bg} ${c.text} border ${c.border}`} style={{ fontWeight: 600 }}>
          {tag}
        </span>
      </div>
      <div className="mt-3 text-slate-900" style={{ fontSize: 15, fontWeight: 600 }}>
        {title}
      </div>
      <p className="mt-1.5 text-sm text-slate-600 leading-relaxed flex-1">{desc}</p>
      {cta ? (
        <button
          onClick={cta.onClick}
          className={`mt-4 px-3.5 py-2 rounded-lg text-sm border transition-colors ${
            cta.variant === "filled"
              ? `${c.btnFilled} border-transparent`
              : `bg-white ${c.btnOutline}`
          }`}
          style={{ fontWeight: 600 }}
        >
          {cta.label}
        </button>
      ) : (
        <div className="mt-4 text-xs text-slate-400 italic">Khuyến nghị thụ động — không cần thao tác</div>
      )}
    </div>
  );
}

const SEVERITY_META: Record<
  Severity,
  {
    headline: string;
    label: string;
    title: string;
    cardBg: string;
    cardBorder: string;
    marker: string;
    markerPct: number;
    badge: string;
    badgeText: string;
  }
> = {
  mild: {
    headline: "Nhẹ — Theo dõi tại nhà",
    label: "text-emerald-700",
    title: "text-emerald-800",
    cardBg: "bg-gradient-to-br from-emerald-50 to-sky-50",
    cardBorder: "border-emerald-100",
    marker: "bg-emerald-500",
    markerPct: 16,
    badge: "bg-emerald-100 text-emerald-700",
    badgeText: "Không cấp cứu",
  },
  moderate: {
    headline: "Vừa — Nên gặp bác sĩ",
    label: "text-amber-700",
    title: "text-amber-800",
    cardBg: "bg-gradient-to-br from-amber-50 to-orange-50",
    cardBorder: "border-amber-100",
    marker: "bg-amber-500",
    markerPct: 50,
    badge: "bg-amber-100 text-amber-700",
    badgeText: "Cần thăm khám",
  },
  severe: {
    headline: "Nặng — Cần khám sớm",
    label: "text-rose-700",
    title: "text-rose-800",
    cardBg: "bg-gradient-to-br from-rose-50 to-orange-50",
    cardBorder: "border-rose-100",
    marker: "bg-rose-500",
    markerPct: 84,
    badge: "bg-rose-100 text-rose-700",
    badgeText: "Khuyến cáo khám sớm",
  },
};

function formatTime(iso: string) {
  try {
    const d = new Date(iso);
    return d.toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" });
  } catch {
    return "—";
  }
}
