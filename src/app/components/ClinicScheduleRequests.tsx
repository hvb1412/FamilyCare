import { useMemo, useState } from "react";
import {
  CalendarDays, Plane, Clock3, Check, X, Filter, Search, MessageSquareText, Stethoscope, ClipboardList,
  AlertTriangle, BellRing, Phone, Mail, User, Clock,
} from "lucide-react";
import {
  DOCTORS, SEED_DAY_OFF, SEED_VACATION, SEED_OVERTIME,
  type DayOffRequest, type VacationRequest, type OvertimeRequest, type ReqStatus,
  getDoctor,
} from "../data/schedules";

type TabKey = "dayoff" | "vacation" | "overtime";

const STATUS_STYLES: Record<ReqStatus, string> = {
  pending: "bg-amber-50 text-amber-700 border-amber-200",
  approved: "bg-emerald-50 text-emerald-700 border-emerald-200",
  rejected: "bg-rose-50 text-rose-700 border-rose-200",
};
const STATUS_LABEL: Record<ReqStatus, string> = {
  pending: "Chờ duyệt",
  approved: "Đã duyệt",
  rejected: "Từ chối",
};

export function ClinicScheduleRequests() {
  const [tab, setTab] = useState<TabKey>("dayoff");
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<"all" | ReqStatus>("all");

  const [dayOff, setDayOff] = useState<DayOffRequest[]>(SEED_DAY_OFF);
  const [vacation, setVacation] = useState<VacationRequest[]>(SEED_VACATION);
  const [overtime, setOvertime] = useState<OvertimeRequest[]>(SEED_OVERTIME);

  const [noteDraft, setNoteDraft] = useState<Record<string, string>>({});
  const [confirmCtx, setConfirmCtx] = useState<{
    type: TabKey;
    id: string;
    doctorId: string;
    dateLabel: string;
    affected: AffectedAppt[];
  } | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const counts = {
    dayoff: dayOff.filter((r) => r.status === "pending").length,
    vacation: vacation.filter((r) => r.status === "pending").length,
    overtime: overtime.filter((r) => r.status === "pending").length,
  };

  const setStatus = (id: string, type: TabKey, status: ReqStatus) => {
    const note = noteDraft[id];
    if (type === "dayoff") setDayOff((p) => p.map((r) => (r.id === id ? { ...r, status, managerNote: note ?? r.managerNote } : r)));
    if (type === "vacation") setVacation((p) => p.map((r) => (r.id === id ? { ...r, status, managerNote: note ?? r.managerNote } : r)));
    if (type === "overtime") setOvertime((p) => p.map((r) => (r.id === id ? { ...r, status, managerNote: note ?? r.managerNote } : r)));
  };

  const openApproveDayoff = (r: DayOffRequest) => {
    setConfirmCtx({
      type: "dayoff",
      id: r.id,
      doctorId: r.doctorId,
      dateLabel: `ngày ${r.date}`,
      affected: getAffectedAppts(r.doctorId, r.date),
    });
  };
  const openApproveVacation = (r: VacationRequest) => {
    setConfirmCtx({
      type: "vacation",
      id: r.id,
      doctorId: r.doctorId,
      dateLabel: `${r.startDate} → ${r.endDate}`,
      affected: getAffectedAppts(r.doctorId, r.startDate),
    });
  };
  const confirmApprove = () => {
    if (!confirmCtx) return;
    setStatus(confirmCtx.id, confirmCtx.type, "approved");
    const n = confirmCtx.affected.length;
    setConfirmCtx(null);
    setToast(
      n > 0
        ? `Đã duyệt và gửi thông báo tới ${n} bệnh nhân bị ảnh hưởng.`
        : `Đã duyệt yêu cầu. Không có bệnh nhân nào bị ảnh hưởng.`,
    );
    setTimeout(() => setToast(null), 3500);
  };

  const filteredDayOff = useMemo(() => filterReqs(dayOff, query, filter), [dayOff, query, filter]);
  const filteredVacation = useMemo(() => filterReqs(vacation, query, filter), [vacation, query, filter]);
  const filteredOvertime = useMemo(() => filterReqs(overtime, query, filter), [overtime, query, filter]);

  return (
    <div className="space-y-5">
      {/* Header */}
      <div>
        <div className="text-xs text-emerald-700 mb-1" style={{ fontWeight: 600, letterSpacing: ".06em" }}>
          QUẢN LÝ PHÒNG KHÁM
        </div>
        <h1 className="text-slate-900" style={{ fontSize: 24, fontWeight: 700 }}>
          Yêu cầu thay đổi lịch làm việc
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Duyệt nghỉ phép, nghỉ dài ngày và đăng ký làm thêm giờ của các bác sĩ.
        </p>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <KpiCard icon={<CalendarDays className="w-4 h-4" />} label="Nghỉ phép chờ duyệt" value={counts.dayoff} tone="amber" />
        <KpiCard icon={<Plane className="w-4 h-4" />} label="Nghỉ dài ngày chờ duyệt" value={counts.vacation} tone="sky" />
        <KpiCard icon={<Clock3 className="w-4 h-4" />} label="Làm thêm giờ chờ duyệt" value={counts.overtime} tone="violet" />
      </div>

      {/* Tabs + filters */}
      <div className="bg-white border border-slate-200 rounded-2xl">
        <div className="flex flex-wrap items-center gap-2 p-3 border-b border-slate-100">
          <TabBtn active={tab === "dayoff"} onClick={() => setTab("dayoff")} icon={<CalendarDays className="w-4 h-4" />} label="Nghỉ phép" badge={counts.dayoff} />
          <TabBtn active={tab === "vacation"} onClick={() => setTab("vacation")} icon={<Plane className="w-4 h-4" />} label="Nghỉ dài ngày" badge={counts.vacation} />
          <TabBtn active={tab === "overtime"} onClick={() => setTab("overtime")} icon={<Clock3 className="w-4 h-4" />} label="Làm thêm giờ" badge={counts.overtime} />

          <div className="flex-1" />

          <div className="relative">
            <Search className="w-4 h-4 absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Tìm bác sĩ, lý do..."
              className="pl-8 pr-3 h-9 rounded-xl border border-slate-200 text-sm w-64 focus:outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100"
            />
          </div>
          <div className="flex items-center gap-1 px-2 h-9 rounded-xl border border-slate-200 text-sm text-slate-600">
            <Filter className="w-4 h-4 text-slate-400" />
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value as any)}
              className="bg-transparent focus:outline-none"
            >
              <option value="all">Tất cả</option>
              <option value="pending">Chờ duyệt</option>
              <option value="approved">Đã duyệt</option>
              <option value="rejected">Từ chối</option>
            </select>
          </div>
        </div>

        {/* List */}
        <div className="divide-y divide-slate-100">
          {tab === "dayoff" && filteredDayOff.map((r) => (
            <RequestRow
              key={r.id}
              icon={<CalendarDays className="w-4 h-4" />}
              tone="amber"
              title={`Nghỉ ngày ${r.date}`}
              doctorId={r.doctorId}
              reason={r.reason}
              status={r.status}
              createdAt={r.createdAt}
              note={r.managerNote}
              draft={noteDraft[r.id] ?? ""}
              onDraft={(v) => setNoteDraft((p) => ({ ...p, [r.id]: v }))}
              onApprove={() => openApproveDayoff(r)}
              onReject={() => setStatus(r.id, "dayoff", "rejected")}
            />
          ))}
          {tab === "vacation" && filteredVacation.map((r) => (
            <RequestRow
              key={r.id}
              icon={<Plane className="w-4 h-4" />}
              tone="sky"
              title={`Nghỉ ${r.startDate} → ${r.endDate}`}
              doctorId={r.doctorId}
              reason={r.reason}
              status={r.status}
              createdAt={r.createdAt}
              note={r.managerNote}
              draft={noteDraft[r.id] ?? ""}
              onDraft={(v) => setNoteDraft((p) => ({ ...p, [r.id]: v }))}
              onApprove={() => openApproveVacation(r)}
              onReject={() => setStatus(r.id, "vacation", "rejected")}
            />
          ))}
          {tab === "overtime" && filteredOvertime.map((r) => (
            <RequestRow
              key={r.id}
              icon={<Clock3 className="w-4 h-4" />}
              tone="violet"
              title={`OT ${r.date} · ${r.start} – ${r.end}`}
              doctorId={r.doctorId}
              reason={r.reason}
              status={r.status}
              createdAt={r.createdAt}
              note={r.managerNote}
              draft={noteDraft[r.id] ?? ""}
              onDraft={(v) => setNoteDraft((p) => ({ ...p, [r.id]: v }))}
              onApprove={() => setStatus(r.id, "overtime", "approved")}
              onReject={() => setStatus(r.id, "overtime", "rejected")}
            />
          ))}
          {((tab === "dayoff" && filteredDayOff.length === 0) ||
            (tab === "vacation" && filteredVacation.length === 0) ||
            (tab === "overtime" && filteredOvertime.length === 0)) && (
            <div className="p-10 text-center text-sm text-slate-500 flex flex-col items-center gap-2">
              <ClipboardList className="w-6 h-6 text-slate-300" />
              Không có yêu cầu phù hợp.
            </div>
          )}
        </div>
      </div>

      {confirmCtx && (
        <ApproveLeaveModal
          ctx={confirmCtx}
          onCancel={() => setConfirmCtx(null)}
          onConfirm={confirmApprove}
        />
      )}

      {toast && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-xl bg-emerald-600 text-white text-sm shadow-lg inline-flex items-center gap-2">
          <BellRing className="w-4 h-4" /> {toast}
        </div>
      )}
    </div>
  );
}

