import { CalendarCheck, MessageCircle, Heart, Bell, Activity, Pill, Clock, ChevronRight, TrendingUp, Shield } from "lucide-react";
import { useState } from "react";
import type { ViewKey } from "./Sidebar";

const healthData = [
  { day: "T2", score: 72 },
  { day: "T3", score: 75 },
  { day: "T4", score: 68 },
  { day: "T5", score: 80 },
  { day: "T6", score: 78 },
  { day: "T7", score: 85 },
  { day: "CN", score: 82 },
];

const upcomingAppts = [
  { date: "05/05", time: "09:00", doctor: "BS. Nguyễn Ngọc Anh", type: "Khám định kỳ", tone: "sky" as const },
  { date: "12/05", time: "14:30", doctor: "BS. Lê Thu Hằng", type: "Tiêm phòng (Bảo Nam)", tone: "emerald" as const },
];

const recentChats = [
  { topic: "Triệu chứng ho nhẹ", date: "30/04", result: "Nhẹ – Theo dõi tại nhà", tone: "emerald" as const },
  { topic: "Đau đầu buổi sáng", date: "22/04", result: "Vừa – Tư vấn thêm", tone: "orange" as const },
  { topic: "Sốt nhẹ 37.8°C", date: "15/04", result: "Nhẹ – Theo dõi tại nhà", tone: "emerald" as const },
];

const meds = [
  { name: "Vitamin D3", member: "Mẹ", time: "08:00", left: "12 ngày", taken: false },
  { name: "Canxi 600mg", member: "Bố", time: "21:00", left: "20 ngày", taken: true },
];

const toneMap = {
  sky: { bg: "bg-sky-50", text: "text-sky-700", dot: "bg-sky-400", badge: "bg-sky-100 text-sky-700" },
  emerald: { bg: "bg-emerald-50", text: "text-emerald-700", dot: "bg-emerald-400", badge: "bg-emerald-100 text-emerald-700" },
  orange: { bg: "bg-orange-50", text: "text-orange-700", dot: "bg-orange-400", badge: "bg-orange-100 text-orange-700" },
};

// ── Custom SVG Line Chart (no recharts, no key warnings) ──────────────────────

