import { useState, useMemo, useEffect } from "react";
import {
  ChevronLeft, ChevronRight, Clock, MapPin,
  Video, Building2, Check, CalendarClock, X,
  CheckCircle2, XCircle, Plus, Star, Stethoscope, User,
  FileText, CalendarCheck, ArrowLeft, Heart,
  Coffee, AlertCircle, Wifi, ArrowRight, History, BellRing,
} from "lucide-react";
import type { BookedAppt } from "../App";
import type { ViewKey } from "./Sidebar";
import { ImageWithFallback } from "./figma/ImageWithFallback";
import { ToastHost, useToasts } from "./ui/Toast";
import { trackEvent } from "../lib/track";

/* ─── Types ─────────────────────────────────────────────────── */
type ApptStatus = "pending-clinic" | "pending-patient" | "upcoming" | "in-progress" | "done" | "cancelled";
type ApptMode   = "online" | "offline";
type ApptKind   = "normal" | "followup" | "urgent";
type ViewMode   = "day" | "week" | "month";

type PatientAppt = {
  id: string; date: string; start: string; end: string;
  doctor: string; doctorImg?: string; specialty: string;
  mode: ApptMode; address?: string; room?: string;
  member: string; reason: string;
  status: ApptStatus; kind: ApptKind; price: number;
  rating?: number; note?: string;
  createdBy?: "patient" | "doctor";
};

type Doctor = {
  id: string; name: string; specialty: string;
  rating: number; reviews: number; price: number; priceOnline?: number;
  image: string; address: string;
  slotsByDay: Record<number, string[]>;
  fullyBooked?: string[];
};

/* ─── Constants ─────────────────────────────────────────────── */
const TODAY = "2026-05-12";

const WEEK_DAYS: { iso: string; wd: string; date: number; today?: boolean }[] = [
  { iso: "2026-05-11", wd: "T2", date: 11 },
  { iso: "2026-05-12", wd: "T3", date: 12, today: true },
  { iso: "2026-05-13", wd: "T4", date: 13 },
  { iso: "2026-05-14", wd: "T5", date: 14 },
  { iso: "2026-05-15", wd: "T6", date: 15 },
  { iso: "2026-05-16", wd: "T7", date: 16 },
  { iso: "2026-05-17", wd: "CN", date: 17 },
];

const MONTH_DAYS = (() => {
  const days: { iso: string | null; date: number; muted: boolean; today?: boolean }[] = [];
  const startWeekday = 4;
  for (let i = 0; i < startWeekday; i++) days.push({ iso: null, date: 27 + i, muted: true });
  for (let d = 1; d <= 31; d++)
    days.push({ iso: `2026-05-${String(d).padStart(2, "0")}`, date: d, muted: false, today: d === 12 });
  while (days.length < 42) days.push({ iso: null, date: days.length - startWeekday - 30, muted: true });
  return days;
})();

const toMin = (t: string) => { const [h, m] = t.split(":").map(Number); return h * 60 + m; };

const FAMILY_MEMBERS = ["Bản thân", "Bố", "Mẹ", "Con trai (Bảo Nam)", "Con gái (Minh Anh)"];
const REASONS = ["Khám tổng quát", "Tái khám", "Tư vấn bệnh mạn tính", "Tiêm phòng", "Xét nghiệm", "Triệu chứng mới", "Khác"];
const DAYS_VN = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"];
const MONTHS_VN = ["Tháng 1","Tháng 2","Tháng 3","Tháng 4","Tháng 5","Tháng 6","Tháng 7","Tháng 8","Tháng 9","Tháng 10","Tháng 11","Tháng 12"];
const TODAY_DATE = new Date(2026, 4, 12);

