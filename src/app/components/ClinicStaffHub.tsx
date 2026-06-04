import { useMemo, useState } from "react";
import {
  Stethoscope, IdCard, Activity, CalendarCheck, ClipboardList, ArrowRightLeft,
  Search, Plus, Edit3, Calendar as CalendarIcon, Users as UsersIcon, Star, Flame, Coffee,
  AlertTriangle, Sparkles, ChevronRight, X, BadgeCheck, CalendarClock,
  TrendingUp, Plane, Clock,
} from "lucide-react";
import { ClinicDoctorSchedules } from "./ClinicDoctorSchedules";
import { ClinicScheduleRequests } from "./ClinicScheduleRequests";
import { ToastHost, useToasts } from "./ui/Toast";
import { trackEvent } from "../lib/track";
import { SEED_DAY_OFF, SEED_VACATION, SEED_OVERTIME } from "../data/schedules";

const MAX_LOAD = 40;
const MAX_FAMILIES = 50;

type WorkloadKind = "overload" | "normal" | "idle";
function workloadOf(appts: number): WorkloadKind {
  if (appts >= 30) return "overload";
  if (appts < 15) return "idle";
  return "normal";
}
const WORKLOAD_BAR: Record<WorkloadKind, string> = {
  overload: "bg-rose-500",
  normal: "bg-emerald-500",
  idle: "bg-slate-400",
};
const WORKLOAD_LABEL: Record<WorkloadKind, string> = {
  overload: "Quá tải",
  normal: "Bình thường",
  idle: "Nhàn rỗi",
};

type Doctor = {
  id: string;
  name: string;
  specialty: string;
  email: string;
  phone: string;
  families: number;
  apptsThisWeek: number;
  rating: number;
  status: "Sẵn sàng" | "Đang khám" | "Nghỉ phép";
  weeklyShifts: string;
};

const SEED: Doctor[] = [
  { id: "BS-001", name: "BS. Nguyễn Ngọc Anh", specialty: "Bác sĩ gia đình", email: "ngocanh@familycare.vn", phone: "0911 222 333", families: 42, apptsThisWeek: 28, rating: 4.9, status: "Đang khám", weeklyShifts: "T2–T6 · 08:00–17:00" },
  { id: "BS-002", name: "BS. Trần Minh Hải", specialty: "Nội tổng quát", email: "minhhai@familycare.vn", phone: "0922 333 444", families: 38, apptsThisWeek: 32, rating: 4.8, status: "Sẵn sàng", weeklyShifts: "T2–T7 · 09:00–18:00" },
  { id: "BS-003", name: "BS. Lê Thu Hằng", specialty: "Nhi khoa", email: "thuhang@familycare.vn", phone: "0933 444 555", families: 51, apptsThisWeek: 35, rating: 5.0, status: "Sẵn sàng", weeklyShifts: "T2–T6 · 08:00–17:00" },
  { id: "BS-004", name: "BS. Phạm Đức Long", specialty: "Da liễu", email: "duclong@familycare.vn", phone: "0944 555 666", families: 19, apptsThisWeek: 12, rating: 4.7, status: "Nghỉ phép", weeklyShifts: "T3–T7 · 13:00–20:00" },
  { id: "BS-005", name: "BS. Vũ Hoàng Nam", specialty: "Tim mạch", email: "hoangnam@familycare.vn", phone: "0955 666 777", families: 14, apptsThisWeek: 9, rating: 4.6, status: "Sẵn sàng", weeklyShifts: "T2, T4, T6 · 08:00–12:00" },
];

type Tab = "directory" | "capacity" | "schedules" | "requests" | "handover";

