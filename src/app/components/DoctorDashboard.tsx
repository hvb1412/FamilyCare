import { useState, useEffect, useRef } from "react";
import {
  Bell, ArrowRight, Clock, CheckCircle2, Sparkles, AlertTriangle, ChevronRight,
  Play, User, Settings, LogOut, CalendarDays, MessageSquare,
  Siren, PhoneCall, Activity, FileHeart, ClipboardPlus, CalendarClock,
} from "lucide-react";
import { PatientQuickView, BookingModal, MessageModal, patients, type Patient } from "./DoctorPatients";

type Status = "waiting" | "in-progress" | "done";

const queue: { time: string; name: string; mrn: string; symptom: string; status: Status }[] = [
  { time: "07:45", name: "Vũ Hoàng Long",  mrn: "BA-2026-0140", symptom: "Khám sức khỏe định kỳ",                        status: "done" },
  { time: "08:00", name: "Đỗ Thu Hằng",    mrn: "BA-2026-0141", symptom: "Tái khám tăng huyết áp",                       status: "done" },
  { time: "08:30", name: "Trần Thị Hoa",   mrn: "BA-2026-0142", symptom: "Sốt nhẹ, ho khan, đau họng",                   status: "in-progress" },
  { time: "09:00", name: "Lê Quốc Bảo",    mrn: "BA-2026-0143", symptom: "Đau đầu thái dương, mệt mỏi",                  status: "waiting" },
  { time: "09:30", name: "Phạm Minh Tú",   mrn: "BA-2026-0144", symptom: "Đau bụng âm ỉ vùng thượng vị",                 status: "waiting" },
  { time: "10:00", name: "Mai Khánh Linh", mrn: "BA-2026-0139", symptom: "Tư vấn dinh dưỡng",                            status: "waiting" },
];

type Urgent = { time: string; name: string; mrn: string; reason: string; level: "critical" | "high"; note: string };
const urgentCases: Urgent[] = [
  { time: "Ngay",  name: "Trần Thị Hoa",  mrn: "BA-2026-0142", reason: "Sốt cao 39.2°C, khó thở",          level: "critical", note: "Triệu chứng nặng, cần ưu tiên ngay" },
  { time: "10:00", name: "Hoàng Anh Đức", mrn: "BA-2026-0138", reason: "Đường huyết cao 13.8 mmol/L",       level: "high",     note: "ĐTĐ type 2, nguy cơ biến chứng" },
  { time: "11:15", name: "Đỗ Quang Vinh", mrn: "BA-2026-0152", reason: "Đau ngực tái phát sau gắng sức",    level: "high",     note: "Tiền sử bệnh mạch vành" },
];

const toMin = (t: string) => {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + m;
};