function MiniLineChart({ data }: { data: { day: string; score: number }[] }) {
  const [hovered, setHovered] = useState<number | null>(null);

  const W = 500, H = 180;
  const padL = 36, padR = 16, padT = 12, padB = 32;
  const chartW = W - padL - padR;
  const chartH = H - padT - padB;
  const minScore = 50, maxScore = 100;

  const xOf = (i: number) => padL + (i / (data.length - 1)) * chartW;
  const yOf = (v: number) => padT + chartH - ((v - minScore) / (maxScore - minScore)) * chartH;

  const points = data.map((d, i) => ({ x: xOf(i), y: yOf(d.score), ...d }));
  const polyline = points.map((p) => `${p.x},${p.y}`).join(" ");
  const area = `M${points[0].x},${points[0].y} ` +
    points.slice(1).map((p) => `L${p.x},${p.y}`).join(" ") +
    ` L${points[points.length - 1].x},${padT + chartH} L${points[0].x},${padT + chartH} Z`;

  const yTicks = [50, 60, 70, 80, 90, 100];
  const hp = hovered !== null ? points[hovered] : null;

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-full" style={{ overflow: "visible" }}>
      {/* Grid lines */}
      {yTicks.map((t) => (
        <line key={`grid-${t}`} x1={padL} x2={W - padR} y1={yOf(t)} y2={yOf(t)} stroke="#f1f5f9" strokeWidth={1} />
      ))}
      {/* Y-axis labels */}
      {yTicks.filter((_, i) => i % 2 === 0).map((t) => (
        <text key={`ytick-${t}`} x={padL - 6} y={yOf(t) + 4} textAnchor="end" fontSize={10} fill="#94a3b8">{t}</text>
      ))}
      {/* Area fill */}
      <path d={area} fill="#0ea5e9" fillOpacity={0.08} />
      {/* Line */}
      <polyline points={polyline} fill="none" stroke="#0ea5e9" strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round" />

      {/* Hover vertical guide */}
      {hp && (
        <line x1={hp.x} x2={hp.x} y1={padT} y2={padT + chartH} stroke="#0ea5e9" strokeWidth={1} strokeDasharray="4 3" opacity={0.5} />
      )}

      {/* Dots + X labels + hover zones */}
      {points.map((p, i) => (
        <g key={`pt-${p.day}`}>
          {/* Invisible wide hit area */}
          <rect
            x={p.x - 24} y={padT} width={48} height={chartH + padB}
            fill="transparent"
            style={{ cursor: "pointer" }}
            onMouseEnter={() => setHovered(i)}
            onMouseLeave={() => setHovered(null)}
          />
          {/* Dot */}
          <circle
            cx={p.x} cy={p.y}
            r={hovered === i ? 6 : 4}
            fill={hovered === i ? "#fff" : "#0ea5e9"}
            stroke="#0ea5e9"
            strokeWidth={hovered === i ? 2.5 : 2}
            style={{ transition: "r 0.15s ease" }}
          />
          {/* X label */}
          <text x={p.x} y={padT + chartH + 18} textAnchor="middle" fontSize={11} fill={hovered === i ? "#0ea5e9" : "#94a3b8"} style={{ fontWeight: hovered === i ? 600 : 400 }}>
            {p.day}
          </text>
        </g>
      ))}

      {/* Tooltip bubble */}
      {hp && (() => {
        const bW = 88, bH = 42, bR = 8;
        const rawX = hp.x - bW / 2;
        const bX = Math.min(Math.max(rawX, padL), W - padR - bW);
        const bY = hp.y - bH - 12;
        return (
          <g style={{ pointerEvents: "none" }}>
            <rect x={bX} y={bY} width={bW} height={bH} rx={bR} fill="#1e293b" opacity={0.92} />
            {/* Arrow */}
            <polygon
              points={`${hp.x - 6},${bY + bH} ${hp.x + 6},${bY + bH} ${hp.x},${bY + bH + 7}`}
              fill="#1e293b" opacity={0.92}
            />
            <text x={bX + bW / 2} y={bY + 15} textAnchor="middle" fontSize={10} fill="#94a3b8">{hp.day}</text>
            <text x={bX + bW / 2} y={bY + 32} textAnchor="middle" fontSize={13} fill="#fff" fontWeight={700}>{hp.score} điểm</text>
          </g>
        );
      })()}
    </svg>
  );
}

// ── Main Component ────────────────────────────────────────────────────────────