export function ClinicStaffHub() {
  const [tab, setTab] = useState<Tab>("directory");

  const pendingRequests =
    SEED_DAY_OFF.filter((r) => r.status === "pending").length +
    SEED_VACATION.filter((r) => r.status === "pending").length +
    SEED_OVERTIME.filter((r) => r.status === "pending").length;

  return (
    <div className="space-y-5">
      <div>
        <div className="text-xs text-emerald-600" style={{ fontWeight: 600, letterSpacing: "0.06em" }}>
          QUẢN LÝ PHÒNG KHÁM · ĐỘI NGŨ BÁC SĨ
        </div>
        <h2 className="mt-1 text-slate-900" style={{ fontSize: "28px", fontWeight: 700 }}>
          Đội ngũ bác sĩ
        </h2>
        <p className="text-slate-500 mt-1">
          Hồ sơ, năng lực, lịch làm việc và điều phối bàn giao bệnh nhân giữa các bác sĩ.
        </p>
      </div>

      <div className="inline-flex p-1 rounded-xl bg-slate-100 text-sm flex-wrap">
        <Pill active={tab === "directory"} onClick={() => setTab("directory")} icon={<IdCard className="w-4 h-4" />}>
          Đội ngũ
        </Pill>
        <Pill active={tab === "capacity"} onClick={() => setTab("capacity")} icon={<Activity className="w-4 h-4" />}>
          Năng lực & Tải làm việc
        </Pill>
        <Pill active={tab === "schedules"} onClick={() => setTab("schedules")} icon={<CalendarCheck className="w-4 h-4" />}>
          Lịch làm việc & Khả dụng
        </Pill>
        <Pill active={tab === "requests"} onClick={() => setTab("requests")} icon={<ClipboardList className="w-4 h-4" />} badge={pendingRequests}>
          Yêu cầu thay đổi lịch
        </Pill>
        <Pill active={tab === "handover"} onClick={() => setTab("handover")} icon={<ArrowRightLeft className="w-4 h-4" />}>
          Bàn giao bệnh nhân
        </Pill>
      </div>

      {tab === "directory" && <Directory />}
      {tab === "capacity" && <Capacity />}
      {tab === "schedules" && <ClinicDoctorSchedules />}
      {tab === "requests" && <ClinicScheduleRequests />}
      {tab === "handover" && <Handover />}
    </div>
  );
}

