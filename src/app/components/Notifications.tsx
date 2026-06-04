import { useState } from "react";
import { Bell, Pill, CalendarCheck, CheckCircle2, Clock, AlertCircle, BellOff, ChevronRight, RotateCcw, BellRing, XCircle, Sparkles } from "lucide-react";
import type { ViewKey } from "./Sidebar";

type MedItem = {
  id: string;
  name: string;
  member: string;
  dose: string;
  times: string[];
  daysLeft: number;
  takenToday: boolean[];
  color: string;
};

type ApptItem = {
  id: string;
  date: string;
  time: string;
  doctor: string;
  type: string;
  daysUntil: number;
  tone: "sky" | "emerald" | "orange";
};

const MEDS: MedItem[] = [
  {
    id: "m1",
    name: "Amlodipine 5mg",
    member: "Bố (Nguyễn Việt Anh)",
    dose: "1 viên",
    times: ["07:00"],
    daysLeft: 18,
    takenToday: [false],
    color: "sky",
  },
  {
    id: "m2",
    name: "Vitamin D3 1000IU",
    member: "Mẹ (Trần Thị Lan)",
    dose: "1 viên",
    times: ["08:00"],
    daysLeft: 12,
    takenToday: [true],
    color: "emerald",
  },
  {
    id: "m3",
    name: "Omeprazole 20mg",
    member: "Bố (Nguyễn Việt Anh)",
    dose: "1 viên",
    times: ["07:00"],
    daysLeft: 22,
    takenToday: [true],
    color: "violet",
  },
  {
    id: "m4",
    name: "Canxi 600mg",
    member: "Mẹ (Trần Thị Lan)",
    dose: "1 viên",
    times: ["21:00"],
    daysLeft: 20,
    takenToday: [false],
    color: "orange",
  },
];

const APPOINTMENTS: ApptItem[] = [
  {
    id: "a1",
    date: "05/05/2026",
    time: "09:00",
    doctor: "BS. Nguyễn Ngọc Anh",
    type: "Khám định kỳ – Mẹ",
    daysUntil: 1,
    tone: "sky",
  },
  {
    id: "a2",
    date: "12/05/2026",
    time: "14:30",
    doctor: "BS. Lê Thu Hằng",
    type: "Tiêm phòng – Bảo Nam",
    daysUntil: 8,
    tone: "emerald",
  },
  {
    id: "a3",
    date: "02/06/2026",
    time: "10:00",
    doctor: "BS. Trần Minh Hải",
    type: "Tái khám huyết áp – Bố",
    daysUntil: 29,
    tone: "orange",
  },
];

const toneStyle = {
  sky: { card: "bg-sky-50 border-sky-200", badge: "bg-sky-100 text-sky-700", text: "text-sky-700", dot: "bg-sky-400" },
  emerald: { card: "bg-emerald-50 border-emerald-200", badge: "bg-emerald-100 text-emerald-700", text: "text-emerald-700", dot: "bg-emerald-400" },
  orange: { card: "bg-orange-50 border-orange-200", badge: "bg-orange-100 text-orange-700", text: "text-orange-700", dot: "bg-orange-400" },
  violet: { card: "bg-violet-50 border-violet-200", badge: "bg-violet-100 text-violet-700", text: "text-violet-700", dot: "bg-violet-400" },
};

const colorKeys = ["sky", "emerald", "orange", "violet"] as const;
type ColorKey = typeof colorKeys[number];

type ApptNotifKind = "doctor-created" | "clinic-approved" | "clinic-rejected" | "patient-reminder";
type ApptNotif = {
  id: string;
  kind: ApptNotifKind;
  title: string;
  body: string;
  time: string;
  unread: boolean;
  action?: { label: string; view: ViewKey };
};

