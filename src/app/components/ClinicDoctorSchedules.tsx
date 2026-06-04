import { useMemo, useState } from "react";
import {
  CalendarCheck,
  ArrowLeft,
  Plus,
  Trash2,
  Save,
  Plane,
  CalendarOff,
  Stethoscope,
  Search,
} from "lucide-react";
import { DataTableShell, StickyTHead, StickyTable, Th } from "./ui/DataTable";
import { StatusBadge } from "./ui/StatusBadge";

type DayKey = "mon" | "tue" | "wed" | "thu" | "fri" | "sat" | "sun";

const DAYS: { key: DayKey; label: string; short: string }[] = [
  { key: "mon", label: "Thứ Hai",   short: "T2" },
  { key: "tue", label: "Thứ Ba",    short: "T3" },
  { key: "wed", label: "Thứ Tư",    short: "T4" },
  { key: "thu", label: "Thứ Năm",   short: "T5" },
  { key: "fri", label: "Thứ Sáu",   short: "T6" },
  { key: "sat", label: "Thứ Bảy",   short: "T7" },
  { key: "sun", label: "Chủ Nhật",  short: "CN" },
];

type WeeklyRule = Record<DayKey, { working: boolean; start: string; end: string }>;
type SpecialDay = { date: string; type: "vacation" | "off"; reason?: string };

type DoctorSchedule = {
  id: string;
  name: string;
  specialty: string;
  weekly: WeeklyRule;
  special: SpecialDay[];
};

const defaultWeek = (working: DayKey[], start = "08:00", end = "17:00"): WeeklyRule => {
  const w = {} as WeeklyRule;
  DAYS.forEach((d) => {
    w[d.key] = { working: working.includes(d.key), start, end };
  });
  return w;
};

const INITIAL_DOCTORS: DoctorSchedule[] = [
  {
    id: "DR-01",
    name: "BS. Nguyễn Văn An",
    specialty: "Nội tổng quát",
    weekly: defaultWeek(["mon", "tue", "wed", "thu", "fri"]),
    special: [
      { date: "10/07/2026", type: "vacation" },
      { date: "11/07/2026", type: "vacation" },
      { date: "12/07/2026", type: "vacation" },
      { date: "15/06/2026", type: "off", reason: "Hội thảo chuyên ngành" },
    ],
  },
  {
    id: "DR-02",
    name: "BS. Trần Minh Hải",
    specialty: "Nhi khoa",
    weekly: defaultWeek(["mon", "tue", "wed", "thu", "fri", "sat"], "07:30", "16:30"),
    special: [{ date: "20/06/2026", type: "off", reason: "Việc cá nhân" }],
  },
  {
    id: "DR-03",
    name: "BS. Lê Thu Hằng",
    specialty: "Sản phụ khoa",
    weekly: defaultWeek(["mon", "wed", "fri"], "13:00", "20:00"),
    special: [],
  },
  {
    id: "DR-04",
    name: "BS. Phạm Quốc Bảo",
    specialty: "Da liễu",
    weekly: defaultWeek(["tue", "thu", "sat"], "09:00", "18:00"),
    special: [],
  },
  {
    id: "DR-05",
    name: "BS. Đỗ Ngọc Anh",
    specialty: "Tai - Mũi - Họng",
    weekly: defaultWeek(["mon", "tue", "wed", "thu", "fri"]),
    special: [],
  },
];

function summarizeWeek(w: WeeklyRule): { range: string; hours: string } {
  const workingKeys = DAYS.filter((d) => w[d.key].working);
  if (workingKeys.length === 0) return { range: "Chưa cấu hình", hours: "—" };

  const order = DAYS.map((d) => d.key);
  let range = workingKeys.map((d) => d.short).join(", ");
  // Detect contiguous run
  const idx = workingKeys.map((d) => order.indexOf(d.key));
  const contiguous = idx.every((v, i) => i === 0 || v === idx[i - 1] + 1);
  if (contiguous && workingKeys.length >= 2) {
    range = `${workingKeys[0].short} – ${workingKeys[workingKeys.length - 1].short}`;
  }
  const first = w[workingKeys[0].key];
  const sameHours = workingKeys.every(
    (d) => w[d.key].start === first.start && w[d.key].end === first.end
  );
  const hours = sameHours ? `${first.start} – ${first.end}` : "Giờ thay đổi";
  return { range, hours };
}