/* ---------- Directory ---------- */
function Directory() {
  const [q, setQ] = useState("");
  const [specialty, setSpecialty] = useState("Tất cả");
  const [showAdd, setShowAdd] = useState(false);

  const specs = ["Tất cả", ...Array.from(new Set(SEED.map((d) => d.specialty)))];
  const filtered = SEED.filter((d) =>
    (specialty === "Tất cả" || d.specialty === specialty) &&
    `${d.name} ${d.id}`.toLowerCase().includes(q.toLowerCase())
  );

  return (
    <div className="space-y-5">
      <div className="grid sm:grid-cols-4 gap-3">
        <KPI label="Tổng số bác sĩ" value={SEED.length.toString()} tone="sky" hint={`${SEED.filter(d => d.status === "Nghỉ phép").length} nghỉ phép`} />
        <KPI label="Quá tải" value={SEED.filter((d) => workloadOf(d.apptsThisWeek) === "overload").length.toString()} tone="rose" icon={<Flame className="w-4 h-4" />} hint="≥ 30 ca/tuần" />
        <KPI label="Bình thường" value={SEED.filter((d) => workloadOf(d.apptsThisWeek) === "normal").length.toString()} tone="emerald" icon={<Activity className="w-4 h-4" />} hint="15–29 ca/tuần" />
        <KPI label="Nhàn rỗi" value={SEED.filter((d) => workloadOf(d.apptsThisWeek) === "idle").length.toString()} tone="slate" icon={<Coffee className="w-4 h-4" />} hint="< 15 ca/tuần" />
      </div>

      <div className="p-3 rounded-2xl bg-white border border-slate-200 flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Tìm bác sĩ…" className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-emerald-400" />
        </div>
        <select value={specialty} onChange={(e) => setSpecialty(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white text-slate-700 focus:outline-none focus:border-emerald-400">
          {specs.map((s) => <option key={s}>{s}</option>)}
        </select>
        <button onClick={() => setShowAdd(true)} className="px-3 h-9 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs flex items-center gap-1.5" style={{ fontWeight: 600 }}>
          <Plus className="w-3.5 h-3.5" /> Thêm bác sĩ
        </button>
      </div>

      <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filtered.map((d) => {
          const wl = workloadOf(d.apptsThisWeek);
          const pct = Math.min(100, Math.round((d.apptsThisWeek / MAX_LOAD) * 100));
          const famPct = Math.min(100, Math.round((d.families / MAX_FAMILIES) * 100));
          return (
            <div key={d.id} className="p-5 rounded-2xl bg-white border border-slate-200 hover:shadow-md transition-shadow">
              <div className="flex items-start gap-3">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-violet-400 to-sky-400 flex items-center justify-center text-white">
                  {d.name.split(" ").pop()?.[0]}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-slate-800" style={{ fontWeight: 600 }}>{d.name}</div>
                  <div className="text-xs text-slate-500">{d.specialty} · {d.id}</div>
                  <div className="text-xs text-slate-500 mt-1 flex items-center gap-1">
                    <Star className="w-3 h-3 text-amber-500 fill-amber-500" /> {d.rating.toFixed(1)}
                  </div>
                </div>
                <span className={`text-[10px] px-2 py-1 rounded-full whitespace-nowrap ${
                  d.status === "Đang khám" ? "bg-sky-50 text-sky-700"
                  : d.status === "Sẵn sàng" ? "bg-emerald-50 text-emerald-700"
                  : "bg-slate-100 text-slate-600"
                }`}>{d.status}</span>
              </div>

              <div className="mt-4 space-y-3">
                <div>
                  <div className="flex items-center justify-between text-[11px] text-slate-500 mb-1">
                    <span className="flex items-center gap-1"><UsersIcon className="w-3 h-3" /> Gia đình phụ trách</span>
                    <span className="tabular-nums">{d.families}/{MAX_FAMILIES}</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-slate-100 overflow-hidden">
                    <div className={`h-full ${d.families >= 45 ? "bg-rose-500" : d.families >= 30 ? "bg-amber-500" : "bg-emerald-500"}`} style={{ width: `${famPct}%` }} />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between text-[11px] text-slate-500 mb-1">
                    <span className="flex items-center gap-1"><CalendarIcon className="w-3 h-3" /> Khối lượng tuần · <span className="text-slate-700" style={{ fontWeight: 600 }}>{WORKLOAD_LABEL[wl]}</span></span>
                    <span className="tabular-nums">{d.apptsThisWeek}/{MAX_LOAD}</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-slate-100 overflow-hidden">
                    <div className={`h-full ${WORKLOAD_BAR[wl]}`} style={{ width: `${pct}%` }} />
                  </div>
                </div>
              </div>

              {wl === "overload" && (
                <div className="mt-3 px-3 py-2 rounded-xl bg-rose-50 border border-rose-100 text-xs text-rose-700 flex items-start gap-1.5">
                  <AlertTriangle className="w-3.5 h-3.5 mt-0.5" />
                  <span>Vượt ngưỡng khuyến nghị. Cân nhắc bàn giao bớt bệnh nhân.</span>
                </div>
              )}

              <div className="flex gap-2 mt-4">
                <button className="flex-1 px-3 py-2 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs flex items-center justify-center gap-1.5"><Edit3 className="w-3.5 h-3.5" /> Sửa</button>
                <button className="flex-1 px-3 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-xs flex items-center justify-center gap-1.5"><CalendarIcon className="w-3.5 h-3.5" /> Lịch trực</button>
                <button className="flex-1 px-3 py-2 rounded-xl bg-violet-50 hover:bg-violet-100 text-violet-700 text-xs flex items-center justify-center gap-1.5"><UsersIcon className="w-3.5 h-3.5" /> Phân GĐ</button>
              </div>
            </div>
          );
        })}
      </div>

      {showAdd && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4" onClick={() => setShowAdd(false)}>
          <div className="bg-white rounded-2xl shadow-xl max-w-lg w-full" onClick={(e) => e.stopPropagation()}>
            <div className="p-5 border-b border-slate-100 flex items-center justify-between">
              <div className="text-slate-900" style={{ fontWeight: 700 }}>Thêm bác sĩ mới</div>
              <button onClick={() => setShowAdd(false)} className="text-slate-400 hover:text-slate-600">×</button>
            </div>
            <div className="p-5 space-y-3 text-sm">
              {[
                { l: "Họ và tên", p: "BS. Nguyễn Văn A" },
                { l: "Chuyên khoa", p: "Nội tổng quát" },
                { l: "Email", p: "vana@familycare.vn" },
                { l: "Số điện thoại", p: "09xx xxx xxx" },
              ].map((f) => (
                <label key={f.l} className="block">
                  <span className="text-xs text-slate-500">{f.l}</span>
                  <input placeholder={f.p} className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-emerald-400" />
                </label>
              ))}
            </div>
            <div className="p-5 border-t border-slate-100 flex justify-end gap-2">
              <button onClick={() => setShowAdd(false)} className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm">Huỷ</button>
              <button onClick={() => setShowAdd(false)} className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm">Thêm</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ---------- Capacity & Workload ---------- */
function Capacity() {
  const sorted = useMemo(() => [...SEED].sort((a, b) => b.apptsThisWeek - a.apptsThisWeek), []);
  const overloaded = sorted.filter((d) => workloadOf(d.apptsThisWeek) === "overload");
  const idle = sorted.filter((d) => workloadOf(d.apptsThisWeek) === "idle");

  return (
    <div className="space-y-5">
      <div className="rounded-2xl bg-gradient-to-r from-emerald-50 to-sky-50 border border-emerald-100 p-4 flex items-start gap-3">
        <span className="w-9 h-9 rounded-xl bg-white text-emerald-600 flex items-center justify-center shadow-sm">
          <TrendingUp className="w-5 h-5" />
        </span>
        <div className="flex-1">
          <div className="text-slate-900" style={{ fontWeight: 600 }}>Theo dõi năng lực đội ngũ</div>
          <p className="text-xs text-slate-600 mt-0.5">
            So sánh tải làm việc giữa các bác sĩ. Khi vượt ngưỡng khuyến nghị, hệ thống sẽ đề xuất bàn giao gia đình hoặc điều chỉnh ca trực.
          </p>
        </div>
      </div>

      <div className="grid sm:grid-cols-3 gap-3">
        <KPI label="Quá tải" value={overloaded.length.toString()} tone="rose" icon={<Flame className="w-4 h-4" />} hint="≥ 30 ca/tuần" />
        <KPI label="Cân bằng" value={SEED.filter((d) => workloadOf(d.apptsThisWeek) === "normal").length.toString()} tone="emerald" icon={<Activity className="w-4 h-4" />} hint="15–29 ca/tuần" />
        <KPI label="Còn dư năng lực" value={idle.length.toString()} tone="slate" icon={<Coffee className="w-4 h-4" />} hint="< 15 ca/tuần" />
      </div>

      {overloaded.length > 0 && (
        <div className="rounded-2xl bg-white border border-rose-200 overflow-hidden">
          <div className="p-4 bg-rose-50/50 border-b border-rose-100 flex items-center gap-2">
            <span className="w-8 h-8 rounded-xl bg-rose-100 text-rose-600 flex items-center justify-center">
              <AlertTriangle className="w-4 h-4" />
            </span>
            <div>
              <div className="text-slate-900" style={{ fontWeight: 600 }}>Cảnh báo quá tải</div>
              <div className="text-xs text-slate-500">Bác sĩ có khối lượng vượt ngưỡng khuyến nghị</div>
            </div>
          </div>
          <div className="divide-y divide-slate-100">
            {overloaded.map((d) => (
              <div key={d.id} className="p-4 flex items-center gap-3 flex-wrap">
                <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
                  <Flame className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-[200px]">
                  <div className="text-slate-800" style={{ fontWeight: 600 }}>{d.name}</div>
                  <div className="text-xs text-slate-500">{d.specialty} · {d.apptsThisWeek}/{MAX_LOAD} ca tuần · {d.families}/{MAX_FAMILIES} gia đình</div>
                </div>
                <button className="px-3 h-8 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs flex items-center gap-1.5" style={{ fontWeight: 600 }}>
                  <ArrowRightLeft className="w-3.5 h-3.5" /> Bàn giao bệnh nhân
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="rounded-2xl bg-white border border-slate-200 overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex items-center gap-2">
          <span className="w-8 h-8 rounded-xl bg-slate-100 text-slate-600 flex items-center justify-center">
            <Activity className="w-4 h-4" />
          </span>
          <div>
            <div className="text-slate-900" style={{ fontWeight: 600 }}>Phân bố tải làm việc</div>
            <div className="text-xs text-slate-500">Sắp xếp giảm dần theo lịch hẹn tuần này</div>
          </div>
        </div>
        <div className="divide-y divide-slate-100">
          {sorted.map((d) => {
            const wl = workloadOf(d.apptsThisWeek);
            const pct = Math.min(100, Math.round((d.apptsThisWeek / MAX_LOAD) * 100));
            return (
              <div key={d.id} className="p-4 flex items-center gap-3 flex-wrap">
                <div className="w-9 h-9 rounded-full bg-gradient-to-br from-violet-400 to-sky-400 flex items-center justify-center text-white text-sm shrink-0">
                  {d.name.split(" ").pop()?.[0]}
                </div>
                <div className="min-w-[160px] flex-1">
                  <div className="text-sm text-slate-800" style={{ fontWeight: 600 }}>{d.name}</div>
                  <div className="text-xs text-slate-500">{d.specialty} · {d.weeklyShifts}</div>
                </div>
                <div className="flex-1 min-w-[180px]">
                  <div className="flex items-center justify-between text-[11px] text-slate-500 mb-1">
                    <span>{WORKLOAD_LABEL[wl]}</span>
                    <span className="tabular-nums">{d.apptsThisWeek}/{MAX_LOAD} ca · {d.families}/{MAX_FAMILIES} GĐ</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-slate-100 overflow-hidden">
                    <div className={`h-full ${WORKLOAD_BAR[wl]}`} style={{ width: `${pct}%` }} />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/* ---------- Handover (Bulk doctor reassignment workflow) ---------- */
type HandoverStep = "select-source" | "select-target" | "scope" | "review" | "done";

function Handover() {
  const [step, setStep] = useState<HandoverStep>("select-source");
  const [from, setFrom] = useState<string | null>(null);
  const [to, setTo] = useState<string | null>(null);
  const [scope, setScope] = useState<{ families: boolean; future: boolean; pending: boolean }>({
    families: true,
    future: true,
    pending: true,
  });
  const toasts = useToasts();

  const doctorOf = (id: string | null) => SEED.find((d) => d.id === id) ?? null;
  const fromDr = doctorOf(from);
  const toDr = doctorOf(to);

  const reset = () => {
    setStep("select-source");
    setFrom(null);
    setTo(null);
    setScope({ families: true, future: true, pending: true });
  };

  const finish = () => {
    if (!fromDr || !toDr) return;
    trackEvent("clinic.handover.complete", { from: fromDr.id, to: toDr.id, ...scope });
    toasts.push({
      message: `Đã bàn giao thành công từ ${fromDr.name} sang ${toDr.name}`,
      tone: "success",
    });
    setStep("done");
  };

  return (
    <div className="space-y-5">
      <div className="rounded-2xl bg-gradient-to-r from-violet-50 to-sky-50 border border-violet-100 p-4 flex items-start gap-3">
        <span className="w-9 h-9 rounded-xl bg-white text-violet-600 flex items-center justify-center shadow-sm">
          <Sparkles className="w-5 h-5" />
        </span>
        <div className="flex-1">
          <div className="text-slate-900" style={{ fontWeight: 600 }}>Bàn giao bệnh nhân giữa các bác sĩ</div>
          <p className="text-xs text-slate-600 mt-0.5">
            Khi một bác sĩ thôi việc, chuyển công tác hoặc nghỉ dài hạn — quy trình 4 bước giúp bạn chuyển toàn bộ gia đình, lịch hẹn tương lai và yêu cầu chờ một cách an toàn.
          </p>
        </div>
      </div>

      <Stepper step={step} />

      {step === "select-source" && (
        <DoctorPicker
          title="Bước 1 · Chọn bác sĩ cần bàn giao"
          subtitle="Bác sĩ này sẽ chuyển bớt hoặc toàn bộ bệnh nhân sang bác sĩ thay thế."
          selected={from}
          onSelect={(id) => setFrom(id)}
        />
      )}

      {step === "select-target" && (
        <DoctorPicker
          title="Bước 2 · Chọn bác sĩ thay thế"
          subtitle="Hệ thống ưu tiên bác sĩ cùng chuyên khoa và còn dư năng lực."
          selected={to}
          onSelect={(id) => setTo(id)}
          excludeId={from ?? undefined}
        />
      )}

      {step === "scope" && fromDr && toDr && (
        <div className="rounded-2xl bg-white border border-slate-200 p-5 space-y-4">
          <div>
            <div className="text-slate-900" style={{ fontWeight: 700 }}>Bước 3 · Chọn phạm vi bàn giao</div>
            <p className="text-xs text-slate-500 mt-0.5">Đánh dấu mục bạn muốn chuyển sang bác sĩ thay thế.</p>
          </div>
          <ScopeRow
            checked={scope.families}
            onToggle={() => setScope((s) => ({ ...s, families: !s.families }))}
            icon={<UsersIcon className="w-4 h-4" />}
            title={`Toàn bộ gia đình phụ trách (${fromDr.families} hộ)`}
            hint="Cập nhật trường BS gia đình; gửi thông báo cho từng hộ."
          />
          <ScopeRow
            checked={scope.future}
            onToggle={() => setScope((s) => ({ ...s, future: !s.future }))}
            icon={<CalendarClock className="w-4 h-4" />}
            title="Lịch hẹn tương lai (đã xác nhận và đang chờ)"
            hint="Tự động chuyển khung giờ phù hợp; bệnh nhân nhận thông báo."
          />
          <ScopeRow
            checked={scope.pending}
            onToggle={() => setScope((s) => ({ ...s, pending: !s.pending }))}
            icon={<ClipboardList className="w-4 h-4" />}
            title="Yêu cầu chờ xử lý (đổi giờ, chuyển bác sĩ)"
            hint="Chuyển sang hàng đợi của bác sĩ thay thế."
          />
        </div>
      )}

      {step === "review" && fromDr && toDr && (
        <div className="rounded-2xl bg-white border border-slate-200 p-5 space-y-4">
          <div>
            <div className="text-slate-900" style={{ fontWeight: 700 }}>Bước 4 · Xác nhận bàn giao</div>
            <p className="text-xs text-slate-500 mt-0.5">Kiểm tra lại trước khi áp dụng.</p>
          </div>
          <div className="grid md:grid-cols-2 gap-3">
            <DoctorSummary label="Từ bác sĩ" tone="rose" d={fromDr} />
            <DoctorSummary label="Sang bác sĩ" tone="emerald" d={toDr} />
          </div>
          <div className="rounded-xl bg-slate-50 border border-slate-100 p-3 text-sm text-slate-700 space-y-1">
            <div className="text-xs text-slate-500" style={{ fontWeight: 600 }}>Phạm vi bàn giao</div>
            {scope.families && <div className="flex items-center gap-2"><BadgeCheck className="w-4 h-4 text-emerald-600" /> {fromDr.families} gia đình phụ trách</div>}
            {scope.future && <div className="flex items-center gap-2"><BadgeCheck className="w-4 h-4 text-emerald-600" /> Lịch hẹn tương lai</div>}
            {scope.pending && <div className="flex items-center gap-2"><BadgeCheck className="w-4 h-4 text-emerald-600" /> Yêu cầu đang chờ xử lý</div>}
            {!scope.families && !scope.future && !scope.pending && (
              <div className="text-rose-600 flex items-center gap-2"><AlertTriangle className="w-4 h-4" /> Chưa chọn phạm vi nào</div>
            )}
          </div>
        </div>
      )}

      {step === "done" && fromDr && toDr && (
        <div className="rounded-2xl bg-white border border-emerald-200 p-6 text-center space-y-3">
          <span className="w-14 h-14 rounded-2xl bg-emerald-50 text-emerald-600 mx-auto flex items-center justify-center">
            <BadgeCheck className="w-8 h-8" />
          </span>
          <div className="text-slate-900" style={{ fontWeight: 700, fontSize: 18 }}>Bàn giao hoàn tất</div>
          <p className="text-sm text-slate-600">
            {fromDr.name} đã chuyển bệnh nhân sang {toDr.name}. Tất cả bên liên quan đã nhận thông báo.
          </p>
          <button onClick={reset} className="px-4 h-9 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm" style={{ fontWeight: 600 }}>
            Thực hiện bàn giao mới
          </button>
        </div>
      )}

      {step !== "done" && (
        <div className="flex items-center justify-between">
          <button
            onClick={() => {
              if (step === "select-target") setStep("select-source");
              else if (step === "scope") setStep("select-target");
              else if (step === "review") setStep("scope");
            }}
            disabled={step === "select-source"}
            className="px-4 h-10 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-sm disabled:opacity-40"
            style={{ fontWeight: 500 }}
          >
            ← Quay lại
          </button>
          {step === "review" ? (
            <button
              onClick={finish}
              disabled={!scope.families && !scope.future && !scope.pending}
              className="px-4 h-10 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm disabled:bg-slate-200 disabled:text-slate-400 flex items-center gap-1.5"
              style={{ fontWeight: 600 }}
            >
              <BadgeCheck className="w-4 h-4" /> Xác nhận bàn giao
            </button>
          ) : (
            <button
              onClick={() => {
                if (step === "select-source" && from) setStep("select-target");
                else if (step === "select-target" && to) setStep("scope");
                else if (step === "scope") setStep("review");
              }}
              disabled={(step === "select-source" && !from) || (step === "select-target" && !to)}
              className="px-4 h-10 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm disabled:bg-slate-200 disabled:text-slate-400 flex items-center gap-1.5"
              style={{ fontWeight: 600 }}
            >
              Tiếp tục <ChevronRight className="w-4 h-4" />
            </button>
          )}
        </div>
      )}

      <ToastHost items={toasts.items} onDismiss={toasts.dismiss} />
    </div>
  );
}

function Stepper({ step }: { step: HandoverStep }) {
  const steps: { key: HandoverStep; label: string }[] = [
    { key: "select-source", label: "Chọn BS bàn giao" },
    { key: "select-target", label: "Chọn BS thay thế" },
    { key: "scope", label: "Phạm vi" },
    { key: "review", label: "Xác nhận" },
  ];
  const idx = steps.findIndex((s) => s.key === step);
  const activeIdx = step === "done" ? steps.length : idx;
  return (
    <div className="flex items-center gap-2 flex-wrap">
      {steps.map((s, i) => (
        <div key={s.key} className="flex items-center gap-2">
          <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs ${
            i < activeIdx ? "bg-emerald-600 text-white" : i === activeIdx ? "bg-emerald-50 text-emerald-700 border border-emerald-300" : "bg-slate-100 text-slate-400"
          }`} style={{ fontWeight: 600 }}>
            {i + 1}
          </div>
          <span className={`text-xs ${i === activeIdx ? "text-slate-800" : "text-slate-500"}`} style={{ fontWeight: i === activeIdx ? 600 : 500 }}>
            {s.label}
          </span>
          {i < steps.length - 1 && <span className="w-6 h-px bg-slate-200" />}
        </div>
      ))}
    </div>
  );
}

function DoctorPicker({
  title, subtitle, selected, onSelect, excludeId,
}: {
  title: string; subtitle: string; selected: string | null; onSelect: (id: string) => void; excludeId?: string;
}) {
  const list = SEED.filter((d) => d.id !== excludeId);
  return (
    <div className="rounded-2xl bg-white border border-slate-200 p-5 space-y-3">
      <div>
        <div className="text-slate-900" style={{ fontWeight: 700 }}>{title}</div>
        <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>
      </div>
      <div className="grid md:grid-cols-2 gap-2">
        {list.map((d) => {
          const wl = workloadOf(d.apptsThisWeek);
          const isSel = selected === d.id;
          return (
            <button
              key={d.id}
              onClick={() => onSelect(d.id)}
              className={`text-left rounded-2xl p-3 border flex items-center gap-3 transition-colors ${
                isSel ? "bg-emerald-50 border-emerald-300" : "bg-white border-slate-200 hover:bg-slate-50"
              }`}
            >
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-violet-400 to-sky-400 flex items-center justify-center text-white">
                {d.name.split(" ").pop()?.[0]}
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-slate-800" style={{ fontWeight: 600 }}>{d.name}</div>
                <div className="text-xs text-slate-500">{d.specialty}</div>
                <div className="text-[11px] text-slate-500 mt-0.5">
                  {d.families}/{MAX_FAMILIES} GĐ · {d.apptsThisWeek}/{MAX_LOAD} ca tuần
                </div>
              </div>
              <span className={`text-[10px] px-2 py-0.5 rounded-full ${
                wl === "overload" ? "bg-rose-50 text-rose-700" : wl === "idle" ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-600"
              }`} style={{ fontWeight: 600 }}>
                {WORKLOAD_LABEL[wl]}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function DoctorSummary({ label, d, tone }: { label: string; d: Doctor; tone: "rose" | "emerald" }) {
  const cls = tone === "rose" ? "border-rose-200 bg-rose-50/40" : "border-emerald-200 bg-emerald-50/40";
  return (
    <div className={`rounded-2xl border p-3 ${cls}`}>
      <div className="text-[10px] uppercase tracking-wider text-slate-500" style={{ fontWeight: 700 }}>{label}</div>
      <div className="mt-1 text-slate-900" style={{ fontWeight: 700 }}>{d.name}</div>
      <div className="text-xs text-slate-600">{d.specialty} · {d.id}</div>
      <div className="text-xs text-slate-600 mt-1">{d.families} gia đình · {d.apptsThisWeek} ca/tuần</div>
    </div>
  );
}

function ScopeRow({
  checked, onToggle, icon, title, hint,
}: {
  checked: boolean; onToggle: () => void; icon: React.ReactNode; title: string; hint: string;
}) {
  return (
    <button
      onClick={onToggle}
      className={`w-full flex items-start gap-3 p-3 rounded-xl border text-left transition-colors ${
        checked ? "bg-emerald-50 border-emerald-200" : "bg-white border-slate-200 hover:bg-slate-50"
      }`}
    >
      <span className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 mt-0.5 ${
        checked ? "bg-emerald-600 border-emerald-600 text-white" : "border-slate-300"
      }`}>
        {checked && <BadgeCheck className="w-3.5 h-3.5" />}
      </span>
      <span className="w-8 h-8 rounded-xl bg-white text-slate-600 border border-slate-200 flex items-center justify-center shrink-0">{icon}</span>
      <span className="flex-1">
        <div className="text-slate-800" style={{ fontWeight: 600 }}>{title}</div>
        <div className="text-xs text-slate-500 mt-0.5">{hint}</div>
      </span>
    </button>
  );
}

/* ---------- shared atoms ---------- */
function Pill({
  active, onClick, icon, children, badge,
}: {
  active: boolean; onClick: () => void; icon: React.ReactNode; children: React.ReactNode; badge?: number;
}) {
  return (
    <button
      onClick={onClick}
      className={`px-3 py-1.5 rounded-lg inline-flex items-center gap-1.5 ${
        active ? "bg-white text-emerald-700 shadow-sm" : "text-slate-600 hover:text-slate-800"
      }`}
      style={{ fontWeight: active ? 600 : 500 }}
    >
      {icon}
      {children}
      {badge != null && badge > 0 && (
        <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${
          active ? "bg-amber-100 text-amber-700" : "bg-amber-50 text-amber-600"
        }`} style={{ fontWeight: 700 }}>
          {badge}
        </span>
      )}
    </button>
  );
}

function KPI({ label, value, tone, icon, hint }: { label: string; value: string; tone: "sky" | "emerald" | "rose" | "slate"; icon?: React.ReactNode; hint?: string }) {
  const tones: Record<string, { text: string; bg: string }> = {
    sky:     { text: "text-sky-600",     bg: "bg-sky-50 text-sky-600" },
    emerald: { text: "text-emerald-600", bg: "bg-emerald-50 text-emerald-600" },
    rose:    { text: "text-rose-600",    bg: "bg-rose-50 text-rose-600" },
    slate:   { text: "text-slate-600",   bg: "bg-slate-100 text-slate-600" },
  };
  const t = tones[tone];
  return (
    <div className="p-4 rounded-2xl bg-white border border-slate-200">
      <div className="flex items-center justify-between">
        <div className="text-sm text-slate-500">{label}</div>
        {icon && <span className={`w-7 h-7 rounded-lg flex items-center justify-center ${t.bg}`}>{icon}</span>}
      </div>
      <div className={`mt-1 ${t.text}`} style={{ fontSize: 24, fontWeight: 700 }}>{value}</div>
      {hint && <div className="text-xs text-slate-400 mt-0.5">{hint}</div>}
    </div>
  );
}

// keep imports referenced for future expansion
void Stethoscope; void Plane; void Clock; void X;
