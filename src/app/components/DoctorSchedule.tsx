import { useState, useMemo } from "react";
import {
  ChevronLeft, ChevronRight, Clock, MapPin,
  Play, FileText, CalendarClock, X, Activity, Sparkles, Phone,
  CheckCircle2, XCircle, User, Coffee, Check,
  Stethoscope, Plus, AlertTriangle,
} from "lucide-react";

type ApptStatus = "waiting" | "in-progress" | "done" | "cancelled";
type ApptKind = "normal" | "followup" | "urgent";

type Appt = {
  id: string;
  date: string;        // "YYYY-MM-DD"
  start: string;       // "HH:mm"
  end: string;
  patient: string;
  age: number;
  gender: "Nam" | "Nữ";
  reason: string;
  room: string;
  status: ApptStatus;
  kind: ApptKind;
  specialty: string;
  doctor: string;
  tags: string[];
  aiSummary?: string;
  vitals?: string;
  history?: string;
  phone?: string;
};

const TODAY = "2026-05-05";

const seedAppts: Appt[] = [
  // Today (2026-05-05)
  { id: "a0", date: TODAY, start: "07:45", end: "08:00", patient: "Vũ Hoàng Long", age: 36, gender: "Nam", reason: "Khám sức khỏe định kỳ", room: "P.201", status: "done",        kind: "normal",   specialty: "Nội tổng quát", doctor: "BS. Nguyễn Việt Anh", tags: ["Định kỳ"],
    vitals: "HA 122/78 · Nhịp 74", history: "Khám định kỳ hàng năm" },
  { id: "a1", date: TODAY, start: "08:00", end: "08:30", patient: "Đỗ Thu Hằng",   age: 60, gender: "Nữ",  reason: "Tái khám tăng huyết áp", room: "P.201", status: "done",        kind: "followup", specialty: "Tim mạch",      doctor: "BS. Nguyễn Việt Anh", tags: ["Tái khám"],
    vitals: "HA 138/86 · Nhịp 78", history: "Đang điều trị THA 2 năm" },
  { id: "a2", date: TODAY, start: "08:30", end: "09:00", patient: "Trần Thị Hoa",  age: 34, gender: "Nữ",  reason: "Sốt cao 39.2°C, khó thở", room: "P.201", status: "in-progress", kind: "urgent",   specialty: "Nội tổng quát", doctor: "BS. Nguyễn Việt Anh", tags: ["Khẩn cấp", "AI đã tóm tắt"],
    aiSummary: "Sốt cao kéo dài 2 ngày, khó thở, SpO₂ giảm. Cần loại trừ viêm phổi.",
    vitals: "HA 118/76 · Nhịp 102 · SpO₂ 94%", history: "Không tiền sử mạn tính", phone: "0912 345 678" },
  { id: "a3", date: TODAY, start: "09:00", end: "09:30", patient: "Lê Quốc Bảo",   age: 41, gender: "Nam", reason: "Đau đầu thái dương, mệt mỏi", room: "P.201", status: "waiting",  kind: "followup", specialty: "Thần kinh",     doctor: "BS. Nguyễn Việt Anh", tags: ["Tái khám", "AI đã tóm tắt"],
    aiSummary: "Đau đầu vùng thái dương 3 ngày, kèm mất ngủ.",
    vitals: "HA 132/84 · Nhịp 88", history: "Đau đầu mạn tính" },
  { id: "a4", date: TODAY, start: "09:30", end: "10:00", patient: "Phạm Minh Tú",  age: 28, gender: "Nam", reason: "Đau bụng âm ỉ vùng thượng vị", room: "P.201", status: "waiting", kind: "normal",  specialty: "Tiêu hóa",      doctor: "BS. Nguyễn Việt Anh", tags: ["Bệnh nhân mới", "AI đã tóm tắt"],
    aiSummary: "Đau bụng thượng vị sau ăn 1 tuần.", vitals: "HA 120/78 · Nhịp 80", history: "Lần đầu khám", phone: "0987 654 321" },
  { id: "a5", date: TODAY, start: "10:00", end: "10:30", patient: "Mai Khánh Linh", age: 24, gender: "Nữ", reason: "Tư vấn dinh dưỡng",  room: "P.201", status: "waiting",     kind: "normal",   specialty: "Dinh dưỡng",    doctor: "BS. Lê Thu Hằng",     tags: ["Bệnh nhân mới"], history: "Lần đầu khám" },
  { id: "a6", date: TODAY, start: "10:30", end: "11:00", patient: "Hoàng Anh Đức",  age: 58, gender: "Nam", reason: "Tái khám tiểu đường", room: "P.201", status: "waiting",     kind: "followup", specialty: "Nội tiết",      doctor: "BS. Nguyễn Việt Anh", tags: ["Tái khám"], vitals: "Đường huyết 9.6 mmol/L", history: "ĐTĐ type 2, 5 năm" },
  { id: "a7", date: TODAY, start: "13:30", end: "14:00", patient: "Bùi Thanh Mai",  age: 36, gender: "Nữ",  reason: "Khám tổng quát",     room: "P.201", status: "cancelled",   kind: "normal",   specialty: "Nội tổng quát", doctor: "BS. Nguyễn Việt Anh", tags: [] },
  { id: "a8", date: TODAY, start: "14:00", end: "14:30", patient: "Nguyễn Văn An",  age: 52, gender: "Nam", reason: "Dị ứng da, phát ban", room: "P.201", status: "waiting",     kind: "normal",   specialty: "Da liễu",       doctor: "BS. Phạm Đức Long",   tags: ["AI đã tóm tắt"],
    aiSummary: "Phát ban lan rộng sau ăn hải sản.", history: "Tiền sử dị ứng" },
  { id: "a9", date: TODAY, start: "15:00", end: "15:30", patient: "Đỗ Quang Vinh", age: 64, gender: "Nam", reason: "Đau ngực tái phát",    room: "P.201", status: "waiting",     kind: "urgent",   specialty: "Tim mạch",      doctor: "BS. Nguyễn Việt Anh", tags: ["Khẩn cấp"], history: "Bệnh mạch vành" },

  // Other days for week/month
  { id: "b1", date: "2026-05-04", start: "08:00", end: "08:30", patient: "Lê Quốc Anh", age: 12, gender: "Nam", reason: "Viêm phế quản", room: "P.201", status: "done", kind: "normal", specialty: "Nhi khoa", doctor: "BS. Lê Thu Hằng", tags: [] },
  { id: "b2", date: "2026-05-04", start: "10:00", end: "10:30", patient: "Lê Thị Mai",  age: 39, gender: "Nữ",  reason: "Khám sức khỏe định kỳ", room: "P.201", status: "done", kind: "normal", specialty: "Nội tổng quát", doctor: "BS. Nguyễn Việt Anh", tags: [] },
  { id: "b3", date: "2026-05-06", start: "09:00", end: "09:30", patient: "Trần Mạnh Hùng", age: 47, gender: "Nam", reason: "Tái khám tim mạch",   room: "P.201", status: "waiting", kind: "followup", specialty: "Tim mạch", doctor: "BS. Nguyễn Việt Anh", tags: ["Tái khám"] },
  { id: "b4", date: "2026-05-06", start: "14:30", end: "15:00", patient: "Nguyễn Thị Lan", age: 29, gender: "Nữ", reason: "Đau bụng âm ỉ tái phát",    room: "P.201", status: "waiting", kind: "normal",   specialty: "Tiêu hóa", doctor: "BS. Trần Minh Hải",   tags: [] },
  { id: "b5", date: "2026-05-07", start: "08:30", end: "09:00", patient: "Phạm Hoài Nam",  age: 33, gender: "Nam", reason: "Khám tổng quát",     room: "P.201", status: "waiting", kind: "normal",   specialty: "Nội tổng quát", doctor: "BS. Nguyễn Việt Anh", tags: [] },
  { id: "b6", date: "2026-05-08", start: "10:00", end: "10:30", patient: "Vũ Thị Tâm",     age: 56, gender: "Nữ", reason: "Tái khám tiểu đường",  room: "P.201", status: "waiting", kind: "followup", specialty: "Nội tiết", doctor: "BS. Nguyễn Việt Anh", tags: ["Tái khám"] },
  { id: "b7", date: "2026-05-09", start: "09:30", end: "10:00", patient: "Trịnh Văn Phúc", age: 50, gender: "Nam", reason: "Khám da liễu",       room: "P.201", status: "waiting", kind: "normal",   specialty: "Da liễu",  doctor: "BS. Phạm Đức Long",   tags: [] },
  { id: "b8", date: "2026-05-11", start: "08:00", end: "08:30", patient: "Lê Quỳnh Anh",   age: 26, gender: "Nữ", reason: "Tư vấn dinh dưỡng",   room: "P.201", status: "waiting", kind: "normal",   specialty: "Dinh dưỡng", doctor: "BS. Lê Thu Hằng",   tags: [] },
];