type AffectedAppt = {
  id: string;
  patientName: string;
  time: string;
  service: string;
  phone: string;
  email: string;
};

const MOCK_AFFECTED_POOL: AffectedAppt[] = [
  { id: "AP-1", patientName: "Nguyễn Việt Anh", time: "08:30", service: "Khám tổng quát", phone: "0901 234 567", email: "vietanh@familycare.vn" },
  { id: "AP-2", patientName: "Trần Thu Hà", time: "09:30", service: "Tư vấn dinh dưỡng", phone: "0912 345 678", email: "thuha@familycare.vn" },
  { id: "AP-3", patientName: "Lê Quốc Bảo", time: "10:00", service: "Tái khám tim mạch", phone: "0987 654 321", email: "quocbao@familycare.vn" },
  { id: "AP-4", patientName: "Phạm Hồng Nhung", time: "14:30", service: "Khám nhi định kỳ", phone: "0934 567 890", email: "hongnhung@familycare.vn" },
  { id: "AP-5", patientName: "Đỗ Minh Khoa", time: "15:30", service: "Tư vấn sức khoẻ gia đình", phone: "0978 111 222", email: "minhkhoa@familycare.vn" },
];

function getAffectedAppts(doctorId: string, dateVN: string): AffectedAppt[] {
  // Mock: derive a stable subset from the doctor + date hash so it feels deterministic.
  const seed = (doctorId + dateVN).split("").reduce((a, c) => a + c.charCodeAt(0), 0);
  const count = (seed % 4) + 2; // 2..5
  return MOCK_AFFECTED_POOL.slice(0, count);
}

