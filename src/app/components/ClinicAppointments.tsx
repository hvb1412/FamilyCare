import { useMemo, useState } from "react";
import {
  Search, CheckCircle2, XCircle, Activity, Hourglass,
  AlertCircle, AlertTriangle, RefreshCw, PhoneCall, UserX, CalendarX,
  ChevronRight, ArrowRightLeft, CalendarClock, UserCheck, Stethoscope,
  CalendarDays, BellRing, Eye, Phone, Sparkles,
} from "lucide-react";
import { ToastHost, useToasts } from "./ui/Toast";
import { DataTableShell } from "./ui/DataTable";
import { StatusBadge as SharedStatusBadge } from "./ui/StatusBadge";
import { trackEvent } from "../lib/track";

type ApptStatus = "waiting" | "in-progress" | "done" | "cancelled" | "confirmed";

const STATUS_LABEL: Record<ApptStatus, string> = {
  confirmed: "Đã xác nhận",
  waiting: "Đang chờ",
  "in-progress": "Đang khám",
  done: "Hoàn thành",
  cancelled: "Đã hủy",
};

type Appt = {
  id: string;
  patient: string;
  doctor: string;
  specialty: string;
  date: string;
  time: string;
  status: ApptStatus;
  note?: string;
  mode: "online" | "offline";
};

const SEED: Appt[] = [
  { id: "AP-2041", patient: "Nguyễn Việt Anh", doctor: "BS. Nguyễn Ngọc Anh", specialty: "Bác sĩ gia đình", date: "03/06/2026", time: "09:00", status: "confirmed", mode: "offline" },
  { id: "AP-2042", patient: "Trần Thị Hoa", doctor: "BS. Trần Minh Hải", specialty: "Nội tổng quát", date: "03/06/2026", time: "10:30", status: "in-progress", mode: "offline", note: "Đã vào phòng khám" },
  { id: "AP-2043", patient: "Lê Quốc Bảo", doctor: "BS. Lê Thu Hằng", specialty: "Nhi khoa", date: "03/06/2026", time: "13:00", status: "waiting", mode: "offline", note: "Đến sớm 10 phút" },
  { id: "AP-2044", patient: "Phạm Minh Tú", doctor: "BS. Nguyễn Ngọc Anh", specialty: "Bác sĩ gia đình", date: "03/06/2026", time: "15:30", status: "waiting", mode: "online" },
  { id: "AP-2045", patient: "Hoàng Lan Anh", doctor: "BS. Lê Thu Hằng", specialty: "Nhi khoa", date: "03/06/2026", time: "08:30", status: "done", mode: "offline" },
  { id: "AP-2046", patient: "Vũ Quang Huy", doctor: "BS. Phạm Đức Long", specialty: "Da liễu", date: "03/06/2026", time: "14:00", status: "cancelled", mode: "offline", note: "BN không đến khám" },
  { id: "AP-2047", patient: "Trần Mạnh Hùng", doctor: "BS. Trần Minh Hải", specialty: "Tiêu hóa", date: "03/06/2026", time: "16:00", status: "confirmed", mode: "offline" },
  { id: "AP-2048", patient: "Vũ Hoàng Long", doctor: "BS. Nguyễn Ngọc Anh", specialty: "Bác sĩ gia đình", date: "03/06/2026", time: "11:00", status: "confirmed", mode: "online" },
  { id: "AP-2049", patient: "Đỗ Quỳnh Mai", doctor: "BS. Lê Thu Hằng", specialty: "Nhi khoa", date: "03/06/2026", time: "10:00", status: "confirmed", mode: "offline" },
];

type IssueTone = "rose" | "amber";
type Issue = {
  key: string;
  tone: IssueTone;
  icon: React.ReactNode;
  title: string;
  count: number;
  hint: string;
  primary: { label: string; icon: React.ReactNode; action: string };
  secondary?: { label: string; icon: React.ReactNode; action: string };
};