const DOCTORS = ["Tất cả", "BS. Nguyễn Việt Anh", "BS. Trần Minh Hải", "BS. Lê Thu Hằng", "BS. Phạm Đức Long"];
const SPECIALTIES = ["Tất cả", "Nội tổng quát", "Tim mạch", "Tiêu hóa", "Thần kinh", "Nội tiết", "Da liễu", "Nhi khoa", "Dinh dưỡng"];

const NOW_MIN = 9 * 60 + 15;
const DAY_START = 7 * 60 + 30;
const DAY_END = 17 * 60;

const toMin = (t: string) => { const [h, m] = t.split(":").map(Number); return h * 60 + m; };
const minToHHMM = (m: number) => `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;

const WEEK_DAYS = [
  { iso: "2026-05-04", wd: "T2", date: 4 },
  { iso: "2026-05-05", wd: "T3", date: 5, today: true },
  { iso: "2026-05-06", wd: "T4", date: 6 },
  { iso: "2026-05-07", wd: "T5", date: 7 },
  { iso: "2026-05-08", wd: "T6", date: 8 },
  { iso: "2026-05-09", wd: "T7", date: 9 },
  { iso: "2026-05-10", wd: "CN", date: 10 },
];

const MONTH_DAYS = (() => {
  // May 2026: 1 = Friday. Pad with prev/next month for 6x7 grid.
  const days: { iso: string | null; date: number; muted: boolean; today?: boolean }[] = [];
  const startWeekday = 4; // Mon=0 .. May 1 2026 = Fri => 4
  for (let i = 0; i < startWeekday; i++) days.push({ iso: null, date: 27 + i, muted: true });
  for (let d = 1; d <= 31; d++) days.push({ iso: `2026-05-${String(d).padStart(2, "0")}`, date: d, muted: false, today: d === 5 });
  while (days.length < 42) days.push({ iso: null, date: days.length - startWeekday - 30, muted: true });
  return days;
})();

type ViewMode = "day" | "week" | "month";

export function DoctorSchedule({ go }: { go?: (k: string) => void }) {
  const [mode, setMode] = useState<ViewMode>("day");
  const [selectedDate, setSelectedDate] = useState(TODAY);
  const [appts, setAppts] = useState<Appt[]>(seedAppts);
  const [drawer, setDrawer] = useState<Appt | null>(null);
  const [rescheduling, setRescheduling] = useState<Appt | null>(null);
  const [creating, setCreating] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => { setToast(msg); setTimeout(() => setToast((t) => (t === msg ? null : t)), 2400); };

  const visible = appts;

  const dayAppts = useMemo(() => visible.filter((a) => a.date === selectedDate).sort((a, b) => toMin(a.start) - toMin(b.start)), [visible, selectedDate]);

  const counts = useMemo(() => ({
    total: dayAppts.length,
    done: dayAppts.filter((a) => a.status === "done").length,
    waiting: dayAppts.filter((a) => a.status === "waiting").length,
    inProgress: dayAppts.filter((a) => a.status === "in-progress").length,
    urgent: dayAppts.filter((a) => a.kind === "urgent").length,
  }), [dayAppts]);

  const handleStart = (appt: Appt) => {
    setAppts((arr) => arr.map((a) =>
      a.id === appt.id ? { ...a, status: "in-progress" } :
      a.status === "in-progress" ? { ...a, status: "done" } : a
    ));
    setDrawer(null);
    showToast(`Bắt đầu ca khám: ${appt.patient}`);
    go?.("doctor-records");
  };

  const handleReschedule = (appt: Appt) => { setDrawer(null); setRescheduling(appt); };

  const applyReschedule = (id: string, date: string, start: string, end: string, dateLabel: string) => {
    setAppts((arr) => arr.map((a) => (a.id === id ? { ...a, date, start, end } : a)));
    setRescheduling(null);
    showToast(`Đã đổi lịch sang ${dateLabel} · ${start}`);
  };

  const moveDay = (delta: number) => {
    const idx = WEEK_DAYS.findIndex((d) => d.iso === selectedDate);
    if (idx < 0) return;
    const next = WEEK_DAYS[Math.max(0, Math.min(WEEK_DAYS.length - 1, idx + delta))];
    setSelectedDate(next.iso);
  };

  const dayLabel = useMemo(() => {
    const d = WEEK_DAYS.find((x) => x.iso === selectedDate);
    if (d) return `${d.wd === "CN" ? "Chủ nhật" : "Thứ " + ({T2:"Hai",T3:"Ba",T4:"Tư",T5:"Năm",T6:"Sáu",T7:"Bảy"} as Record<string,string>)[d.wd]} ${String(d.date).padStart(2,"0")}/05/2026`;
    return selectedDate;
  }, [selectedDate]);

  const periodLabel = useMemo(() => {
    if (mode === "day") return dayLabel;
    if (mode === "week") {
      const first = WEEK_DAYS[0];
      const last = WEEK_DAYS[WEEK_DAYS.length - 1];
      return `${String(first.date).padStart(2, "0")}/05 – ${String(last.date).padStart(2, "0")}/05/2026`;
    }
    return "Tháng 5/2026";
  }, [mode, dayLabel]);

  return (
    <div className="space-y-5 relative">
      {/* Header */}
      <div className="flex items-end justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-slate-900" style={{ fontSize: "28px", fontWeight: 700 }}>
            Lịch khám bệnh
          </h2>
          <p className="text-slate-500 mt-1">
            {periodLabel} · {counts.total} ca · <span className="text-emerald-600">{counts.done}</span> đã khám · <span className="text-sky-600">{counts.inProgress}</span> đang khám · <span className="text-amber-600">{counts.waiting}</span> đang chờ
            {counts.urgent > 0 && <> · <span className="text-red-600">{counts.urgent}</span> khẩn cấp</>}
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button onClick={() => moveDay(-1)} className="w-9 h-9 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 flex items-center justify-center text-slate-600" aria-label="Trước"><ChevronLeft className="w-4 h-4" /></button>
          <button onClick={() => setSelectedDate(TODAY)} className="px-3 h-9 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-sm text-slate-700" style={{ fontWeight: 500 }}>Hôm nay</button>
          <button onClick={() => moveDay(1)} className="w-9 h-9 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 flex items-center justify-center text-slate-600" aria-label="Sau"><ChevronRight className="w-4 h-4" /></button>

          <div className="ml-1 inline-flex rounded-lg border border-slate-200 bg-white overflow-hidden">
            {(["day", "week", "month"] as ViewMode[]).map((m) => (
              <button
                key={m}
                onClick={() => setMode(m)}
                className={`px-3 h-9 text-sm transition-colors ${mode === m ? "bg-sky-600 text-white" : "text-slate-600 hover:bg-slate-50"}`}
                style={{ fontWeight: 500 }}
              >
                {m === "day" ? "Ngày" : m === "week" ? "Tuần" : "Tháng"}
              </button>
            ))}
          </div>
          <button onClick={() => setCreating(true)} className="ml-1 px-3 h-9 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-sm flex items-center gap-1.5" style={{ fontWeight: 600 }}>
            <Plus className="w-4 h-4" /> Tạo lịch
          </button>
        </div>
      </div>

      {/* Date strip — only for day */}
      {mode === "day" && (
        <DateCarousel days={WEEK_DAYS} selected={selectedDate} onSelect={setSelectedDate} appts={visible} />
      )}

      {/* Main content */}
      {mode === "day" && (
        <ListView dayLabel={dayLabel} appts={dayAppts} onView={setDrawer} onStart={handleStart} onReschedule={handleReschedule} />
      )}
      {mode === "week" && (
        <WeekView days={WEEK_DAYS} appts={visible} onView={setDrawer} onMove={(id, iso, m) => {
          const dur = toMin(appts.find((a) => a.id === id)!.end) - toMin(appts.find((a) => a.id === id)!.start);
          setAppts((arr) => arr.map((a) => a.id === id ? { ...a, date: iso, start: minToHHMM(m), end: minToHHMM(m + dur) } : a));
          showToast("Đã đổi lịch trong tuần");
        }} />
      )}
      {mode === "month" && (
        <MonthView days={MONTH_DAYS} appts={visible} onPickDay={(iso) => { setSelectedDate(iso); setMode("day"); }} />
      )}

      {/* Drawer */}
      {drawer && (
        <PatientQuickView appt={drawer} onClose={() => setDrawer(null)} onStart={() => handleStart(drawer)} onReschedule={() => handleReschedule(drawer)} go={go} />
      )}
      {rescheduling && (
        <RescheduleModal appt={rescheduling} onClose={() => setRescheduling(null)} onApply={applyReschedule} />
      )}
      {creating && (
        <CreateApptModal
          defaultDate={selectedDate}
          onClose={() => setCreating(false)}
          onCreate={(a) => {
            setAppts((arr) => [...arr, a]);
            setCreating(false);
            setSelectedDate(a.date);
            if (mode === "month") setMode("day");
            showToast(`Đã tạo lịch khám: ${a.patient} · ${a.start}`);
          }}
        />
      )}

      {toast && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-xl bg-slate-900 text-white text-sm shadow-lg flex items-center gap-2">
          <Check className="w-4 h-4 text-emerald-300" /> {toast}
        </div>
      )}
    </div>
  );
}

/* ----------------------- Date Carousel ----------------------- */
function DateCarousel({ days, selected, onSelect, appts }: {
  days: typeof WEEK_DAYS; selected: string; onSelect: (iso: string) => void; appts: Appt[];
}) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-3 shadow-sm">
      <div className="grid grid-cols-7 gap-2">
        {days.map((d) => {
          const active = d.iso === selected;
          const count = appts.filter((a) => a.date === d.iso).length;
          const urgent = appts.some((a) => a.date === d.iso && a.kind === "urgent");
          return (
            <button
              key={d.iso}
              onClick={() => onSelect(d.iso)}
              className={`relative rounded-xl p-3 text-center border transition-all ${
                active ? "bg-gradient-to-br from-cyan-500 to-sky-500 text-white border-transparent shadow-md shadow-sky-500/20"
                : d.today ? "border-sky-200 text-slate-700 hover:bg-sky-50"
                : "border-slate-100 text-slate-600 hover:bg-slate-50"
              }`}
            >
              <div className={`text-xs ${active ? "text-white/80" : "text-slate-400"}`}>{d.wd}</div>
              <div className="mt-1" style={{ fontWeight: 700, fontSize: "18px" }}>{d.date}</div>
              <div className={`text-xs mt-1 ${active ? "text-white/80" : "text-slate-400"}`}>
                {d.today ? "Hôm nay" : `${count} ca`}
              </div>
              {urgent && <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-red-500 animate-pulse" />}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* ----------------------- ListView (Day) ----------------------- */
function ListView({ dayLabel, appts, onView, onStart, onReschedule }: {
  dayLabel: string; appts: Appt[];
  onView: (a: Appt) => void; onStart: (a: Appt) => void; onReschedule: (a: Appt) => void;
}) {
  const morning   = appts.filter((a) => toMin(a.start) < 12 * 60);
  const afternoon = appts.filter((a) => toMin(a.start) >= 12 * 60);

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm">
      <div className="px-6 py-4 border-b border-slate-100 flex items-center gap-2">
        <CalendarClock className="w-4 h-4 text-sky-600" />
        <h3 className="text-slate-900" style={{ fontSize: "16px", fontWeight: 600 }}>{dayLabel}</h3>
        <span className="text-xs text-slate-500">· {appts.length} ca</span>
      </div>
      <div className="p-3 space-y-2">
        {morning.length === 0 && afternoon.length === 0 && (
          <div className="text-center text-sm text-slate-500 py-8">Không có ca khám phù hợp với bộ lọc</div>
        )}
        {morning.map((a, i) => (
          <ApptRow key={a.id} appt={a} onView={onView} onStart={onStart} onReschedule={onReschedule}
            showNowAfter={toMin(a.end) <= NOW_MIN && (morning[i + 1] ? toMin(morning[i + 1].start) > NOW_MIN : true)} />
        ))}
        {(morning.length > 0 || afternoon.length > 0) && <BreakRow start="12:00" end="13:30" label="Nghỉ trưa" />}
        {afternoon.map((a) => <ApptRow key={a.id} appt={a} onView={onView} onStart={onStart} onReschedule={onReschedule} />)}
      </div>
    </div>
  );
}

function ApptRow({ appt, onView, onStart, onReschedule, showNowAfter }: {
  appt: Appt; onView: (a: Appt) => void; onStart: (a: Appt) => void; onReschedule: (a: Appt) => void; showNowAfter?: boolean;
}) {
  return (
    <>
      <AppointmentCard appt={appt} onView={onView} onStart={onStart} onReschedule={onReschedule} />
      {showNowAfter && <NowIndicator />}
    </>
  );
}

function BreakRow({ start, end, label }: { start: string; end: string; label: string }) {
  return (
    <div className="rounded-xl border border-dashed border-amber-200 bg-amber-50/40 px-4 py-2.5 flex items-center gap-3 text-amber-700 text-sm">
      <Coffee className="w-4 h-4" />
      <span style={{ fontWeight: 500 }}>{label}</span>
      <span className="text-xs text-amber-600/80">{start} – {end}</span>
    </div>
  );
}

function NowIndicator() {
  return (
    <div className="flex items-center gap-2 py-1">
      <div className="relative w-3 h-3"><span className="absolute inset-0 rounded-full bg-red-500 animate-ping opacity-60" /><span className="absolute inset-0 rounded-full bg-red-500" /></div>
      <div className="h-px flex-1 bg-red-500" />
      <span className="text-xs text-red-600 px-2 py-0.5 rounded-full bg-red-50 border border-red-200" style={{ fontWeight: 600 }}>09:15 · Hiện tại</span>
    </div>
  );
}

/* ----------------------- Appointment Card ----------------------- */
function kindTone(k: ApptKind) {
  if (k === "urgent")   return { bar: "bg-red-500",     ring: "ring-red-200",     soft: "bg-red-50",     text: "text-red-700",     label: "Khẩn cấp" };
  if (k === "followup") return { bar: "bg-emerald-500", ring: "ring-emerald-200", soft: "bg-emerald-50", text: "text-emerald-700", label: "Tái khám" };
  return                       { bar: "bg-sky-500",     ring: "ring-sky-200",     soft: "bg-sky-50",     text: "text-sky-700",     label: "Khám thường" };
}

function AppointmentCard({ appt, onView, onStart, onReschedule }: {
  appt: Appt; onView: (a: Appt) => void; onStart: (a: Appt) => void; onReschedule: (a: Appt) => void;
}) {
  const dur = toMin(appt.end) - toMin(appt.start);
  const kt = kindTone(appt.kind);
  const cancelled = appt.status === "cancelled";
  const urgent = appt.kind === "urgent";

  return (
    <div
      onClick={() => onView(appt)}
      className={`group relative rounded-xl bg-white border ${urgent ? "border-red-200 ring-1 ring-red-100" : "border-slate-200"} hover:shadow-md hover:border-sky-300 transition-all cursor-pointer overflow-hidden`}
    >
      <div className={`absolute left-0 top-0 bottom-0 w-1.5 ${kt.bar}`} />
      <div className="pl-4 pr-4 py-3 flex items-start gap-4">
        <div className="w-20 shrink-0">
          <div className={`text-sky-700 ${cancelled ? "line-through text-slate-400" : ""}`} style={{ fontWeight: 700 }}>{appt.start}</div>
          <div className="text-xs text-slate-400">{dur} phút</div>
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <KindBadge kind={appt.kind} />
            <StatusBadge status={appt.status} />
            <div className={`text-slate-900 ${cancelled ? "line-through text-slate-400" : ""}`} style={{ fontWeight: 600 }}>{appt.patient}</div>
            <span className="text-xs text-slate-500 flex items-center gap-1"><User className="w-3 h-3" /> {appt.age} · {appt.gender}</span>
          </div>
          <div className={`text-sm text-slate-600 mt-0.5 ${cancelled ? "line-through text-slate-400" : ""}`}>{appt.reason}</div>
          <div className="flex items-center gap-2 flex-wrap mt-1.5">
            <span className="text-xs text-slate-500 flex items-center gap-1"><Stethoscope className="w-3 h-3" /> {appt.specialty}</span>
            <span className="text-xs text-slate-400">·</span>
            <span className="text-xs text-slate-500">{appt.doctor}</span>
            <span className="text-xs text-slate-400">·</span>
            <span className="text-xs text-slate-400 flex items-center gap-1"><MapPin className="w-3 h-3" /> {appt.room}</span>
          </div>
        </div>
        <div className="shrink-0 flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
          {!cancelled && appt.status !== "done" && (
            <button onClick={(e) => { e.stopPropagation(); onStart(appt); }} className={`px-2.5 h-8 rounded-lg text-white text-xs flex items-center gap-1 shadow-sm ${urgent ? "bg-red-600 hover:bg-red-700" : "bg-sky-600 hover:bg-sky-700"}`} style={{ fontWeight: 600 }}>
              <Play className="w-3.5 h-3.5" /> Bắt đầu
            </button>
          )}
          <button onClick={(e) => { e.stopPropagation(); onView(appt); }} className="px-2.5 h-8 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs flex items-center gap-1" style={{ fontWeight: 500 }}>
            <FileText className="w-3.5 h-3.5" /> Hồ sơ
          </button>
          {!cancelled && (
            <button onClick={(e) => { e.stopPropagation(); onReschedule(appt); }} className="px-2.5 h-8 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs flex items-center gap-1" style={{ fontWeight: 500 }}>
              <CalendarClock className="w-3.5 h-3.5" /> Đổi lịch
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function KindBadge({ kind }: { kind: ApptKind }) {
  const kt = kindTone(kind);
  return (
    <span className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md ${kt.soft} ${kt.text} border border-current/20 text-[10px] uppercase tracking-wider`} style={{ fontWeight: 700 }}>
      <span className={`w-1.5 h-1.5 rounded-full ${kt.bar}`} />
      {kt.label}
    </span>
  );
}

