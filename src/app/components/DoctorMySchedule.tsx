import { useMemo, useState } from "react";
import {
  CalendarDays, Plane, Clock3, Plus, Check, X, History, Stethoscope, Info, ShieldCheck,
} from "lucide-react";
import {
  DOCTORS, SEED_DAY_OFF, SEED_VACATION, SEED_OVERTIME,
  WEEKDAY_LABELS, WEEKDAY_SHORT,
  type DayOffRequest, type VacationRequest, type OvertimeRequest, type ReqStatus,
  nextRequestId, todayVN,
} from "../data/schedules";

// Logged-in doctor (mock) — Nguyễn Việt Anh maps to D-001 for demo.
const ME_ID = "D-001";

const STATUS_STYLES: Record<ReqStatus, string> = {
  pending: "bg-amber-50 text-amber-700 border-amber-200",
  approved: "bg-emerald-50 text-emerald-700 border-emerald-200",
  rejected: "bg-rose-50 text-rose-700 border-rose-200",
};
const STATUS_LABEL: Record<ReqStatus, string> = {
  pending: "Chờ duyệt", approved: "Đã duyệt", rejected: "Từ chối",
};

type FormType = "dayoff" | "vacation" | "overtime" | null;

export function DoctorMySchedule() {
  const me = DOCTORS.find((d) => d.id === ME_ID)!;

  const [dayOff, setDayOff] = useState<DayOffRequest[]>(SEED_DAY_OFF.filter((r) => r.doctorId === ME_ID));
  const [vacation, setVacation] = useState<VacationRequest[]>(SEED_VACATION.filter((r) => r.doctorId === ME_ID));
  const [overtime, setOvertime] = useState<OvertimeRequest[]>(SEED_OVERTIME.filter((r) => r.doctorId === ME_ID));
  const [form, setForm] = useState<FormType>(null);

  const pendingCount = useMemo(
    () => [...dayOff, ...vacation, ...overtime].filter((r) => r.status === "pending").length,
    [dayOff, vacation, overtime],
  );

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="text-xs text-violet-700 mb-1" style={{ fontWeight: 600, letterSpacing: ".06em" }}>
            BÁC SĨ
          </div>
          <h1 className="text-slate-900" style={{ fontSize: 24, fontWeight: 700 }}>
            Lịch làm việc của tôi
          </h1>
          <p className="text-sm text-slate-500 mt-1 inline-flex items-center gap-2">
            <Stethoscope className="w-4 h-4 text-violet-500" />
            {me.name} · {me.specialty}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button onClick={() => setForm("dayoff")} className="h-9 px-3 rounded-xl bg-white border border-slate-200 hover:border-amber-300 text-slate-700 text-sm inline-flex items-center gap-1.5" style={{ fontWeight: 600 }}>
            <CalendarDays className="w-4 h-4 text-amber-600" /> Xin nghỉ phép
          </button>
          <button onClick={() => setForm("vacation")} className="h-9 px-3 rounded-xl bg-white border border-slate-200 hover:border-sky-300 text-slate-700 text-sm inline-flex items-center gap-1.5" style={{ fontWeight: 600 }}>
            <Plane className="w-4 h-4 text-sky-600" /> Nghỉ dài ngày
          </button>
          <button onClick={() => setForm("overtime")} className="h-9 px-3 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-sm inline-flex items-center gap-1.5" style={{ fontWeight: 600 }}>
            <Clock3 className="w-4 h-4" /> Đăng ký OT
          </button>
        </div>
      </div>

      {/* Approved banner */}
      <div className="rounded-2xl border border-violet-100 bg-gradient-to-br from-violet-50 to-white p-4 flex items-start gap-3">
        <ShieldCheck className="w-5 h-5 text-violet-600 mt-0.5 shrink-0" />
        <div className="text-sm text-slate-700">
          Lịch tuần đã được phê duyệt. Mọi thay đổi cần gửi yêu cầu để quản lý duyệt.
          {pendingCount > 0 && (
            <span className="ml-2 text-xs px-2 py-0.5 rounded-full bg-amber-100 text-amber-700" style={{ fontWeight: 600 }}>
              {pendingCount} yêu cầu đang chờ
            </span>
          )}
        </div>
      </div>

      {/* Weekly schedule */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-100 flex items-center gap-2">
          <CalendarDays className="w-4 h-4 text-violet-600" />
          <span className="text-slate-900" style={{ fontWeight: 600 }}>Lịch tuần hiện tại</span>
          <span className="text-xs text-slate-500">(Read-only)</span>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 divide-x divide-slate-100">
          {[1, 2, 3, 4, 5, 6, 0].map((d) => {
            const shifts = me.weekly[d] ?? [];
            const isOff = shifts.length === 0;
            return (
              <div key={d} className="p-3 min-h-[140px]">
                <div className="text-xs text-slate-500 mb-2" style={{ fontWeight: 600 }}>
                  {WEEKDAY_LABELS[d]} <span className="text-slate-400">({WEEKDAY_SHORT[d]})</span>
                </div>
                {isOff ? (
                  <div className="text-xs text-slate-400 italic">Nghỉ</div>
                ) : (
                  <div className="space-y-1.5">
                    {shifts.map((s, i) => (
                      <div key={i} className="px-2 py-1.5 rounded-lg bg-violet-50 text-violet-700 text-xs" style={{ fontWeight: 600 }}>
                        {s.start} – {s.end}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* History */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <HistoryCard
          icon={<CalendarDays className="w-4 h-4 text-amber-600" />}
          title="Nghỉ phép"
          empty="Chưa có yêu cầu nghỉ phép."
          rows={dayOff.map((r) => ({ id: r.id, status: r.status, primary: `Ngày ${r.date}`, secondary: r.reason, note: r.managerNote }))}
        />
        <HistoryCard
          icon={<Plane className="w-4 h-4 text-sky-600" />}
          title="Nghỉ dài ngày"
          empty="Chưa có yêu cầu nghỉ dài ngày."
          rows={vacation.map((r) => ({ id: r.id, status: r.status, primary: `${r.startDate} → ${r.endDate}`, secondary: r.reason, note: r.managerNote }))}
        />
        <HistoryCard
          icon={<Clock3 className="w-4 h-4 text-violet-600" />}
          title="Làm thêm giờ"
          empty="Chưa có yêu cầu làm thêm giờ."
          rows={overtime.map((r) => ({ id: r.id, status: r.status, primary: `${r.date} · ${r.start} – ${r.end}`, secondary: r.reason, note: r.managerNote }))}
        />
      </div>

      {/* Modal */}
      {form && (
        <RequestModal
          type={form}
          onClose={() => setForm(null)}
          onSubmit={(payload) => {
            const created = todayVN();
            if (form === "dayoff") {
              setDayOff((p) => [{ id: nextRequestId("DO"), doctorId: ME_ID, date: payload.date!, reason: payload.reason, status: "pending", createdAt: created }, ...p]);
            } else if (form === "vacation") {
              setVacation((p) => [{ id: nextRequestId("VA"), doctorId: ME_ID, startDate: payload.startDate!, endDate: payload.endDate!, reason: payload.reason, status: "pending", createdAt: created }, ...p]);
            } else {
              setOvertime((p) => [{ id: nextRequestId("OT"), doctorId: ME_ID, date: payload.date!, start: payload.start!, end: payload.end!, reason: payload.reason, status: "pending", createdAt: created }, ...p]);
            }
            setForm(null);
          }}
        />
      )}
    </div>
  );
}

function HistoryCard({
  icon, title, rows, empty,
}: {
  icon: React.ReactNode;
  title: string;
  rows: { id: string; status: ReqStatus; primary: string; secondary: string; note?: string }[];
  empty: string;
}) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200">
      <div className="px-4 py-3 border-b border-slate-100 flex items-center gap-2">
        {icon}
        <span className="text-slate-900 text-sm" style={{ fontWeight: 600 }}>{title}</span>
        <span className="text-xs text-slate-400 inline-flex items-center gap-1 ml-auto">
          <History className="w-3 h-3" /> {rows.length}
        </span>
      </div>
      {rows.length === 0 ? (
        <div className="p-6 text-center text-sm text-slate-400">{empty}</div>
      ) : (
        <div className="divide-y divide-slate-100">
          {rows.map((r) => (
            <div key={r.id} className="p-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm text-slate-800 truncate" style={{ fontWeight: 600 }}>{r.primary}</span>
                <span className={`text-[10px] px-1.5 py-0.5 rounded-full border ${STATUS_STYLES[r.status]}`} style={{ fontWeight: 700 }}>
                  {STATUS_LABEL[r.status]}
                </span>
              </div>
              <div className="text-xs text-slate-500 mt-0.5 truncate">{r.secondary}</div>
              {r.note && (
                <div className="mt-1.5 text-xs text-slate-600 inline-flex items-start gap-1 px-2 py-1 rounded-lg bg-slate-50 border border-slate-100">
                  <Info className="w-3 h-3 mt-0.5" /> {r.note}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function RequestModal({
  type, onClose, onSubmit,
}: {
  type: "dayoff" | "vacation" | "overtime";
  onClose: () => void;
  onSubmit: (p: { date?: string; startDate?: string; endDate?: string; start?: string; end?: string; reason: string }) => void;
}) {
  const [date, setDate] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [start, setStart] = useState("18:00");
  const [end, setEnd] = useState("20:00");
  const [reason, setReason] = useState("");

  const titles = {
    dayoff: { t: "Yêu cầu nghỉ phép", icon: <CalendarDays className="w-5 h-5 text-amber-600" /> },
    vacation: { t: "Yêu cầu nghỉ dài ngày", icon: <Plane className="w-5 h-5 text-sky-600" /> },
    overtime: { t: "Đăng ký làm thêm giờ", icon: <Clock3 className="w-5 h-5 text-violet-600" /> },
  } as const;

  const valid =
    reason.trim().length >= 4 &&
    (type === "dayoff" ? !!date :
     type === "vacation" ? !!startDate && !!endDate :
     !!date && !!start && !!end && start < end);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!valid) return;
    const toVN = (iso: string) => {
      if (!iso) return "";
      const [y, m, d] = iso.split("-");
      return `${d}/${m}/${y}`;
    };
    onSubmit({
      date: type !== "vacation" ? toVN(date) : undefined,
      startDate: type === "vacation" ? toVN(startDate) : undefined,
      endDate: type === "vacation" ? toVN(endDate) : undefined,
      start: type === "overtime" ? start : undefined,
      end: type === "overtime" ? end : undefined,
      reason: reason.trim(),
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={onClose} />
      <form onSubmit={submit} className="relative w-full max-w-md bg-white rounded-2xl shadow-2xl border border-slate-100 overflow-hidden">
        <button type="button" onClick={onClose} className="absolute top-3 right-3 w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-slate-100">
          <X className="w-4 h-4" />
        </button>
        <div className="p-5 border-b border-slate-100 flex items-center gap-2">
          {titles[type].icon}
          <span style={{ fontWeight: 700 }}>{titles[type].t}</span>
        </div>
        <div className="p-5 space-y-3">
          {type === "dayoff" && (
            <Field label="Ngày nghỉ">
              <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className={inputCls} required />
            </Field>
          )}
          {type === "vacation" && (
            <div className="grid grid-cols-2 gap-3">
              <Field label="Từ ngày">
                <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className={inputCls} required />
              </Field>
              <Field label="Đến ngày">
                <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className={inputCls} required />
              </Field>
            </div>
          )}
          {type === "overtime" && (
            <>
              <Field label="Ngày">
                <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className={inputCls} required />
              </Field>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Bắt đầu">
                  <input type="time" value={start} onChange={(e) => setStart(e.target.value)} className={inputCls} required />
                </Field>
                <Field label="Kết thúc">
                  <input type="time" value={end} onChange={(e) => setEnd(e.target.value)} className={inputCls} required />
                </Field>
              </div>
            </>
          )}
          <Field label="Lý do">
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              rows={3}
              maxLength={300}
              placeholder="Mô tả ngắn gọn lý do…"
              className={inputCls + " resize-none"}
              required
            />
            <div className="text-[11px] text-slate-400 text-right mt-0.5">{reason.length}/300</div>
          </Field>
        </div>
        <div className="px-5 pb-5 flex items-center gap-2 justify-end">
          <button type="button" onClick={onClose} className="h-9 px-3 rounded-xl text-slate-600 hover:bg-slate-100 text-sm" style={{ fontWeight: 500 }}>Huỷ</button>
          <button
            type="submit"
            disabled={!valid}
            className="h-9 px-4 rounded-xl bg-violet-600 hover:bg-violet-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white text-sm inline-flex items-center gap-1.5"
            style={{ fontWeight: 600 }}
          >
            <Check className="w-4 h-4" /> Gửi yêu cầu
          </button>
        </div>
      </form>
    </div>
  );
}

const inputCls = "w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-100";

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <div className="text-xs text-slate-600 mb-1.5" style={{ fontWeight: 500 }}>{label}</div>
      {children}
    </label>
  );
}
