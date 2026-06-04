// Shared store for doctor working schedules + leave / vacation / overtime requests.
// Used by ClinicScheduleRequests, DoctorMySchedule, and (optionally) booking validation.

export type ReqStatus = "pending" | "approved" | "rejected";

export type Shift = { start: string; end: string }; // "08:00"
export type WeeklySchedule = Record<number, Shift[]>; // 0 = CN, 1 = T2 ... 6 = T7

export type DoctorRecord = {
  id: string;
  name: string;
  specialty: string;
  department: string;
  weekly: WeeklySchedule;
};

export type DayOffRequest = {
  id: string;
  doctorId: string;
  date: string;        // dd/mm/yyyy
  reason: string;
  status: ReqStatus;
  createdAt: string;   // dd/mm/yyyy
  managerNote?: string;
};

export type VacationRequest = {
  id: string;
  doctorId: string;
  startDate: string;
  endDate: string;
  reason: string;
  status: ReqStatus;
  createdAt: string;
  managerNote?: string;
};

export type OvertimeRequest = {
  id: string;
  doctorId: string;
  date: string;
  start: string;
  end: string;
  reason: string;
  status: ReqStatus;
  createdAt: string;
  managerNote?: string;
};

/* ─── Seed doctors ─────────────────────────────────────── */
export const DOCTORS: DoctorRecord[] = [
  {
    id: "D-001",
    name: "BS. Nguyễn Minh Tuấn",
    specialty: "Nội tổng quát",
    department: "Nội khoa",
    weekly: {
      1: [{ start: "08:00", end: "12:00" }, { start: "13:00", end: "17:00" }],
      2: [{ start: "08:00", end: "17:00" }],
      3: [{ start: "08:00", end: "12:00" }, { start: "13:00", end: "17:00" }],
      4: [{ start: "08:00", end: "17:00" }],
      5: [{ start: "08:00", end: "12:00" }],
      6: [],
      0: [],
    },
  },
  {
    id: "D-002",
    name: "BS. Lê Thu Hằng",
    specialty: "Nhi khoa",
    department: "Nhi",
    weekly: {
      1: [{ start: "08:00", end: "12:00" }],
      2: [{ start: "08:00", end: "12:00" }, { start: "13:00", end: "17:00" }],
      3: [{ start: "13:00", end: "17:00" }],
      4: [{ start: "08:00", end: "12:00" }, { start: "13:00", end: "17:00" }],
      5: [{ start: "08:00", end: "17:00" }],
      6: [{ start: "08:00", end: "12:00" }],
      0: [],
    },
  },
  {
    id: "D-003",
    name: "BS. Trần Minh Hải",
    specialty: "Tim mạch",
    department: "Nội khoa",
    weekly: {
      1: [{ start: "08:00", end: "12:00" }, { start: "13:30", end: "17:30" }],
      2: [{ start: "08:00", end: "12:00" }],
      3: [{ start: "08:00", end: "12:00" }, { start: "13:30", end: "17:30" }],
      4: [],
      5: [{ start: "08:00", end: "12:00" }, { start: "13:30", end: "17:30" }],
      6: [],
      0: [],
    },
  },
  {
    id: "D-004",
    name: "BS. Nguyễn Ngọc Anh",
    specialty: "Bác sĩ gia đình",
    department: "Gia đình",
    weekly: {
      1: [{ start: "08:00", end: "17:00" }],
      2: [{ start: "08:00", end: "17:00" }],
      3: [{ start: "08:00", end: "17:00" }],
      4: [{ start: "08:00", end: "17:00" }],
      5: [{ start: "08:00", end: "12:00" }],
      6: [],
      0: [],
    },
  },
];

/* ─── Seed requests ────────────────────────────────────── */
export const SEED_DAY_OFF: DayOffRequest[] = [
  { id: "DO-001", doctorId: "D-001", date: "12/06/2026", reason: "Việc gia đình", status: "pending", createdAt: "01/06/2026" },
  { id: "DO-002", doctorId: "D-002", date: "08/06/2026", reason: "Khám sức khỏe định kỳ", status: "approved", createdAt: "28/05/2026", managerNote: "Đã sắp xếp BS. Hằng thay ca." },
  { id: "DO-003", doctorId: "D-003", date: "05/06/2026", reason: "Bận cá nhân", status: "rejected", createdAt: "25/05/2026", managerNote: "Trùng lịch hội chẩn quan trọng." },
];

export const SEED_VACATION: VacationRequest[] = [
  { id: "VA-001", doctorId: "D-002", startDate: "15/07/2026", endDate: "22/07/2026", reason: "Du lịch cùng gia đình", status: "pending", createdAt: "30/05/2026" },
  { id: "VA-002", doctorId: "D-001", startDate: "10/06/2026", endDate: "12/06/2026", reason: "Tham dự hội nghị y khoa", status: "approved", createdAt: "20/05/2026" },
];

export const SEED_OVERTIME: OvertimeRequest[] = [
  { id: "OT-001", doctorId: "D-004", date: "06/06/2026", start: "18:00", end: "20:00", reason: "Khám bổ sung cho bệnh nhân khám bệnh xa", status: "pending", createdAt: "02/06/2026" },
  { id: "OT-002", doctorId: "D-003", date: "30/05/2026", start: "17:30", end: "19:30", reason: "Tái khám khẩn cấp", status: "approved", createdAt: "28/05/2026" },
];