function toDateKey(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
function isSameDay(a: Date, b: Date) {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}
function formatDateVN(d: Date) {
  return `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}/${d.getFullYear()}`;
}
function isSlotBooked(dateKey: string, slot: string) {
  const h = (dateKey + slot).split("").reduce((a, c) => a + c.charCodeAt(0), 0);
  return h % 5 === 0;
}

/* ─── Seed appointments (only upcoming/in-progress kept in calendar) */
const seedAppts: PatientAppt[] = [
  {
    id: "PA-01", date: "2026-05-12", start: "09:00", end: "09:30",
    doctor: "BS. Nguyễn Minh Tuấn", doctorImg: "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=200",
    specialty: "Nội tổng quát", mode: "offline",
    address: "P.201 · Tầng 2, 12 Nguyễn Trãi, Q.1", room: "P.201",
    member: "Bản thân", reason: "Tái khám huyết áp",
    status: "upcoming", kind: "followup", price: 0, rating: 4.9,
  },
  {
    id: "PA-02", date: "2026-05-12", start: "14:30", end: "15:00",
    doctor: "BS. Lê Thu Hằng", doctorImg: "https://images.unsplash.com/photo-1594824476967-48c8b964273f?w=200",
    specialty: "Nhi khoa", mode: "online",
    member: "Con trai (Bảo Nam)", reason: "Tái khám viêm hô hấp",
    status: "upcoming", kind: "followup", price: 240000, rating: 4.9,
  },
  {
    id: "PA-03", date: "2026-05-14", start: "10:00", end: "10:30",
    doctor: "BS. Phạm Đức Long", doctorImg: "https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=200",
    specialty: "Da liễu", mode: "offline",
    address: "P.401 · Tầng 4, 12 Nguyễn Trãi, Q.1", room: "P.401",
    member: "Bản thân", reason: "Kiểm tra mụn trứng cá",
    status: "upcoming", kind: "normal", price: 350000, rating: 4.7,
  },
  {
    id: "PA-04", date: "2026-05-15", start: "08:30", end: "09:00",
    doctor: "ThS.BS. Trần Thị Lan", doctorImg: "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=200",
    specialty: "Tim mạch", mode: "online",
    member: "Bố", reason: "Tư vấn kết quả ECG",
    status: "upcoming", kind: "followup", price: 300000, rating: 4.8,
    note: "Mang theo kết quả ECG và xét nghiệm máu gần nhất",
  },
  {
    id: "PA-05", date: "2026-05-17", start: "09:00", end: "09:30",
    doctor: "BS. Nguyễn Minh Tuấn",
    specialty: "Nội tổng quát", mode: "offline",
    address: "P.201 · Tầng 2, 12 Nguyễn Trãi, Q.1",
    member: "Bản thân", reason: "Xét nghiệm máu định kỳ",
    status: "upcoming", kind: "normal", price: 0,
  },
  {
    id: "PA-06", date: "2026-05-13", start: "15:30", end: "16:00",
    doctor: "BS. Trần Minh Hải", specialty: "Tiêu hóa", mode: "offline",
    address: "P.302 · Tầng 3, 12 Nguyễn Trãi, Q.1", room: "P.302",
    member: "Bản thân", reason: "Đau bụng âm ỉ vùng thượng vị",
    status: "pending-clinic", kind: "normal", price: 250000,
    createdBy: "patient",
  },
  {
    id: "PA-07", date: "2026-05-16", start: "10:30", end: "11:00",
    doctor: "BS. Nguyễn Minh Tuấn", doctorImg: "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=200",
    specialty: "Nội tổng quát", mode: "offline",
    address: "P.201 · Tầng 2, 12 Nguyễn Trãi, Q.1", room: "P.201",
    member: "Bản thân", reason: "Tái khám đánh giá huyết áp sau 2 tuần",
    status: "pending-patient", kind: "followup", price: 0, rating: 4.9,
    note: "Bác sĩ đề nghị tái khám sau ca ngày 12/05. Vui lòng xác nhận hoặc đề nghị đổi giờ.",
    createdBy: "doctor",
  },
  // "done" ones stay in state but hidden from calendar → belong to MedicalHistory
  {
    id: "PA-H1", date: "2026-05-11", start: "09:30", end: "10:00",
    doctor: "BS. Nguyễn Minh Tuấn", specialty: "Nội tổng quát", mode: "offline",
    member: "Bản thân", reason: "Khám định kỳ",
    status: "done", kind: "normal", price: 0,
  },
  {
    id: "PA-H2", date: "2026-05-09", start: "14:00", end: "14:30",
    doctor: "BS. Trần Minh Hải", specialty: "Nội tổng quát", mode: "online",
    member: "Mẹ", reason: "Tư vấn đau dạ dày",
    status: "done", kind: "normal", price: 200000,
  },
  {
    id: "PA-H3", date: "2026-05-07", start: "10:30", end: "11:00",
    doctor: "BS. Lê Thu Hằng", specialty: "Nhi khoa", mode: "offline",
    member: "Con trai (Bảo Nam)", reason: "Tiêm phòng cúm mùa",
    status: "cancelled", kind: "normal", price: 300000,
  },
];

const BOOKING_DOCTORS: Doctor[] = [
  {
    id: "D1", name: "BS. Nguyễn Minh Tuấn", specialty: "Nội tổng quát",
    rating: 4.9, reviews: 312, price: 0,
    image: "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=200",
    address: "P.201 · Tầng 2, 12 Nguyễn Trãi, Q.1",
    slotsByDay: { 1:["08:00","09:00","10:00","14:00","15:30"], 2:["08:30","09:30","10:30","14:00"], 3:["08:00","09:00","14:30","16:00"], 4:["09:00","10:00","15:00"], 5:["08:00","09:30","14:00","16:00"], 6:["09:00","10:30"], 0:[] },
    fullyBooked: ["2026-05-14"],
  },
  {
    id: "D2", name: "ThS.BS. Trần Thị Lan", specialty: "Tim mạch",
    rating: 4.8, reviews: 198, price: 300000, priceOnline: 240000,
    image: "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=200",
    address: "P.301 · Tầng 3, 12 Nguyễn Trãi, Q.1",
    slotsByDay: { 1:["09:00","10:00","14:30"], 2:["08:30","10:00","15:00"], 3:["09:30","11:00"], 4:["08:00","10:30","14:00"], 5:["09:00","11:00","15:30"], 6:["10:00"], 0:[] },
  },
  {
    id: "D3", name: "BS. Lê Thu Hằng", specialty: "Nhi khoa",
    rating: 4.9, reviews: 188, price: 300000, priceOnline: 240000,
    image: "https://images.unsplash.com/photo-1594824476967-48c8b964273f?w=200",
    address: "P.201 · Tầng 2, 12 Nguyễn Trãi, Q.1",
    slotsByDay: { 1:["09:30","10:30","13:00","14:30","16:00"], 2:["09:00","10:00","13:30","15:00"], 3:["09:30","11:00","13:00","14:00"], 4:["09:00","10:30","13:00","15:30"], 5:["09:00","10:00","13:30","15:00"], 6:["09:00","10:00","11:00"], 0:[] },
    fullyBooked: ["2026-05-15"],
  },
  {
    id: "D4", name: "BS. Phạm Đức Long", specialty: "Da liễu",
    rating: 4.7, reviews: 156, price: 350000, priceOnline: 280000,
    image: "https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=200",
    address: "P.401 · Tầng 4, 12 Nguyễn Trãi, Q.1",
    slotsByDay: { 1:["10:00","11:00","14:00","15:00","16:00"], 2:["10:30","11:30","14:30","15:30"], 3:["10:00","11:00","14:00","16:00"], 4:["10:00","11:30","15:00","16:30"], 5:["10:00","11:00","14:00","15:00"], 6:[], 0:[] },
  },
];

/* ─── Style helpers ──────────────────────────────────────────── */
function kindTone(k: ApptKind) {
  if (k === "urgent")   return { bar: "bg-red-500",     soft: "bg-red-50",     text: "text-red-700",     label: "Khẩn cấp",    border: "border-red-200" };
  if (k === "followup") return { bar: "bg-emerald-500", soft: "bg-emerald-50", text: "text-emerald-700", label: "Tái khám",    border: "border-emerald-200" };
  return                       { bar: "bg-sky-500",     soft: "bg-sky-50",     text: "text-sky-700",     label: "Khám thường", border: "border-sky-200" };
}

/* ═══════════════════════════════════════════════════════════════
   Main Component — chỉ hiện UPCOMING + IN-PROGRESS
   Đã khám → xem ở Lịch sử khám
═══════════════════════════════════════════════════════════════ */
export function PatientSchedule({ go, onBook, presetSpecialty, onPresetConsumed }: { go?: (k: ViewKey) => void; onBook?: (a: BookedAppt) => void; presetSpecialty?: string; onPresetConsumed?: () => void }) {
  const [appts, setAppts]               = useState<PatientAppt[]>(seedAppts);
  const [mode, setMode]                 = useState<ViewMode>("day");
  const [selectedDate, setSelectedDate] = useState(TODAY);
  const [drawer, setDrawer]             = useState<PatientAppt | null>(null);
  const [booking, setBooking]           = useState(false);
  const [bookingPreset, setBookingPreset] = useState<string | undefined>(presetSpecialty);

  useEffect(() => {
    if (presetSpecialty) {
      setBookingPreset(presetSpecialty);
      setBooking(true);
      onPresetConsumed?.();
    }
  }, [presetSpecialty]);
  const toasts = useToasts();
  const [cancelTarget, setCancelTarget] = useState<PatientAppt | null>(null);

  const showToast = (msg: string) => toasts.push({ message: msg, tone: "success" });

  /** Only upcoming + in-progress shown in calendar */
  const activeAppts = useMemo(() =>
    appts.filter(a => a.status === "upcoming" || a.status === "in-progress" || a.status === "pending-clinic" || a.status === "pending-patient"),
    [appts]);

  const pendingPatientCount = useMemo(() =>
    appts.filter(a => a.status === "pending-patient").length, [appts]);
  const pendingClinicCount = useMemo(() =>
    appts.filter(a => a.status === "pending-clinic").length, [appts]);

  const dayAppts = useMemo(() =>
    activeAppts.filter(a => a.date === selectedDate).sort((a, b) => toMin(a.start) - toMin(b.start)),
    [activeAppts, selectedDate]);

  const counts = useMemo(() => ({
    upcoming:  appts.filter(a => a.status === "upcoming").length,
    urgent:    appts.filter(a => a.status === "upcoming" && a.kind === "urgent").length,
    thisWeek:  activeAppts.filter(a => WEEK_DAYS.some(w => w.iso === a.date)).length,
    doneCount: appts.filter(a => a.status === "done").length,
  }), [appts, activeAppts]);

  const moveDay = (delta: number) => {
    const idx = WEEK_DAYS.findIndex(d => d.iso === selectedDate);
    if (idx < 0) return;
    const next = WEEK_DAYS[Math.max(0, Math.min(WEEK_DAYS.length - 1, idx + delta))];
    setSelectedDate(next.iso);
  };

  const dayLabel = useMemo(() => {
    const d = WEEK_DAYS.find(x => x.iso === selectedDate);
    if (!d) return selectedDate;
    const map: Record<string, string> = { T2:"Thứ Hai", T3:"Thứ Ba", T4:"Thứ Tư", T5:"Thứ Năm", T6:"Thứ Sáu", T7:"Thứ Bảy", CN:"Chủ Nhật" };
    return `${map[d.wd] ?? d.wd} ${String(d.date).padStart(2, "0")}/05/2026`;
  }, [selectedDate]);

  const periodLabel = useMemo(() => {
    if (mode === "day") return dayLabel;
    if (mode === "week") return `${String(WEEK_DAYS[0].date).padStart(2, "0")}/05 – ${String(WEEK_DAYS[6].date).padStart(2, "0")}/05/2026`;
    return "Tháng 5/2026";
  }, [mode, dayLabel]);

  const handleCancel = (appt: PatientAppt) => {
    const prev = appt;
    setAppts(arr => arr.map(a => a.id === appt.id ? { ...a, status: "cancelled" } : a));
    setCancelTarget(null);
    setDrawer(null);
    trackEvent("patient.appt.cancel", { id: appt.id });
    toasts.push({
      message: `Đã hủy lịch khám: ${appt.doctor}`,
      tone: "warning",
      onUndo: () => {
        setAppts(arr => arr.map(a => a.id === prev.id ? prev : a));
        trackEvent("patient.appt.cancel.undo", { id: appt.id });
      },
    });
  };

  const handleConfirmPending = (appt: PatientAppt) => {
    const prev = appt;
    setAppts(arr => arr.map(a => a.id === appt.id ? { ...a, status: "upcoming" } : a));
    setDrawer(null);
    trackEvent("patient.appt.confirm", { id: appt.id });
    toasts.push({
      message: `Đã xác nhận lịch tái khám với ${appt.doctor}`,
      tone: "success",
      onUndo: () => setAppts(arr => arr.map(a => a.id === prev.id ? prev : a)),
    });
  };

  const handleRequestReschedule = (appt: PatientAppt) => {
    const prev = appt;
    setAppts(arr => arr.map(a => a.id === appt.id ? { ...a, status: "pending-clinic", note: "Bạn đã đề nghị đổi giờ — đang chờ phòng khám sắp xếp lại." } : a));
    setDrawer(null);
    trackEvent("patient.appt.reschedule", { id: appt.id });
    toasts.push({
      message: "Đã gửi đề nghị đổi giờ tới phòng khám",
      tone: "info",
      onUndo: () => setAppts(arr => arr.map(a => a.id === prev.id ? prev : a)),
    });
  };

  const handleNewAppt = (a: PatientAppt) => {
    setAppts(arr => [...arr, a]);
    setBooking(false);
    setSelectedDate(a.date);
    if (mode === "month") setMode("day");
    showToast(`Đã gửi yêu cầu đặt lịch tới phòng khám — chờ duyệt`);
    if (onBook) {
      onBook({
        id: a.id, doctor: a.doctor, specialty: a.specialty,
        date: a.date.split("-").reverse().join("/"),
        time: a.start, mode: a.mode, member: a.member,
        reason: a.reason, address: a.address ?? "", price: a.price,
      });
    }
  };

  return (
    <div className="space-y-5 relative">
      {/* ── Header ── */}
      <div className="flex items-end justify-between gap-3 flex-wrap">
        <div className="min-w-0">
          <h2 className="text-slate-900" style={{ fontSize: "28px", fontWeight: 700 }}>Lịch khám sắp tới</h2>
          <p className="text-slate-500 mt-1">
            {periodLabel} ·{" "}
            <span className="text-sky-600" style={{ fontWeight: 600 }}>{counts.upcoming}</span> lịch chờ khám ·{" "}
            <span className="text-emerald-600">{counts.thisWeek}</span> trong tuần này
            {counts.urgent > 0 && <> · <span className="text-red-600">{counts.urgent}</span> khẩn cấp</>}
          </p>
        </div>
        <div className="flex items-center gap-2 flex-wrap shrink-0">
          <button onClick={() => moveDay(-1)} className="w-9 h-9 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 flex items-center justify-center text-slate-600"><ChevronLeft className="w-4 h-4" /></button>
          <button onClick={() => setSelectedDate(TODAY)} className="px-3 h-9 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-sm text-slate-700" style={{ fontWeight: 500 }}>Hôm nay</button>
          <button onClick={() => moveDay(1)} className="w-9 h-9 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 flex items-center justify-center text-slate-600"><ChevronRight className="w-4 h-4" /></button>

          <div className="ml-1 inline-flex rounded-lg border border-slate-200 bg-white overflow-hidden">
            {(["day", "week", "month"] as ViewMode[]).map(m => (
              <button key={m} onClick={() => setMode(m)}
                className={`px-3 h-9 text-sm transition-colors ${mode === m ? "bg-sky-600 text-white" : "text-slate-600 hover:bg-slate-50"}`}
                style={{ fontWeight: 500 }}>
                {m === "day" ? "Ngày" : m === "week" ? "Tuần" : "Tháng"}
              </button>
            ))}
          </div>
          <button onClick={() => setBooking(true)}
            className="ml-1 px-4 h-9 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-sm flex items-center gap-1.5 shadow-sm shadow-sky-200 transition-colors"
            style={{ fontWeight: 600 }}>
            <Plus className="w-4 h-4" /> Đặt lịch mới
          </button>
        </div>
      </div>

      {/* ── Medical History redirect banner ──────────────────────
          Phân biệt rõ: màn này = lịch HẸN sắp tới
                        Lịch sử khám = hồ sơ y tế đã khám xong
      ─────────────────────────────────────────────────────────── */}
      {pendingClinicCount > 0 && (
        <div className="flex items-center gap-3 px-4 py-2.5 rounded-xl bg-sky-50/70 border border-sky-100 text-sm text-sky-800">
          <AlertCircle className="w-4 h-4 text-sky-600 shrink-0" />
          <span>
            <span style={{ fontWeight: 600 }}>{pendingClinicCount} lịch</span> bạn vừa đặt đang chờ phòng khám duyệt — chúng tôi sẽ báo lại trong vòng 30 phút.
          </span>
        </div>
      )}

      {/* ── Date carousel ── */}
      {mode === "day" && (
        <DateCarousel days={WEEK_DAYS} selected={selectedDate} onSelect={setSelectedDate} appts={activeAppts} />
      )}

      {/* ── Views ── */}
      {mode === "day" && (
        <DayListView dayLabel={dayLabel} appts={dayAppts} onView={setDrawer} onCancel={setCancelTarget} go={go} />
      )}
      {mode === "week" && (
        <WeekView days={WEEK_DAYS} appts={activeAppts} onView={setDrawer}
          onPickDay={iso => { setSelectedDate(iso); setMode("day"); }} />
      )}
      {mode === "month" && (
        <MonthView days={MONTH_DAYS} appts={activeAppts}
          onPickDay={iso => { setSelectedDate(iso); setMode("day"); }} />
      )}

      {drawer && <ApptDrawer
        appt={drawer}
        onClose={() => setDrawer(null)}
        onCancel={a => { setDrawer(null); setCancelTarget(a); }}
        onConfirm={handleConfirmPending}
        onRequestReschedule={handleRequestReschedule}
      />}

      {cancelTarget && (
        <ConfirmModal
          title="Hủy lịch khám?"
          body={`Bạn sắp hủy lịch khám với ${cancelTarget.doctor} vào ${cancelTarget.start} ngày ${cancelTarget.date.split("-").reverse().join("/")}. Hành động này không thể hoàn tác.`}
          confirmLabel="Hủy lịch"
          confirmCls="bg-red-600 hover:bg-red-700"
          onConfirm={() => handleCancel(cancelTarget)}
          onClose={() => setCancelTarget(null)}
        />
      )}

      {booking && (
        <BookingModal
          onClose={() => { setBooking(false); setBookingPreset(undefined); }}
          onBook={handleNewAppt}
          presetSpecialty={bookingPreset}
        />
      )}

      <ToastHost items={toasts.items} onDismiss={toasts.dismiss} />
    </div>
  );
}

/* ─── Date Carousel ──────────────────────────────────────────── */
function DateCarousel({ days, selected, onSelect, appts }: {
  days: typeof WEEK_DAYS; selected: string; onSelect: (iso: string) => void; appts: PatientAppt[];
}) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-3 shadow-sm">
      <div className="grid grid-cols-7 gap-2">
        {days.map(d => {
          const active = d.iso === selected;
          const dayAppts = appts.filter(a => a.date === d.iso);
          const hasUrgent = dayAppts.some(a => a.kind === "urgent");
          return (
            <button key={d.iso} onClick={() => onSelect(d.iso)}
              className={`relative rounded-xl p-3 text-center border transition-all ${
                active
                  ? "bg-gradient-to-br from-cyan-500 to-sky-500 text-white border-transparent shadow-md shadow-sky-500/20"
                  : d.today ? "border-sky-200 text-slate-700 hover:bg-sky-50"
                  : "border-slate-100 text-slate-600 hover:bg-slate-50"
              }`}>
              <div className={`text-xs ${active ? "text-white/80" : "text-slate-400"}`}>{d.wd}</div>
              <div className="mt-1" style={{ fontWeight: 700, fontSize: "18px" }}>{d.date}</div>
              <div className={`text-xs mt-1 ${active ? "text-white/80" : "text-slate-400"}`}>
                {d.today ? "Hôm nay" : dayAppts.length ? `${dayAppts.length} lịch` : "—"}
              </div>
              {hasUrgent && <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-red-500 animate-pulse" />}
              {dayAppts.length > 0 && !hasUrgent && <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-sky-400" />}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* ─── Day List View ──────────────────────────────────────────── */
function DayListView({ dayLabel, appts, onView, onCancel, go }: {
  dayLabel: string; appts: PatientAppt[];
  onView: (a: PatientAppt) => void; onCancel: (a: PatientAppt) => void;
  go?: (k: ViewKey) => void;
}) {
  const morning   = appts.filter(a => toMin(a.start) < 12 * 60);
  const afternoon = appts.filter(a => toMin(a.start) >= 12 * 60);
  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm">
      <div className="px-6 py-4 border-b border-slate-100 flex items-center gap-2">
        <CalendarClock className="w-4 h-4 text-sky-600" />
        <h3 className="text-slate-900" style={{ fontSize: "16px", fontWeight: 600 }}>{dayLabel}</h3>
        <span className="text-xs text-slate-500">· {appts.length} lịch sắp tới</span>
      </div>
      <div className="p-3 space-y-2">
        {appts.length === 0 && (
          <div className="text-center py-12 text-slate-400 space-y-3">
            <CalendarCheck className="w-10 h-10 mx-auto opacity-30" />
            <div className="text-sm">Không có lịch khám sắp tới ngày này</div>
            <div className="flex items-center justify-center gap-3 text-xs flex-wrap">
              <button onClick={() => go?.("medical-history")} className="flex items-center gap-1.5 text-emerald-600 hover:underline">
                <History className="w-3.5 h-3.5" /> Xem lịch sử khám
              </button>
              <span className="text-slate-300">·</span>
              <span className="text-slate-400">hoặc nhấn "Đặt lịch mới" để thêm lịch</span>
            </div>
          </div>
        )}
        {morning.map(a => <ApptCard key={a.id} appt={a} onView={onView} onCancel={onCancel} />)}
        {morning.length > 0 && afternoon.length > 0 && (
          <div className="rounded-xl border border-dashed border-amber-200 bg-amber-50/40 px-4 py-2.5 flex items-center gap-3 text-amber-700 text-sm">
            <Coffee className="w-4 h-4" />
            <span style={{ fontWeight: 500 }}>Nghỉ trưa</span>
            <span className="text-xs text-amber-600/80">12:00 – 13:00</span>
          </div>
        )}
        {afternoon.map(a => <ApptCard key={a.id} appt={a} onView={onView} onCancel={onCancel} />)}
      </div>
    </div>
  );
}

/* ─── Appointment Card ───────────────────────────────────────── */
function ApptCard({ appt, onView, onCancel }: {
  appt: PatientAppt; onView: (a: PatientAppt) => void; onCancel: (a: PatientAppt) => void;
}) {
  const kt  = kindTone(appt.kind);
  const dur = toMin(appt.end) - toMin(appt.start);
  return (
    <div onClick={() => onView(appt)}
      className={`group relative rounded-xl bg-white border transition-all cursor-pointer overflow-hidden ${
        appt.kind === "urgent" ? "border-red-200 ring-1 ring-red-100" : "border-slate-200"
      } hover:shadow-md hover:border-sky-300`}>
      <div className={`absolute left-0 top-0 bottom-0 w-1.5 ${kt.bar}`} />
      <div className="pl-4 pr-4 py-3 flex items-start gap-4">
        <div className="w-16 shrink-0">
          <div className="text-sky-700" style={{ fontWeight: 700 }}>{appt.start}</div>
          <div className="text-xs text-slate-400">{dur} phút</div>
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <KindBadge kind={appt.kind} />
            <StatusBadge status={appt.status} />
            <span className="text-slate-900" style={{ fontWeight: 600 }}>{appt.doctor}</span>
          </div>
          <div className="text-sm text-slate-600 mt-0.5">{appt.reason}</div>
          <div className="flex items-center gap-3 flex-wrap mt-1.5">
            <span className="text-xs text-slate-500 flex items-center gap-1">
              <Stethoscope className="w-3 h-3" /> {appt.specialty}
            </span>
            <span className="text-xs text-slate-400">·</span>
            <span className="text-xs text-slate-500 flex items-center gap-1">
              {appt.mode === "online"
                ? <><Wifi className="w-3 h-3 text-sky-500" /> Khám online</>
                : <><Building2 className="w-3 h-3 text-slate-400" /> {appt.room ?? "Tại phòng khám"}</>}
            </span>
            {appt.member !== "Bản thân" && (
              <>
                <span className="text-xs text-slate-400">·</span>
                <span className="text-xs text-slate-500 flex items-center gap-1"><User className="w-3 h-3" /> {appt.member}</span>
              </>
            )}
          </div>
          {appt.note && (
            <div className="mt-2 flex items-start gap-1.5 text-xs text-amber-700 bg-amber-50 rounded-lg px-2.5 py-1.5 border border-amber-100">
              <BellRing className="w-3 h-3 shrink-0 mt-0.5" />
              <span className="line-clamp-1">{appt.note}</span>
            </div>
          )}
        </div>
        <div className="shrink-0 flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
          {appt.mode === "online" && (
            <button onClick={e => { e.stopPropagation(); }}
              className="px-2.5 h-8 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-xs flex items-center gap-1 shadow-sm"
              style={{ fontWeight: 600 }}>
              <Video className="w-3.5 h-3.5" /> Tham gia
            </button>
          )}
          <button onClick={e => { e.stopPropagation(); onView(appt); }}
            className="px-2.5 h-8 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs flex items-center gap-1"
            style={{ fontWeight: 500 }}>
            <FileText className="w-3.5 h-3.5" /> Chi tiết
          </button>
          <button onClick={e => { e.stopPropagation(); onCancel(appt); }}
            className="px-2.5 h-8 rounded-lg border border-red-200 bg-white hover:bg-red-50 text-red-600 text-xs flex items-center gap-1"
            style={{ fontWeight: 500 }}>
            <X className="w-3.5 h-3.5" /> Hủy
          </button>
        </div>
      </div>
    </div>
  );
}

/* ─── Badges ─────────────────────────────────────────────────── */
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
    "pending-clinic":  { label: "Chờ phòng khám duyệt", cls: "bg-amber-50 text-amber-700 border-amber-200", pulse: true },
    "pending-patient": { label: "Chờ bạn xác nhận",     cls: "bg-amber-50 text-amber-700 border-amber-200", pulse: true },
    upcoming:      { label: "Sắp tới",    cls: "bg-sky-50 text-sky-700 border-sky-200",           pulse: true },
    "in-progress": { label: "Đang khám",  cls: "bg-violet-50 text-violet-700 border-violet-200",  pulse: true },
    done:          { label: "Đã hoàn thành", cls: "bg-emerald-50 text-emerald-700 border-emerald-200", icon: <CheckCircle2 className="w-3 h-3" /> },
    cancelled:     { label: "Đã hủy",     cls: "bg-red-50 text-red-700 border-red-200",           icon: <XCircle className="w-3 h-3" /> },
  };
  const m = map[status];
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full border text-xs ${m.cls}`} style={{ fontWeight: 500 }}>
      {m.pulse && <span className="w-1.5 h-1.5 rounded-full bg-current animate-pulse" />}
      {m.icon}
      {m.label}
    </span>
  );
}

/* ─── Day Timeline View ──────────────────────────────────────── */
function DayTimelineView({ appts, onView }: { appts: PatientAppt[]; onView: (a: PatientAppt) => void }) {
  const DAY_START = 7 * 60 + 30;
  const DAY_END   = 18 * 60;
  const PX_PER_MIN = 2.2;
  const height = (DAY_END - DAY_START) * PX_PER_MIN;
  const hours: number[] = [];
  for (let h = 8; h <= 18; h++) hours.push(h);

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4">
      <div className="flex pt-2">
        <div className="w-14 shrink-0 relative" style={{ height }}>
          {hours.map(h => (
            <div key={h} className="absolute left-0 right-2 text-xs text-slate-400 text-right"
              style={{ top: (h * 60 - DAY_START) * PX_PER_MIN - 7 }}>
              {String(h).padStart(2, "0")}:00
            </div>
          ))}
        </div>
        <div className="flex-1 min-w-0 relative border-l border-slate-100" style={{ height }}>
          {hours.map(h => (
            <div key={h} className="absolute inset-x-0 border-t border-slate-100"
              style={{ top: (h * 60 - DAY_START) * PX_PER_MIN }} />
          ))}
          {appts.map(a => {
            const top = (toMin(a.start) - DAY_START) * PX_PER_MIN;
            const hgt = Math.max(24, (toMin(a.end) - toMin(a.start)) * PX_PER_MIN);
            const kt  = kindTone(a.kind);
            return (
              <button key={a.id} onClick={() => onView(a)}
                className={`absolute left-2 right-2 rounded-xl overflow-hidden shadow-sm border ${kt.border} ${kt.soft} text-left transition-all hover:shadow-md hover:scale-[1.01]`}
                style={{ top, height: hgt }}>
                <div className={`absolute left-0 top-0 bottom-0 w-1 ${kt.bar}`} />
                <div className="pl-3 pr-2 py-1 h-full flex flex-col justify-center gap-0.5">
                  <div className={`text-xs ${kt.text} truncate`} style={{ fontWeight: 700 }}>{a.start} · {a.doctor}</div>
                  {hgt > 40 && <div className="text-xs text-slate-600 truncate">{a.reason}</div>}
                </div>
              </button>
            );
          })}
          {appts.length === 0 && (
            <div className="absolute inset-0 flex items-center justify-center text-slate-300 text-sm">
              Không có lịch sắp tới
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ─── Week View ──────────────────────────────────────────────── */
function WeekView({ days, appts, onView, onPickDay }: {
  days: typeof WEEK_DAYS; appts: PatientAppt[];
  onView: (a: PatientAppt) => void; onPickDay: (iso: string) => void;
}) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
      <div className="grid grid-cols-7 border-b border-slate-100">
        {days.map(d => (
          <div key={d.iso} className={`p-3 text-center border-r border-slate-100 last:border-r-0 ${d.today ? "bg-sky-50" : ""}`}>
            <div className="text-xs text-slate-400">{d.wd}</div>
            <div className={`mt-1 text-sm ${d.today ? "text-sky-700" : "text-slate-700"}`} style={{ fontWeight: 700 }}>{d.date}</div>
          </div>
        ))}
      </div>
      <div className="grid grid-cols-7 divide-x divide-slate-100 min-h-40">
        {days.map(d => {
          const dayAppts = appts.filter(a => a.date === d.iso).sort((a, b) => toMin(a.start) - toMin(b.start));
          return (
            <div key={d.iso} className={`p-2 space-y-1 ${d.today ? "bg-sky-50/50" : ""}`}>
              {dayAppts.map(a => {
                const kt = kindTone(a.kind);
                return (
                  <button key={a.id} onClick={() => onView(a)}
                    className={`w-full text-left rounded-lg px-2 py-1.5 text-xs border ${kt.soft} ${kt.border} hover:shadow-sm transition-all`}>
                    <div className={`truncate ${kt.text}`} style={{ fontWeight: 600 }}>{a.start}</div>
                    <div className="text-slate-600 truncate">{a.doctor.split(" ").slice(-2).join(" ")}</div>
                  </button>
                );
              })}
              {dayAppts.length === 0 && (
                <button onClick={() => onPickDay(d.iso)}
                  className="w-full h-full min-h-16 flex items-center justify-center text-slate-300 hover:text-sky-400 transition-colors">
                  <Plus className="w-4 h-4" />
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ─── Month View ─────────────────────────────────────────────── */
function MonthView({ days, appts, onPickDay }: {
  days: typeof MONTH_DAYS; appts: PatientAppt[]; onPickDay: (iso: string) => void;
}) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
      <div className="grid grid-cols-7 border-b border-slate-100">
        {["T2","T3","T4","T5","T6","T7","CN"].map(l => (
          <div key={l} className="p-3 text-center text-xs text-slate-400" style={{ fontWeight: 600 }}>{l}</div>
        ))}
      </div>
      <div className="grid grid-cols-7 divide-x divide-y divide-slate-100">
        {days.map((d, i) => {
          const dayAppts = d.iso ? appts.filter(a => a.date === d.iso) : [];
          return (
            <button key={i} onClick={() => d.iso && onPickDay(d.iso)} disabled={!d.iso}
              className={`min-h-20 p-2 text-left transition-colors ${d.muted ? "bg-slate-50/50" : d.today ? "bg-sky-50" : "hover:bg-slate-50"} disabled:cursor-default`}>
              <div className={`text-sm mb-1 w-7 h-7 flex items-center justify-center rounded-full ${
                d.today ? "bg-sky-600 text-white" : d.muted ? "text-slate-300" : "text-slate-700"
              }`} style={{ fontWeight: d.today ? 700 : 400 }}>
                {d.date}
              </div>
              <div className="space-y-0.5">
                {dayAppts.slice(0, 2).map(a => {
                  const kt = kindTone(a.kind);
                  return (
                    <div key={a.id} className={`text-[10px] rounded px-1 py-0.5 truncate ${kt.soft} ${kt.text}`} style={{ fontWeight: 500 }}>
                      {a.start} {a.doctor.split(" ").slice(-1)[0]}
                    </div>
                  );
                })}
                {dayAppts.length > 2 && <div className="text-[10px] text-slate-400">+{dayAppts.length - 2} lịch</div>}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* ─── Appointment Drawer ─────────────────────────────────────── */
function ApptDrawer({ appt, onClose, onCancel, onConfirm, onRequestReschedule }: {
  appt: PatientAppt; onClose: () => void; onCancel: (a: PatientAppt) => void;
  onConfirm: (a: PatientAppt) => void; onRequestReschedule: (a: PatientAppt) => void;
}) {
  const kt  = kindTone(appt.kind);
  const dur = toMin(appt.end) - toMin(appt.start);
  return (
    <div className="fixed inset-0 z-40 flex justify-end" onClick={onClose}>
      <div className="absolute inset-0 bg-black/20 backdrop-blur-[1px]" />
      <div className="relative w-full max-w-sm bg-white shadow-2xl flex flex-col h-full overflow-y-auto" onClick={e => e.stopPropagation()}>
        <div className={`h-1.5 w-full ${kt.bar}`} />
        <div className="p-5 flex items-start justify-between gap-3 border-b border-slate-100">
          <div>
            <div className="flex items-center gap-2 flex-wrap"><KindBadge kind={appt.kind} /><StatusBadge status={appt.status} /></div>
            <div className="mt-2 text-slate-900" style={{ fontWeight: 700, fontSize: "17px" }}>{appt.reason}</div>
          </div>
          <button onClick={onClose} className="w-8 h-8 rounded-lg hover:bg-slate-100 text-slate-400 flex items-center justify-center shrink-0">
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="flex-1 p-5 space-y-4">
          <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 border border-slate-100">
            {appt.doctorImg
              ? <ImageWithFallback src={appt.doctorImg} alt={appt.doctor} className="w-12 h-12 rounded-full object-cover shrink-0" />
              : <div className="w-12 h-12 rounded-full bg-gradient-to-br from-violet-400 to-sky-400 flex items-center justify-center text-white shrink-0" style={{ fontWeight: 700 }}>
                  {appt.doctor.split(" ").slice(-2).map(s => s[0]).join("")}
                </div>
            }
            <div>
              <div className="text-slate-900" style={{ fontWeight: 600 }}>{appt.doctor}</div>
              <div className="text-sm text-slate-500">{appt.specialty}</div>
              {appt.rating && (
                <div className="flex items-center gap-1 mt-1">
                  {[1,2,3,4,5].map(s => (
                    <Star key={s} className={`w-3 h-3 ${s <= Math.round(appt.rating!) ? "fill-amber-400 text-amber-400" : "text-slate-200"}`} />
                  ))}
                  <span className="text-xs text-slate-500 ml-1">{appt.rating}</span>
                </div>
              )}
            </div>
          </div>
          <div className="space-y-3">
            <InfoRow icon={<Clock className="w-4 h-4 text-sky-500" />} label="Thời gian">
              <span style={{ fontWeight: 600 }}>{appt.start} – {appt.end}</span>
              <span className="text-slate-500 text-xs ml-2">({dur} phút)</span>
            </InfoRow>
            <InfoRow icon={<CalendarCheck className="w-4 h-4 text-sky-500" />} label="Ngày khám">
              {appt.date.split("-").reverse().join("/")}
            </InfoRow>
            <InfoRow icon={appt.mode === "online" ? <Wifi className="w-4 h-4 text-sky-500" /> : <Building2 className="w-4 h-4 text-slate-400" />} label="Hình thức">
              <span className={appt.mode === "online" ? "text-sky-700" : ""} style={{ fontWeight: 500 }}>
                {appt.mode === "online" ? "Khám online" : "Tại phòng khám"}
              </span>
            </InfoRow>
            {appt.address && <InfoRow icon={<MapPin className="w-4 h-4 text-slate-400" />} label="Địa chỉ">{appt.address}</InfoRow>}
            <InfoRow icon={<User className="w-4 h-4 text-slate-400" />} label="Người khám">{appt.member}</InfoRow>
            {appt.price > 0 && (
              <InfoRow icon={<FileText className="w-4 h-4 text-slate-400" />} label="Phí khám">
                <span style={{ fontWeight: 700 }}>{appt.price.toLocaleString("vi-VN")}đ</span>
              </InfoRow>
            )}
            {appt.price === 0 && (
              <InfoRow icon={<Heart className="w-4 h-4 text-emerald-500" />} label="Phí khám">
                <span className="text-emerald-600" style={{ fontWeight: 600 }}>Miễn phí</span>
              </InfoRow>
            )}
            {appt.note && (
              <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-sm text-amber-800 flex gap-2">
                <AlertCircle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                <span>{appt.note}</span>
              </div>
            )}
          </div>
        </div>
        {(appt.status === "pending-clinic" || appt.status === "pending-patient") && (
          <div className="px-5 pb-3">
            <FlowSteps
              steps={[
                { label: "Gửi yêu cầu", state: "done" },
                { label: "QLPK duyệt",  state: appt.status === "pending-clinic" ? "current" : "done" },
                { label: appt.createdBy === "doctor" ? "Bạn xác nhận" : "Hoàn tất", state: appt.status === "pending-patient" ? "current" : "todo" },
              ]}
            />
          </div>
        )}
        <div className="p-4 border-t border-slate-100 space-y-2">
          {appt.status === "pending-patient" ? (
            <>
              <button onClick={() => onConfirm(appt)} className="w-full h-10 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm flex items-center justify-center gap-2" style={{ fontWeight: 600 }}>
                <CheckCircle2 className="w-4 h-4" /> Xác nhận tham gia
              </button>
              <div className="grid grid-cols-2 gap-2">
                <button onClick={() => onRequestReschedule(appt)} className="h-10 rounded-xl border border-amber-200 hover:bg-amber-50 text-amber-700 text-sm flex items-center justify-center gap-1.5" style={{ fontWeight: 500 }}>
                  <CalendarClock className="w-4 h-4" /> Đề nghị đổi giờ
                </button>
                <button onClick={() => onCancel(appt)} className="h-10 rounded-xl border border-red-200 hover:bg-red-50 text-red-600 text-sm flex items-center justify-center gap-1.5" style={{ fontWeight: 500 }}>
                  <XCircle className="w-4 h-4" /> Từ chối
                </button>
              </div>
            </>
          ) : appt.status === "pending-clinic" ? (
            <>
              <div className="px-3 py-2.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-800 flex items-start gap-2">
                <AlertCircle className="w-3.5 h-3.5 mt-0.5 shrink-0 text-amber-600" />
                <span>Yêu cầu đang chờ phòng khám duyệt. Bạn có thể huỷ trước khi được xác nhận.</span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button onClick={() => onCancel(appt)} className="h-10 rounded-xl border border-red-200 hover:bg-red-50 text-red-600 text-sm flex items-center justify-center gap-1.5" style={{ fontWeight: 500 }}>
                  <XCircle className="w-4 h-4" /> Hủy yêu cầu
                </button>
                <button onClick={onClose} className="h-10 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-sm flex items-center justify-center gap-1.5" style={{ fontWeight: 500 }}>
                  <X className="w-4 h-4" /> Đóng
                </button>
              </div>
            </>
          ) : (
            <>
              {appt.mode === "online" && (
                <button className="w-full h-10 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm flex items-center justify-center gap-2" style={{ fontWeight: 600 }}>
                  <Video className="w-4 h-4" /> Tham gia khám online
                </button>
              )}
              <div className="grid grid-cols-2 gap-2">
                <button onClick={() => onCancel(appt)} className="h-10 rounded-xl border border-red-200 hover:bg-red-50 text-red-600 text-sm flex items-center justify-center gap-1.5" style={{ fontWeight: 500 }}>
                  <XCircle className="w-4 h-4" /> Hủy lịch
                </button>
                <button onClick={onClose} className="h-10 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-sm flex items-center justify-center gap-1.5" style={{ fontWeight: 500 }}>
                  <X className="w-4 h-4" /> Đóng
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function InfoRow({ icon, label, children }: { icon: React.ReactNode; label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-start gap-3">
      <span className="mt-0.5 shrink-0 text-slate-400">{icon}</span>
      <div className="flex-1 min-w-0">
        <div className="text-[10px] text-slate-400 uppercase tracking-wider" style={{ fontWeight: 600 }}>{label}</div>
        <div className="text-sm text-slate-800 mt-0.5">{children}</div>
      </div>
    </div>
  );
}

/* ─── Confirm Modal ──────────────────────────────────────────── */
function ConfirmModal({ title, body, confirmLabel, confirmCls, onConfirm, onClose }: {
  title: string; body: string; confirmLabel: string; confirmCls: string;
  onConfirm: () => void; onClose: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="absolute inset-0 bg-black/25 backdrop-blur-[1px]" />
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6" onClick={e => e.stopPropagation()}>
        <div className="flex items-center gap-2 mb-3">
          <AlertCircle className="w-5 h-5 text-red-500 shrink-0" />
          <h3 className="text-slate-900" style={{ fontWeight: 700, fontSize: "17px" }}>{title}</h3>
        </div>
        <p className="text-sm text-slate-600 leading-relaxed mb-5">{body}</p>
        <div className="flex gap-2 justify-end">
          <button onClick={onClose} className="px-4 h-10 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-sm" style={{ fontWeight: 500 }}>Giữ lại</button>
          <button onClick={onConfirm} className={`px-4 h-10 rounded-xl text-white text-sm ${confirmCls}`} style={{ fontWeight: 600 }}>{confirmLabel}</button>
        </div>
      </div>
    </div>
  );
}

/* ─── Booking Modal ──────────────────────────────────────────── */
const BOOKING_STEPS = ["Chọn bác sĩ", "Chọn ngày & giờ", "Xác nhận", "Hoàn tất"];

function BookingModal({ onClose, onBook, presetSpecialty }: { onClose: () => void; onBook: (a: PatientAppt) => void; presetSpecialty?: string }) {
  const [step, setStep]           = useState(0);
  const [bookMode, setBookMode]   = useState<"online" | "offline">(() => {
    if (typeof window === "undefined") return "online";
    return (window.localStorage.getItem("fc.patient.bookMode") as "online" | "offline") ?? "online";
  });
  const [selDoctor, setSelDoctor] = useState<Doctor | null>(null);
  const [selDate, setSelDate]     = useState<Date | null>(null);
  const [selTime, setSelTime]     = useState<string | null>(null);
  const [member, setMember]       = useState(() => {
    if (typeof window === "undefined") return "Bản thân";
    return window.localStorage.getItem("fc.patient.member") ?? "Bản thân";
  });
  const [reason, setReason]       = useState("");
  const [note, setNote]           = useState("");
  const specialties = useMemo(() => {
    const set = new Set<string>();
    BOOKING_DOCTORS.forEach(d => set.add(d.specialty));
    return ["Tất cả", ...Array.from(set)];
  }, []);
  const [specialtyFilter, setSpecialtyFilter] = useState<string>(
    () => presetSpecialty && BOOKING_DOCTORS.some(d => d.specialty === presetSpecialty) ? presetSpecialty : "Tất cả",
  );
  const filteredDoctors = useMemo(
    () => specialtyFilter === "Tất cả" ? BOOKING_DOCTORS : BOOKING_DOCTORS.filter(d => d.specialty === specialtyFilter),
    [specialtyFilter],
  );

  const submit = () => {
    if (!selDoctor || !selDate || !selTime || !reason) return;
    try {
      window.localStorage.setItem("fc.patient.bookMode", bookMode);
      window.localStorage.setItem("fc.patient.member", member);
    } catch { /* ignore */ }
    const dateIso = toDateKey(selDate);
    const price   = bookMode === "online" && selDoctor.priceOnline ? selDoctor.priceOnline : selDoctor.price;
    const endMin  = toMin(selTime) + 30;
    const endStr  = `${String(Math.floor(endMin / 60)).padStart(2, "0")}:${String(endMin % 60).padStart(2, "0")}`;
    onBook({
      id: `PA-${Date.now()}`, date: dateIso,
      start: selTime, end: endStr,
      doctor: selDoctor.name, doctorImg: selDoctor.image,
      specialty: selDoctor.specialty, mode: bookMode,
      address: bookMode === "offline" ? selDoctor.address : undefined,
      member, reason, note: note || undefined,
      status: "pending-clinic", kind: "normal", price, rating: selDoctor.rating,
      createdBy: "patient",
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="absolute inset-0 bg-black/25 backdrop-blur-[1px]" />
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-3xl h-[640px] flex flex-col overflow-hidden" onClick={e => e.stopPropagation()}>
        {/* header */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-100 shrink-0">
          <div>
            <h2 className="text-slate-900" style={{ fontWeight: 700, fontSize: "18px" }}>Đặt lịch khám mới</h2>
            <p className="text-xs text-slate-500 mt-0.5">{BOOKING_STEPS[step]}</p>
          </div>
          <button onClick={onClose} className="w-8 h-8 rounded-lg hover:bg-slate-100 text-slate-400 flex items-center justify-center">
            <X className="w-4 h-4" />
          </button>
        </div>
        {/* stepper */}
        <div className="px-5 pt-3 shrink-0">
          <div className="flex items-center">
            {BOOKING_STEPS.map((label, i) => {
              const done = i < step; const active = i === step;
              return (
                <div key={i} className="flex items-center flex-1 last:flex-none">
                  <div className="flex flex-col items-center gap-1 shrink-0">
                    <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs ${done ? "bg-emerald-500 text-white" : active ? "bg-sky-500 text-white" : "bg-slate-100 text-slate-400"}`} style={{ fontWeight: 600 }}>
                      {done ? <Check className="w-3.5 h-3.5" /> : i + 1}
                    </div>
                    <span className={`text-[10px] hidden sm:block whitespace-nowrap ${active ? "text-sky-600" : done ? "text-emerald-600" : "text-slate-400"}`} style={{ fontWeight: active ? 600 : 400 }}>{label}</span>
                  </div>
                  {i < BOOKING_STEPS.length - 1 && <div className={`flex-1 h-0.5 mx-2 mb-4 ${done ? "bg-emerald-400" : "bg-slate-200"}`} />}
                </div>
              );
            })}
          </div>
        </div>
        {/* body */}
        <div className="flex-1 min-h-0 px-5 py-4 overflow-hidden">
          {step === 0 && (
            <div className="h-full flex flex-col gap-3">
              <div className="flex items-center gap-3 flex-wrap shrink-0">
                <div className="flex bg-slate-100 p-1 rounded-xl">
                  {(["online","offline"] as const).map(m => (
                    <button key={m} onClick={() => setBookMode(m)}
                      className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 text-xs transition-colors ${bookMode === m ? "bg-white shadow-sm text-slate-800" : "text-slate-500"}`} style={{ fontWeight: 500 }}>
                      {m === "online" ? <><Wifi className="w-3.5 h-3.5" /> Online</> : <><Building2 className="w-3.5 h-3.5" /> Phòng khám</>}
                    </button>
                  ))}
                </div>
                <div className="flex items-center gap-1.5 flex-wrap">
                  {specialties.map(s => {
                    const active = specialtyFilter === s;
                    return (
                      <button key={s} onClick={() => setSpecialtyFilter(s)}
                        className={`px-2.5 h-7 rounded-lg border text-xs transition-colors ${active ? "bg-sky-600 border-sky-600 text-white" : "bg-white border-slate-200 text-slate-600 hover:border-slate-300"}`}
                        style={{ fontWeight: active ? 600 : 500 }}>
                        {s}
                      </button>
                    );
                  })}
                </div>
              </div>
              <div className="flex-1 min-h-0">
                {filteredDoctors.length === 0 ? (
                  <div className="h-full flex items-center justify-center text-sm text-slate-400">
                    Không có bác sĩ thuộc chuyên khoa này.
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-2.5 h-full content-start">
                    {filteredDoctors.map(d => {
                      const dp = bookMode === "online" && d.priceOnline ? d.priceOnline : d.price;
                      const isSel = selDoctor?.id === d.id;
                      return (
                        <button key={d.id} onClick={() => setSelDoctor(d)}
                          className={`text-left p-3 rounded-xl border transition-all ${isSel ? "border-sky-400 bg-sky-50/50 shadow-md" : "bg-white border-slate-200 hover:shadow-sm hover:border-slate-300"}`}>
                          <div className="flex gap-2.5">
                            <ImageWithFallback src={d.image} alt={d.name} className="w-11 h-11 rounded-xl object-cover shrink-0" />
                            <div className="flex-1 min-w-0">
                              <div className="text-slate-900 truncate text-sm" style={{ fontWeight: 600 }}>{d.name}</div>
                              <div className="text-xs text-slate-500 flex items-center gap-1 mt-0.5 truncate"><Stethoscope className="w-3 h-3 shrink-0" /> {d.specialty}</div>
                              <div className="flex items-center gap-1 mt-0.5">
                                <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                                <span className="text-xs text-slate-700">{d.rating}</span>
                                <span className="text-xs text-slate-400">({d.reviews})</span>
                              </div>
                            </div>
                          </div>
                          <div className="mt-2 flex items-center justify-between">
                            <span className={`text-sm ${dp === 0 ? "text-emerald-600" : "text-slate-900"}`} style={{ fontWeight: 700 }}>
                              {dp === 0 ? "Miễn phí" : `${dp.toLocaleString("vi-VN")}đ`}
                            </span>
                            <span className={`px-2 py-0.5 rounded-lg text-xs ${isSel ? "bg-sky-500 text-white" : "bg-slate-900 text-white"}`} style={{ fontWeight: 600 }}>
                              {isSel ? "✓ Đã chọn" : "Chọn"}
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}
          {step === 1 && selDoctor && (
            <div className="h-full flex flex-col gap-3">
              <div className="flex items-center gap-3 p-2.5 rounded-xl bg-slate-50 border border-slate-100 shrink-0">
                <ImageWithFallback src={selDoctor.image} alt={selDoctor.name} className="w-9 h-9 rounded-lg object-cover shrink-0" />
                <div className="flex-1 min-w-0">
                  <div className="text-slate-900 truncate text-sm" style={{ fontWeight: 600 }}>{selDoctor.name}</div>
                  <div className="text-xs text-slate-500">{selDoctor.specialty}</div>
                </div>
                <button onClick={() => setStep(0)} className="text-xs text-sky-600 hover:underline flex items-center gap-1">
                  <ArrowLeft className="w-3 h-3" /> Đổi
                </button>
              </div>
              <div className="flex-1 min-h-0 grid grid-cols-2 gap-3">
                <div className="min-h-0 overflow-hidden">
                  <BookingCalendar doctor={selDoctor} selected={selDate} onSelect={d => { setSelDate(d); setSelTime(null); }} />
                </div>
                <div className="min-h-0 overflow-hidden">
                  {selDate
                    ? <BookingTimeSlots doctor={selDoctor} date={selDate} selectedTime={selTime} onSelect={setSelTime} />
                    : (
                      <div className="h-full bg-white border border-dashed border-slate-200 rounded-2xl flex flex-col items-center justify-center text-slate-400 gap-2 p-4">
                        <CalendarCheck className="w-8 h-8 opacity-40" />
                        <div className="text-sm text-center">Chọn ngày để xem giờ trống</div>
                      </div>
                    )
                  }
                </div>
              </div>
            </div>
          )}
          {step === 2 && (
            <div className="h-full flex flex-col gap-3">
              <div className="p-3 rounded-xl bg-sky-50 border border-sky-100 text-xs text-sky-800 flex flex-wrap gap-x-4 gap-y-1.5 shrink-0">
                <span className="flex items-center gap-1.5"><CalendarCheck className="w-3.5 h-3.5" /> {selDate && formatDateVN(selDate)}</span>
                <span className="flex items-center gap-1.5"><Clock className="w-3.5 h-3.5" /> {selTime}</span>
                <span className="flex items-center gap-1.5"><Stethoscope className="w-3.5 h-3.5" /> {selDoctor?.name}</span>
              </div>
              <div className="grid grid-cols-2 gap-3 shrink-0">
                <div>
                  <label className="text-xs text-slate-500 mb-1 block" style={{ fontWeight: 600 }}>Người khám</label>
                  <select value={member} onChange={e => setMember(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm outline-none focus:border-sky-400 focus:ring-2 focus:ring-sky-100 bg-white">
                    {FAMILY_MEMBERS.map(m => <option key={m}>{m}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs text-slate-500 mb-1 block" style={{ fontWeight: 600 }}>Lý do khám *</label>
                  <select value={reason} onChange={e => setReason(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm outline-none focus:border-sky-400 focus:ring-2 focus:ring-sky-100 bg-white">
                    <option value="">-- Chọn lý do --</option>
                    {REASONS.map(r => <option key={r}>{r}</option>)}
                  </select>
                </div>
              </div>
              <div className="flex-1 min-h-0 flex flex-col">
                <label className="text-xs text-slate-500 mb-1 block shrink-0" style={{ fontWeight: 600 }}>Ghi chú cho bác sĩ</label>
                <textarea value={note} onChange={e => setNote(e.target.value)}
                  placeholder="Mô tả triệu chứng, dị ứng thuốc, yêu cầu đặc biệt..."
                  className="flex-1 w-full px-3 py-2 rounded-xl border border-slate-200 text-sm outline-none focus:border-sky-400 focus:ring-2 focus:ring-sky-100 resize-none" />
              </div>
            </div>
          )}
          {step === 3 && (
            <div className="h-full flex flex-col items-center justify-center text-center gap-3 px-6">
              <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <div className="text-slate-900" style={{ fontWeight: 700, fontSize: "18px" }}>Đặt lịch thành công!</div>
              <p className="text-sm text-slate-500">
                Lịch khám với <strong>{selDoctor?.name}</strong><br />
                vào <strong>{selDate && formatDateVN(selDate)}</strong> lúc <strong>{selTime}</strong> đã được xác nhận.
              </p>
              <p className="text-xs text-slate-400">Nhắc nhở qua SMS và email trước 24 giờ.</p>
            </div>
          )}
        </div>
        {/* footer */}
        <div className="flex items-center justify-between px-5 py-3.5 border-t border-slate-100 shrink-0">
          {step === 0 || step === 3 ? (
            <button onClick={onClose}
              className="px-4 h-10 rounded-xl border border-slate-200 hover:bg-slate-50 text-sm text-slate-700 flex items-center" style={{ fontWeight: 500 }}>
              Đóng
            </button>
          ) : (
            <button onClick={() => setStep(s => s - 1)}
              className="px-4 h-10 rounded-xl border border-slate-200 hover:bg-slate-50 text-sm text-slate-700 flex items-center gap-1.5" style={{ fontWeight: 500 }}>
              <ArrowLeft className="w-4 h-4" /> Quay lại
            </button>
          )}
          {step < 2 && (
            <button disabled={step === 0 ? !selDoctor : !(selDate && selTime)} onClick={() => setStep(s => s + 1)}
              className="px-5 h-10 rounded-xl bg-sky-600 hover:bg-sky-700 disabled:bg-slate-200 disabled:text-slate-400 text-white text-sm flex items-center gap-1.5 transition-colors" style={{ fontWeight: 600 }}>
              Tiếp tục <ChevronRight className="w-4 h-4" />
            </button>
          )}
          {step === 2 && (
            <button disabled={!reason} onClick={() => { setStep(3); submit(); }}
              className="px-5 h-10 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-200 disabled:text-slate-400 text-white text-sm flex items-center gap-1.5 transition-colors" style={{ fontWeight: 600 }}>
              <Check className="w-4 h-4" /> Xác nhận đặt lịch
            </button>
          )}
          {step === 3 && (
            <button onClick={onClose} className="px-5 h-10 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm" style={{ fontWeight: 600 }}>Xong</button>
          )}
        </div>
      </div>
    </div>
  );
}

/* ─── Booking sub-components ─────────────────────────────────── */
function BookingCalendar({ doctor, selected, onSelect }: { doctor: Doctor; selected: Date | null; onSelect: (d: Date) => void }) {
  const [viewMonth, setViewMonth] = useState(new Date(2026, 4, 1));
  const info = useMemo(() => {
    const y = viewMonth.getFullYear(); const m = viewMonth.getMonth();
    return { fd: new Date(y,m,1).getDay(), total: new Date(y,m+1,0).getDate(), y, m };
  }, [viewMonth]);

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-4">
      <div className="flex items-center justify-between mb-4">
        <button onClick={() => setViewMonth(new Date(viewMonth.getFullYear(), viewMonth.getMonth()-1, 1))}
          disabled={viewMonth.getMonth() <= TODAY_DATE.getMonth()}
          className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-slate-100 disabled:opacity-30">
          <ChevronLeft className="w-4 h-4" />
        </button>
        <span className="text-slate-800 text-sm" style={{ fontWeight: 600 }}>{MONTHS_VN[info.m]} {info.y}</span>
        <button onClick={() => setViewMonth(new Date(viewMonth.getFullYear(), viewMonth.getMonth()+1, 1))}
          className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-slate-100">
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
      <div className="grid grid-cols-7 mb-2">
        {DAYS_VN.map(d => <div key={d} className="text-center text-[10px] text-slate-400 py-1" style={{ fontWeight: 600 }}>{d}</div>)}
      </div>
      <div className="grid grid-cols-7 gap-y-1">
        {Array.from({ length: info.fd }).map((_, i) => <div key={`e${i}`} />)}
        {Array.from({ length: info.total }).map((_, i) => {
          const date = new Date(info.y, info.m, i + 1);
          const key  = toDateKey(date);
          const dow  = date.getDay();
          const past = date < TODAY_DATE && !isSameDay(date, TODAY_DATE);
          const full = doctor.fullyBooked?.includes(key);
          const has  = (doctor.slotsByDay[dow]?.length ?? 0) > 0;
          const off  = past || full || !has || dow === 0;
          const sel  = selected ? isSameDay(date, selected) : false;
          const tod  = isSameDay(date, TODAY_DATE);
          return (
            <button key={key} disabled={off} onClick={() => onSelect(date)}
              className={`h-8 w-full rounded-lg text-xs flex items-center justify-center transition-all relative ${
                sel ? "bg-sky-500 text-white shadow"
                : tod && !off ? "border-2 border-sky-400 text-sky-700"
                : off ? "text-slate-300 cursor-not-allowed"
                : "hover:bg-sky-50 text-slate-700"
              }`}>
              {i + 1}
              {!off && !sel && <span className="absolute bottom-0.5 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-emerald-400" />}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function BookingTimeSlots({ doctor, date, selectedTime, onSelect }: {
  doctor: Doctor; date: Date; selectedTime: string | null; onSelect: (t: string) => void;
}) {
  const dow     = date.getDay();
  const slots   = doctor.slotsByDay[dow] ?? [];
  const dateKey = toDateKey(date);
  const morning   = slots.filter(s => parseInt(s) < 12);
  const afternoon = slots.filter(s => parseInt(s) >= 12);

  const renderSlot = (s: string) => {
    const booked = isSlotBooked(dateKey, s);
    const sel    = selectedTime === s;
    return (
      <button key={s} disabled={booked} onClick={() => onSelect(s)}
        className={`px-3 py-2 rounded-xl text-xs border transition-all ${
          sel ? "bg-sky-500 text-white border-sky-500 shadow"
          : booked ? "bg-slate-50 text-slate-300 border-slate-100 cursor-not-allowed line-through"
          : "bg-white text-slate-700 border-slate-200 hover:border-sky-400 hover:text-sky-700 hover:bg-sky-50"
        }`}
        style={{ fontWeight: sel ? 600 : 400 }}>
        {s}
      </button>
    );
  };

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-4">
      <div>
        <div className="text-slate-800 text-sm" style={{ fontWeight: 600 }}>Chọn giờ khám</div>
        <div className="text-xs text-slate-500 mt-0.5">{formatDateVN(date)}</div>
      </div>
      {morning.length > 0 && (
        <div>
          <div className="text-[10px] text-slate-400 mb-2 uppercase tracking-wider" style={{ fontWeight: 600 }}>Buổi sáng</div>
          <div className="flex flex-wrap gap-2">{morning.map(renderSlot)}</div>
        </div>
      )}
      {afternoon.length > 0 && (
        <div>
          <div className="text-[10px] text-slate-400 mb-2 uppercase tracking-wider" style={{ fontWeight: 600 }}>Buổi chiều</div>
          <div className="flex flex-wrap gap-2">{afternoon.map(renderSlot)}</div>
        </div>
      )}
    </div>
  );
}

/* ─── Flow Steps (used in pending drawer) ────────────────────── */
type FlowState = "done" | "current" | "todo";
function FlowSteps({ steps }: { steps: { label: string; state: FlowState }[] }) {
  return (
    <ol className="flex items-center gap-1.5">
      {steps.map((s, i) => {
        const dotCls =
          s.state === "done"    ? "bg-emerald-500 text-white border-emerald-500"
          : s.state === "current" ? "bg-amber-500 text-white border-amber-500 ring-4 ring-amber-100"
          : "bg-white text-slate-400 border-slate-300";
        const lineCls =
          s.state === "done" ? "bg-emerald-300" : "bg-slate-200";
        return (
          <li key={i} className="flex items-center gap-1.5 flex-1 min-w-0">
            <div className="flex flex-col items-center gap-1 min-w-0">
              <div className={`w-6 h-6 rounded-full border inline-flex items-center justify-center text-[11px] shrink-0 ${dotCls}`} style={{ fontWeight: 700 }}>
                {s.state === "done" ? <Check className="w-3 h-3" /> : i + 1}
              </div>
              <span className={`text-[10px] truncate ${s.state === "current" ? "text-amber-700" : s.state === "done" ? "text-emerald-700" : "text-slate-400"}`} style={{ fontWeight: 600 }}>
                {s.label}
              </span>
            </div>
            {i < steps.length - 1 && <div className={`flex-1 h-0.5 mb-4 rounded-full ${lineCls}`} />}
          </li>
        );
      })}
    </ol>
  );
}
