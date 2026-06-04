import type { ViewKey } from "./Sidebar";
import type { BookedAppt } from "../App";

import { useState, useMemo } from "react";
import {
  Star, Video, Building2, Heart, CheckCircle2,
  ChevronLeft, ChevronRight, User, Phone, FileText,
  CalendarCheck, Clock, MapPin, Stethoscope, Baby,
  ArrowLeft, AlertCircle, ClipboardList, Sunrise, Sunset,
} from "lucide-react";
import { ImageWithFallback } from "./figma/ImageWithFallback";

// ─── Types ───────────────────────────────────────────────────────────────────

type Doctor = {
  id: string;
  name: string;
  specialty: string;
  rating: number;
  reviews: number;
  price: number;
  priceOnline?: number;
  image: string;
  isFamily?: boolean;
  about: string;
  address: string;
  // slots per day-of-week (0=Sun … 6=Sat)
  slotsByDay: Record<number, string[]>;
  // dates with no available slots (YYYY-MM-DD)
  fullyBooked?: string[];
};

type BookingInfo = {
  name: string;
  phone: string;
  member: string;
  reason: string;
  note: string;
};

// ─── Data ────────────────────────────────────────────────────────────────────

const DOCTORS: Doctor[] = [
  {
    id: "1",
    name: "BS. Nguyễn Ngọc Anh",
    specialty: "Bác sĩ gia đình",
    rating: 4.9,
    reviews: 312,
    price: 0,
    image: "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=400",
    isFamily: true,
    about: "Hơn 12 năm kinh nghiệm chăm sóc sức khỏe gia đình. Thế mạnh tư vấn sức khỏe tổng quát, quản lý bệnh mạn tính và chăm sóc phòng ngừa.",
    address: "Tầng 2, 12 Nguyễn Trãi, Q.1, TP.HCM",
    slotsByDay: {
      1: ["08:00","09:00","09:30","10:30","14:00","15:00","16:00"],
      2: ["08:00","09:00","10:00","14:00","15:30","16:30"],
      3: ["08:30","09:30","10:30","14:00","15:00"],
      4: ["08:00","09:00","10:00","14:00","16:00"],
      5: ["08:00","09:30","10:30","14:30","15:30"],
      6: ["09:00","10:00","11:00"],
      0: [],
    },
    fullyBooked: ["2026-05-07","2026-05-14"],
  },
  {
    id: "2",
    name: "BS. Trần Minh Hải",
    specialty: "Nội tổng quát",
    rating: 4.8,
    reviews: 245,
    price: 250000,
    priceOnline: 200000,
    image: "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=400",
    about: "Chuyên gia nội khoa với 15 năm kinh nghiệm, chuyên điều trị tăng huyết áp, đái tháo đường và các bệnh nội tạng.",
    address: "Tầng 3, 12 Nguyễn Trãi, Q.1, TP.HCM",
    slotsByDay: {
      1: ["08:30","10:00","11:00","14:00","15:30"],
      2: ["09:00","10:30","14:00","16:00"],
      3: ["08:00","09:30","11:00","15:00"],
      4: ["09:00","10:00","14:30","15:30"],
      5: ["08:30","10:00","14:00","16:30"],
      6: ["09:00","10:30"],
      0: [],
    },
    fullyBooked: ["2026-05-06","2026-05-13","2026-05-20"],
  },
  {
    id: "3",
    name: "BS. Lê Thu Hằng",
    specialty: "Nhi khoa",
    rating: 4.9,
    reviews: 188,
    price: 300000,
    priceOnline: 240000,
    image: "https://images.unsplash.com/photo-1594824476967-48c8b964273f?w=400",
    about: "Bác sĩ nhi khoa với 10 năm kinh nghiệm, chuyên chăm sóc trẻ sơ sinh đến 15 tuổi. Tiêm chủng, dinh dưỡng, bệnh hô hấp và tiêu hóa trẻ em.",
    address: "Tầng 2, 12 Nguyễn Trãi, Q.1, TP.HCM",
    slotsByDay: {
      1: ["09:30","10:30","13:00","14:30","16:00","17:00"],
      2: ["09:00","10:00","13:30","15:00","16:30"],
      3: ["09:30","11:00","13:00","14:00"],
      4: ["09:00","10:30","13:00","15:30","17:00"],
      5: ["09:00","10:00","13:30","15:00"],
      6: ["09:00","10:00","11:00"],
      0: [],
    },
    fullyBooked: ["2026-05-08","2026-05-15"],
  },
  {
    id: "4",
    name: "BS. Phạm Đức Long",
    specialty: "Da liễu",
    rating: 4.7,
    reviews: 156,
    price: 350000,
    priceOnline: 280000,
    image: "https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=400",
    about: "Chuyên gia da liễu, thẩm mỹ da. Điều trị mụn trứng cá, chàm, vảy nến, nám da và các bệnh da liễu phổ biến.",
    address: "Tầng 4, 12 Nguyễn Trãi, Q.1, TP.HCM",
    slotsByDay: {
      1: ["10:00","11:00","14:00","15:00","16:00"],
      2: ["10:30","11:30","14:30","15:30"],
      3: ["10:00","11:00","14:00","16:00"],
      4: ["10:00","11:30","15:00","16:30"],
      5: ["10:00","11:00","14:00","15:00"],
      6: [],
      0: [],
    },
    fullyBooked: ["2026-05-05","2026-05-12"],
  },
];