const APPT_NOTIFS: ApptNotif[] = [
  {
    id: "n1", kind: "doctor-created",
    title: "Bác sĩ vừa tạo lịch tái khám cho bạn",
    body: "BS. Nguyễn Minh Tuấn đề nghị tái khám đánh giá huyết áp lúc 10:30 ngày 16/05/2026. Vui lòng xác nhận hoặc đề nghị đổi giờ.",
    time: "Vừa xong",
    unread: true,
    action: { label: "Xác nhận lịch", view: "booking" },
  },
  {
    id: "n2", kind: "clinic-approved",
    title: "Phòng khám đã duyệt yêu cầu của bạn",
    body: "Lịch khám với BS. Lê Thu Hằng lúc 14:30 ngày 12/05/2026 đã được xác nhận. Vui lòng có mặt trước 10 phút.",
    time: "8 phút trước",
    unread: true,
    action: { label: "Xem lịch", view: "booking" },
  },
  {
    id: "n3", kind: "clinic-rejected",
    title: "Yêu cầu đặt lịch bị từ chối",
    body: "Khung giờ 09:00 ngày 13/05 đã kín. Phòng khám đề nghị bạn chọn lại 14:00 hoặc 16:00 cùng ngày.",
    time: "32 phút trước",
    unread: false,
    action: { label: "Đặt lại", view: "booking" },
  },
];

const apptNotifTone: Record<ApptNotifKind, { card: string; icon: React.ReactNode; pill: string }> = {
  "doctor-created":   { card: "bg-amber-50 border-amber-200",   icon: <BellRing className="w-4 h-4 text-amber-600" />,      pill: "bg-amber-100 text-amber-700" },
  "clinic-approved":  { card: "bg-emerald-50 border-emerald-200", icon: <CheckCircle2 className="w-4 h-4 text-emerald-600" />, pill: "bg-emerald-100 text-emerald-700" },
  "clinic-rejected":  { card: "bg-rose-50 border-rose-200",     icon: <XCircle className="w-4 h-4 text-rose-600" />,        pill: "bg-rose-100 text-rose-700" },
  "patient-reminder": { card: "bg-sky-50 border-sky-200",       icon: <Sparkles className="w-4 h-4 text-sky-600" />,        pill: "bg-sky-100 text-sky-700" },
};