function StatusBadge({ status }: { status: ApptStatus }) {
  const map: Record<ApptStatus, { label: string; cls: string; icon?: React.ReactNode; pulse?: boolean }> = {
    waiting:       { label: "Đang chờ",      cls: "bg-amber-50 text-amber-700 border-amber-200" },
    "in-progress": { label: "Đang khám",     cls: "bg-sky-50 text-sky-700 border-sky-200", pulse: true },
    done:          { label: "Đã hoàn thành", cls: "bg-emerald-50 text-emerald-700 border-emerald-200", icon: <CheckCircle2 className="w-3 h-3" /> },
    cancelled:     { label: "Đã hủy",        cls: "bg-red-50 text-red-700 border-red-200", icon: <XCircle className="w-3 h-3" /> },
  };
  const m = map[status];
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full border text-xs ${m.cls}`} style={{ fontWeight: 500 }}>
      {m.pulse && <span className="w-1.5 h-1.5 rounded-full bg-sky-500 animate-pulse" />}
      {m.icon}
      {m.label}
    </span>
  );
}

/* ----------------------- TimelineView (Day) ----------------------- */
/* ----------------------- WeekView ----------------------- */
function WeekView({ days, appts, onView, onMove }: {
  days: typeof WEEK_DAYS; appts: Appt[];
  onView: (a: Appt) => void; onMove: (id: string, iso: string, newStartMin: number) => void;
}) {
  const PX_PER_MIN = 1.6;
  const totalMin = DAY_END - DAY_START;
  const height = totalMin * PX_PER_MIN;
  const hours: number[] = []; for (let h = 8; h <= 17; h++) hours.push(h);

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 overflow-hidden">
      <div className="grid grid-cols-[56px_repeat(7,minmax(0,1fr))] gap-0">
        <div />
        {days.map((d) => (
          <div key={d.iso} className={`px-2 py-2 text-center border-b border-slate-100 ${d.today ? "text-sky-700" : "text-slate-600"}`}>
            <div className="text-xs">{d.wd}</div>
            <div style={{ fontWeight: 700 }}>{d.date}</div>
          </div>
        ))}

        <div className="relative" style={{ height }}>
          {hours.map((h) => {
            const top = (h * 60 - DAY_START) * PX_PER_MIN;
            return <div key={h} className="absolute right-2 text-[11px] text-slate-400" style={{ top: top - 7 }}>{String(h).padStart(2, "0")}:00</div>;
          })}
        </div>

        {days.map((d) => (
          <DayColumn key={d.iso} iso={d.iso} appts={appts.filter((a) => a.date === d.iso)} height={height} hours={hours} pxPerMin={PX_PER_MIN} onView={onView} onMove={onMove} today={!!d.today} />
        ))}
      </div>
    </div>
  );
}

function DayColumn({ iso, appts, height, hours, pxPerMin, onView, onMove, today }: {
  iso: string; appts: Appt[]; height: number; hours: number[]; pxPerMin: number;
  onView: (a: Appt) => void; onMove: (id: string, iso: string, newStartMin: number) => void; today: boolean;
}) {
  const onDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const id = e.dataTransfer.getData("text/plain");
    if (!id) return;
    const trackTop = e.currentTarget.getBoundingClientRect().top;
    const y = e.clientY - trackTop;
    const min = DAY_START + Math.round(y / pxPerMin / 15) * 15;
    onMove(id, iso, min);
  };

  return (
    <div
      className={`relative border-l border-slate-100 ${today ? "bg-sky-50/30" : ""}`}
      style={{ height }}
      onDragOver={(e) => e.preventDefault()}
      onDrop={onDrop}
    >
      {hours.map((h) => {
        const top = (h * 60 - DAY_START) * pxPerMin;
        return <div key={h} className="absolute left-0 right-0 border-t border-dashed border-slate-100" style={{ top }} />;
      })}
      {appts.map((a) => {
        const top = (toMin(a.start) - DAY_START) * pxPerMin;
        const h = (toMin(a.end) - toMin(a.start)) * pxPerMin - 2;
        const kt = kindTone(a.kind);
        const urgent = a.kind === "urgent";
        return (
          <div
            key={a.id}
            draggable={a.status !== "cancelled"}
            onDragStart={(e) => e.dataTransfer.setData("text/plain", a.id)}
            onClick={() => onView(a)}
            className={`absolute left-1 right-1 rounded-md bg-white border ${urgent ? "border-red-300 ring-1 ring-red-100" : "border-slate-200"} hover:shadow-md hover:z-20 transition-all overflow-hidden cursor-pointer`}
            style={{ top, height: Math.max(h, 18) }}
          >
            <span className={`absolute left-0 top-0 bottom-0 w-1 ${kt.bar}`} />
            <div className="pl-2 pr-1 py-0.5 min-w-0">
              <div className="text-[10px] text-slate-500 truncate">{a.start}</div>
              <div className="text-xs text-slate-900 truncate" style={{ fontWeight: 600 }}>{a.patient}</div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

/* ----------------------- MonthView ----------------------- */
function MonthView({ days, appts, onPickDay }: {
  days: typeof MONTH_DAYS; appts: Appt[]; onPickDay: (iso: string) => void;
}) {
  const wdLabels = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"];
  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4">
      <div className="grid grid-cols-7 gap-1 mb-2">
        {wdLabels.map((w) => <div key={w} className="text-center text-xs text-slate-500 py-1" style={{ fontWeight: 600 }}>{w}</div>)}
      </div>
      <div className="grid grid-cols-7 gap-1">
        {days.map((d, i) => {
          const dayAppts = d.iso ? appts.filter((a) => a.date === d.iso) : [];
          const urgent = dayAppts.some((a) => a.kind === "urgent");
          return (
            <button
              key={i}
              disabled={!d.iso}
              onClick={() => d.iso && onPickDay(d.iso)}
              className={`text-left rounded-lg border min-h-[88px] p-1.5 transition-colors ${
                d.muted ? "bg-slate-50/40 border-transparent text-slate-300"
                : d.today ? "bg-sky-50 border-sky-300 hover:bg-sky-100"
                : "bg-white border-slate-100 hover:bg-slate-50"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className={`text-xs ${d.today ? "text-sky-700" : ""}`} style={{ fontWeight: d.today ? 700 : 500 }}>{d.date}</span>
                {urgent && <span className="w-1.5 h-1.5 rounded-full bg-red-500" />}
              </div>
              <div className="mt-1 space-y-0.5">
                {dayAppts.slice(0, 3).map((a) => {
                  const kt = kindTone(a.kind);
                  return (
                    <div key={a.id} className={`text-[10px] truncate px-1 py-0.5 rounded ${kt.soft} ${kt.text}`} style={{ fontWeight: 500 }}>
                      {a.start} {a.patient}
                    </div>
                  );
                })}
                {dayAppts.length > 3 && (
                  <div className="text-[10px] text-slate-500 px-1">+{dayAppts.length - 3} ca khác</div>
                )}
              </div>
            </button>
          );
        })}
      </div>
      <div className="mt-3 flex items-center gap-3 text-xs text-slate-500">
        <span className="inline-flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-sky-500" /> Khám thường</span>
        <span className="inline-flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-emerald-500" /> Tái khám</span>
        <span className="inline-flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-red-500" /> Khẩn cấp</span>
      </div>
    </div>
  );
}

