import {
  CalendarCheck, Briefcase, MessageSquare, Heart, Star, ChevronRight,
  CalendarDays, Sparkles, Clock, Award, ArrowRight,
} from "lucide-react";
import type { ConsultAppt } from "../App";
import { experts, formatVND } from "../data/consult";

export function ConsultDashboard({ go, appts }: { go: (k: any) => void; appts: ConsultAppt[] }) {
  const upcoming = appts.filter((a) => a.status === "upcoming");
  const completed = appts.filter((a) => a.status === "completed");
  const nextAppt = upcoming[0];

  const stats = [
    { icon: <CalendarCheck className="w-5 h-5" />, label: "Phiên đã tư vấn", value: String(completed.length), sub: "Tổng số trọn đời",  tone: "emerald" as const },
    { icon: <Clock className="w-5 h-5" />,         label: "Sắp tới",          value: String(upcoming.length),  sub: nextAppt ? `Gần nhất ${nextAppt.date}` : "Chưa có lịch", tone: "teal" as const },
    { icon: <Heart className="w-5 h-5" />,         label: "Chuyên gia yêu thích", value: "3", sub: "Đang theo dõi",    tone: "amber" as const },
    { icon: <Star className="w-5 h-5" />,          label: "Điểm hài lòng",    value: "4.8", sub: "Trung bình của bạn", tone: "violet" as const },
  ];

  const suggested = experts.slice(0, 3);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-slate-900" style={{ fontSize: "28px", fontWeight: 700 }}>
          Tổng quan tư vấn
        </h2>
        <p className="text-slate-500 mt-1">
          Chào bạn, sẵn sàng kết nối với chuyên gia phù hợp ngay hôm nay.
        </p>
      </div>

      {/* Hero banner */}
      <div className="rounded-2xl p-6 bg-gradient-to-r from-sky-500 to-emerald-500 text-white shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-2 max-w-xl">
          <div className="text-white/80 text-sm">Phiên tư vấn sắp tới</div>
          {nextAppt ? (
            <>
              <div style={{ fontSize: "22px", fontWeight: 700 }}>{nextAppt.title}</div>
              <div className="text-white/80 text-sm">
                {nextAppt.expert} · {nextAppt.weekday}, {nextAppt.date} · {nextAppt.time} · {nextAppt.mode === "online" ? "Online" : "Tại phòng khám"}
              </div>
            </>
          ) : (
            <>
              <div style={{ fontSize: "22px", fontWeight: 700 }}>Bạn chưa có phiên tư vấn nào</div>
              <div className="text-white/80 text-sm">Khám phá hơn 6 lĩnh vực tư vấn cùng chuyên gia hàng đầu.</div>
            </>
          )}
        </div>
        <button
          onClick={() => go(nextAppt ? "consult-appointments" : "consult-booking")}
          className="px-5 py-3 rounded-xl bg-white text-emerald-700 hover:bg-emerald-50 transition-colors flex items-center gap-2 shadow-sm"
          style={{ fontWeight: 600 }}
        >
          {nextAppt ? "Vào phòng tư vấn" : "Khám phá dịch vụ"}
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* Stat cards */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s) => (
          <StatCard key={s.label} {...s} />
        ))}
      </div>

      {/* Quick actions */}
      <div className="grid sm:grid-cols-3 gap-4">
        <QuickAction
          icon={<CalendarCheck className="w-5 h-5" />}
          label="Đặt lịch tư vấn"
          desc="Chọn ngày giờ phù hợp với bạn"
          onClick={() => go("consult-booking")}
          tone="emerald"
        />
        <QuickAction
          icon={<Briefcase className="w-5 h-5" />}
          label="Xem dịch vụ"
          desc="Khám phá 6+ lĩnh vực chuyên môn"
          onClick={() => go("consult-booking")}
          tone="teal"
        />
        <QuickAction
          icon={<MessageSquare className="w-5 h-5" />}
          label="Chat chuyên gia"
          desc="Hỏi đáp nhanh trong ngày"
          onClick={() => go("expert-chat")}
          tone="cyan"
        />
      </div>

      {/* Upcoming + Suggestions */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Upcoming sessions */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 shadow-sm">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <CalendarDays className="w-4 h-4 text-emerald-600" />
              <h3 className="text-slate-900" style={{ fontSize: "16px", fontWeight: 600 }}>Phiên sắp tới</h3>
              <span className="text-xs text-slate-400">{upcoming.length}</span>
            </div>
            <button onClick={() => go("consult-appointments")} className="text-sm text-emerald-600 hover:text-emerald-700 flex items-center gap-1">
              Xem tất cả <ChevronRight className="w-4 h-4" />
            </button>
          </div>
          <div className="p-4">
            {upcoming.length === 0 ? (
              <div className="px-6 py-12 text-center">
                <div className="w-14 h-14 mx-auto rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-3">
                  <CalendarDays className="w-6 h-6" />
                </div>
                <div className="text-slate-900" style={{ fontWeight: 600 }}>Chưa có phiên nào sắp tới</div>
                <p className="text-sm text-slate-500 mt-1">Chọn dịch vụ phù hợp và đặt lịch ngay với chuyên gia.</p>
                <button
                  onClick={() => go("consult-booking")}
                  className="mt-4 px-4 h-10 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm inline-flex items-center gap-2"
                  style={{ fontWeight: 600 }}
                >
                  <CalendarCheck className="w-4 h-4" /> Đặt lịch tư vấn
                </button>
              </div>
            ) : (
              <ul className="space-y-2">
                {upcoming.slice(0, 4).map((a) => (
                  <li key={a.id} className="rounded-xl border border-slate-100 hover:border-emerald-200 hover:bg-emerald-50/30 p-3 flex items-center gap-3 transition-colors">
                    <div className="w-12 h-12 rounded-xl bg-emerald-100 text-emerald-700 flex flex-col items-center justify-center shrink-0">
                      <span className="text-[10px] uppercase tracking-wider">{a.date.slice(3, 5)}/{a.date.slice(0, 2)}</span>
                      <span style={{ fontWeight: 700, fontSize: "13px" }}>{a.time}</span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-slate-900 truncate" style={{ fontWeight: 600 }}>{a.title}</div>
                      <div className="text-xs text-slate-500 truncate">{a.expert} · {a.field} · {a.mode === "online" ? "Online" : "Trực tiếp"} · {a.duration} phút</div>
                    </div>
                    <span className="hidden sm:inline-flex text-xs px-2 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200" style={{ fontWeight: 500 }}>
                      Sắp tới
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* Suggested experts */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-500" />
            <h3 className="text-slate-900" style={{ fontSize: "16px", fontWeight: 600 }}>Gợi ý chuyên gia</h3>
          </div>
          <ul className="p-3 space-y-2">
            {suggested.map((e) => (
              <li key={e.id} className="rounded-xl border border-slate-100 hover:border-emerald-200 p-3 flex items-start gap-3">
                <div className="relative shrink-0">
                  <div className="w-11 h-11 rounded-full bg-gradient-to-br from-sky-400 to-emerald-400 text-white flex items-center justify-center text-xs" style={{ fontWeight: 700 }}>
                    {e.name.split(" ").slice(-2).map((s) => s[0]).join("")}
                  </div>
                  {e.online && <span className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-emerald-500 border-2 border-white" />}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm text-slate-900 truncate" style={{ fontWeight: 600 }}>{e.name}</div>
                  <div className="text-xs text-slate-500 truncate">{e.title}</div>
                  <div className="mt-1 flex items-center gap-2 text-xs">
                    <span className="inline-flex items-center gap-0.5 text-amber-600">
                      <Star className="w-3 h-3 fill-amber-500 text-amber-500" /> {e.rating}
                    </span>
                    <span className="text-slate-400">·</span>
                    <span className="text-slate-500">{formatVND(e.pricePerSession)}</span>
                  </div>
                </div>
                <button
                  onClick={() => go("consult-booking")}
                  className="px-2.5 h-8 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs shrink-0"
                  style={{ fontWeight: 600 }}
                >
                  Đặt
                </button>
              </li>
            ))}
          </ul>
          <div className="px-3 pb-3">
            <button
              onClick={() => go("consult-booking")}
              className="w-full px-3 h-9 rounded-xl border border-dashed border-emerald-300 text-emerald-700 hover:bg-emerald-50 text-xs flex items-center justify-center gap-1.5"
              style={{ fontWeight: 500 }}
            >
              <Award className="w-3.5 h-3.5" /> Xem tất cả chuyên gia
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ icon, label, value, sub, tone }: {
  icon: React.ReactNode; label: string; value: string; sub: string;
  tone: "emerald" | "teal" | "amber" | "violet";
}) {
  const bg = {
    emerald: "bg-emerald-50 text-emerald-600",
    teal:    "bg-teal-50 text-teal-600",
    amber:   "bg-amber-50 text-amber-600",
    violet:  "bg-violet-50 text-violet-600",
  }[tone];
  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${bg}`}>{icon}</div>
      <div className="mt-4 text-slate-900" style={{ fontSize: "26px", fontWeight: 700 }}>{value}</div>
      <div className="text-sm text-slate-700 mt-1" style={{ fontWeight: 500 }}>{label}</div>
      <div className="text-xs text-slate-500 mt-0.5">{sub}</div>
    </div>
  );
}

function QuickAction({ icon, label, desc, onClick, tone }: {
  icon: React.ReactNode; label: string; desc: string; onClick: () => void;
  tone: "emerald" | "teal" | "cyan";
}) {
  const bg = {
    emerald: "from-emerald-500 to-emerald-600",
    teal:    "from-teal-500 to-teal-600",
    cyan:    "from-sky-500 to-sky-600",
  }[tone];
  return (
    <button
      onClick={onClick}
      className="text-left bg-white rounded-2xl border border-slate-200 p-5 shadow-sm hover:border-emerald-300 hover:shadow-md transition-all group"
    >
      <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${bg} text-white flex items-center justify-center shadow-sm`}>
        {icon}
      </div>
      <div className="mt-3 text-slate-900 flex items-center gap-1" style={{ fontWeight: 600 }}>
        {label}
        <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-emerald-600 transition-colors" />
      </div>
      <div className="text-xs text-slate-500 mt-1">{desc}</div>
    </button>
  );
}