export function Notifications({ go }: { go: (k: ViewKey) => void }) {
  const [meds, setMeds] = useState<MedItem[]>(MEDS);
  const [notifEnabled, setNotifEnabled] = useState({
    medication: true,
    appointment: true,
    checkup: true,
  });

  const toggleTaken = (medId: string, timeIdx: number) => {
    setMeds((prev) =>
      prev.map((m) =>
        m.id === medId
          ? { ...m, takenToday: m.takenToday.map((v, i) => (i === timeIdx ? !v : v)) }
          : m
      )
    );
  };

  const pendingMeds = meds.filter((m) => m.takenToday.some((v) => !v));
  const doneMeds = meds.filter((m) => m.takenToday.every((v) => v));
  const urgentAppt = APPOINTMENTS.filter((a) => a.daysUntil <= 3);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between flex-wrap gap-4">
        <div>
          <h2 className="text-slate-900" style={{ fontSize: "28px", fontWeight: 700 }}>Thông báo & Nhắc nhở</h2>
          <p className="text-slate-500 mt-1">Theo dõi lịch uống thuốc và lịch tái khám của gia đình</p>
        </div>
        {urgentAppt.length > 0 && (
          <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-orange-50 border border-orange-200 text-orange-700 text-sm">
            <AlertCircle className="w-4 h-4" />
            <span style={{ fontWeight: 600 }}>{urgentAppt.length} lịch hẹn sắp tới!</span>
          </div>
        )}
      </div>

      {/* Summary cards */}
      <div className="grid sm:grid-cols-3 gap-4">
        <div className={`p-5 rounded-2xl border ${pendingMeds.length > 0 ? "bg-orange-50 border-orange-200" : "bg-emerald-50 border-emerald-200"}`}>
          <div className={`${pendingMeds.length > 0 ? "text-orange-600" : "text-emerald-600"}`}>
            <span className="text-sm" style={{ fontWeight: 600 }}>Thuốc hôm nay</span>
          </div>
          <div className="mt-2" style={{ fontSize: "28px", fontWeight: 700 }}>
            <span className={pendingMeds.length > 0 ? "text-orange-700" : "text-emerald-700"}>
              {doneMeds.length}/{meds.length}
            </span>
          </div>
          <div className={`text-xs mt-1 ${pendingMeds.length > 0 ? "text-orange-600" : "text-emerald-600"}`}>
            {pendingMeds.length > 0 ? `Còn ${pendingMeds.length} thuốc chưa uống` : "Đã uống đủ thuốc!"}
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-sky-50 border border-sky-200">
          <div className="text-sky-600">
            <span className="text-sm" style={{ fontWeight: 600 }}>Lịch hẹn sắp tới</span>
          </div>
          <div className="mt-2 text-sky-700" style={{ fontSize: "28px", fontWeight: 700 }}>{APPOINTMENTS.length}</div>
          <div className="text-xs text-sky-600 mt-1">Trong 30 ngày tới</div>
        </div>

        <div className="p-5 rounded-2xl bg-violet-50 border border-violet-200">
          <div className="text-violet-600">
            <span className="text-sm" style={{ fontWeight: 600 }}>Tái khám định kỳ</span>
          </div>
          <div className="mt-2 text-violet-700" style={{ fontSize: "28px", fontWeight: 700 }}>1</div>
          <div className="text-xs text-violet-600 mt-1">Huyết áp Bố · 29 ngày nữa</div>
        </div>
      </div>

      {/* Appointment workflow notifications */}
      <div className="p-5 rounded-2xl bg-white border border-slate-200">
        <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
          <div className="flex items-center gap-2">
            <span className="text-slate-800" style={{ fontWeight: 700, fontSize: "16px" }}>Thông báo lịch hẹn</span>
            {APPT_NOTIFS.filter(n => n.unread).length > 0 && (
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500 text-white" style={{ fontWeight: 700 }}>
                {APPT_NOTIFS.filter(n => n.unread).length} mới
              </span>
            )}
          </div>
          <span className="text-xs text-slate-400">Cập nhật từ phòng khám và bác sĩ</span>
        </div>
        <div className="space-y-2.5">
          {APPT_NOTIFS.map(n => {
            const tone = apptNotifTone[n.kind];
            return (
              <div key={n.id} className={`relative p-4 rounded-xl border ${tone.card} ${n.unread ? "" : "opacity-80"}`}>
                {n.unread && <span className="absolute top-3 right-3 w-2 h-2 rounded-full bg-amber-500 animate-pulse" />}
                <div className="flex items-start gap-3">
                  <span className="w-9 h-9 rounded-xl bg-white border border-slate-100 flex items-center justify-center shrink-0">{tone.icon}</span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <div className="text-slate-900 text-sm" style={{ fontWeight: 600 }}>{n.title}</div>
                      <span className="text-xs text-slate-400">· {n.time}</span>
                    </div>
                    <p className="text-sm text-slate-600 mt-1 leading-relaxed">{n.body}</p>
                    {n.action && (
                      <button onClick={() => go(n.action!.view)} className={`mt-2.5 inline-flex items-center gap-1 text-xs px-2.5 h-7 rounded-lg ${tone.pill} hover:opacity-90`} style={{ fontWeight: 600 }}>
                        {n.action.label} →
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="grid lg:grid-cols-[1fr_360px] gap-6">
        {/* Medication tracker */}
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <span className="text-slate-800" style={{ fontWeight: 700, fontSize: "18px" }}>Lịch uống thuốc hôm nay</span>
            <span className="text-xs px-2 py-0.5 rounded-full bg-slate-100 text-slate-500">04/05/2026</span>
          </div>

          {/* Progress bar */}
          <div className="p-4 rounded-2xl bg-white border border-slate-200">
            <div className="flex justify-between text-sm text-slate-600 mb-2">
              <span>Tiến độ uống thuốc</span>
              <span style={{ fontWeight: 600 }}>{doneMeds.length}/{meds.length} hoàn thành</span>
            </div>
            <div className="h-3 rounded-full bg-slate-100 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-sky-400 to-emerald-400 rounded-full transition-all"
                style={{ width: `${(doneMeds.length / meds.length) * 100}%` }}
              />
            </div>
          </div>

          {/* Pending meds */}
          {pendingMeds.length > 0 && (
            <div className="space-y-2">
              <div className="text-sm text-orange-600 mb-1" style={{ fontWeight: 600 }}>
                Chưa uống
              </div>
              {pendingMeds.map((med) => {
                const color = med.color as ColorKey;
                const style = toneStyle[color] || toneStyle.sky;
                return (
                  <div key={med.id} className={`p-4 rounded-2xl border ${style.card}`}>
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <span className={`w-10 h-10 rounded-xl flex items-center justify-center ${style.badge}`}>
                          <Pill className="w-4 h-4" />
                        </span>
                        <div>
                          <div className="text-slate-800" style={{ fontWeight: 600 }}>{med.name}</div>
                          <div className="text-xs text-slate-500">{med.member} · {med.dose}</div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {med.times.map((time, i) => (
                          <div key={i} className="flex flex-col items-center gap-1">
                            <span className={`text-xs ${style.text}`}>
                              {time}
                            </span>
                            <button
                              onClick={() => toggleTaken(med.id, i)}
                              className={`w-8 h-8 rounded-full border-2 flex items-center justify-center transition-all ${
                                med.takenToday[i]
                                  ? "bg-emerald-500 border-emerald-500 text-white"
                                  : "border-slate-300 hover:border-emerald-400 text-transparent hover:text-emerald-400"
                              }`}
                            >
                              <CheckCircle2 className="w-4 h-4" />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                    {med.daysLeft <= 7 && (
                      <div className="mt-2 text-xs text-orange-600">
                        ⚠ Còn {med.daysLeft} ngày thuốc — cần mua thêm
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* Done meds */}
          {doneMeds.length > 0 && (
            <div className="space-y-2">
              <div className="text-sm text-emerald-600 mb-1" style={{ fontWeight: 600 }}>
                ✓ Đã uống
              </div>
              {doneMeds.map((med) => {
                const color = med.color as ColorKey;
                const style = toneStyle[color] || toneStyle.sky;
                return (
                  <div key={med.id} className="p-4 rounded-2xl border border-slate-100 bg-slate-50 opacity-70">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <span className="w-10 h-10 rounded-xl flex items-center justify-center bg-emerald-100">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                        </span>
                        <div>
                          <div className="text-slate-700 text-sm" style={{ fontWeight: 500 }}>{med.name}</div>
                          <div className="text-xs text-slate-400">{med.member} · {med.times.join(", ")}</div>
                        </div>
                      </div>
                      <span className="text-xs text-emerald-600 bg-emerald-50 px-2 py-1 rounded-full">Đã uống</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Right panel */}
        <div className="space-y-4">
          {/* Upcoming appointments */}
          <div className="p-5 rounded-2xl bg-white border border-slate-200">
            <div className="flex items-center justify-between mb-4">
              <span className="text-slate-800" style={{ fontWeight: 600 }}>Lịch hẹn & Tái khám</span>
              <button
                onClick={() => go("booking")}
                className="text-xs text-sky-600 hover:underline"
              >
                Đặt thêm
              </button>
            </div>
            <div className="space-y-3">
              {APPOINTMENTS.map((a) => {
                const t = toneStyle[a.tone];
                return (
                  <div key={a.id} className={`p-4 rounded-xl border ${t.card}`}>
                    <div className="flex items-start justify-between">
                      <div>
                        <div className={`text-xs ${t.text} flex items-center gap-1`} style={{ fontWeight: 600 }}>
                          <span className={`w-1.5 h-1.5 rounded-full ${t.dot}`} />
                          {a.date} · {a.time}
                        </div>
                        <div className="text-slate-800 text-sm mt-1" style={{ fontWeight: 500 }}>{a.type}</div>
                        <div className="text-xs text-slate-500 mt-0.5">{a.doctor}</div>
                      </div>
                      <span className={`text-xs px-2 py-1 rounded-full shrink-0 ${
                        a.daysUntil <= 1
                          ? "bg-rose-100 text-rose-700"
                          : a.daysUntil <= 3
                          ? "bg-orange-100 text-orange-700"
                          : "bg-slate-100 text-slate-500"
                      }`}>
                        {a.daysUntil <= 0 ? "Hôm nay!" : a.daysUntil === 1 ? "Ngày mai" : `${a.daysUntil} ngày nữa`}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
            <button
              onClick={() => go("booking")}
              className="mt-3 w-full py-2.5 rounded-xl border border-slate-200 text-slate-600 text-sm hover:bg-slate-50"
            >
              Xem tất cả lịch hẹn →
            </button>
          </div>

          {/* Notification settings */}
          <div className="p-5 rounded-2xl bg-white border border-slate-200">
            <div className="mb-4">
              <span className="text-slate-800" style={{ fontWeight: 600 }}>Cài đặt thông báo</span>
            </div>
            <div className="space-y-3">
              <Toggle
                label="Nhắc uống thuốc"
                sub="Thông báo trước 15 phút"
                enabled={notifEnabled.medication}
                onToggle={() => setNotifEnabled((p) => ({ ...p, medication: !p.medication }))}
              />
              <Toggle
                label="Nhắc lịch hẹn"
                sub="Thông báo trước 1 ngày"
                enabled={notifEnabled.appointment}
                onToggle={() => setNotifEnabled((p) => ({ ...p, appointment: !p.appointment }))}
              />
              <Toggle
                label="Nhắc tái khám định kỳ"
                sub="Thông báo trước 3 ngày"
                enabled={notifEnabled.checkup}
                onToggle={() => setNotifEnabled((p) => ({ ...p, checkup: !p.checkup }))}
              />
            </div>
          </div>

          {/* Low stock alert */}
          {meds.filter((m) => m.daysLeft <= 7).length > 0 && (
            <div className="p-4 rounded-2xl bg-orange-50 border border-orange-200">
              <div className="text-orange-700 mb-2">
                <span className="text-sm" style={{ fontWeight: 600 }}>⚠ Cảnh báo sắp hết thuốc</span>
              </div>
              {meds.filter((m) => m.daysLeft <= 7).map((m) => (
                <div key={m.id} className="text-xs text-orange-700 flex justify-between py-1 border-b border-orange-100 last:border-0">
                  <span>{m.name}</span>
                  <span style={{ fontWeight: 600 }}>Còn {m.daysLeft} ngày</span>
                </div>
              ))}
              <button
                onClick={() => go("booking")}
                className="mt-3 w-full py-2 rounded-lg bg-orange-500 text-white text-xs hover:bg-orange-600 transition-colors"
                style={{ fontWeight: 600 }}
              >
                Đặt lịch lấy thuốc →
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function Toggle({
  label,
  sub,
  enabled,
  onToggle,
}: {
  label: string;
  sub: string;
  enabled: boolean;
  onToggle: () => void;
}) {
  return (
    <div className="flex items-center justify-between gap-3 py-1">
      <div>
        <div className="text-slate-800 text-sm" style={{ fontWeight: 500 }}>{label}</div>
        <div className="text-xs text-slate-400">{sub}</div>
      </div>
      <button
        onClick={onToggle}
        className={`relative w-11 h-6 rounded-full transition-colors ${enabled ? "bg-sky-500" : "bg-slate-200"}`}
      >
        <span
          className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform ${enabled ? "translate-x-5" : "translate-x-0.5"}`}
        />
      </button>
    </div>
  );
}