/* ----------------------- PatientQuickView ----------------------- */
function PatientQuickView({ appt, onClose, onStart, onReschedule, go }: {
  appt: Appt; onClose: () => void; onStart: () => void; onReschedule: () => void; go?: (k: string) => void;
}) {
  return (
    <div className="fixed inset-0 z-40 flex justify-end">
      <div className="absolute inset-0 bg-slate-900/30" onClick={onClose} />
      <aside className="relative w-full max-w-md bg-white shadow-2xl h-full overflow-y-auto animate-in slide-in-from-right">
        <div className="sticky top-0 bg-white border-b border-slate-100 px-5 py-4 flex items-start justify-between gap-3 z-10">
          <div>
            <div className="text-xs text-slate-500">{appt.start} – {appt.end} · {appt.room}</div>
            <div className="text-slate-900" style={{ fontSize: "18px", fontWeight: 700 }}>{appt.patient}</div>
            <div className="text-xs text-slate-500">{appt.age} tuổi · {appt.gender} · {appt.specialty}</div>
          </div>
          <button onClick={onClose} className="w-8 h-8 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 flex items-center justify-center" aria-label="Đóng"><X className="w-4 h-4" /></button>
        </div>

        <div className="px-5 py-4 space-y-4">
          <div className="flex flex-wrap gap-2">
            <KindBadge kind={appt.kind} />
            <StatusBadge status={appt.status} />
          </div>

          <Section title="Lý do khám" icon={<FileText className="w-4 h-4 text-sky-600" />}><p className="text-sm text-slate-700">{appt.reason}</p></Section>
          {appt.aiSummary && <Section title="Tóm tắt từ Chatbot AI" icon={<Sparkles className="w-4 h-4 text-violet-600" />} tone="violet"><p className="text-sm text-slate-700">{appt.aiSummary}</p></Section>}
          {appt.vitals && <Section title="Sinh hiệu" icon={<Activity className="w-4 h-4 text-emerald-600" />}><p className="text-sm text-slate-700">{appt.vitals}</p></Section>}
          {appt.history && <Section title="Tiền sử / Lịch sử khám" icon={<Clock className="w-4 h-4 text-slate-500" />}><p className="text-sm text-slate-700">{appt.history}</p></Section>}
          <Section title="Bác sĩ phụ trách" icon={<Stethoscope className="w-4 h-4 text-slate-500" />}><p className="text-sm text-slate-700">{appt.doctor}</p></Section>
          {appt.phone && <Section title="Liên hệ" icon={<Phone className="w-4 h-4 text-slate-500" />}><p className="text-sm text-slate-700">{appt.phone}</p></Section>}
        </div>

        <div className="sticky bottom-0 bg-white border-t border-slate-100 px-5 py-3 flex items-center gap-2">
          <button onClick={onStart} disabled={appt.status === "done" || appt.status === "cancelled"} className="flex-1 px-3 h-10 rounded-xl bg-sky-600 hover:bg-sky-700 disabled:bg-slate-200 disabled:text-slate-400 text-white text-sm flex items-center justify-center gap-1.5" style={{ fontWeight: 600 }}>
            <Play className="w-4 h-4" /> Bắt đầu khám
          </button>
          <button onClick={() => go?.("doctor-records")} className="px-3 h-10 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-sm flex items-center gap-1.5" style={{ fontWeight: 500 }}>
            <FileText className="w-4 h-4" /> Hồ sơ
          </button>
          <button onClick={onReschedule} disabled={appt.status === "cancelled"} className="px-3 h-10 rounded-xl border border-slate-200 hover:bg-slate-50 disabled:opacity-50 text-slate-700 text-sm flex items-center gap-1.5" style={{ fontWeight: 500 }}>
            <CalendarClock className="w-4 h-4" /> Đổi lịch
          </button>
        </div>
      </aside>
    </div>
  );
}