const ISSUES: Issue[] = [
  {
    key: "doctor-off",
    tone: "rose",
    icon: <UserX className="w-5 h-5" />,
    title: "Bác sĩ nghỉ đột xuất",
    count: 1,
    hint: "BS. Phạm Đức Long báo nghỉ — 5 lịch chiều cần điều phối lại.",
    primary: { label: "Điều chỉnh lịch", icon: <ArrowRightLeft className="w-3.5 h-3.5" />, action: "reassign" },
    secondary: { label: "Liên hệ bác sĩ", icon: <PhoneCall className="w-3.5 h-3.5" />, action: "call-doctor" },
  },
  {
    key: "reschedule",
    tone: "amber",
    icon: <RefreshCw className="w-5 h-5" />,
    title: "Yêu cầu đổi lịch",
    count: 3,
    hint: "Bệnh nhân xin đổi giờ khám trong tuần này.",
    primary: { label: "Xem chi tiết", icon: <Eye className="w-3.5 h-3.5" />, action: "view-reschedule" },
  },
  {
    key: "cancel",
    tone: "amber",
    icon: <CalendarX className="w-5 h-5" />,
    title: "Lịch hẹn bị hủy",
    count: 2,
    hint: "Cần liên hệ để đặt lại lịch hoặc xác nhận lý do hủy.",
    primary: { label: "Liên hệ bệnh nhân", icon: <PhoneCall className="w-3.5 h-3.5" />, action: "call-patient" },
  },
  {
    key: "unconfirmed",
    tone: "amber",
    icon: <BellRing className="w-5 h-5" />,
    title: "Bệnh nhân chưa xác nhận",
    count: 4,
    hint: "Lịch hẹn ngày mai chưa nhận phản hồi xác nhận.",
    primary: { label: "Nhắc bệnh nhân", icon: <BellRing className="w-3.5 h-3.5" />, action: "remind" },
    secondary: { label: "Liên hệ bệnh nhân", icon: <Phone className="w-3.5 h-3.5" />, action: "call-patient" },
  },
  {
    key: "no-show",
    tone: "amber",
    icon: <UserX className="w-5 h-5" />,
    title: "Bệnh nhân không đến khám",
    count: 2,
    hint: "Đã quá giờ hẹn 15 phút mà chưa check-in.",
    primary: { label: "Liên hệ bệnh nhân", icon: <PhoneCall className="w-3.5 h-3.5" />, action: "call-patient" },
  },
];

type ChangeReq = {
  id: string;
  type: "reschedule" | "cancel" | "switch-doctor";
  patient: string;
  doctor: string;
  current: string;
  proposed?: string;
  reason: string;
  receivedAt: string;
};

const CHANGE_REQUESTS: ChangeReq[] = [
  { id: "CR-118", type: "reschedule", patient: "Lê Văn Sơn", doctor: "BS. Trần Minh Hải", current: "04/06 · 09:00", proposed: "04/06 · 14:30", reason: "Bận công việc đột xuất buổi sáng", receivedAt: "Hôm nay · 08:42" },
  { id: "CR-119", type: "switch-doctor", patient: "Phạm Thu Trang", doctor: "BS. Phạm Đức Long", current: "05/06 · 10:00", proposed: "BS. Nguyễn Văn Cường", reason: "Bác sĩ nghỉ đột xuất, đề nghị chuyển bác sĩ cùng chuyên khoa", receivedAt: "Hôm nay · 09:05" },
  { id: "CR-120", type: "cancel", patient: "Bùi Anh Quân", doctor: "BS. Lê Thu Hằng", current: "06/06 · 15:30", reason: "Triệu chứng đã ổn, không cần khám lại", receivedAt: "Hôm qua · 18:20" },
  { id: "CR-121", type: "reschedule", patient: "Hoàng Mai Linh", doctor: "BS. Nguyễn Ngọc Anh", current: "07/06 · 08:30", proposed: "07/06 · 16:00", reason: "Trùng lịch họp gia đình", receivedAt: "Hôm qua · 20:11" },
];

type DoctorState = {
  id: string;
  name: string;
  specialty: string;
  state: "overload" | "leave" | "free";
  detail: string;
};

const DOCTOR_STATES: DoctorState[] = [
  { id: "d1", name: "BS. Trần Minh Hải", specialty: "Nội tổng quát", state: "overload", detail: "12 lịch hôm nay · vượt 140% công suất" },
  { id: "d2", name: "BS. Lê Thu Hằng", specialty: "Nhi khoa", state: "overload", detail: "10 lịch hôm nay · 2 ca chờ chen" },
  { id: "d3", name: "BS. Phạm Đức Long", specialty: "Da liễu", state: "leave", detail: "Nghỉ đột xuất chiều nay · 5 ca cần dời" },
  { id: "d4", name: "BS. Nguyễn Ngọc Anh", specialty: "Bác sĩ gia đình", state: "free", detail: "Còn 6 khung giờ trống chiều nay" },
  { id: "d5", name: "BS. Nguyễn Văn Cường", specialty: "Da liễu", state: "free", detail: "Còn 8 khung giờ trống tuần này" },
];