type StatusFilter = "all" | "working-today" | "off-today" | "vacation-today" | "full-time" | "part-time" | "unconfigured";

export function ClinicDoctorSchedules() {
  const [doctors, setDoctors] = useState<DoctorSchedule[]>(INITIAL_DOCTORS);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");

  const today = new Date();
  const todayKey: DayKey = (["sun", "mon", "tue", "wed", "thu", "fri", "sat"] as DayKey[])[today.getDay()];
  const todayDmy = `${String(today.getDate()).padStart(2, "0")}/${String(today.getMonth() + 1).padStart(2, "0")}/${today.getFullYear()}`;

  const todayStatus = (d: DoctorSchedule): "working" | "off" | "vacation" => {
    const sp = d.special.find((s) => s.date === todayDmy);
    if (sp?.type === "vacation") return "vacation";
    if (sp?.type === "off") return "off";
    return d.weekly[todayKey].working ? "working" : "off";
  };

  const active = doctors.find((d) => d.id === activeId) ?? null;

  const update = (id: string, patch: Partial<DoctorSchedule>) =>
    setDoctors((prev) => prev.map((d) => (d.id === id ? { ...d, ...patch } : d)));

  if (active) {
    return (
      <ScheduleDetail
        doctor={active}
        onBack={() => setActiveId(null)}
        onSave={(patch) => update(active.id, patch)}
      />
    );
  }

  const matchStatus = (d: DoctorSchedule): boolean => {
    if (statusFilter === "all") return true;
    const workingCount = DAYS.filter((x) => d.weekly[x.key].working).length;
    if (statusFilter === "full-time") return workingCount >= 5;
    if (statusFilter === "part-time") return workingCount > 0 && workingCount < 5;
    if (statusFilter === "unconfigured") return workingCount === 0;
    const ts = todayStatus(d);
    if (statusFilter === "working-today") return ts === "working";
    if (statusFilter === "off-today") return ts === "off";
    if (statusFilter === "vacation-today") return ts === "vacation";
    return true;
  };

  const filtered = doctors.filter(
    (d) =>
      (d.name.toLowerCase().includes(query.toLowerCase()) ||
        d.specialty.toLowerCase().includes(query.toLowerCase())) &&
      matchStatus(d)
  );

  const counts = {
    workingToday: doctors.filter((d) => todayStatus(d) === "working").length,
    offToday: doctors.filter((d) => todayStatus(d) === "off").length,
    vacationToday: doctors.filter((d) => todayStatus(d) === "vacation").length,
  };

  return (
    <div className="space-y-4">
      <div>
        <div
          className="text-xs text-emerald-600"
          style={{ fontWeight: 600, letterSpacing: "0.06em" }}
        >
          QUẢN LÝ PHÒNG KHÁM · LỊCH LÀM VIỆC
        </div>
        <h2 className="mt-1 text-slate-900" style={{ fontSize: "28px", fontWeight: 700 }}>
          Quản lý lịch làm việc bác sĩ
        </h2>
        <p className="text-slate-500 mt-1">
          Cấu hình lịch tuần, ngày nghỉ phép và ngày nghỉ đặc biệt cho từng bác sĩ.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[220px] max-w-md">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tìm theo tên bác sĩ hoặc chuyên khoa…"
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
          className="px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white text-slate-700 focus:outline-none focus:border-emerald-400"
        >
          <option value="all">Tất cả trạng thái</option>
          <optgroup label="Hôm nay">
            <option value="working-today">Đang làm việc ({counts.workingToday})</option>
            <option value="off-today">Đang nghỉ ({counts.offToday})</option>
            <option value="vacation-today">Đang nghỉ phép ({counts.vacationToday})</option>
          </optgroup>
          <optgroup label="Cấu hình tuần">
            <option value="full-time">Đầy đủ (≥ 5 ngày/tuần)</option>
            <option value="part-time">Bán thời gian (&lt; 5 ngày/tuần)</option>
            <option value="unconfigured">Chưa cấu hình</option>
          </optgroup>
        </select>
        <span className="text-sm text-slate-500">
          Hiển thị <span className="text-slate-800" style={{ fontWeight: 600 }}>{filtered.length}</span>/{doctors.length} bác sĩ
        </span>
      </div>

      <div className="flex flex-wrap gap-2">
        <Chip active={statusFilter === "all"} onClick={() => setStatusFilter("all")} tone="slate">
          Tất cả · {doctors.length}
        </Chip>
        <Chip active={statusFilter === "working-today"} onClick={() => setStatusFilter("working-today")} tone="emerald">
          Đang làm hôm nay · {counts.workingToday}
        </Chip>
        <Chip active={statusFilter === "off-today"} onClick={() => setStatusFilter("off-today")} tone="rose">
          Đang nghỉ hôm nay · {counts.offToday}
        </Chip>
        <Chip active={statusFilter === "vacation-today"} onClick={() => setStatusFilter("vacation-today")} tone="orange">
          Nghỉ phép hôm nay · {counts.vacationToday}
        </Chip>
      </div>

      <DataTableShell maxHeight={560}>
        <StickyTable>
          <StickyTHead>
            <tr>
              <Th>Bác sĩ</Th>
              <Th>Chuyên khoa</Th>
              <Th>Trạng thái lịch</Th>
              <Th>Tóm tắt ngày làm việc</Th>
              <Th align="right">Hành động</Th>
            </tr>
          </StickyTHead>
          <tbody>
            {filtered.map((d) => {
              const { range, hours } = summarizeWeek(d.weekly);
              const workingCount = DAYS.filter((x) => d.weekly[x.key].working).length;
              const status =
                workingCount === 0 ? "cancelled" : workingCount >= 5 ? "done" : "info";
              const statusLabel =
                workingCount === 0
                  ? "Chưa cấu hình"
                  : workingCount >= 5
                  ? "Đầy đủ"
                  : "Bán thời gian";
              return (
                <tr key={d.id} className="hover:bg-slate-50">
                  <td className="py-2.5 px-4 border-b border-slate-100 text-slate-800" style={{ fontWeight: 600 }}>
                    {d.name}
                  </td>
                  <td className="py-2.5 px-4 border-b border-slate-100 text-slate-600">
                    {d.specialty}
                  </td>
                  <td className="py-2.5 px-4 border-b border-slate-100">
                    <StatusBadge status={status} label={statusLabel} />
                  </td>
                  <td className="py-2.5 px-4 border-b border-slate-100 text-slate-700">
                    <div>{range}</div>
                    <div className="text-xs text-slate-500">{hours}</div>
                  </td>
                  <td className="py-2.5 px-4 border-b border-slate-100 text-right">
                    <button
                      onClick={() => setActiveId(d.id)}
                      className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs inline-flex items-center gap-1.5"
                      style={{ fontWeight: 600 }}
                    >
                      <CalendarCheck className="w-3.5 h-3.5" /> Mở lịch
                    </button>
                  </td>
                </tr>
              );
            })}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={5} className="py-8 text-center text-sm text-slate-500">
                  Không tìm thấy bác sĩ phù hợp.
                </td>
              </tr>
            )}
          </tbody>
        </StickyTable>
      </DataTableShell>
    </div>
  );
}