function Section({ title, icon, tone, children }: { title: string; icon: React.ReactNode; tone?: "violet"; children: React.ReactNode }) {
  const cls = tone === "violet" ? "bg-violet-50/60 border-violet-100" : "bg-slate-50/60 border-slate-100";
  return (
    <div className={`rounded-xl border ${cls} p-3`}>
      <div className="flex items-center gap-2 mb-1.5">
        {icon}
        <div className="text-xs uppercase tracking-wider text-slate-600" style={{ fontWeight: 600 }}>{title}</div>
      </div>
      {children}
    </div>
  );
}

/* ----------------------- RescheduleModal ----------------------- */
const reschedDays = [
  { label: "Hôm nay 05/05", value: "2026-05-05" },
  { label: "Mai 06/05",      value: "2026-05-06" },
  { label: "T5 07/05",       value: "2026-05-07" },
  { label: "T6 08/05",       value: "2026-05-08" },
];
const reschedSlots = ["08:00","08:30","09:00","09:30","10:00","10:30","13:30","14:00","14:30","15:00","15:30","16:00"];

function RescheduleModal({ appt, onClose, onApply }: {
  appt: Appt; onClose: () => void; onApply: (id: string, date: string, start: string, end: string, dateLabel: string) => void;
}) {
  const [date, setDate] = useState(reschedDays[1].value);
  const [slot, setSlot] = useState(appt.start);
  const [reason, setReason] = useState("");

  const dateLabel = reschedDays.find((d) => d.value === date)?.label ?? date;

  const apply = () => {
    const dur = toMin(appt.end) - toMin(appt.start);
    const [h, m] = slot.split(":").map(Number);
    const endMin = h * 60 + m + dur;
    const end = `${String(Math.floor(endMin / 60)).padStart(2, "0")}:${String(endMin % 60).padStart(2, "0")}`;
    onApply(appt.id, date, slot, end, dateLabel);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4" onClick={onClose}>
      <div className="w-full max-w-lg rounded-2xl bg-white shadow-2xl overflow-hidden" onClick={(e) => e.stopPropagation()}>
        <div className="px-5 py-4 border-b border-slate-100 flex items-start justify-between gap-3">
          <div>
            <div className="text-xs text-slate-500">Đổi lịch khám</div>
            <div className="text-slate-900" style={{ fontSize: "18px", fontWeight: 700 }}>{appt.patient}</div>
            <div className="text-xs text-slate-500 mt-0.5">Hiện tại: {appt.start} – {appt.end} · {appt.reason}</div>
          </div>
          <button onClick={onClose} className="w-8 h-8 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 flex items-center justify-center" aria-label="Đóng"><X className="w-4 h-4" /></button>
        </div>

        <div className="p-5 space-y-4">
          <div>
            <label className="text-xs text-slate-500 uppercase tracking-wider" style={{ fontWeight: 600 }}>Chọn ngày</label>
            <div className="mt-2 grid grid-cols-4 gap-2">
              {reschedDays.map((d) => (
                <button key={d.value} onClick={() => setDate(d.value)} className={`px-2 py-2 rounded-lg border text-xs transition-colors ${date === d.value ? "border-sky-500 bg-sky-50 text-sky-700" : "border-slate-200 text-slate-600 hover:bg-slate-50"}`} style={{ fontWeight: date === d.value ? 600 : 500 }}>
                  {d.label}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="text-xs text-slate-500 uppercase tracking-wider" style={{ fontWeight: 600 }}>Khung giờ</label>
            <div className="mt-2 grid grid-cols-4 gap-2">
              {reschedSlots.map((s) => (
                <button key={s} onClick={() => setSlot(s)} className={`px-2 py-2 rounded-lg border text-sm transition-colors ${slot === s ? "border-sky-500 bg-sky-50 text-sky-700" : "border-slate-200 text-slate-600 hover:bg-slate-50"}`} style={{ fontWeight: slot === s ? 600 : 500 }}>{s}</button>
              ))}
            </div>
          </div>
          <div>
            <label className="text-xs text-slate-500 uppercase tracking-wider" style={{ fontWeight: 600 }}>Lý do đổi lịch (tuỳ chọn)</label>
            <textarea value={reason} onChange={(e) => setReason(e.target.value)} rows={2} placeholder="VD: Bác sĩ bận lịch họp giao ban..." className="mt-2 w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:border-sky-400 focus:outline-none focus:ring-2 focus:ring-sky-100 resize-none" />
          </div>
        </div>

        <div className="px-5 py-3 bg-slate-50/60 border-t border-slate-100 flex items-center justify-end gap-2">
          <button onClick={onClose} className="px-4 h-10 rounded-xl border border-slate-200 hover:bg-white text-slate-700 text-sm" style={{ fontWeight: 500 }}>Hủy</button>
          <button onClick={apply} className="px-4 h-10 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm flex items-center gap-1.5" style={{ fontWeight: 600 }}>
            <Check className="w-4 h-4" /> Xác nhận đổi lịch
          </button>
        </div>
      </div>
    </div>
  );
}

/* ----------------------- CreateApptModal ----------------------- */
const createDays = [
  { label: "Hôm nay 05/05", value: "2026-05-05" },
  { label: "Mai 06/05",      value: "2026-05-06" },
  { label: "T5 07/05",       value: "2026-05-07" },
  { label: "T6 08/05",       value: "2026-05-08" },
  { label: "T7 09/05",       value: "2026-05-09" },
  { label: "T2 11/05",       value: "2026-05-11" },
];
const createSlots = ["08:00","08:30","09:00","09:30","10:00","10:30","11:00","13:30","14:00","14:30","15:00","15:30","16:00"];
const createDurations = [15, 30, 45, 60];

function CreateApptModal({ defaultDate, onClose, onCreate }: {
  defaultDate: string; onClose: () => void; onCreate: (a: Appt) => void;
}) {
  const [patient, setPatient] = useState("");
  const [age, setAge] = useState<number>(30);
  const [gender, setGender] = useState<"Nam" | "Nữ">("Nam");
  const [date, setDate] = useState(createDays.find((d) => d.value === defaultDate)?.value ?? createDays[0].value);
  const [slot, setSlot] = useState(() => {
    if (typeof window === "undefined") return "09:00";
    return window.localStorage.getItem("fc.doctor.slot") ?? "09:00";
  });
  const [duration, setDuration] = useState<number>(() => {
    if (typeof window === "undefined") return 30;
    const v = Number(window.localStorage.getItem("fc.doctor.duration"));
    return Number.isFinite(v) && v > 0 ? v : 30;
  });
  const [kind, setKind] = useState<ApptKind>(() => {
    if (typeof window === "undefined") return "normal";
    return (window.localStorage.getItem("fc.doctor.kind") as ApptKind) ?? "normal";
  });
  const [specialty, setSpecialty] = useState(() => {
    if (typeof window === "undefined") return "Nội tổng quát";
    return window.localStorage.getItem("fc.doctor.specialty") ?? "Nội tổng quát";
  });
  const [doctor, setDoctor] = useState("BS. Nguyễn Việt Anh");
  const [room, setRoom] = useState("P.201");
  const [reason, setReason] = useState("");
  const [notify, setNotify] = useState(() => {
    if (typeof window === "undefined") return true;
    const v = window.localStorage.getItem("fc.doctor.notify");
    return v === null ? true : v === "1";
  });

  const submit = () => {
    if (!patient.trim() || !reason.trim()) return;
    try {
      window.localStorage.setItem("fc.doctor.slot", slot);
      window.localStorage.setItem("fc.doctor.duration", String(duration));
      window.localStorage.setItem("fc.doctor.kind", kind);
      window.localStorage.setItem("fc.doctor.specialty", specialty);
      window.localStorage.setItem("fc.doctor.notify", notify ? "1" : "0");
    } catch { /* ignore */ }
    const [h, m] = slot.split(":").map(Number);
    const endMin = h * 60 + m + duration;
    const end = `${String(Math.floor(endMin / 60)).padStart(2, "0")}:${String(endMin % 60).padStart(2, "0")}`;
    const baseTags = kind === "followup" ? ["Tái khám"] : kind === "urgent" ? ["Khẩn cấp"] : [];
    onCreate({
      id: crypto.randomUUID(),
      date, start: slot, end,
      patient: patient.trim(), age, gender,
      reason: reason.trim(),
      room,
      status: "waiting",
      kind, specialty, doctor,
      tags: notify ? [...baseTags, "Chờ BN xác nhận"] : baseTags,
    });
  };

  const valid = patient.trim() && reason.trim();

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4" onClick={onClose}>
      <div className="w-full max-w-xl rounded-2xl bg-white shadow-2xl overflow-hidden max-h-[90vh] flex flex-col" onClick={(e) => e.stopPropagation()}>
        <div className="px-5 py-4 border-b border-slate-100 flex items-start justify-between gap-3">
          <div>
            <div className="text-xs text-slate-500 flex items-center gap-1"><CalendarClock className="w-3 h-3" /> Tạo lịch khám mới</div>
            <div className="text-slate-900 mt-0.5" style={{ fontSize: "18px", fontWeight: 700 }}>Lịch khám mới</div>
          </div>
          <button onClick={onClose} className="w-8 h-8 rounded-lg text-slate-400 hover:bg-slate-100 flex items-center justify-center" aria-label="Đóng"><X className="w-4 h-4" /></button>
        </div>

        <div className="p-5 space-y-4 overflow-y-auto">
          <div>
            <label className="text-xs text-slate-500 uppercase tracking-wider" style={{ fontWeight: 600 }}>Tên bệnh nhân *</label>
            <input value={patient} onChange={(e) => setPatient(e.target.value)} placeholder="VD: Nguyễn Văn A" className="mt-1.5 w-full px-3 h-10 rounded-lg border border-slate-200 text-sm focus:border-sky-400 focus:outline-none focus:ring-2 focus:ring-sky-100" />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-slate-500 uppercase tracking-wider" style={{ fontWeight: 600 }}>Tuổi</label>
              <input type="number" value={age} onChange={(e) => setAge(Number(e.target.value) || 0)} className="mt-1.5 w-full px-3 h-10 rounded-lg border border-slate-200 text-sm focus:border-sky-400 focus:outline-none focus:ring-2 focus:ring-sky-100" />
            </div>
            <div>
              <label className="text-xs text-slate-500 uppercase tracking-wider" style={{ fontWeight: 600 }}>Giới tính</label>
              <div className="mt-1.5 inline-flex w-full rounded-lg border border-slate-200 overflow-hidden">
                {(["Nam", "Nữ"] as const).map((g) => (
                  <button key={g} onClick={() => setGender(g)} className={`flex-1 h-10 text-sm transition-colors ${gender === g ? "bg-sky-600 text-white" : "bg-white text-slate-600 hover:bg-slate-50"}`} style={{ fontWeight: 500 }}>{g}</button>
                ))}
              </div>
            </div>
          </div>

          <div>
            <label className="text-xs text-slate-500 uppercase tracking-wider" style={{ fontWeight: 600 }}>Loại ca khám</label>
            <div className="mt-1.5 grid grid-cols-3 gap-2">
              {([
                { k: "normal" as const, label: "Khám thường", swatch: "bg-sky-500" },
                { k: "followup" as const, label: "Tái khám", swatch: "bg-emerald-500" },
                { k: "urgent" as const, label: "Khẩn cấp", swatch: "bg-red-500" },
              ]).map((opt) => (
                <button
                  key={opt.k}
                  onClick={() => {
                    setKind(opt.k);
                    if (opt.k === "urgent") setDate(TODAY);
                  }}
                  className={`h-10 rounded-lg border text-xs flex items-center justify-center gap-1.5 transition-colors ${kind === opt.k ? "border-sky-500 bg-sky-50 text-sky-700" : "border-slate-200 text-slate-600 hover:bg-slate-50"}`}
                  style={{ fontWeight: 500 }}
                >
                  <span className={`w-2 h-2 rounded-full ${opt.swatch}`} /> {opt.label}
                </button>
              ))}
            </div>
            {kind === "urgent" && (
              <p className="mt-1.5 text-[11px] text-red-600 flex items-center gap-1">
                <AlertTriangle className="w-3 h-3" /> Ca khẩn cấp chỉ được tạo trong ngày hôm nay.
              </p>
            )}
          </div>

          <div>
            <label className="text-xs text-slate-500 uppercase tracking-wider" style={{ fontWeight: 600 }}>Chọn ngày</label>
            <div className="mt-1.5 grid grid-cols-3 gap-2">
              {createDays.map((d) => {
                const disabled = kind === "urgent" && d.value !== TODAY;
                return (
                  <button
                    key={d.value}
                    onClick={() => !disabled && setDate(d.value)}
                    disabled={disabled}
                    title={disabled ? "Ca khẩn cấp chỉ được đặt trong hôm nay" : undefined}
                    className={`px-2 py-2 rounded-lg border text-xs transition-colors ${
                      date === d.value
                        ? "border-sky-500 bg-sky-50 text-sky-700"
                        : disabled
                          ? "border-slate-100 bg-slate-50 text-slate-300 cursor-not-allowed"
                          : "border-slate-200 text-slate-600 hover:bg-slate-50"
                    }`}
                    style={{ fontWeight: date === d.value ? 600 : 500 }}
                  >
                    {d.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-slate-500 uppercase tracking-wider" style={{ fontWeight: 600 }}>Khung giờ</label>
              <select value={slot} onChange={(e) => setSlot(e.target.value)} className="mt-1.5 w-full h-10 px-3 rounded-lg border border-slate-200 text-sm focus:border-sky-400 focus:outline-none">
                {createSlots.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs text-slate-500 uppercase tracking-wider" style={{ fontWeight: 600 }}>Thời lượng</label>
              <select value={duration} onChange={(e) => setDuration(Number(e.target.value))} className="mt-1.5 w-full h-10 px-3 rounded-lg border border-slate-200 text-sm focus:border-sky-400 focus:outline-none">
                {createDurations.map((d) => <option key={d} value={d}>{d} phút</option>)}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-slate-500 uppercase tracking-wider" style={{ fontWeight: 600 }}>Chuyên khoa</label>
              <select value={specialty} onChange={(e) => setSpecialty(e.target.value)} className="mt-1.5 w-full h-10 px-3 rounded-lg border border-slate-200 text-sm focus:border-sky-400 focus:outline-none">
                {SPECIALTIES.filter((s) => s !== "Tất cả").map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs text-slate-500 uppercase tracking-wider" style={{ fontWeight: 600 }}>Bác sĩ</label>
              <select value={doctor} onChange={(e) => setDoctor(e.target.value)} className="mt-1.5 w-full h-10 px-3 rounded-lg border border-slate-200 text-sm focus:border-sky-400 focus:outline-none">
                {DOCTORS.filter((s) => s !== "Tất cả").map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
          </div>

          <div>
            <label className="text-xs text-slate-500 uppercase tracking-wider" style={{ fontWeight: 600 }}>Phòng</label>
            <input value={room} onChange={(e) => setRoom(e.target.value)} className="mt-1.5 w-full px-3 h-10 rounded-lg border border-slate-200 text-sm focus:border-sky-400 focus:outline-none focus:ring-2 focus:ring-sky-100" />
          </div>

          <div>
            <label className="text-xs text-slate-500 uppercase tracking-wider" style={{ fontWeight: 600 }}>Lý do khám *</label>
            <textarea value={reason} onChange={(e) => setReason(e.target.value)} rows={2} placeholder="Mô tả triệu chứng / lý do đặt lịch..." className="mt-1.5 w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:border-sky-400 focus:outline-none focus:ring-2 focus:ring-sky-100 resize-none" />
          </div>

          <label className={`flex items-start gap-3 p-3 rounded-xl border cursor-pointer transition-colors ${notify ? "border-amber-200 bg-amber-50/60" : "border-slate-200 bg-white hover:bg-slate-50"}`}>
            <input type="checkbox" checked={notify} onChange={(e) => setNotify(e.target.checked)} className="mt-0.5 w-4 h-4 accent-amber-600 shrink-0" />
            <div className="min-w-0">
              <div className="text-sm text-slate-800" style={{ fontWeight: 600 }}>Gửi yêu cầu xác nhận tới bệnh nhân</div>
              <div className="text-xs text-slate-500 mt-0.5">
                Bệnh nhân sẽ nhận thông báo và có thể <span className="text-emerald-700">xác nhận</span> hoặc <span className="text-amber-700">đề nghị đổi giờ</span>. Bỏ chọn nếu bạn đã trao đổi trực tiếp và muốn giữ slot luôn.
              </div>
            </div>
          </label>
        </div>

        <div className="px-5 py-3 bg-slate-50/60 border-t border-slate-100 flex items-center justify-end gap-2">
          <button onClick={onClose} className="px-4 h-10 rounded-xl border border-slate-200 hover:bg-white text-slate-700 text-sm" style={{ fontWeight: 500 }}>Hủy</button>
          <button onClick={submit} disabled={!valid} className="px-4 h-10 rounded-xl bg-sky-600 hover:bg-sky-700 disabled:bg-slate-200 disabled:text-slate-400 text-white text-sm flex items-center gap-1.5" style={{ fontWeight: 600 }}>
            <Check className="w-4 h-4" /> Tạo lịch khám
          </button>
        </div>
      </div>
    </div>
  );
}