export function ClinicAppointments() {
  const [appts] = useState(SEED);
  const [tab, setTab] = useState<"all" | ApptStatus>("all");
  const [q, setQ] = useState("");
  const toasts = useToasts();

  const counts: Record<ApptStatus, number> = {
    confirmed: appts.filter((a) => a.status === "confirmed").length,
    waiting: appts.filter((a) => a.status === "waiting").length,
    "in-progress": appts.filter((a) => a.status === "in-progress").length,
    done: appts.filter((a) => a.status === "done").length,
    cancelled: appts.filter((a) => a.status === "cancelled").length,
  };

  const filtered = useMemo(
    () => appts.filter((a) =>
      (tab === "all" || a.status === tab) &&
      `${a.patient} ${a.doctor} ${a.id} ${a.specialty}`.toLowerCase().includes(q.toLowerCase())
    ),
    [appts, tab, q]
  );

  const handleIssueAction = (issueTitle: string, actionLabel: string) => {
    trackEvent("clinic.ops.issue", { issue: issueTitle, action: actionLabel });
    toasts.push({ message: `${actionLabel} · ${issueTitle}`, tone: "info" });
  };

  const handleChangeReq = (id: string, decision: "approve" | "reject") => {
    trackEvent("clinic.ops.changereq", { id, decision });
    toasts.push({
      message: decision === "approve" ? `Đã chấp nhận yêu cầu ${id}` : `Đã từ chối yêu cầu ${id}`,
      tone: decision === "approve" ? "success" : "warning",
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-slate-900" style={{ fontSize: "28px", fontWeight: 700 }}>Vận hành lịch khám</h2>
        <p className="text-slate-500 mt-1">Theo dõi tình trạng lịch khám và xử lý các trường hợp phát sinh trong quá trình vận hành.</p>
      </div>

      {/* SECTION 1 — Cần xử lý hôm nay */}
      <section className="rounded-2xl bg-white border border-slate-200 p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <AlertTriangle className="w-5 h-5" />
            </span>
            <div>
              <div className="text-slate-900" style={{ fontWeight: 700 }}>Cần xử lý hôm nay</div>
              <div className="text-xs text-slate-500">Các tình huống vận hành đang cần can thiệp của quản lý</div>
            </div>
          </div>
          <span className="text-xs text-slate-500">
            <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-700" style={{ fontWeight: 600 }}>
              {ISSUES.reduce((s, i) => s + i.count, 0)} mục
            </span>
          </span>
        </div>

        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-3">
          {ISSUES.map((it) => (
            <IssueCard key={it.key} item={it} onAction={(label) => handleIssueAction(it.title, label)} />
          ))}
        </div>
      </section>

      {/* SECTION 2 — Today's operations overview */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-slate-800" style={{ fontSize: 16, fontWeight: 700 }}>Tình hình hôm nay</h3>
          <span className="text-xs text-slate-500">Cập nhật theo thời gian thực</span>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <KPI icon={<CalendarDays className="w-5 h-5" />} label="Lịch khám hôm nay" value="38" />
          <KPI icon={<Hourglass className="w-5 h-5" />} label="Đang chờ khám" value={counts.waiting.toString()} />
          <KPI icon={<Activity className="w-5 h-5" />} label="Đang khám" value={counts["in-progress"].toString()} />
          <KPI icon={<CheckCircle2 className="w-5 h-5" />} label="Đã hoàn thành" value="24" />
          <KPI icon={<XCircle className="w-5 h-5" />} label="Đã hủy" value="4" />
        </div>
      </section>

      {/* SECTION 3 — Appointment monitoring table */}
      <section className="space-y-3">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div>
            <h3 className="text-slate-800" style={{ fontSize: 16, fontWeight: 700 }}>Theo dõi lịch hẹn</h3>
            <p className="text-xs text-slate-500 mt-0.5">Bảng giám sát toàn bộ lịch khám trong ngày</p>
          </div>
        </div>

        <div className="p-3 rounded-2xl bg-white border border-slate-200 flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[220px]">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Tìm theo bệnh nhân, BS, mã lịch, chuyên khoa…"
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-emerald-400"
            />
          </div>
          <div className="flex items-center gap-1 bg-slate-100 rounded-xl p-1 text-xs flex-wrap">
            {(["all", "confirmed", "waiting", "in-progress", "done", "cancelled"] as const).map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={`px-3 py-1.5 rounded-lg whitespace-nowrap ${tab === t ? "bg-white text-emerald-700 shadow-sm" : "text-slate-600"}`}
                style={{ fontWeight: tab === t ? 600 : 500 }}
              >
                {t === "all" ? `Tất cả (${appts.length})` : `${STATUS_LABEL[t]} (${counts[t]})`}
              </button>
            ))}
          </div>
        </div>

        <DataTableShell maxHeight={520} footer={`Hiển thị ${filtered.length}/${appts.length} lịch hẹn`}>
          <table className="w-full text-sm">
            <thead className="text-slate-500 [&_th]:sticky [&_th]:top-0 [&_th]:z-10 [&_th]:bg-slate-50 [&_th]:shadow-[inset_0_-1px_0_#e2e8f0]">
              <tr className="text-left">
                <th className="py-3 px-4" style={{ fontWeight: 500 }}>Mã lịch</th>
                <th className="py-3 px-4" style={{ fontWeight: 500 }}>Bệnh nhân</th>
                <th className="py-3 px-4" style={{ fontWeight: 500 }}>Bác sĩ</th>
                <th className="py-3 px-4" style={{ fontWeight: 500 }}>Chuyên khoa</th>
                <th className="py-3 px-4" style={{ fontWeight: 500 }}>Thời gian</th>
                <th className="py-3 px-4" style={{ fontWeight: 500 }}>Trạng thái</th>
                <th className="py-3 px-4" style={{ fontWeight: 500 }}>Ghi chú</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((a) => (
                <tr key={a.id} className="border-t border-slate-100 hover:bg-slate-50">
                  <td className="py-3 px-4">
                    <div className="text-slate-800" style={{ fontWeight: 600 }}>{a.id}</div>
                    <div className="text-[11px] text-slate-400">{a.mode === "online" ? "Online" : "Tại phòng"}</div>
                  </td>
                  <td className="py-3 px-4 text-slate-700">{a.patient}</td>
                  <td className="py-3 px-4 text-slate-700">{a.doctor}</td>
                  <td className="py-3 px-4 text-slate-600">{a.specialty}</td>
                  <td className="py-3 px-4 text-slate-700">
                    <div>{a.time}</div>
                    <div className="text-[11px] text-slate-400">{a.date}</div>
                  </td>
                  <td className="py-3 px-4"><StatusBadge status={a.status} /></td>
                  <td className="py-3 px-4 text-slate-500 text-xs">{a.note ?? "—"}</td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr><td colSpan={7} className="py-10 text-center text-slate-400 text-sm">Không có lịch hẹn phù hợp</td></tr>
              )}
            </tbody>
          </table>
        </DataTableShell>
        <p className="text-xs text-slate-400 flex items-center gap-1.5">
          <Sparkles className="w-3 h-3" />
          Hệ thống tự động ngăn trùng lịch và xung đột khung giờ — quản lý chỉ giám sát, không cần duyệt.
        </p>
      </section>

      {/* SECTION 4 — Schedule change center */}
      <section className="rounded-2xl bg-white border border-slate-200 overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-9 h-9 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center">
              <CalendarClock className="w-5 h-5" />
            </span>
            <div>
              <div className="text-slate-900" style={{ fontWeight: 700 }}>Trung tâm điều chỉnh lịch</div>
              <div className="text-xs text-slate-500">Yêu cầu đổi giờ, hủy lịch hoặc chuyển bác sĩ từ bệnh nhân</div>
            </div>
          </div>
          <span className="px-2 py-0.5 rounded-full bg-sky-100 text-sky-700 text-xs" style={{ fontWeight: 600 }}>
            {CHANGE_REQUESTS.length} yêu cầu
          </span>
        </div>
        <div className="divide-y divide-slate-100">
          {CHANGE_REQUESTS.map((r) => <ChangeRow key={r.id} r={r} onAction={handleChangeReq} />)}
        </div>
      </section>

      {/* SECTION 5 — Doctor availability summary */}
      <section className="rounded-2xl bg-white border border-slate-200 p-5 space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-2">
            <span className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <Stethoscope className="w-5 h-5" />
            </span>
            <div>
              <div className="text-slate-900" style={{ fontWeight: 700 }}>Tình trạng bác sĩ</div>
              <div className="text-xs text-slate-500">Tóm tắt tải làm việc và khả dụng của đội ngũ bác sĩ</div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => toasts.push({ message: "Mở lịch làm việc của đội ngũ", tone: "info" })}
              className="px-3 h-9 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs flex items-center gap-1.5"
              style={{ fontWeight: 500 }}
            >
              <CalendarDays className="w-3.5 h-3.5" /> Xem lịch làm việc
            </button>
            <button
              onClick={() => toasts.push({ message: "Mở công cụ điều chỉnh ca trực", tone: "info" })}
              className="px-3 h-9 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs flex items-center gap-1.5"
              style={{ fontWeight: 600 }}
            >
              <ArrowRightLeft className="w-3.5 h-3.5" /> Điều chỉnh ca trực
            </button>
          </div>
        </div>

        <div className="grid sm:grid-cols-3 gap-3">
          <AvailSummary tone="rose" icon={<AlertCircle className="w-4 h-4" />} count={DOCTOR_STATES.filter((d) => d.state === "overload").length} label="bác sĩ quá tải" />
          <AvailSummary tone="amber" icon={<UserX className="w-4 h-4" />} count={DOCTOR_STATES.filter((d) => d.state === "leave").length} label="bác sĩ nghỉ phép" />
          <AvailSummary tone="emerald" icon={<UserCheck className="w-4 h-4" />} count={DOCTOR_STATES.filter((d) => d.state === "free").length} label="bác sĩ còn nhiều lịch trống" />
        </div>

        <div className="divide-y divide-slate-100 border-t border-slate-100">
          {DOCTOR_STATES.map((d) => <DoctorRow key={d.id} d={d} />)}
        </div>
      </section>

      <ToastHost items={toasts.items} onDismiss={toasts.dismiss} />
    </div>
  );
}