function ApproveLeaveModal({
  ctx,
  onCancel,
  onConfirm,
}: {
  ctx: { type: TabKey; id: string; doctorId: string; dateLabel: string; affected: AffectedAppt[] };
  onCancel: () => void;
  onConfirm: () => void;
}) {
  const doc = getDoctor(ctx.doctorId);
  const n = ctx.affected.length;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
      <div className="w-full max-w-xl bg-white rounded-2xl border border-slate-200 shadow-xl overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center shrink-0">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h3 className="text-slate-900" style={{ fontSize: 18, fontWeight: 700 }}>
              Xác nhận duyệt nghỉ {ctx.type === "vacation" ? "dài ngày" : "phép"}
            </h3>
            <p className="text-sm text-slate-600 mt-0.5">
              {doc?.name} sẽ nghỉ {ctx.dateLabel}. Hệ thống sẽ tự động gửi thông báo tới các bệnh nhân đã đặt lịch trong khoảng thời gian này.
            </p>
          </div>
        </div>

        <div className="p-5">
          <div className="flex items-center justify-between mb-3">
            <div className="text-sm text-slate-700" style={{ fontWeight: 600 }}>
              Bệnh nhân bị ảnh hưởng
            </div>
            <span className="text-[11px] px-2 py-0.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200" style={{ fontWeight: 700 }}>
              {n} lịch hẹn
            </span>
          </div>

          {n === 0 ? (
            <div className="text-sm text-slate-500 p-4 rounded-xl bg-slate-50 border border-slate-100">
              Không có bệnh nhân nào đặt lịch trong khoảng thời gian này.
            </div>
          ) : (
            <ul className="divide-y divide-slate-100 border border-slate-200 rounded-xl max-h-72 overflow-y-auto">
              {ctx.affected.map((a) => (
                <li key={a.id} className="p-3 flex items-start gap-3">
                  <div className="w-9 h-9 rounded-xl bg-sky-50 text-sky-700 flex items-center justify-center shrink-0">
                    <User className="w-4 h-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm text-slate-900" style={{ fontWeight: 600 }}>{a.patientName}</span>
                      <span className="text-[11px] px-1.5 py-0.5 rounded-full bg-slate-100 text-slate-600 inline-flex items-center gap-1">
                        <Clock className="w-3 h-3" /> {a.time}
                      </span>
                    </div>
                    <div className="text-xs text-slate-600 mt-0.5">{a.service}</div>
                    <div className="text-[11px] text-slate-500 mt-1 flex flex-wrap gap-x-3 gap-y-0.5">
                      <span className="inline-flex items-center gap-1"><Phone className="w-3 h-3" />{a.phone}</span>
                      <span className="inline-flex items-center gap-1"><Mail className="w-3 h-3" />{a.email}</span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}

          <div className="mt-4 text-xs text-slate-600 inline-flex items-start gap-2 p-3 rounded-xl bg-emerald-50 border border-emerald-100">
            <BellRing className="w-4 h-4 text-emerald-700 mt-0.5" />
            <span>
              Sau khi duyệt, bệnh nhân sẽ nhận được thông báo qua ứng dụng, SMS và email kèm gợi ý đặt lại lịch với bác sĩ khác.
            </span>
          </div>
        </div>

        <div className="p-4 border-t border-slate-100 flex items-center justify-end gap-2">
          <button
            onClick={onCancel}
            className="h-9 px-3 rounded-xl bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 text-sm"
            style={{ fontWeight: 600 }}
          >
            Huỷ
          </button>
          <button
            onClick={onConfirm}
            className="h-9 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm inline-flex items-center gap-1"
            style={{ fontWeight: 600 }}
          >
            <Check className="w-4 h-4" /> Duyệt & gửi thông báo
          </button>
        </div>
      </div>
    </div>
  );
}

function filterReqs<T extends { doctorId: string; reason: string; status: ReqStatus }>(
  list: T[], q: string, f: "all" | ReqStatus,
) {
  const ql = q.trim().toLowerCase();
  return list.filter((r) => {
    if (f !== "all" && r.status !== f) return false;
    if (!ql) return true;
    const doc = getDoctor(r.doctorId);
    return (
      doc?.name.toLowerCase().includes(ql) ||
      doc?.specialty.toLowerCase().includes(ql) ||
      r.reason.toLowerCase().includes(ql)
    );
  });
}

function TabBtn({
  active, onClick, icon, label, badge,
}: { active: boolean; onClick: () => void; icon: React.ReactNode; label: string; badge?: number }) {
  return (
    <button
      onClick={onClick}
      className={`inline-flex items-center gap-2 h-9 px-3 rounded-xl text-sm transition-colors ${
        active ? "bg-emerald-50 text-emerald-700 border border-emerald-200" : "text-slate-600 hover:bg-slate-50 border border-transparent"
      }`}
      style={{ fontWeight: 600 }}
    >
      {icon} {label}
      {badge != null && badge > 0 && (
        <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-amber-100 text-amber-700" style={{ fontWeight: 700 }}>
          {badge}
        </span>
      )}
    </button>
  );
}

function KpiCard({ icon, label, value, tone }: { icon: React.ReactNode; label: string; value: number; tone: "amber" | "sky" | "violet" }) {
  const map = {
    amber: "from-amber-50 to-white border-amber-100 text-amber-700",
    sky: "from-sky-50 to-white border-sky-100 text-sky-700",
    violet: "from-violet-50 to-white border-violet-100 text-violet-700",
  };
  return (
    <div className={`rounded-2xl border bg-gradient-to-br p-4 ${map[tone]}`}>
      <div className="flex items-center justify-between">
        <span className="text-xs text-slate-600" style={{ fontWeight: 500 }}>{label}</span>
        <span className="w-7 h-7 rounded-lg bg-white/70 flex items-center justify-center">{icon}</span>
      </div>
      <div className="text-slate-900 mt-2" style={{ fontSize: 22, fontWeight: 700 }}>{value}</div>
    </div>
  );
}

function RequestRow({
  icon, tone, title, doctorId, reason, status, createdAt, note, draft, onDraft, onApprove, onReject,
}: {
  icon: React.ReactNode;
  tone: "amber" | "sky" | "violet";
  title: string;
  doctorId: string;
  reason: string;
  status: ReqStatus;
  createdAt: string;
  note?: string;
  draft: string;
  onDraft: (v: string) => void;
  onApprove: () => void;
  onReject: () => void;
}) {
  const doc = getDoctor(doctorId);
  const toneRing = tone === "amber" ? "bg-amber-50 text-amber-700" : tone === "sky" ? "bg-sky-50 text-sky-700" : "bg-violet-50 text-violet-700";
  return (
    <div className="p-4 flex flex-col lg:flex-row lg:items-center gap-4">
      <div className="flex items-start gap-3 flex-1 min-w-0">
        <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${toneRing}`}>{icon}</div>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-slate-900 truncate" style={{ fontWeight: 600 }}>{doc?.name ?? doctorId}</span>
            <span className="text-xs text-slate-500 inline-flex items-center gap-1">
              <Stethoscope className="w-3 h-3" /> {doc?.specialty} · {doc?.department}
            </span>
            <span className={`text-[10px] px-1.5 py-0.5 rounded-full border ${STATUS_STYLES[status]}`} style={{ fontWeight: 700 }}>
              {STATUS_LABEL[status]}
            </span>
          </div>
          <div className="text-sm text-slate-700 mt-0.5">{title}</div>
          <div className="text-xs text-slate-500 mt-0.5">Lý do: {reason} · Gửi {createdAt}</div>
          {note && (
            <div className="mt-2 text-xs text-slate-600 inline-flex items-start gap-1.5 px-2 py-1 rounded-lg bg-slate-50 border border-slate-100">
              <MessageSquareText className="w-3 h-3 mt-0.5" /> Ghi chú quản lý: {note}
            </div>
          )}
        </div>
      </div>

      {status === "pending" ? (
        <div className="flex items-center gap-2 lg:w-[420px]">
          <input
            value={draft}
            onChange={(e) => onDraft(e.target.value)}
            placeholder="Ghi chú (tuỳ chọn)…"
            className="flex-1 h-9 px-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100"
          />
          <button
            onClick={onApprove}
            className="h-9 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm inline-flex items-center gap-1"
            style={{ fontWeight: 600 }}
          >
            <Check className="w-4 h-4" /> Duyệt
          </button>
          <button
            onClick={onReject}
            className="h-9 px-3 rounded-xl bg-white border border-rose-200 text-rose-700 hover:bg-rose-50 text-sm inline-flex items-center gap-1"
            style={{ fontWeight: 600 }}
          >
            <X className="w-4 h-4" /> Từ chối
          </button>
        </div>
      ) : (
        <div className="text-xs text-slate-500 lg:w-[420px] lg:text-right">Đã xử lý</div>
      )}
    </div>
  );
}