export function DoctorDashboard({ go, onOpenRecords }: { go?: (k: string) => void; onOpenRecords?: (mrn: string) => void }) {
  const [viewing, setViewing] = useState<Patient | null>(null);
  const [booking, setBooking] = useState<Patient | null>(null);
  const [messaging, setMessaging] = useState<Patient | null>(null);
  const [toast, setToast] = useState("");
  const [notifOpen, setNotifOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) setNotifOpen(false);
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenuOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  const headerNotifs: { icon: React.ReactNode; title: string; desc: string; time: string; view: string }[] = [
    { icon: <AlertTriangle className="w-4 h-4 text-rose-600" />, title: "Cảnh báo AI nguy cơ cao",      desc: "BN. Trần Thị Hoa — sốt 39.2°C, khó thở",       time: "2 phút trước",  view: "doctor-dashboard" },
    { icon: <Sparkles className="w-4 h-4 text-violet-600" />,    title: "Tóm tắt AI hồ sơ chờ duyệt",   desc: "5 hồ sơ bệnh án cần bạn xác nhận",            time: "10 phút trước", view: "doctor-records" },
    { icon: <CalendarDays className="w-4 h-4 text-sky-600" />,   title: "Lịch khám mới",                desc: "Hoàng Anh Đức đặt lịch lúc 10:30",            time: "30 phút trước", view: "doctor-schedule" },
    { icon: <CalendarClock className="w-4 h-4 text-amber-600" />, title: "Yêu cầu đổi lịch làm việc",   desc: "Đổi ca trực thứ 6 — chờ bạn phản hồi",        time: "45 phút trước", view: "doctor-my-schedule" },
    { icon: <FileHeart className="w-4 h-4 text-fuchsia-600" />,  title: "Yêu cầu hội chẩn nội bộ",      desc: "BS. Trần Minh Hải mời hội chẩn ca tim mạch",   time: "1 giờ trước",   view: "doctor-consult" },
    { icon: <MessageSquare className="w-4 h-4 text-emerald-600" />, title: "Tin nhắn mới từ bệnh nhân", desc: "BN. Lê Quốc Bảo: \"Em cần tái khám không ạ?\"", time: "2 giờ trước",   view: "doctor-messages" },
  ];

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast((t) => (t === msg ? "" : t)), 2400);
  };

  const openByMrn = (mrn: string) => {
    const p = patients.find((x) => x.mrn === mrn);
    if (p) setViewing(p);
  };
  const total = queue.length;
  const done = queue.filter((q) => q.status === "done").length;
  const waiting = queue.filter((q) => q.status === "waiting").length;
  const pct = Math.round((done / total) * 100);

  // Non-done rows first (by time asc), done rows pushed to bottom (by time asc)
  const sortedQueue = [...queue].sort((a, b) => {
    const aDone = a.status === "done" ? 1 : 0;
    const bDone = b.status === "done" ? 1 : 0;
    if (aDone !== bDone) return aDone - bDone;
    return toMin(a.time) - toMin(b.time);
  });

  // Next patient = earliest in-progress, else earliest waiting
  const next =
    sortedQueue.find((q) => q.status === "in-progress") ??
    sortedQueue.find((q) => q.status === "waiting");

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-start flex-wrap gap-4">
        <div>
          <h2 className="text-slate-900" style={{ fontSize: "28px", fontWeight: 700 }}>
            Tổng quan
          </h2>
          <p className="text-slate-500 mt-1 text-sm">
            Xin chào, BS. Nguyễn Việt Anh — Thứ Sáu, 30/05/2026
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative" ref={notifRef}>
            <button
              onClick={() => { setNotifOpen((v) => !v); setMenuOpen(false); }}
              aria-label="Thông báo"
              className="relative w-10 h-10 rounded-full bg-white border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-50"
            >
              <Bell className="w-5 h-5" />
              <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 bg-red-500 text-white text-[10px] rounded-full flex items-center justify-center" style={{ fontWeight: 700 }}>{headerNotifs.length}</span>
            </button>
            {notifOpen && (
              <div className="absolute right-0 mt-2 w-80 rounded-2xl border border-slate-200 bg-white shadow-lg z-40 overflow-hidden">
                <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
                  <div className="text-slate-900" style={{ fontWeight: 600 }}>Thông báo</div>
                  <span className="text-xs text-slate-500">{headerNotifs.length} mới</span>
                </div>
                <ul className="max-h-80 overflow-y-auto">
                  {headerNotifs.map((n, i) => (
                    <li key={i}
                      onClick={() => { setNotifOpen(false); go?.(n.view); }}
                      className="px-4 py-3 hover:bg-slate-50 cursor-pointer border-b border-slate-50 last:border-0">
                      <div className="flex items-start gap-3">
                        <div className="w-8 h-8 rounded-lg bg-slate-50 flex items-center justify-center shrink-0">{n.icon}</div>
                        <div className="min-w-0 flex-1">
                          <div className="text-sm text-slate-900" style={{ fontWeight: 500 }}>{n.title}</div>
                          <div className="text-xs text-slate-600 truncate">{n.desc}</div>
                          <div className="text-xs text-slate-400 mt-0.5">{n.time}</div>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
                <button
                  onClick={() => { setNotifOpen(false); go?.("doctor-notifications"); }}
                  className="w-full px-4 py-3 text-sm text-sky-600 hover:bg-sky-50 border-t border-slate-100 flex items-center justify-center gap-1"
                  style={{ fontWeight: 500 }}
                >
                  Xem tất cả <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
          <div className="relative" ref={menuRef}>
            <button
              onClick={() => { setMenuOpen((v) => !v); setNotifOpen(false); }}
              aria-label="Tài khoản"
              className="w-9 h-9 rounded-full bg-gradient-to-br from-violet-500 to-indigo-600 text-white flex items-center justify-center hover:opacity-90 text-sm"
              style={{ fontWeight: 600 }}
            >
              VA
            </button>
            {menuOpen && (
              <div className="absolute right-0 mt-2 w-64 rounded-2xl border border-slate-200 bg-white shadow-lg z-40 overflow-hidden">
                <div className="px-4 py-3 border-b border-slate-100">
                  <div className="text-slate-900 text-sm" style={{ fontWeight: 600 }}>BS. Nguyễn Việt Anh</div>
                  <div className="text-xs text-slate-500">Bác sĩ gia đình</div>
                </div>
                <ul className="py-1">
                  <li>
                    <button
                      onClick={() => { setMenuOpen(false); go?.("doctor-profile"); }}
                      className="w-full px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50 flex items-center gap-2"
                    >
                      <User className="w-4 h-4 text-slate-500" /> Hồ sơ cá nhân
                    </button>
                  </li>
                  <li>
                    <button
                      onClick={() => { setMenuOpen(false); go?.("doctor-schedule"); }}
                      className="w-full px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50 flex items-center gap-2"
                    >
                      <CalendarDays className="w-4 h-4 text-slate-500" /> Lịch làm việc
                    </button>
                  </li>
                  <li>
                    <button
                      onClick={() => { setMenuOpen(false); showToast("Cài đặt đang được phát triển"); }}
                      className="w-full px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50 flex items-center gap-2"
                    >
                      <Settings className="w-4 h-4 text-slate-500" /> Cài đặt
                    </button>
                  </li>
                </ul>
                <div className="border-t border-slate-100">
                  <button
                    onClick={() => { setMenuOpen(false); showToast("Đã đăng xuất (demo)"); }}
                    className="w-full px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 flex items-center gap-2"
                  >
                    <LogOut className="w-4 h-4" /> Đăng xuất
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Hero gradient banner */}
      <div className="rounded-2xl p-6 bg-gradient-to-r from-violet-600 to-indigo-700 text-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-6">
          <div className="space-y-3 max-w-xl flex-1 min-w-[280px]">
            <div className="text-white/70 text-sm" style={{ fontWeight: 500 }}>Lịch trình hôm nay</div>
            <div style={{ fontSize: "24px", fontWeight: 700, lineHeight: 1.25 }}>
              Bạn có {total} ca khám, {urgentCases.length} ca khẩn cấp
            </div>
            <div className="h-2 rounded-full bg-white/25 overflow-hidden max-w-md">
              <div className="h-full bg-white rounded-full transition-all" style={{ width: `${pct}%` }} />
            </div>
            <div className="text-white/80 text-xs">Đã khám: {done}/{total} ca · Còn lại: {waiting} ca</div>
          </div>
          <div className="flex flex-col items-end gap-2">
            <button
              onClick={() => go?.("doctor-records")}
              className="px-5 py-3 rounded-lg bg-white text-violet-700 hover:bg-violet-50 transition-colors flex items-center gap-2 shadow-sm"
              style={{ fontWeight: 600 }}
            >
              {next ? (
                <>
                  <Play className="w-4 h-4 fill-violet-700" />
                  <span>Bắt đầu ca tiếp theo: {next.name}</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              ) : (
                <>Đã hoàn tất các ca khám hôm nay <CheckCircle2 className="w-4 h-4" /></>
              )}
            </button>
            {next && (
              <span className="px-2.5 py-1 rounded-full bg-white/15 text-white text-xs tabular-nums" style={{ fontWeight: 500 }}>
                {next.time} · {next.mrn}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard tone="sky"     icon={<Clock className="w-5 h-5" />}        label="Bệnh nhân đang chờ" value={String(waiting)} sub="Cập nhật realtime" />
        <StatCard tone="emerald" icon={<CheckCircle2 className="w-5 h-5" />} label="Đã khám xong"        value={String(done)}    sub="Trong hôm nay" />
        <StatCard tone="violet"  icon={<Sparkles className="w-5 h-5" />}     label="Tóm tắt AI cần duyệt" value="5"              sub="Chờ xác nhận" />
        <StatCard tone="red" emphasis icon={<AlertTriangle className="w-5 h-5" />} label="Ca khẩn cấp"        value={String(urgentCases.length)} sub="Cần xử lý ngay" />
      </div>

      {/* Today's queue + Urgent panel */}
      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
            <div>
              <h3 className="text-slate-900" style={{ fontSize: "16px", fontWeight: 600 }}>
                Danh sách bệnh nhân hôm nay
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">Sắp xếp theo mức ưu tiên · {waiting} đang chờ</p>
            </div>
            <button
              onClick={() => go?.("doctor-schedule")}
              className="text-sm text-violet-600 hover:text-violet-700 flex items-center gap-1"
            >
              Xem tất cả <ChevronRight className="w-4 h-4" />
            </button>
          </div>
          <div>
            <table className="w-full text-sm table-fixed">
              <thead>
                <tr className="text-left text-xs text-slate-500 bg-slate-50/60 border-b border-slate-100">
                  <th className="px-3 py-2.5 w-14" style={{ fontWeight: 500 }}>Giờ</th>
                  <th className="px-3 py-2.5 w-[28%]" style={{ fontWeight: 500 }}>Bệnh nhân</th>
                  <th className="px-3 py-2.5" style={{ fontWeight: 500 }}>Triệu chứng AI</th>
                  <th className="px-3 py-2.5 w-[112px]" style={{ fontWeight: 500 }}>Trạng thái</th>
                  <th className="px-3 py-2.5 w-[110px] text-right" style={{ fontWeight: 500 }}>Hành động</th>
                </tr>
              </thead>
              <tbody>
                {sortedQueue.map((q) => {
                  const isDone = q.status === "done";
                  const isProgress = q.status === "in-progress";
                  const isUrgent = urgentCases.some((u) => u.mrn === q.mrn) && !isDone;
                  const rowCls = isUrgent
                    ? "bg-red-50/40 border-l-4 border-red-500"
                    : isProgress
                    ? "bg-sky-50 border-l-4 border-sky-500"
                    : isDone
                    ? "opacity-60"
                    : "border-l-4 border-transparent";
                  return (
                    <tr
                      key={q.mrn}
                      onClick={() => openByMrn(q.mrn)}
                      className={`group cursor-pointer border-b border-slate-100 last:border-0 transition-colors hover:bg-slate-50/80 ${rowCls}`}
                    >
                      <td className="px-3 py-3 tabular-nums text-slate-700" style={{ fontWeight: 500 }}>{q.time}</td>
                      <td className="px-3 py-3">
                        <div className="text-slate-900 truncate" style={{ fontWeight: 500 }}>{q.name}</div>
                        <div className="text-[11px] text-slate-500 tabular-nums truncate">{q.mrn}</div>
                      </td>
                      <td className="px-3 py-3 text-slate-600 truncate">{q.symptom}</td>
                      <td className="px-3 py-3"><StatusBadge status={q.status} /></td>
                      <td className="px-3 py-3">
                        <div className="flex items-center justify-end gap-1">
                          {isDone ? (
                            <span className="text-xs text-slate-400">—</span>
                          ) : isProgress ? (
                            <button
                              onClick={(e) => { e.stopPropagation(); go?.("doctor-records"); }}
                              className="px-2.5 h-7 rounded-lg bg-violet-600 hover:bg-violet-700 text-white text-xs"
                              style={{ fontWeight: 600 }}
                            >
                              Kê đơn
                            </button>
                          ) : (
                            <button
                              onClick={(e) => { e.stopPropagation(); go?.("doctor-records"); }}
                              className="px-2.5 h-7 rounded-lg bg-violet-600 hover:bg-violet-700 text-white text-xs flex items-center gap-1"
                              style={{ fontWeight: 600 }}
                            >
                              <Play className="w-3 h-3" /> Gọi vào
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        <UrgentPanel cases={urgentCases} onOpenPatient={(mrn) => onOpenRecords ? onOpenRecords(mrn) : openByMrn(mrn)} onMessage={() => go?.("doctor-messages")} />
      </div>

      {viewing && (
        <PatientQuickView
          p={viewing}
          onClose={() => setViewing(null)}
          onBook={() => { setBooking(viewing); setViewing(null); }}
          onMessage={() => { setMessaging(viewing); setViewing(null); }}
        />
      )}
      {booking && (
        <BookingModal
          p={booking}
          onClose={() => setBooking(null)}
          onConfirm={(date, time) => { showToast(`Đã đặt lịch cho ${booking.name} lúc ${time} ngày ${date}`); setBooking(null); }}
        />
      )}
      {messaging && (
        <MessageModal
          p={messaging}
          onClose={() => setMessaging(null)}
          onSend={() => {}}
        />
      )}

      {toast && (
        <div className="fixed bottom-6 right-6 z-50 px-4 py-3 rounded-xl bg-slate-900 text-white text-sm shadow-lg flex items-center gap-2 animate-in fade-in slide-in-from-bottom-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" /> {toast}
        </div>
      )}
    </div>
  );
}

function StatCard({
  tone, icon, label, value, sub, emphasis,
}: {
  tone: "sky" | "emerald" | "violet" | "red";
  icon: React.ReactNode; label: string; value: string; sub: string;
  emphasis?: boolean;
}) {
  const iconBg = {
    sky:     "bg-sky-50 text-sky-600",
    emerald: "bg-emerald-50 text-emerald-600",
    violet:  "bg-violet-50 text-violet-600",
    red:     emphasis ? "bg-red-600 text-white shadow-sm" : "bg-red-50 text-red-600",
  } as const;
  const cardCls = emphasis && tone === "red"
    ? "bg-red-50/60 border-red-200 ring-1 ring-red-100"
    : "bg-white border-slate-200";
  return (
    <div className={`${cardCls} rounded-2xl border p-5 shadow-sm transition-colors`}>
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${iconBg[tone]}`}>
        {icon}
      </div>
      <div className={`mt-4 ${emphasis && tone === "red" ? "text-red-700" : "text-slate-900"}`} style={{ fontSize: "26px", fontWeight: 700 }}>{value}</div>
      <div className={`text-sm mt-1 ${emphasis && tone === "red" ? "text-red-700" : "text-slate-700"}`} style={{ fontWeight: 500 }}>{label}</div>
      <div className={`text-xs mt-0.5 ${emphasis && tone === "red" ? "text-red-500" : "text-slate-500"}`}>{sub}</div>
    </div>
  );
}

function StatusBadge({ status }: { status: Status }) {
  const map = {
    waiting:       { label: "Đang chờ", cls: "bg-amber-50 text-amber-700 border-amber-200", dot: "bg-amber-500" },
    "in-progress": { label: "Đang khám", cls: "bg-sky-50 text-sky-700 border-sky-200", dot: "bg-sky-500 animate-pulse" },
    done:          { label: "Đã xong",  cls: "bg-emerald-50 text-emerald-700 border-emerald-200", dot: "bg-emerald-500" },
  } as const;
  const m = map[status];
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-xs ${m.cls}`} style={{ fontWeight: 500 }}>
      <span className={`w-1.5 h-1.5 rounded-full ${m.dot}`} />
      {m.label}
    </span>
  );
}

/* ----------------------- UrgentPanel ----------------------- */
function UrgentPanel({ cases, onOpenPatient, onMessage }: { cases: Urgent[]; onOpenPatient: (mrn: string) => void; onMessage: () => void }) {
  return (
    <div className="bg-gradient-to-br from-red-50 via-white to-white rounded-2xl border-2 border-red-200 shadow-sm overflow-hidden">
      <div className="px-5 py-4 border-b border-red-100 flex items-center justify-between bg-red-50/40">
        <div className="flex items-center gap-2">
          <span className="w-9 h-9 rounded-xl bg-red-600 text-white flex items-center justify-center shadow-sm">
            <Siren className="w-4 h-4" />
          </span>
          <div>
            <h3 className="text-red-900" style={{ fontSize: "16px", fontWeight: 700 }}>Lịch khám khẩn cấp</h3>
            <p className="text-[11px] text-red-600/80">{cases.length} ca cần ưu tiên</p>
          </div>
        </div>
        <span className="text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full bg-red-600 text-white animate-pulse" style={{ fontWeight: 700 }}>
          Ưu tiên
        </span>
      </div>
      <ul className="p-3 space-y-2">
        {cases.map((c) => {
          const critical = c.level === "critical";
          return (
            <li
              key={c.mrn}
              className={`rounded-xl border p-3 transition-all ${critical ? "border-red-300 bg-red-50/60 ring-1 ring-red-200" : "border-red-100 bg-white hover:border-red-200"}`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className={`text-xs px-1.5 py-0.5 rounded-md ${critical ? "bg-red-600 text-white" : "bg-red-100 text-red-700"}`} style={{ fontWeight: 700 }}>
                      {c.time}
                    </span>
                    <span className="text-slate-900 truncate" style={{ fontWeight: 600 }}>{c.name}</span>
                  </div>
                  <div className="text-sm text-red-800 mt-1 flex items-start gap-1">
                    <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                    <span>{c.reason}</span>
                  </div>
                  <div className="text-xs text-slate-500 mt-1">{c.note}</div>
                </div>
              </div>
              <div className="mt-2 flex items-center gap-1.5">
                <button
                  onClick={() => onOpenPatient(c.mrn)}
                  className="flex-1 px-2.5 h-8 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs flex items-center justify-center gap-1 shadow-sm"
                  style={{ fontWeight: 600 }}
                >
                  <Activity className="w-3.5 h-3.5" /> Xử lý ngay
                </button>
                <button
                  onClick={onMessage}
                  className="w-8 h-8 rounded-lg border border-red-200 bg-white hover:bg-red-50 text-red-600 flex items-center justify-center"
                  title="Nhắn tin"
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                </button>
                <button
                  className="w-8 h-8 rounded-lg border border-red-200 bg-white hover:bg-red-50 text-red-600 flex items-center justify-center"
                  title="Gọi điện"
                >
                  <PhoneCall className="w-3.5 h-3.5" />
                </button>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