const SPECIALTIES = ["Tất cả", "Bác sĩ gia đình", "Nội tổng quát", "Nhi khoa", "Da liễu"];
const FAMILY_MEMBERS = ["Bản thân", "Bố", "Mẹ", "Con trai (Bảo Nam)", "Con gái (Minh Anh)"];
const REASONS = ["Khám tổng quát", "Tái khám", "Tư vấn bệnh mạn tính", "Tiêm phòng", "Xét nghiệm", "Triệu chứng mới", "Khác"];

const DAYS_VN = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"];
const MONTHS_VN = ["Tháng 1","Tháng 2","Tháng 3","Tháng 4","Tháng 5","Tháng 6","Tháng 7","Tháng 8","Tháng 9","Tháng 10","Tháng 11","Tháng 12"];

// Today = 04/05/2026
const TODAY = new Date(2026, 4, 4);

// ─── Helpers ─────────────────────────────────────────────────────────────────

function toKey(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function isSameDay(a: Date, b: Date) {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

function formatDateVN(d: Date) {
  return `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}/${d.getFullYear()}`;
}

// ─── Stepper ─────────────────────────────────────────────────────────────────

const STEPS = ["Chọn bác sĩ", "Chọn ngày & giờ", "Xác nhận thông tin", "Hoàn tất"];

function Stepper({ step }: { step: number }) {
  return (
    <div className="flex items-center gap-0">
      {STEPS.map((label, i) => {
        const done = i < step;
        const active = i === step;
        return (
          <div key={i} className="flex items-center flex-1 last:flex-none">
            <div className="flex flex-col items-center gap-1 shrink-0">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm transition-colors ${
                done ? "bg-emerald-500 text-white" : active ? "bg-sky-500 text-white" : "bg-slate-100 text-slate-400"
              }`} style={{ fontWeight: 600 }}>
                {done ? <CheckCircle2 className="w-4 h-4" /> : <span>{i + 1}</span>}
              </div>
              <span className={`text-xs hidden sm:block whitespace-nowrap ${active ? "text-sky-600" : done ? "text-emerald-600" : "text-slate-400"}`} style={{ fontWeight: active ? 600 : 400 }}>
                {label}
              </span>
            </div>
            {i < STEPS.length - 1 && (
              <div className={`flex-1 h-0.5 mx-2 mb-4 transition-colors ${done ? "bg-emerald-400" : "bg-slate-200"}`} />
            )}
          </div>
        );
      })}
    </div>
  );
}

// ─── Calendar ────────────────────────────────────────────────────────────────

function Calendar({
  doctor,
  selected,
  onSelect,
}: {
  doctor: Doctor;
  selected: Date | null;
  onSelect: (d: Date) => void;
}) {
  const [viewMonth, setViewMonth] = useState(new Date(2026, 4, 1)); // May 2026

  const daysInMonth = useMemo(() => {
    const year = viewMonth.getFullYear();
    const month = viewMonth.getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const total = new Date(year, month + 1, 0).getDate();
    return { firstDay, total, year, month };
  }, [viewMonth]);

  const prevMonth = () => setViewMonth(new Date(viewMonth.getFullYear(), viewMonth.getMonth() - 1, 1));
  const nextMonth = () => setViewMonth(new Date(viewMonth.getFullYear(), viewMonth.getMonth() + 1, 1));

  const canPrev = viewMonth.getFullYear() > TODAY.getFullYear() || viewMonth.getMonth() > TODAY.getMonth();

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-5">
      {/* Header */}
      <div className="flex items-center justify-between mb-5">
        <button
          onClick={prevMonth}
          disabled={!canPrev}
          className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-slate-100 disabled:opacity-30 disabled:cursor-not-allowed"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
        <span className="text-slate-800" style={{ fontWeight: 600 }}>
          {MONTHS_VN[daysInMonth.month]} {daysInMonth.year}
        </span>
        <button
          onClick={nextMonth}
          className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-slate-100"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      {/* Day labels */}
      <div className="grid grid-cols-7 mb-2">
        {DAYS_VN.map((d) => (
          <div key={d} className={`text-center text-xs py-1 ${d === "CN" || d === "T7" ? "text-rose-400" : "text-slate-400"}`} style={{ fontWeight: 600 }}>
            {d}
          </div>
        ))}
      </div>

      {/* Cells */}
      <div className="grid grid-cols-7 gap-y-1">
        {/* Empty cells before first day */}
        {Array.from({ length: daysInMonth.firstDay }).map((_, i) => (
          <div key={`e${i}`} />
        ))}

        {Array.from({ length: daysInMonth.total }).map((_, i) => {
          const date = new Date(daysInMonth.year, daysInMonth.month, i + 1);
          const key = toKey(date);
          const dow = date.getDay();
          const isPast = date < TODAY && !isSameDay(date, TODAY);
          const isFullyBooked = doctor.fullyBooked?.includes(key);
          const hasSlots = (doctor.slotsByDay[dow]?.length ?? 0) > 0;
          const isWeekend = dow === 0;
          const disabled = isPast || isFullyBooked || !hasSlots || isWeekend;
          const isSelected = selected ? isSameDay(date, selected) : false;
          const isToday = isSameDay(date, TODAY);

          return (
            <button
              key={key}
              disabled={disabled}
              onClick={() => onSelect(date)}
              className={`
                relative h-9 w-full rounded-lg text-sm flex items-center justify-center transition-all
                ${isSelected
                  ? "bg-sky-500 text-white shadow-md"
                  : isToday && !disabled
                  ? "border-2 border-sky-400 text-sky-700"
                  : disabled
                  ? "text-slate-300 cursor-not-allowed"
                  : "hover:bg-sky-50 text-slate-700 hover:text-sky-700"
                }
              `}
            >
              {i + 1}
              {isFullyBooked && !isPast && (
                <span className="absolute bottom-0.5 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-rose-400" />
              )}
              {!disabled && !isSelected && hasSlots && (
                <span className="absolute bottom-0.5 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-emerald-400" />
              )}
            </button>
          );
        })}
      </div>

      {/* Legend */}
      <div className="mt-4 flex flex-wrap gap-3 text-xs text-slate-500 border-t border-slate-100 pt-3">
        <div className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-emerald-400" />Còn lịch</div>
        <div className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-rose-400" />Hết lịch</div>
        <div className="flex items-center gap-1.5"><span className="w-4 h-4 rounded-md bg-sky-500" /><span className="text-white text-[10px] -ml-3 pl-1">4</span>Đã chọn</div>
        <div className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-slate-300" />Không khám</div>
      </div>
    </div>
  );
}

// ─── Time Slot Picker ─────────────────────────────────────────────────────────

// Some slots are "already booked" – deterministic from date + slot index
function isSlotBooked(dateKey: string, slot: string): boolean {
  const hash = (dateKey + slot).split("").reduce((acc, c) => acc + c.charCodeAt(0), 0);
  return hash % 5 === 0; // ~20% booked
}

function TimeSlotPicker({
  doctor,
  date,
  selectedTime,
  onSelect,
}: {
  doctor: Doctor;
  date: Date;
  selectedTime: string | null;
  onSelect: (t: string) => void;
}) {
  const dateKey = toKey(date);
  const dow = date.getDay();
  const slots = doctor.slotsByDay[dow] ?? [];

  const morning = slots.filter((s) => parseInt(s) < 12);
  const afternoon = slots.filter((s) => parseInt(s) >= 12);

  // Generate date label: "Hôm nay" if today, otherwise full date
  const isToday = isSameDay(date, TODAY);
  const dateLabel = isToday ? "Hôm nay" : formatDateVN(date);

  const renderSlot = (s: string) => {
    const booked = isSlotBooked(dateKey, s);
    const selected = selectedTime === s;
    return (
      <button
        key={s}
        disabled={booked}
        onClick={() => onSelect(s)}
        className={`px-3 py-2 rounded-xl text-sm border transition-all ${
          selected
            ? "bg-sky-500 text-white border-sky-500 shadow-md"
            : booked
            ? "bg-slate-50 text-slate-300 border-slate-100 cursor-not-allowed line-through"
            : "bg-white text-slate-700 border-slate-200 hover:border-sky-400 hover:text-sky-700 hover:bg-sky-50"
        }`}
        style={{ fontWeight: selected ? 600 : 400 }}
      >
        {s}
        {booked && <span className="block text-[10px] text-slate-300 leading-none">Đã đặt</span>}
      </button>
    );
  };

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
      <div>
        <div className="text-slate-800 mb-1" style={{ fontWeight: 600 }}>Chọn giờ khám</div>
        <div className="text-sm text-slate-500">{dateLabel} · {DAYS_VN[dow]}</div>
      </div>

      {slots.length === 0 ? (
        <div className="py-8 text-center text-slate-400">
          <Clock className="w-8 h-8 mx-auto mb-2 opacity-40" />
          <div>Không có lịch khám ngày này</div>
        </div>
      ) : (
        <>
          {morning.length > 0 && (
            <div>
              <div className="flex items-center gap-1.5 text-xs text-slate-400 mb-2" style={{ fontWeight: 600 }}>
                <Sunrise className="w-3.5 h-3.5" /> Buổi sáng
              </div>
              <div className="flex flex-wrap gap-2">{morning.map(renderSlot)}</div>
            </div>
          )}
          {afternoon.length > 0 && (
            <div>
              <div className="flex items-center gap-1.5 text-xs text-slate-400 mb-2" style={{ fontWeight: 600 }}>
                <Sunset className="w-3.5 h-3.5" /> Buổi chiều
              </div>
              <div className="flex flex-wrap gap-2">{afternoon.map(renderSlot)}</div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

// ─── Booking Summary Card ─────────────────────────────────────────────────────

function BookingSummary({
  mode,
  doctor,
  date,
  time,
  info,
}: {
  mode: "online" | "offline";
  doctor: Doctor | null;
  date: Date | null;
  time: string | null;
  info?: Partial<BookingInfo>;
}) {
  const price = doctor ? (mode === "online" && doctor.priceOnline ? doctor.priceOnline : doctor.price) : null;

  return (
    <div className="p-5 rounded-2xl bg-gradient-to-br from-sky-50 to-emerald-50 border border-sky-100 space-y-4 sticky top-6">
      <div className="text-slate-800" style={{ fontWeight: 700 }}>
        Thông tin đặt lịch
      </div>

      <div className="space-y-3">
        <Row label="Bác sĩ" value={doctor?.name ?? "Chưa chọn"} empty={!doctor} />
        <Row label="Hình thức" value={mode === "online" ? "Khám online" : "Tại phòng khám"} />
        <Row label="Ngày khám" value={date ? formatDateVN(date) : "Chưa chọn"} empty={!date} />
        <Row label="Giờ khám" value={time ?? "Chưa chọn"} empty={!time} />
        {mode === "offline" && doctor && (
          <Row label="Địa chỉ" value={doctor.address} />
        )}
        {info?.member && <Row label="Người khám" value={info.member} />}
        {info?.reason && <Row label="Lý do" value={info.reason} />}
        {info?.note && <Row label="Ghi chú" value={info.note} />}
      </div>

      {price !== null && doctor && (
        <div className="pt-3 border-t border-sky-200">
          <div className="flex justify-between items-center">
            <span className="text-slate-600 text-sm">Phí khám</span>
            <span style={{ fontWeight: 700, fontSize: "18px" }} className={price === 0 ? "text-emerald-600" : "text-slate-900"}>
              {price === 0 ? "Miễn phí" : `${price.toLocaleString("vi-VN")}đ`}
            </span>
          </div>
          {mode === "online" && doctor.priceOnline && (
            <div className="text-xs text-emerald-600 mt-1">✓ Đã áp dụng giảm giá khám online</div>
          )}
        </div>
      )}
    </div>
  );
}

function Row({ icon, label, value, empty }: { icon?: React.ReactNode; label: string; value: string; empty?: boolean }) {
  return (
    <div className="flex items-start gap-2">
      <div className="flex-1 min-w-0">
        <div className="text-xs text-slate-400">{label}</div>
        <div className={`text-sm mt-0.5 ${empty ? "text-slate-400 italic" : "text-slate-800"}`} style={{ fontWeight: empty ? 400 : 500 }}>
          {value}
        </div>
      </div>
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

export function Booking({ go, onBook }: { go: (k: ViewKey) => void; onBook: (a: BookedAppt) => void }) {
  const [step, setStep] = useState(0);
  const [mode, setMode] = useState<"online" | "offline">("online");
  const [specFilter, setSpecFilter] = useState("Tất cả");
  const [selectedDoctor, setSelectedDoctor] = useState<Doctor | null>(null);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [info, setInfo] = useState<BookingInfo>({
    name: "Nguyễn Việt Anh",
    phone: "0901 234 567",
    member: "Bản thân",
    reason: "",
    note: "",
  });

  const filteredDoctors = specFilter === "Tất cả"
    ? DOCTORS
    : DOCTORS.filter((d) => d.specialty === specFilter);

  const canGoStep1 = !!selectedDoctor;
  const canGoStep2 = !!selectedDate && !!selectedTime;
  const canGoStep3 = !!info.name && !!info.phone && !!info.reason;

  const price = selectedDoctor
    ? (mode === "online" && selectedDoctor.priceOnline ? selectedDoctor.priceOnline : selectedDoctor.price)
    : 0;

  // ── Step 0: Choose doctor ─────────────────────────────────────────────────

  const renderStep0 = () => (
    <div className="space-y-5">
      {/* Mode toggle */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex bg-slate-100 p-1 rounded-xl">
          <button
            onClick={() => setMode("online")}
            className={`px-4 py-2 rounded-lg flex items-center gap-2 text-sm transition-colors ${mode === "online" ? "bg-white shadow-sm text-slate-800" : "text-slate-500"}`}
          >
            <Video className="w-4 h-4" /> Khám online
          </button>
          <button
            onClick={() => setMode("offline")}
            className={`px-4 py-2 rounded-lg flex items-center gap-2 text-sm transition-colors ${mode === "offline" ? "bg-white shadow-sm text-slate-800" : "text-slate-500"}`}
          >
            <Building2 className="w-4 h-4" /> Tại phòng khám
          </button>
        </div>
      </div>

      {/* Family doctor banner */}
      <div className="p-4 rounded-2xl bg-gradient-to-r from-emerald-50 to-sky-50 border border-emerald-100 flex items-start gap-3">
        <Heart className="w-5 h-5 text-emerald-600 mt-0.5 shrink-0" />
        <div className="text-sm">
          <div className="text-emerald-800" style={{ fontWeight: 600 }}>Bác sĩ gia đình của bạn</div>
          <div className="text-emerald-700/80">Trao đổi với bác sĩ gia đình hoàn toàn miễn phí. Chuyên khoa tính phí minh bạch.</div>
        </div>
      </div>

      {/* Specialty filter */}
      <div className="flex flex-wrap gap-2">
        {SPECIALTIES.map((s) => (
          <button
            key={s}
            onClick={() => setSpecFilter(s)}
            className={`px-3 py-1.5 rounded-full text-sm transition-colors ${
              specFilter === s ? "bg-sky-500 text-white" : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-50"
            }`}
          >
            {s}
          </button>
        ))}
      </div>

      {/* Doctor grid */}
      <div className="grid md:grid-cols-2 gap-4">
        {filteredDoctors.map((d) => {
          const displayPrice = mode === "online" && d.priceOnline ? d.priceOnline : d.price;
          const isSelected = selectedDoctor?.id === d.id;
          return (
            <button
              key={d.id}
              onClick={() => setSelectedDoctor(d)}
              className={`text-left p-5 rounded-2xl border transition-all ${
                isSelected ? "border-sky-400 bg-sky-50/50 shadow-lg" : "bg-white border-slate-200 hover:shadow-md hover:border-slate-300"
              }`}
            >
              <div className="flex gap-4">
                <ImageWithFallback src={d.image} alt={d.name} className="w-16 h-16 rounded-xl object-cover shrink-0" />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-slate-900" style={{ fontWeight: 600 }}>{d.name}</span>
                    {d.isFamily && <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 text-xs">BS gia đình</span>}
                  </div>
                  <div className="text-sm text-slate-500 mt-0.5 flex items-center gap-1">
                    {d.specialty === "Nhi khoa" ? <Baby className="w-3.5 h-3.5" /> : <Stethoscope className="w-3.5 h-3.5" />}
                    {d.specialty}
                  </div>
                  <div className="flex items-center gap-1 mt-1">
                    <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                    <span className="text-sm text-slate-700">{d.rating}</span>
                    <span className="text-sm text-slate-400">({d.reviews} đánh giá)</span>
                  </div>
                </div>
              </div>

              <p className="text-sm text-slate-500 mt-3 leading-relaxed line-clamp-2">{d.about}</p>

              <div className="mt-4 flex items-center justify-between">
                <div>
                  <div className="text-xs text-slate-400">Phí khám</div>
                  <div style={{ fontWeight: 700, fontSize: "17px" }} className={displayPrice === 0 ? "text-emerald-600" : "text-slate-900"}>
                    {displayPrice === 0 ? "Miễn phí" : `${displayPrice.toLocaleString("vi-VN")}đ`}
                    {mode === "online" && d.priceOnline && d.priceOnline < d.price && (
                      <span className="ml-1 text-xs text-slate-400 line-through">{d.price.toLocaleString("vi-VN")}đ</span>
                    )}
                  </div>
                </div>
                <span className={`px-3 py-1.5 rounded-xl text-sm ${isSelected ? "bg-sky-500 text-white" : "bg-slate-900 text-white"}`} style={{ fontWeight: 600 }}>
                  {isSelected ? <span className="flex items-center gap-1"><CheckCircle2 className="w-4 h-4" /> Đã chọn</span> : "Chọn"}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      <button
        disabled={!canGoStep1}
        onClick={() => setStep(1)}
        className="w-full py-3.5 rounded-2xl bg-sky-500 hover:bg-sky-600 disabled:bg-slate-200 disabled:text-slate-400 text-white transition-colors"
        style={{ fontWeight: 600 }}
      >
        {canGoStep1 ? `Tiếp tục — Chọn ngày & giờ →` : "Vui lòng chọn bác sĩ"}
      </button>
    </div>
  );

  // ── Step 1: Choose date & time ───────────────────────────────────────────

  const renderStep1 = () => (
    <div className="space-y-5">
      <div className="p-4 rounded-2xl bg-white border border-slate-200 flex items-center gap-4">
        <ImageWithFallback src={selectedDoctor!.image} alt={selectedDoctor!.name} className="w-12 h-12 rounded-xl object-cover" />
        <div>
          <div className="text-slate-900" style={{ fontWeight: 600 }}>{selectedDoctor!.name}</div>
          <div className="text-sm text-slate-500">{selectedDoctor!.specialty}</div>
        </div>
        <button onClick={() => setStep(0)} className="ml-auto text-sm text-sky-600 hover:underline flex items-center gap-1">
          <ArrowLeft className="w-3.5 h-3.5" /> Đổi bác sĩ
        </button>
      </div>

      <div className="grid lg:grid-cols-2 gap-5">
        <Calendar doctor={selectedDoctor!} selected={selectedDate} onSelect={(d) => { setSelectedDate(d); setSelectedTime(null); }} />
        {selectedDate
          ? <TimeSlotPicker doctor={selectedDoctor!} date={selectedDate} selectedTime={selectedTime} onSelect={setSelectedTime} />
          : (
            <div className="bg-white border border-dashed border-slate-200 rounded-2xl p-8 flex flex-col items-center justify-center text-slate-400 gap-3">
              <CalendarCheck className="w-10 h-10 opacity-40" />
              <div className="text-sm">Chọn ngày để xem giờ khám trống</div>
            </div>
          )
        }
      </div>

      <button
        disabled={!canGoStep2}
        onClick={() => setStep(2)}
        className="w-full py-3.5 rounded-2xl bg-sky-500 hover:bg-sky-600 disabled:bg-slate-200 disabled:text-slate-400 text-white transition-colors"
        style={{ fontWeight: 600 }}
      >
        {canGoStep2 ? `Tiếp tục — Điền thông tin →` : "Vui lòng chọn ngày và giờ khám"}
      </button>
    </div>
  );

  // ── Step 2: Patient info ──────────────────────────────────────────────────

  const renderStep2 = () => (
    <div className="space-y-5">
      <div className="p-4 rounded-2xl bg-white border border-slate-200 flex flex-wrap items-center gap-4 text-sm text-slate-600">
        <span className="flex items-center gap-1.5"><CalendarCheck className="w-4 h-4 text-sky-500" /> {formatDateVN(selectedDate!)}</span>
        <span className="flex items-center gap-1.5"><Clock className="w-4 h-4 text-sky-500" /> {selectedTime}</span>
        <span className="flex items-center gap-1.5"><Stethoscope className="w-4 h-4 text-sky-500" /> {selectedDoctor!.name}</span>
        <button onClick={() => setStep(1)} className="ml-auto text-sky-600 hover:underline flex items-center gap-1">
          <ArrowLeft className="w-3.5 h-3.5" /> Sửa lịch
        </button>
      </div>

      <div className="p-6 rounded-2xl bg-white border border-slate-200 space-y-5">
        <div className="text-slate-800" style={{ fontWeight: 700 }}>Thông tin người khám</div>

        <div className="grid sm:grid-cols-2 gap-4">
          <Field label="Họ và tên *">
            <input
              value={info.name}
              onChange={(e) => setInfo({ ...info, name: e.target.value })}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 outline-none focus:border-sky-400 focus:ring-2 focus:ring-sky-100 text-slate-800"
              placeholder="Nhập họ và tên"
            />
          </Field>
          <Field label="Số điện thoại *">
            <input
              value={info.phone}
              onChange={(e) => setInfo({ ...info, phone: e.target.value })}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 outline-none focus:border-sky-400 focus:ring-2 focus:ring-sky-100 text-slate-800"
              placeholder="0901 234 567"
            />
          </Field>
        </div>

        <Field label="Người khám">
          <div className="flex flex-wrap gap-2">
            {FAMILY_MEMBERS.map((m) => (
              <button
                key={m}
                onClick={() => setInfo({ ...info, member: m })}
                className={`px-3 py-1.5 rounded-full text-sm border transition-colors ${
                  info.member === m
                    ? "bg-sky-500 text-white border-sky-500"
                    : "bg-white border-slate-200 text-slate-600 hover:border-sky-300"
                }`}
              >
                {m}
              </button>
            ))}
          </div>
        </Field>

        <Field label="Lý do khám *">
          <div className="flex flex-wrap gap-2 mb-2">
            {REASONS.map((r) => (
              <button
                key={r}
                onClick={() => setInfo({ ...info, reason: r })}
                className={`px-3 py-1.5 rounded-full text-sm border transition-colors ${
                  info.reason === r
                    ? "bg-emerald-500 text-white border-emerald-500"
                    : "bg-white border-slate-200 text-slate-600 hover:border-emerald-300"
                }`}
              >
                {r}
              </button>
            ))}
          </div>
        </Field>

        <Field label="Ghi chú thêm (tuỳ chọn)">
          <textarea
            value={info.note}
            onChange={(e) => setInfo({ ...info, note: e.target.value })}
            rows={3}
            className="w-full px-3 py-2.5 rounded-xl border border-slate-200 outline-none focus:border-sky-400 focus:ring-2 focus:ring-sky-100 text-slate-800 resize-none"
            placeholder="Mô tả triệu chứng, dị ứng thuốc, tiền sử bệnh... (tuỳ chọn)"
          />
        </Field>
      </div>

      {mode === "offline" && (
        <div className="p-4 rounded-2xl bg-sky-50 border border-sky-100 text-sm text-sky-800">
          <div style={{ fontWeight: 600 }}>Địa chỉ phòng khám</div>
          <div className="text-sky-700">{selectedDoctor!.address}</div>
        </div>
      )}

      <button
        disabled={!canGoStep3}
        onClick={() => {
          onBook({
            id: `appt-${Date.now()}`,
            doctor: selectedDoctor!.name,
            specialty: selectedDoctor!.specialty,
            date: formatDateVN(selectedDate!),
            time: selectedTime!,
            mode,
            member: info.member,
            reason: info.reason,
            address: selectedDoctor!.address,
            price,
          });
          setStep(3);
        }}
        className="w-full py-3.5 rounded-2xl bg-sky-500 hover:bg-sky-600 disabled:bg-slate-200 disabled:text-slate-400 text-white transition-colors"
        style={{ fontWeight: 600 }}
      >
        {canGoStep3 ? "Xác nhận đặt lịch →" : "Vui lòng điền đầy đủ thông tin (*)"}
      </button>
    </div>
  );

  // ── Step 3: Success ───────────────────────────────────────────────────────

  const renderStep3 = () => (
    <div className="max-w-lg mx-auto space-y-6 py-6">
      <div className="text-center">
        <div className="w-20 h-20 rounded-full bg-emerald-100 flex items-center justify-center mx-auto">
          <CheckCircle2 className="w-10 h-10 text-emerald-500" />
        </div>
        <h3 className="text-slate-900 mt-4" style={{ fontSize: "24px", fontWeight: 700 }}>Đặt lịch thành công!</h3>
        <p className="text-slate-500 mt-2">Lịch khám của bạn đã được xác nhận. Chúng tôi sẽ gửi nhắc nhở qua SMS.</p>
      </div>

      <div className="p-6 rounded-2xl bg-white border border-slate-200 space-y-4">
        <div className="text-slate-800" style={{ fontWeight: 700 }}>Chi tiết lịch hẹn</div>
        <div className="divide-y divide-slate-100">
          {[
            { label: "Bác sĩ", val: selectedDoctor!.name },
            { label: "Chuyên khoa", val: selectedDoctor!.specialty },
            { label: "Hình thức", val: mode === "online" ? "Khám online (video call)" : "Tại phòng khám" },
            { label: "Ngày khám", val: formatDateVN(selectedDate!) },
            { label: "Giờ khám", val: selectedTime! },
            { label: "Người khám", val: info.member },
            { label: "Lý do khám", val: info.reason },
            { label: "Phí khám", val: price === 0 ? "Miễn phí" : `${price.toLocaleString("vi-VN")}đ` },
          ].map((r) => (
            <div key={r.label} className="flex justify-between items-center py-2.5">
              <span className="text-sm text-slate-500">{r.label}</span>
              <span className="text-sm text-slate-800" style={{ fontWeight: 500 }}>{r.val}</span>
            </div>
          ))}
        </div>
      </div>

      {mode === "offline" && (
        <div className="p-4 rounded-2xl bg-sky-50 border border-sky-100 text-sm text-sky-800">
          <div style={{ fontWeight: 600 }}>Địa chỉ khám</div>
          <div className="text-sky-700">{selectedDoctor!.address}</div>
          <div className="text-sky-600 mt-1">Vui lòng đến trước giờ hẹn 15 phút</div>
        </div>
      )}

      {mode === "online" && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-100 text-sm text-emerald-800">
          <div style={{ fontWeight: 600 }}>Link video call</div>
          <div className="text-emerald-700">Sẽ được gửi qua SMS trước giờ khám 30 phút</div>
        </div>
      )}

      <div className="p-3 rounded-xl bg-orange-50 border border-orange-100 text-xs text-orange-700">
        <span>⚠ Hủy lịch miễn phí trước 24 giờ. Sau thời gian này, phí hủy 50% sẽ được áp dụng.</span>
      </div>

      <div className="flex gap-3">
        <button
          onClick={() => { setStep(0); setSelectedDoctor(null); setSelectedDate(null); setSelectedTime(null); setInfo({ name: "Nguyễn Việt Anh", phone: "0901 234 567", member: "Bản thân", reason: "", note: "" }); }}
          className="flex-1 py-3 rounded-2xl bg-sky-500 hover:bg-sky-600 text-white text-sm"
          style={{ fontWeight: 600 }}
        >
          Đặt lịch khác
        </button>
      </div>
    </div>
  );

  // ── Render ────────────────────────────────────────────────────────────────

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex items-start gap-4">
        {step > 0 && step < 3 && (
          <button onClick={() => setStep(step - 1)} className="w-9 h-9 rounded-xl border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-50 shrink-0 mt-1">
            <ArrowLeft className="w-4 h-4" />
          </button>
        )}
        <div>
          <h2 className="text-slate-900" style={{ fontSize: "28px", fontWeight: 700 }}>Đặt lịch khám</h2>
          <p className="text-slate-500 mt-1">Chọn bác sĩ, ngày giờ phù hợp và xác nhận thông tin</p>
        </div>
      </div>

      {/* Stepper */}
      <Stepper step={step} />

      {/* Content */}
      {step < 3 ? (
        <div className={`grid gap-6 ${step < 3 ? "lg:grid-cols-[1fr_300px]" : ""}`}>
          <div>
            {step === 0 && renderStep0()}
            {step === 1 && renderStep1()}
            {step === 2 && renderStep2()}
          </div>
          <div>
            <BookingSummary
              mode={mode}
              doctor={selectedDoctor}
              date={selectedDate}
              time={selectedTime}
              info={info}
            />
          </div>
        </div>
      ) : (
        renderStep3()
      )}
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <label className="text-sm text-slate-600" style={{ fontWeight: 500 }}>
        {label}
      </label>
      {children}
    </div>
  );
}