function IssueCard({ item, onAction }: { item: Issue; onAction: (label: string) => void }) {
  const tone = item.tone === "rose"
    ? { wrap: "border-rose-200 bg-rose-50/40", chip: "bg-rose-100 text-rose-700", icon: "bg-rose-100 text-rose-600", btn: "bg-rose-600 hover:bg-rose-700" }
    : { wrap: "border-amber-200 bg-amber-50/40", chip: "bg-amber-100 text-amber-700", icon: "bg-amber-100 text-amber-600", btn: "bg-amber-600 hover:bg-amber-700" };
  return (
    <div className={`rounded-2xl border ${tone.wrap} p-4 flex flex-col gap-3`}>
      <div className="flex items-start gap-3">
        <span className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${tone.icon}`}>{item.icon}</span>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <div className="text-slate-900" style={{ fontWeight: 600 }}>{item.title}</div>
            <span className={`text-xs px-2 py-0.5 rounded-full ${tone.chip}`} style={{ fontWeight: 700 }}>
              {item.count}
            </span>
          </div>
          <p className="text-xs text-slate-600 mt-0.5">{item.hint}</p>
        </div>
      </div>
      <div className="flex items-center gap-2 flex-wrap">
        <button
          onClick={() => onAction(item.primary.label)}
          className={`px-3 h-8 rounded-xl text-white text-xs flex items-center gap-1.5 ${tone.btn}`}
          style={{ fontWeight: 600 }}
        >
          {item.primary.icon}
          {item.primary.label}
        </button>
        {item.secondary && (
          <button
            onClick={() => onAction(item.secondary!.label)}
            className="px-3 h-8 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs flex items-center gap-1.5"
            style={{ fontWeight: 500 }}
          >
            {item.secondary.icon}
            {item.secondary.label}
          </button>
        )}
      </div>
    </div>
  );
}

function ChangeRow({ r, onAction }: { r: ChangeReq; onAction: (id: string, decision: "approve" | "reject") => void }) {
  const meta = r.type === "reschedule"
    ? { icon: <RefreshCw className="w-4 h-4" />, label: "Đổi giờ khám", tone: "bg-sky-50 text-sky-700 border-sky-200" }
    : r.type === "cancel"
      ? { icon: <CalendarX className="w-4 h-4" />, label: "Hủy lịch", tone: "bg-rose-50 text-rose-700 border-rose-200" }
      : { icon: <ArrowRightLeft className="w-4 h-4" />, label: "Chuyển bác sĩ", tone: "bg-amber-50 text-amber-700 border-amber-200" };

  return (
    <div className="p-4 hover:bg-slate-50 flex items-start gap-3 flex-wrap">
      <span className={`w-9 h-9 rounded-xl flex items-center justify-center border ${meta.tone}`}>{meta.icon}</span>
      <div className="flex-1 min-w-[260px]">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-slate-900" style={{ fontWeight: 600 }}>{r.patient}</span>
          <span className="text-xs text-slate-400">·</span>
          <span className="text-xs text-slate-500">{r.doctor}</span>
          <span className={`text-[11px] px-2 py-0.5 rounded-full border ${meta.tone}`} style={{ fontWeight: 600 }}>{meta.label}</span>
          <span className="text-[11px] text-slate-400 ml-auto">{r.receivedAt}</span>
        </div>
        <div className="text-xs text-slate-600 mt-1 flex items-center gap-1.5 flex-wrap">
          <span className="text-slate-500">Hiện tại:</span>
          <span className="px-1.5 py-0.5 rounded-md bg-slate-100 text-slate-700" style={{ fontWeight: 500 }}>{r.current}</span>
          {r.proposed && (
            <>
              <ChevronRight className="w-3 h-3 text-slate-400" />
              <span className="text-slate-500">Đề xuất:</span>
              <span className="px-1.5 py-0.5 rounded-md bg-emerald-50 text-emerald-700" style={{ fontWeight: 500 }}>{r.proposed}</span>
            </>
          )}
        </div>
        <div className="text-xs text-slate-500 mt-1">
          <span className="text-slate-400">Lý do:</span> {r.reason}
        </div>
      </div>
      <div className="flex items-center gap-2 ml-auto">
        <button
          onClick={() => onAction(r.id, "reject")}
          className="px-3 h-8 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs"
          style={{ fontWeight: 500 }}
        >
          Từ chối
        </button>
        <button
          onClick={() => onAction(r.id, "approve")}
          className="px-3 h-8 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs"
          style={{ fontWeight: 600 }}
        >
          Chấp nhận & cập nhật
        </button>
      </div>
    </div>
  );
}

function DoctorRow({ d }: { d: DoctorState }) {
  const meta = d.state === "overload"
    ? { tone: "bg-rose-50 text-rose-700 border-rose-200", label: "Quá tải" }
    : d.state === "leave"
      ? { tone: "bg-amber-50 text-amber-700 border-amber-200", label: "Nghỉ phép" }
      : { tone: "bg-emerald-50 text-emerald-700 border-emerald-200", label: "Còn lịch trống" };
  return (
    <div className="py-3 flex items-center gap-3 flex-wrap">
      <div className="flex-1 min-w-[200px]">
        <div className="text-slate-800" style={{ fontWeight: 600 }}>{d.name}</div>
        <div className="text-xs text-slate-500">{d.specialty} · {d.detail}</div>
      </div>
      <span className={`text-[11px] px-2 py-0.5 rounded-full border ${meta.tone}`} style={{ fontWeight: 600 }}>{meta.label}</span>
    </div>
  );
}

function AvailSummary({ tone, icon, count, label }: { tone: "rose" | "amber" | "emerald"; icon: React.ReactNode; count: number; label: string }) {
  const map = {
    rose: "bg-rose-50 text-rose-700 border-rose-200",
    amber: "bg-amber-50 text-amber-700 border-amber-200",
    emerald: "bg-emerald-50 text-emerald-700 border-emerald-200",
  } as const;
  return (
    <div className={`rounded-2xl border p-3 flex items-center gap-3 ${map[tone]}`}>
      <span className="w-8 h-8 rounded-xl bg-white/70 flex items-center justify-center">{icon}</span>
      <div className="text-sm">
        <span style={{ fontWeight: 700, fontSize: 18 }}>{count}</span> {label}
      </div>
    </div>
  );
}

function KPI({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="p-4 rounded-2xl bg-white border border-slate-200">
      <div className="flex items-center gap-2 text-slate-500 text-xs">
        <span className="w-7 h-7 rounded-lg bg-slate-100 text-slate-600 flex items-center justify-center">{icon}</span>
        <span>{label}</span>
      </div>
      <div className="mt-2 text-slate-900" style={{ fontSize: 24, fontWeight: 700 }}>{value}</div>
    </div>
  );
}

function StatusBadge({ status }: { status: ApptStatus }) {
  if (status === "confirmed") {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-xs bg-emerald-50 text-emerald-700 border-emerald-200" style={{ fontWeight: 500 }}>
        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
        Đã xác nhận
      </span>
    );
  }
  return <SharedStatusBadge status={status} label={STATUS_LABEL[status]} />;
}