/* ───────────────────────── Detail ───────────────────────── */

function ScheduleDetail({
  doctor,
  onBack,
  onSave,
}: {
  doctor: DoctorSchedule;
  onBack: () => void;
  onSave: (patch: Partial<DoctorSchedule>) => void;
}) {
  const [weekly, setWeekly] = useState<WeeklyRule>(doctor.weekly);
  const [special, setSpecial] = useState<SpecialDay[]>(doctor.special);
  const [newDate, setNewDate] = useState("");
  const [newType, setNewType] = useState<"vacation" | "off">("vacation");
  const [newReason, setNewReason] = useState("");

  const setDay = (k: DayKey, patch: Partial<WeeklyRule[DayKey]>) =>
    setWeekly((w) => ({ ...w, [k]: { ...w[k], ...patch } }));

  const addSpecial = () => {
    if (!newDate.trim()) return;
    setSpecial((prev) => [
      ...prev,
      { date: newDate.trim(), type: newType, reason: newReason.trim() || undefined },
    ]);
    setNewDate("");
    setNewReason("");
  };

  const removeSpecial = (idx: number) =>
    setSpecial((prev) => prev.filter((_, i) => i !== idx));

  const save = () => {
    onSave({ weekly, special });
    onBack();
  };

  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between flex-wrap gap-3">
        <div>
          <button
            onClick={onBack}
            className="text-sm text-slate-500 hover:text-slate-700 inline-flex items-center gap-1 mb-2"
          >
            <ArrowLeft className="w-4 h-4" /> Quay lại danh sách
          </button>
          <div
            className="text-xs text-emerald-600"
            style={{ fontWeight: 600, letterSpacing: "0.06em" }}
          >
            <Stethoscope className="inline w-3.5 h-3.5 mr-1" />
            {doctor.specialty.toUpperCase()}
          </div>
          <h2 className="mt-1 text-slate-900" style={{ fontSize: "26px", fontWeight: 700 }}>
            {doctor.name}
          </h2>
          <p className="text-slate-500 mt-1 text-sm">
            Cấu hình lịch tuần, ngày nghỉ phép và ngày nghỉ đặc biệt.
          </p>
        </div>
        <button
          onClick={save}
          className="px-4 h-10 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm inline-flex items-center gap-2"
          style={{ fontWeight: 600 }}
        >
          <Save className="w-4 h-4" /> Lưu thay đổi
        </button>
      </div>

      <div className="grid lg:grid-cols-[1fr_360px] gap-5">
        {/* Weekly */}
        <div className="p-5 rounded-2xl bg-white border border-slate-200">
          <div className="flex items-center justify-between mb-4">
            <div className="text-slate-800" style={{ fontWeight: 600 }}>
              Lịch tuần
            </div>
            <span className="text-xs text-slate-500">
              <CalendarCheck className="inline w-3.5 h-3.5 mr-1" />
              Áp dụng định kỳ mỗi tuần
            </span>
          </div>
          <div className="space-y-2">
            {DAYS.map((d) => {
              const cur = weekly[d.key];
              return (
                <div
                  key={d.key}
                  className={`flex flex-wrap items-center gap-3 px-4 py-3 rounded-xl border ${
                    cur.working ? "border-emerald-200 bg-emerald-50/40" : "border-slate-200 bg-slate-50/60"
                  }`}
                >
                  <div className="w-28 text-slate-800" style={{ fontWeight: 600 }}>
                    {d.label}
                  </div>
                  <label className="inline-flex items-center gap-2 text-sm text-slate-700 select-none">
                    <input
                      type="checkbox"
                      checked={cur.working}
                      onChange={(e) => setDay(d.key, { working: e.target.checked })}
                      className="w-4 h-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-400"
                    />
                    {cur.working ? "Làm việc" : "Nghỉ"}
                  </label>
                  <div className="flex items-center gap-2 ml-auto">
                    <input
                      type="time"
                      value={cur.start}
                      disabled={!cur.working}
                      onChange={(e) => setDay(d.key, { start: e.target.value })}
                      className="px-2 py-1.5 rounded-lg border border-slate-200 text-sm disabled:bg-slate-100 disabled:text-slate-400"
                    />
                    <span className="text-slate-400 text-sm">—</span>
                    <input
                      type="time"
                      value={cur.end}
                      disabled={!cur.working}
                      onChange={(e) => setDay(d.key, { end: e.target.value })}
                      className="px-2 py-1.5 rounded-lg border border-slate-200 text-sm disabled:bg-slate-100 disabled:text-slate-400"
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Calendar + Special */}
        <div className="space-y-4">
          <CalendarPreview weekly={weekly} special={special} />

          <div className="p-5 rounded-2xl bg-white border border-slate-200">
            <div className="flex items-center justify-between mb-3">
              <div className="text-slate-800" style={{ fontWeight: 600 }}>
                Ngày nghỉ đặc biệt
              </div>
              <span className="text-xs text-slate-500">{special.length} ngày</span>
            </div>

            <div className="space-y-2 mb-3 max-h-56 overflow-auto pr-1">
              {special.length === 0 && (
                <div className="text-sm text-slate-500 py-3 text-center">
                  Chưa có ngày nghỉ nào.
                </div>
              )}
              {special.map((s, i) => (
                <div
                  key={`${s.date}-${i}`}
                  className={`flex items-start gap-2 px-3 py-2 rounded-lg border ${
                    s.type === "vacation"
                      ? "border-orange-200 bg-orange-50/60"
                      : "border-rose-200 bg-rose-50/60"
                  }`}
                >
                  <span
                    className={`mt-0.5 ${
                      s.type === "vacation" ? "text-orange-600" : "text-rose-600"
                    }`}
                  >
                    {s.type === "vacation" ? (
                      <Plane className="w-4 h-4" />
                    ) : (
                      <CalendarOff className="w-4 h-4" />
                    )}
                  </span>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm text-slate-800" style={{ fontWeight: 600 }}>
                      {s.date}
                    </div>
                    <div className="text-xs text-slate-600 truncate">
                      {s.type === "vacation"
                        ? "Nghỉ phép — bác sĩ không tiếp nhận"
                        : `Nghỉ — ${s.reason || "Không rõ lý do"}`}
                    </div>
                  </div>
                  <button
                    onClick={() => removeSpecial(i)}
                    className="text-slate-400 hover:text-rose-600 p-1"
                    aria-label="Xoá"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>

            <div className="space-y-2 pt-3 border-t border-slate-100">
              <div className="grid grid-cols-2 gap-2">
                <input
                  value={newDate}
                  onChange={(e) => setNewDate(e.target.value)}
                  placeholder="dd/mm/yyyy"
                  className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-sm focus:outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100"
                />
                <select
                  value={newType}
                  onChange={(e) => setNewType(e.target.value as "vacation" | "off")}
                  className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-sm focus:outline-none focus:border-emerald-400"
                >
                  <option value="vacation">Nghỉ phép</option>
                  <option value="off">Nghỉ đặc biệt</option>
                </select>
              </div>
              {newType === "off" && (
                <input
                  value={newReason}
                  onChange={(e) => setNewReason(e.target.value)}
                  placeholder="Lý do (vd: Hội thảo, Việc cá nhân…)"
                  className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-sm focus:outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100"
                />
              )}
              <button
                onClick={addSpecial}
                disabled={!newDate.trim()}
                className="w-full px-3 py-1.5 rounded-lg border border-emerald-200 bg-emerald-50 text-emerald-700 text-sm inline-flex items-center justify-center gap-1.5 hover:bg-emerald-100 disabled:opacity-50 disabled:cursor-not-allowed"
                style={{ fontWeight: 600 }}
              >
                <Plus className="w-3.5 h-3.5" /> Thêm ngày nghỉ
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ───────────────────────── Calendar preview ───────────────────────── */

function parseDmy(s: string): Date | null {
  const m = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (!m) return null;
  const [_, d, mo, y] = m;
  const dt = new Date(Number(y), Number(mo) - 1, Number(d));
  return isNaN(dt.getTime()) ? null : dt;
}

function fmtDmy(d: Date): string {
  return `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}/${d.getFullYear()}`;
}

function CalendarPreview({
  weekly,
  special,
}: {
  weekly: WeeklyRule;
  special: SpecialDay[];
}) {
  const today = new Date();
  const [cursor, setCursor] = useState(new Date(today.getFullYear(), today.getMonth(), 1));

  const cells = useMemo(() => {
    const first = new Date(cursor.getFullYear(), cursor.getMonth(), 1);
    const last = new Date(cursor.getFullYear(), cursor.getMonth() + 1, 0);
    // Monday-first offset
    const startOffset = (first.getDay() + 6) % 7;
    const total = startOffset + last.getDate();
    const rows = Math.ceil(total / 7);
    const out: { date: Date | null }[] = [];
    for (let i = 0; i < rows * 7; i++) {
      const dayNum = i - startOffset + 1;
      if (dayNum < 1 || dayNum > last.getDate()) out.push({ date: null });
      else out.push({ date: new Date(cursor.getFullYear(), cursor.getMonth(), dayNum) });
    }
    return out;
  }, [cursor]);

  const dayKeyOf = (d: Date): DayKey => {
    const map: DayKey[] = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];
    return map[d.getDay()];
  };

  const classify = (d: Date) => {
    const dmy = fmtDmy(d);
    const sp = special.find((s) => s.date === dmy);
    if (sp?.type === "vacation") return "vacation";
    if (sp?.type === "off") return "off";
    return weekly[dayKeyOf(d)].working ? "available" : "off";
  };

  const isToday = (d: Date) =>
    d.getFullYear() === today.getFullYear() &&
    d.getMonth() === today.getMonth() &&
    d.getDate() === today.getDate();

  const monthLabel = cursor.toLocaleDateString("vi-VN", { month: "long", year: "numeric" });

  return (
    <div className="p-5 rounded-2xl bg-white border border-slate-200">
      <div className="flex items-center justify-between mb-3">
        <div className="text-slate-800" style={{ fontWeight: 600 }}>
          Lịch tháng
        </div>
        <div className="inline-flex items-center gap-1">
          <button
            onClick={() => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() - 1, 1))}
            className="px-2 py-1 rounded-lg border border-slate-200 text-xs hover:bg-slate-50"
          >
            ‹
          </button>
          <span className="text-sm text-slate-700 px-2 capitalize" style={{ fontWeight: 500 }}>
            {monthLabel}
          </span>
          <button
            onClick={() => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() + 1, 1))}
            className="px-2 py-1 rounded-lg border border-slate-200 text-xs hover:bg-slate-50"
          >
            ›
          </button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-1 text-center text-[11px] text-slate-500 mb-1">
        {DAYS.map((d) => (
          <div key={d.key}>{d.short}</div>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-1">
        {cells.map((c, i) => {
          if (!c.date) return <div key={i} className="h-9" />;
          const kind = classify(c.date);
          const today_ = isToday(c.date);
          const tone =
            kind === "available"
              ? "bg-emerald-50 text-emerald-700 border-emerald-200"
              : kind === "vacation"
              ? "bg-orange-50 text-orange-700 border-orange-200"
              : "bg-rose-50 text-rose-700 border-rose-200";
          return (
            <div
              key={i}
              className={`h-9 rounded-lg border text-xs flex items-center justify-center ${tone} ${
                today_ ? "ring-2 ring-sky-400 ring-offset-1" : ""
              }`}
              style={{ fontWeight: today_ ? 700 : 500 }}
              title={`${fmtDmy(c.date)} — ${
                kind === "available" ? "Làm việc" : kind === "vacation" ? "Nghỉ phép" : "Nghỉ"
              }`}
            >
              {c.date.getDate()}
            </div>
          );
        })}
      </div>

      <div className="mt-3 flex flex-wrap gap-3 text-xs text-slate-600">
        <Legend swatch="bg-emerald-200" label="Làm việc" />
        <Legend swatch="bg-rose-200" label="Nghỉ" />
        <Legend swatch="bg-orange-200" label="Nghỉ phép" />
        <Legend swatch="ring-2 ring-sky-400 bg-white" label="Hôm nay" />
      </div>
    </div>
  );
}

function Chip({
  active,
  onClick,
  tone,
  children,
}: {
  active: boolean;
  onClick: () => void;
  tone: "slate" | "emerald" | "rose" | "orange";
  children: React.ReactNode;
}) {
  const map = {
    slate: { on: "bg-slate-800 text-white border-slate-800", off: "bg-white text-slate-700 border-slate-200 hover:bg-slate-50" },
    emerald: { on: "bg-emerald-600 text-white border-emerald-600", off: "bg-white text-emerald-700 border-emerald-200 hover:bg-emerald-50" },
    rose: { on: "bg-rose-600 text-white border-rose-600", off: "bg-white text-rose-700 border-rose-200 hover:bg-rose-50" },
    orange: { on: "bg-orange-600 text-white border-orange-600", off: "bg-white text-orange-700 border-orange-200 hover:bg-orange-50" },
  } as const;
  const cls = active ? map[tone].on : map[tone].off;
  return (
    <button
      onClick={onClick}
      className={`px-3 py-1 rounded-full border text-xs ${cls}`}
      style={{ fontWeight: active ? 600 : 500 }}
    >
      {children}
    </button>
  );
}

function Legend({ swatch, label }: { swatch: string; label: string }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span className={`w-3 h-3 rounded ${swatch}`} />
      {label}
    </span>
  );
}