/* ─── Helpers ──────────────────────────────────────────── */
export function getDoctor(id: string) {
  return DOCTORS.find((d) => d.id === id);
}

export const WEEKDAY_LABELS = ["Chủ Nhật", "Thứ Hai", "Thứ Ba", "Thứ Tư", "Thứ Năm", "Thứ Sáu", "Thứ Bảy"];
export const WEEKDAY_SHORT = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"];

function parseVN(d: string) {
  const [dd, mm, yyyy] = d.split("/").map(Number);
  return new Date(yyyy, mm - 1, dd);
}

function inRange(d: Date, start: string, end: string) {
  const s = parseVN(start).getTime();
  const e = parseVN(end).getTime();
  const t = d.getTime();
  return t >= s && t <= e;
}

const toMin = (t: string) => {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + m;
};

export type AvailabilityResult =
  | { ok: true }
  | { ok: false; code: "off-day" | "on-leave" | "outside-hours" | "slot-full"; message: string };

/**
 * Validate whether a doctor can take an appointment on a given dd/mm/yyyy date and HH:mm time.
 */
export function checkAvailability(
  doctorId: string,
  dateVN: string,
  time: string,
  ctx: {
    dayOff: DayOffRequest[];
    vacation: VacationRequest[];
    overtime: OvertimeRequest[];
    fullSlots?: { date: string; time: string; doctorId: string }[];
  },
): AvailabilityResult {
  const doc = getDoctor(doctorId);
  if (!doc) return { ok: false, code: "off-day", message: "Không tìm thấy bác sĩ." };
  const date = parseVN(dateVN);
  const wd = date.getDay();

  // Approved day-off
  if (ctx.dayOff.some((r) => r.doctorId === doctorId && r.date === dateVN && r.status === "approved")) {
    return { ok: false, code: "on-leave", message: "Bác sĩ đang nghỉ phép trong ngày này." };
  }
  // Approved vacation
  if (ctx.vacation.some((r) => r.doctorId === doctorId && r.status === "approved" && inRange(date, r.startDate, r.endDate))) {
    return { ok: false, code: "on-leave", message: "Bác sĩ đang trong kỳ nghỉ dài đã duyệt." };
  }

  const tMin = toMin(time);
  const shifts = doc.weekly[wd] ?? [];
  const inShift = shifts.some((s) => tMin >= toMin(s.start) && tMin < toMin(s.end));

  // Approved overtime extends working hours
  const overtime = ctx.overtime.filter((r) => r.doctorId === doctorId && r.date === dateVN && r.status === "approved");
  const inOT = overtime.some((r) => tMin >= toMin(r.start) && tMin < toMin(r.end));

  if (!inShift && !inOT) {
    if (shifts.length === 0) return { ok: false, code: "off-day", message: "Bác sĩ không làm việc trong ngày này." };
    return { ok: false, code: "outside-hours", message: "Thời gian nằm ngoài giờ làm việc của bác sĩ." };
  }

  if (ctx.fullSlots?.some((f) => f.doctorId === doctorId && f.date === dateVN && f.time === time)) {
    return { ok: false, code: "slot-full", message: "Khung giờ này đã kín lịch." };
  }
  return { ok: true };
}

/**
 * Generate available 30-minute slots for a doctor on a given date,
 * respecting weekly schedule, approved overtime, and removing approved leave/vacation days.
 */
export function getAvailableSlots(
  doctorId: string,
  dateVN: string,
  ctx: { dayOff: DayOffRequest[]; vacation: VacationRequest[]; overtime: OvertimeRequest[]; fullSlots?: { date: string; time: string; doctorId: string }[] },
  stepMin = 30,
): string[] {
  const doc = getDoctor(doctorId);
  if (!doc) return [];
  const date = parseVN(dateVN);
  // Approved leave kills the day
  if (ctx.dayOff.some((r) => r.doctorId === doctorId && r.date === dateVN && r.status === "approved")) return [];
  if (ctx.vacation.some((r) => r.doctorId === doctorId && r.status === "approved" && inRange(date, r.startDate, r.endDate))) return [];

  const shifts = [...(doc.weekly[date.getDay()] ?? [])];
  ctx.overtime
    .filter((r) => r.doctorId === doctorId && r.date === dateVN && r.status === "approved")
    .forEach((r) => shifts.push({ start: r.start, end: r.end }));

  const slots: string[] = [];
  shifts.forEach((s) => {
    for (let m = toMin(s.start); m + stepMin <= toMin(s.end); m += stepMin) {
      const h = String(Math.floor(m / 60)).padStart(2, "0");
      const mm = String(m % 60).padStart(2, "0");
      const t = `${h}:${mm}`;
      if (ctx.fullSlots?.some((f) => f.doctorId === doctorId && f.date === dateVN && f.time === t)) continue;
      slots.push(t);
    }
  });
  return slots;
}

export function nextRequestId(prefix: "DO" | "VA" | "OT") {
  const n = Math.floor(Math.random() * 9000) + 1000;
  return `${prefix}-${n}`;
}

export function todayVN() {
  const d = new Date(2026, 5, 3);
  return `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}/${d.getFullYear()}`;
}