export function PatientDashboard({ go }: { go: (k: ViewKey) => void }) {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-start flex-wrap gap-4">
        <div>
          <h2 className="text-slate-900" style={{ fontSize: "28px", fontWeight: 700 }}>
            Sức khỏe của tôi
          </h2>
          <p className="text-slate-500 mt-1">Xin chào, Nguyễn Việt Anh</p>
        </div>
        <button className="relative w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-50">
          <Bell className="w-5 h-5" />
          <span className="absolute top-2 right-2 w-2 h-2 bg-orange-500 rounded-full" />
        </button>
      </div>

      {/* Health Score Banner */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-sky-500 to-emerald-400 text-white">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <div className="text-white/80 text-sm">Chỉ số sức khỏe hôm nay</div>
            <div className="flex items-end gap-3 mt-1">
              <span style={{ fontSize: "52px", fontWeight: 700, lineHeight: 1 }}>82</span>
              <span className="text-white/80 mb-2">/ 100</span>
            </div>
            <div className="flex items-center gap-2 mt-2 text-sm">
              <TrendingUp className="w-4 h-4" />
              <span>Tốt hơn 7 điểm so với tuần trước</span>
            </div>
          </div>
          <div className="flex flex-col items-end gap-3">
            <span className="px-3 py-1.5 rounded-full bg-white/20 text-sm">Trạng thái: Khỏe mạnh</span>
            <button
              onClick={() => go("chatbot")}
              className="px-4 py-2 rounded-xl bg-white text-sky-600 text-sm hover:bg-sky-50 transition-colors"
              style={{ fontWeight: 600 }}
            >
              Tư vấn ngay →
            </button>
          </div>
        </div>
        <div className="mt-4 h-2 rounded-full bg-white/20 overflow-hidden">
          <div className="h-full bg-white rounded-full" style={{ width: "82%" }} />
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon={<CalendarCheck className="w-5 h-5" />}
          label="Lịch hẹn sắp tới"
          value="2"
          sub="trong 30 ngày tới"
          tone="sky"
          onClick={() => go("booking")}
        />
        <StatCard
          icon={<MessageCircle className="w-5 h-5" />}
          label="Tư vấn AI tháng này"
          value="5"
          sub="lần trao đổi"
          tone="emerald"
          onClick={() => go("chatbot")}
        />
        <StatCard
          icon={<Heart className="w-5 h-5" />}
          label="Thành viên gia đình"
          value="4"
          sub="đang theo dõi"
          tone="rose"
          onClick={() => go("family")}
        />
        <StatCard
          icon={<Shield className="w-5 h-5" />}
          label="Không có cảnh báo"
          value="✓"
          sub="sức khỏe ổn định"
          tone="teal"
        />
      </div>

      {/* Charts + Appointments */}
      <div className="grid lg:grid-cols-3 gap-5">
        {/* Health trend */}
        <div className="lg:col-span-2 p-6 rounded-2xl bg-white border border-slate-200">
          <div className="flex items-center justify-between mb-4">
            <div>
              <div className="text-slate-800" style={{ fontWeight: 600 }}>Biểu đồ sức khỏe 7 ngày</div>
              <div className="text-sm text-slate-500">Chỉ số tổng hợp gia đình</div>
            </div>
            <span className="inline-flex items-center gap-1 text-sm text-emerald-600">
              <Activity className="w-4 h-4" /> Ổn định
            </span>
          </div>
          <div className="h-48">
            <MiniLineChart data={healthData} />
          </div>
        </div>

        {/* Upcoming appointments */}
        <div className="p-6 rounded-2xl bg-white border border-slate-200 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <div className="text-slate-800" style={{ fontWeight: 600 }}>Lịch hẹn sắp tới</div>
            <button onClick={() => go("booking")} className="text-sm text-sky-600 hover:underline">
              Đặt thêm
            </button>
          </div>
          <div className="space-y-3 flex-1">
            {upcomingAppts.map((a, i) => {
              const t = toneMap[a.tone];
              return (
                <div key={i} className={`p-4 rounded-xl ${t.bg}`}>
                  <div className={`text-xs ${t.text}`} style={{ fontWeight: 600 }}>
                    {a.date} · {a.time}
                  </div>
                  <div className="text-slate-800 text-sm mt-1" style={{ fontWeight: 500 }}>{a.type}</div>
                  <div className="text-xs text-slate-500 mt-0.5">{a.doctor}</div>
                </div>
              );
            })}
          </div>
          <button
            onClick={() => go("booking")}
            className="mt-4 w-full py-2.5 rounded-xl border border-slate-200 text-slate-600 text-sm hover:bg-slate-50 flex items-center justify-center gap-2"
          >
            Xem tất cả lịch hẹn <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Recent Chats + Medications */}
      <div className="grid lg:grid-cols-3 gap-5">
        {/* Recent AI consultations */}
        <div className="lg:col-span-2 p-6 rounded-2xl bg-white border border-slate-200">
          <div className="flex items-center justify-between mb-4">
            <div className="text-slate-800" style={{ fontWeight: 600 }}>Lịch sử tư vấn AI gần đây</div>
            <button onClick={() => go("result")} className="text-sm text-sky-600 hover:underline">
              Xem kết quả
            </button>
          </div>
          <div className="space-y-3">
            {recentChats.map((c, i) => {
              const t = toneMap[c.tone];
              return (
                <div
                  key={i}
                  className="flex items-center gap-4 p-3 rounded-xl hover:bg-slate-50 transition-colors cursor-pointer"
                  onClick={() => go("result")}
                >
                  <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${t.dot}`} />
                  <div className="flex-1 min-w-0">
                    <div className="text-slate-800 text-sm" style={{ fontWeight: 500 }}>{c.topic}</div>
                    <div className="text-xs text-slate-500 mt-0.5">{c.date}</div>
                  </div>
                  <span className={`px-2.5 py-1 rounded-full text-xs shrink-0 ${t.badge}`}>{c.result}</span>
                  <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                </div>
              );
            })}
          </div>
          <button
            onClick={() => go("chatbot")}
            className="mt-4 w-full py-3 rounded-xl bg-sky-50 text-sky-700 text-sm hover:bg-sky-100 transition-colors"
            style={{ fontWeight: 600 }}
          >
            + Bắt đầu tư vấn mới (miễn phí)
          </button>
        </div>

        {/* Medication reminders */}
        <div className="p-6 rounded-2xl bg-white border border-slate-200 flex flex-col">
          <div className="flex items-center gap-2 mb-4">
            <Pill className="w-5 h-5 text-orange-500" />
            <span className="text-slate-800" style={{ fontWeight: 600 }}>Nhắc uống thuốc hôm nay</span>
          </div>
          <div className="space-y-3 flex-1">
            {meds.map((m) => (
              <div
                key={m.name}
                className={`flex items-center gap-3 p-3 rounded-xl border transition-colors ${m.taken ? "bg-emerald-50 border-emerald-100" : "bg-orange-50 border-orange-100"}`}
              >
                <span className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${m.taken ? "bg-emerald-100 text-emerald-600" : "bg-orange-100 text-orange-600"}`}>
                  <Pill className="w-4 h-4" />
                </span>
                <div className="flex-1 min-w-0">
                  <div className="text-slate-800 text-sm" style={{ fontWeight: 500 }}>{m.name}</div>
                  <div className="text-xs text-slate-500">{m.member} · <Clock className="w-3 h-3 inline" /> {m.time}</div>
                </div>
                <div className="text-right">
                  <span className={`text-xs ${m.taken ? "text-emerald-600" : "text-orange-600"}`} style={{ fontWeight: 600 }}>
                    {m.taken ? "Đã uống" : "Chưa uống"}
                  </span>
                  <div className="text-xs text-slate-400 mt-0.5">còn {m.left}</div>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-4 p-4 rounded-xl bg-sky-50 border border-sky-100">
            <div className="flex items-center gap-2 text-sky-700">
              <Activity className="w-4 h-4" />
              <span className="text-sm" style={{ fontWeight: 600 }}>Lần khám định kỳ tiếp theo</span>
            </div>
            <div className="text-xs text-sky-600 mt-1">05/05/2026 · BS. Ngọc Anh</div>
            <div className="text-xs text-slate-500 mt-0.5">Còn 1 ngày nữa</div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Sub-components ────────────────────────────────────────────────────────────

function StatCard({
  icon, label, value, sub, tone, onClick,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  sub: string;
  tone: "sky" | "emerald" | "rose" | "teal";
  onClick?: () => void;
}) {
  const tones = {
    sky: "bg-sky-50 text-sky-600",
    emerald: "bg-emerald-50 text-emerald-600",
    rose: "bg-rose-50 text-rose-600",
    teal: "bg-teal-50 text-teal-600",
  };
  return (
    <div
      className={`p-5 rounded-2xl bg-white border border-slate-200 ${onClick ? "cursor-pointer hover:shadow-md" : ""} transition-shadow`}
      onClick={onClick}
    >
      <span className={`w-10 h-10 rounded-xl flex items-center justify-center ${tones[tone]}`}>{icon}</span>
      <div className="mt-3 text-slate-900" style={{ fontSize: "26px", fontWeight: 700 }}>{value}</div>
      <div className="text-sm text-slate-600" style={{ fontWeight: 500 }}>{label}</div>
      <div className="text-xs text-slate-400 mt-0.5">{sub}</div>
    </div>
  );
}