import { useState } from "react";
import {
  Mail, Phone, MapPin, GraduationCap, Stethoscope, Award, Pencil, Camera,
  User, CalendarDays, Settings2, Shield, Sparkles, Bell, MessageSquare,
  Lock, KeyRound, Smartphone, Check, Plus, Trash2,
} from "lucide-react";

type TabKey = "info" | "schedule" | "system" | "security";

export function DoctorProfile() {
  const [tab, setTab] = useState<TabKey>("info");
  const [toast, setToast] = useState<string>("");

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast((t) => (t === msg ? "" : t)), 2200);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-slate-900" style={{ fontSize: "28px", fontWeight: 700 }}>
            Hồ sơ cá nhân
          </h2>
          <p className="text-slate-500 mt-1">
            Quản lý thông tin, lịch làm việc và cài đặt hệ thống
          </p>
        </div>
        <button
          onClick={() => showToast("Đã mở chế độ chỉnh sửa hồ sơ")}
          className="px-4 h-10 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm flex items-center gap-1.5 shadow-sm"
          style={{ fontWeight: 600 }}
        >
          <Pencil className="w-4 h-4" /> Chỉnh sửa hồ sơ
        </button>
      </div>

      {/* Identity card */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 flex items-center gap-5 flex-wrap">
        <div className="relative shrink-0">
          <div className="w-20 h-20 rounded-full bg-gradient-to-br from-sky-400 to-emerald-400 text-white flex items-center justify-center" style={{ fontSize: "26px", fontWeight: 700 }}>
            VA
          </div>
          <button
            onClick={() => showToast("Tải ảnh đại diện mới")}
            className="absolute -bottom-1 -right-1 w-8 h-8 rounded-full bg-white border border-slate-200 hover:bg-sky-50 hover:border-sky-300 text-slate-600 hover:text-sky-600 flex items-center justify-center shadow-sm"
            aria-label="Đổi ảnh đại diện"
            title="Đổi ảnh đại diện"
          >
            <Camera className="w-4 h-4" />
          </button>
        </div>
        <div className="flex-1 min-w-0">
          <div className="text-slate-900" style={{ fontSize: "18px", fontWeight: 600 }}>
            BS. Nguyễn Việt Anh
          </div>
          <div className="text-sm text-slate-500">Bác sĩ Đa khoa · Chuyên Nội tổng quát</div>
          <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
            <span className="flex items-center gap-1"><Mail className="w-3 h-3" /> vietanh@familycare.vn</span>
            <span className="flex items-center gap-1"><Phone className="w-3 h-3" /> 0912 345 678</span>
            <span className="flex items-center gap-1"><MapPin className="w-3 h-3" /> FamilyCare Quận 1, TP.HCM</span>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="border-b border-slate-100 flex overflow-x-auto">
          <TabBtn k="info"     active={tab} onClick={setTab} icon={<User className="w-4 h-4" />}        label="Thông tin cá nhân" />
          <TabBtn k="schedule" active={tab} onClick={setTab} icon={<CalendarDays className="w-4 h-4" />} label="Lịch làm việc" />
          <TabBtn k="system"   active={tab} onClick={setTab} icon={<Settings2 className="w-4 h-4" />}    label="Hệ thống & AI" />
          <TabBtn k="security" active={tab} onClick={setTab} icon={<Shield className="w-4 h-4" />}       label="Bảo mật" />
        </div>

        <div className="p-5">
          {tab === "info"     && <PersonalInfoTab />}
          {tab === "schedule" && <ScheduleTab />}
          {tab === "system"   && <SystemTab />}
          {tab === "security" && <SecurityTab onSubmit={() => showToast("Đã cập nhật cài đặt bảo mật")} />}
        </div>
      </div>

      {toast && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-xl bg-slate-900 text-white text-sm shadow-lg flex items-center gap-2">
          <Check className="w-4 h-4 text-emerald-300" /> {toast}
        </div>
      )}
    </div>
  );
}

/* ----------------------- Tab Button ----------------------- */
function TabBtn({
  k, active, onClick, icon, label,
}: {
  k: TabKey;
  active: TabKey;
  onClick: (k: TabKey) => void;
  icon: React.ReactNode;
  label: string;
}) {
  const isActive = active === k;
  return (
    <button
      onClick={() => onClick(k)}
      className={`px-5 py-3 text-sm whitespace-nowrap border-b-2 flex items-center gap-2 transition-colors ${
        isActive
          ? "border-sky-500 text-sky-700 bg-sky-50/40"
          : "border-transparent text-slate-600 hover:text-slate-900 hover:bg-slate-50"
      }`}
      style={{ fontWeight: isActive ? 600 : 500 }}
    >
      {icon}
      {label}
    </button>
  );
}

/* ----------------------- Tab 1: Personal Info ----------------------- */
function PersonalInfoTab() {
  return (
    <div className="space-y-4">
      <EditableSection title="Trình độ chuyên môn" icon={<GraduationCap className="w-4 h-4 text-sky-600" />}>
        <ul className="space-y-2 text-sm text-slate-700">
          <li>• Bác sĩ Đa khoa — Đại học Y Dược TP.HCM (2015)</li>
          <li>• Thạc sĩ Y học — Chuyên ngành Nội tổng quát (2019)</li>
          <li>• Chứng chỉ hành nghề số 026/HCM-CCHN</li>
        </ul>
      </EditableSection>

      <EditableSection title="Kinh nghiệm" icon={<Stethoscope className="w-4 h-4 text-sky-600" />}>
        <ul className="space-y-2 text-sm text-slate-700">
          <li>• 2020–nay: Bác sĩ điều trị, FamilyCare Quận 1</li>
          <li>• 2017–2020: Bệnh viện Đại học Y Dược — Khoa Nội</li>
        </ul>
      </EditableSection>

      <EditableSection title="Thành tích & chứng chỉ" icon={<Award className="w-4 h-4 text-sky-600" />}>
        <div className="flex flex-wrap gap-2">
          {["Bác sĩ tiêu biểu 2024", "Đào tạo CME 2025", "ACLS", "BLS"].map((t) => (
            <span key={t} className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs border border-emerald-200" style={{ fontWeight: 500 }}>
              {t}
            </span>
          ))}
        </div>
      </EditableSection>
    </div>
  );
}

function EditableSection({ title, icon, children }: { title: string; icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5">
      <div className="flex items-center gap-2 mb-3">
        {icon}
        <h3 className="text-slate-900" style={{ fontSize: "15px", fontWeight: 600 }}>{title}</h3>
        <button
          className="ml-auto w-7 h-7 rounded-md hover:bg-slate-100 text-slate-400 hover:text-sky-600 flex items-center justify-center"
          aria-label={`Sửa ${title}`}
          title={`Sửa ${title}`}
        >
          <Pencil className="w-3.5 h-3.5" />
        </button>
      </div>
      {children}
    </div>
  );
}

/* ----------------------- Tab 2: Schedule ----------------------- */
type DaySchedule = { key: string; label: string; on: boolean; start: string; end: string; off?: boolean };

const DAYS_INIT: DaySchedule[] = [
  { key: "mon", label: "Thứ 2", on: true,  start: "08:00", end: "17:00" },
  { key: "tue", label: "Thứ 3", on: true,  start: "08:00", end: "17:00" },
  { key: "wed", label: "Thứ 4", on: true,  start: "08:00", end: "17:00" },
  { key: "thu", label: "Thứ 5", on: true,  start: "08:00", end: "17:00" },
  { key: "fri", label: "Thứ 6", on: true,  start: "08:00", end: "12:00" },
  { key: "sat", label: "Thứ 7", on: true,  start: "08:00", end: "12:00" },
  { key: "sun", label: "Chủ nhật", on: false, start: "08:00", end: "12:00", off: true },
];

function ScheduleTab() {
  const [days, setDays] = useState<DaySchedule[]>(DAYS_INIT);
  const [breakStart, setBreakStart] = useState("12:00");
  const [breakEnd, setBreakEnd] = useState("13:30");
  const [timeOff, setTimeOff] = useState<{ id: string; from: string; to: string; reason: string }[]>([
    { id: "t1", from: "20/05/2026", to: "22/05/2026", reason: "Đào tạo CME" },
  ]);

  const update = (key: string, patch: Partial<DaySchedule>) =>
    setDays((arr) => arr.map((d) => (d.key === key ? { ...d, ...patch } : d)));

  const addTimeOff = () =>
    setTimeOff((t) => [...t, { id: crypto.randomUUID(), from: "", to: "", reason: "" }]);

  return (
    <div className="space-y-5">
      {/* Weekly schedule */}
      <div className="rounded-xl border border-slate-200 bg-white p-5">
        <div className="flex items-center gap-2 mb-1">
          <CalendarDays className="w-4 h-4 text-sky-600" />
          <h3 className="text-slate-900" style={{ fontSize: "15px", fontWeight: 600 }}>Giờ làm việc trong tuần</h3>
        </div>
        <p className="text-xs text-slate-500 mb-4">Bật/tắt từng ngày, đặt khung giờ làm việc. Bệnh nhân chỉ có thể đặt lịch trong khung này.</p>

        <div className="space-y-2">
          {days.map((d) => (
            <div
              key={d.key}
              className={`grid grid-cols-12 items-center gap-3 rounded-lg border px-3 py-2.5 transition-colors ${
                d.on ? "border-slate-200 bg-white" : "border-slate-100 bg-slate-50/60"
              }`}
            >
              <div className="col-span-3 flex items-center gap-3">
                <Toggle on={d.on} onChange={(v) => update(d.key, { on: v, off: !v })} />
                <span className={`text-sm ${d.on ? "text-slate-900" : "text-slate-400"}`} style={{ fontWeight: 500 }}>
                  {d.label}
                </span>
              </div>
              <div className="col-span-7 flex items-center gap-2">
                <TimeInput value={d.start} onChange={(v) => update(d.key, { start: v })} disabled={!d.on} />
                <span className={`text-xs ${d.on ? "text-slate-500" : "text-slate-300"}`}>đến</span>
                <TimeInput value={d.end} onChange={(v) => update(d.key, { end: v })} disabled={!d.on} />
              </div>
              <div className="col-span-2 text-right">
                {!d.on ? (
                  <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-slate-100 text-slate-500 text-xs" style={{ fontWeight: 500 }}>
                    Nghỉ
                  </span>
                ) : (
                  <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-xs border border-emerald-200" style={{ fontWeight: 500 }}>
                    Đang nhận lịch
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Lunch break */}
        <div className="mt-4 rounded-lg bg-amber-50/40 border border-amber-100 px-3 py-2.5 flex items-center gap-3 flex-wrap">
          <span className="text-sm text-amber-800" style={{ fontWeight: 500 }}>Nghỉ trưa hằng ngày</span>
          <TimeInput value={breakStart} onChange={setBreakStart} />
          <span className="text-xs text-amber-700">đến</span>
          <TimeInput value={breakEnd} onChange={setBreakEnd} />
        </div>
      </div>

      {/* Time off */}
      <div className="rounded-xl border border-slate-200 bg-white p-5">
        <div className="flex items-center gap-2 mb-1">
          <CalendarDays className="w-4 h-4 text-violet-600" />
          <h3 className="text-slate-900" style={{ fontSize: "15px", fontWeight: 600 }}>Nghỉ phép theo đợt</h3>
          <button
            onClick={addTimeOff}
            className="ml-auto px-2.5 h-8 rounded-lg border border-dashed border-slate-300 text-slate-600 hover:bg-slate-50 text-xs flex items-center gap-1.5"
            style={{ fontWeight: 500 }}
          >
            <Plus className="w-3.5 h-3.5" /> Thêm
          </button>
        </div>
        <p className="text-xs text-slate-500 mb-3">Hệ thống sẽ tự động chặn đặt lịch và thông báo cho bệnh nhân đã đặt.</p>

        <div className="space-y-2">
          {timeOff.length === 0 && (
            <div className="text-sm text-slate-400 py-3 text-center">Chưa có lịch nghỉ phép nào</div>
          )}
          {timeOff.map((t) => (
            <div key={t.id} className="grid grid-cols-12 items-center gap-2 rounded-lg border border-slate-200 px-3 py-2">
              <input
                value={t.from}
                onChange={(e) => setTimeOff((arr) => arr.map((x) => x.id === t.id ? { ...x, from: e.target.value } : x))}
                placeholder="Từ ngày DD/MM/YYYY"
                className="col-span-3 h-9 px-2 rounded-md border border-slate-200 text-sm focus:border-sky-400 focus:outline-none focus:ring-2 focus:ring-sky-100"
              />
              <input
                value={t.to}
                onChange={(e) => setTimeOff((arr) => arr.map((x) => x.id === t.id ? { ...x, to: e.target.value } : x))}
                placeholder="Đến ngày DD/MM/YYYY"
                className="col-span-3 h-9 px-2 rounded-md border border-slate-200 text-sm focus:border-sky-400 focus:outline-none focus:ring-2 focus:ring-sky-100"
              />
              <input
                value={t.reason}
                onChange={(e) => setTimeOff((arr) => arr.map((x) => x.id === t.id ? { ...x, reason: e.target.value } : x))}
                placeholder="Lý do (đào tạo, nghỉ phép...)"
                className="col-span-5 h-9 px-2 rounded-md border border-slate-200 text-sm focus:border-sky-400 focus:outline-none focus:ring-2 focus:ring-sky-100"
              />
              <button
                onClick={() => setTimeOff((arr) => arr.filter((x) => x.id !== t.id))}
                className="col-span-1 w-8 h-8 mx-auto rounded-md text-slate-400 hover:bg-red-50 hover:text-red-600 flex items-center justify-center"
                aria-label="Xóa"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function TimeInput({ value, onChange, disabled }: { value: string; onChange: (v: string) => void; disabled?: boolean }) {
  return (
    <input
      type="time"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      disabled={disabled}
      className={`h-9 px-2 rounded-md border text-sm focus:border-sky-400 focus:outline-none focus:ring-2 focus:ring-sky-100 ${
        disabled ? "border-slate-100 bg-slate-50 text-slate-300" : "border-slate-200 text-slate-700"
      }`}
    />
  );
}

/* ----------------------- Tab 3: System & AI ----------------------- */
function SystemTab() {
  const [aiSummary, setAiSummary] = useState(true);
  const [aiAutoFill, setAiAutoFill] = useState(false);
  const [smsEmergency, setSmsEmergency] = useState(true);
  const [emailDaily, setEmailDaily] = useState(true);
  const [pushAppt, setPushAppt] = useState(true);
  const [language, setLanguage] = useState<"vi" | "en">("vi");
  const [aiThreshold, setAiThreshold] = useState(70);

  return (
    <div className="space-y-4">
      {/* AI section */}
      <div className="rounded-xl border border-violet-200 bg-gradient-to-br from-violet-50 to-white p-5">
        <div className="flex items-center gap-2 mb-1">
          <Sparkles className="w-4 h-4 text-violet-600" />
          <h3 className="text-slate-900" style={{ fontSize: "15px", fontWeight: 600 }}>Trợ lý AI</h3>
        </div>
        <p className="text-xs text-slate-500 mb-4">Cấu hình mức độ hỗ trợ của AI trong quy trình khám bệnh.</p>

        <div className="space-y-3">
          <ToggleRow
            label="Nhận tóm tắt rà soát từ AI Chatbot"
            sub="Tự động tổng hợp triệu chứng/tiền sử từ phiên chat tiền khám của bệnh nhân"
            on={aiSummary}
            onChange={setAiSummary}
          />
          <ToggleRow
            label="AI tự đề xuất chẩn đoán & đơn thuốc"
            sub="Bác sĩ vẫn duyệt cuối cùng. Khuyến nghị bật cho ca thường gặp."
            on={aiAutoFill}
            onChange={setAiAutoFill}
          />

          <div className={`rounded-lg border px-4 py-3 transition-opacity ${aiSummary ? "border-slate-200 bg-white" : "border-slate-100 bg-slate-50/60 opacity-60"}`}>
            <div className="flex items-center justify-between gap-3">
              <div>
                <div className="text-sm text-slate-900" style={{ fontWeight: 500 }}>Ngưỡng tin cậy tối thiểu để hiển thị gợi ý AI</div>
                <div className="text-xs text-slate-500">Gợi ý dưới ngưỡng sẽ bị ẩn khỏi hồ sơ</div>
              </div>
              <span className="text-violet-700 text-sm" style={{ fontWeight: 600 }}>{aiThreshold}%</span>
            </div>
            <input
              type="range"
              min={50} max={95} step={5}
              value={aiThreshold}
              onChange={(e) => setAiThreshold(Number(e.target.value))}
              disabled={!aiSummary}
              className="w-full mt-3 accent-violet-600"
            />
          </div>
        </div>
      </div>

      {/* Notifications */}
      <div className="rounded-xl border border-slate-200 bg-white p-5">
        <div className="flex items-center gap-2 mb-1">
          <Bell className="w-4 h-4 text-sky-600" />
          <h3 className="text-slate-900" style={{ fontSize: "15px", fontWeight: 600 }}>Thông báo</h3>
        </div>
        <p className="text-xs text-slate-500 mb-4">Chọn kênh nhận và loại thông báo.</p>

        <div className="space-y-3">
          <ToggleRow
            icon={<MessageSquare className="w-4 h-4 text-red-500" />}
            label="Cảnh báo SMS khi có ca khẩn cấp"
            sub="Gửi tin nhắn ngay đến số 0912 345 678"
            on={smsEmergency}
            onChange={setSmsEmergency}
          />
          <ToggleRow
            icon={<Mail className="w-4 h-4 text-sky-500" />}
            label="Email tổng hợp cuối ngày"
            sub="Báo cáo số ca, ghi chú và lịch hôm sau lúc 18:00"
            on={emailDaily}
            onChange={setEmailDaily}
          />
          <ToggleRow
            icon={<Bell className="w-4 h-4 text-amber-500" />}
            label="Thông báo đẩy khi có ca mới"
            sub="Hiển thị trên trình duyệt và app"
            on={pushAppt}
            onChange={setPushAppt}
          />
        </div>
      </div>

      {/* Localization */}
      <div className="rounded-xl border border-slate-200 bg-white p-5">
        <div className="flex items-center gap-2 mb-3">
          <Settings2 className="w-4 h-4 text-slate-500" />
          <h3 className="text-slate-900" style={{ fontSize: "15px", fontWeight: 600 }}>Ngôn ngữ giao diện</h3>
        </div>
        <div className="inline-flex rounded-lg border border-slate-200 overflow-hidden">
          {(["vi", "en"] as const).map((l) => (
            <button
              key={l}
              onClick={() => setLanguage(l)}
              className={`px-4 h-9 text-sm transition-colors ${
                language === l ? "bg-sky-600 text-white" : "bg-white text-slate-600 hover:bg-slate-50"
              }`}
              style={{ fontWeight: 500 }}
            >
              {l === "vi" ? "Tiếng Việt" : "English"}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function ToggleRow({
  icon, label, sub, on, onChange,
}: {
  icon?: React.ReactNode;
  label: string;
  sub?: string;
  on: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <div className="flex items-start justify-between gap-3 py-1">
      <div className="flex items-start gap-3 min-w-0">
        {icon && <div className="mt-0.5 shrink-0">{icon}</div>}
        <div className="min-w-0">
          <div className="text-sm text-slate-900" style={{ fontWeight: 500 }}>{label}</div>
          {sub && <div className="text-xs text-slate-500 mt-0.5">{sub}</div>}
        </div>
      </div>
      <Toggle on={on} onChange={onChange} />
    </div>
  );
}

function Toggle({ on, onChange }: { on: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      onClick={() => onChange(!on)}
      className={`relative w-11 h-6 rounded-full transition-colors shrink-0 ${
        on ? "bg-sky-500" : "bg-slate-200"
      }`}
      role="switch"
      aria-checked={on}
    >
      <span
        className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow-sm transition-transform ${
          on ? "translate-x-5" : "translate-x-0"
        }`}
      />
    </button>
  );
}

/* ----------------------- Tab 4: Security ----------------------- */
function SecurityTab({ onSubmit }: { onSubmit: () => void }) {
  const [oldPw, setOldPw] = useState("");
  const [newPw, setNewPw] = useState("");
  const [confirmPw, setConfirmPw] = useState("");
  const [twoFA, setTwoFA] = useState(false);

  const valid = oldPw && newPw && newPw === confirmPw && newPw.length >= 8;

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-slate-200 bg-white p-5">
        <div className="flex items-center gap-2 mb-1">
          <KeyRound className="w-4 h-4 text-sky-600" />
          <h3 className="text-slate-900" style={{ fontSize: "15px", fontWeight: 600 }}>Đổi mật khẩu</h3>
        </div>
        <p className="text-xs text-slate-500 mb-4">Mật khẩu mới phải có ít nhất 8 ký tự, bao gồm chữ và số.</p>

        <div className="grid sm:grid-cols-2 gap-3">
          <PwField label="Mật khẩu hiện tại" value={oldPw} onChange={setOldPw} />
          <div />
          <PwField label="Mật khẩu mới" value={newPw} onChange={setNewPw} />
          <PwField label="Nhập lại mật khẩu mới" value={confirmPw} onChange={setConfirmPw} error={confirmPw && newPw !== confirmPw ? "Không khớp" : undefined} />
        </div>

        <div className="mt-4 flex justify-end">
          <button
            onClick={() => valid && onSubmit()}
            disabled={!valid}
            className="px-4 h-10 rounded-xl bg-sky-600 hover:bg-sky-700 disabled:bg-slate-200 disabled:text-slate-400 text-white text-sm flex items-center gap-1.5"
            style={{ fontWeight: 600 }}
          >
            <Lock className="w-4 h-4" /> Cập nhật mật khẩu
          </button>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-5">
        <div className="flex items-center gap-2 mb-1">
          <Smartphone className="w-4 h-4 text-emerald-600" />
          <h3 className="text-slate-900" style={{ fontSize: "15px", fontWeight: 600 }}>Xác thực 2 lớp (2FA)</h3>
        </div>
        <ToggleRow
          label={twoFA ? "Đang bật xác thực 2 lớp" : "Bật xác thực 2 lớp"}
          sub="Bảo vệ tài khoản bằng mã OTP gửi qua SMS mỗi khi đăng nhập từ thiết bị mới"
          on={twoFA}
          onChange={setTwoFA}
        />
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-5">
        <div className="flex items-center gap-2 mb-3">
          <Shield className="w-4 h-4 text-slate-500" />
          <h3 className="text-slate-900" style={{ fontSize: "15px", fontWeight: 600 }}>Phiên đăng nhập</h3>
        </div>
        <div className="space-y-2 text-sm">
          <SessionRow device="Chrome · macOS" location="TP.HCM, Việt Nam" current />
          <SessionRow device="Safari · iPhone 15" location="TP.HCM · 2 giờ trước" />
        </div>
      </div>
    </div>
  );
}

function PwField({ label, value, onChange, error }: { label: string; value: string; onChange: (v: string) => void; error?: string }) {
  return (
    <div>
      <label className="text-xs text-slate-500 uppercase tracking-wider" style={{ fontWeight: 600 }}>{label}</label>
      <input
        type="password"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`mt-1.5 w-full h-10 px-3 rounded-lg border text-sm focus:outline-none focus:ring-2 ${
          error ? "border-red-300 focus:border-red-400 focus:ring-red-100" : "border-slate-200 focus:border-sky-400 focus:ring-sky-100"
        }`}
      />
      {error && <div className="text-xs text-red-600 mt-1">{error}</div>}
    </div>
  );
}

function SessionRow({ device, location, current }: { device: string; location: string; current?: boolean }) {
  return (
    <div className="flex items-center justify-between rounded-lg border border-slate-100 px-3 py-2">
      <div>
        <div className="text-sm text-slate-900" style={{ fontWeight: 500 }}>{device}</div>
        <div className="text-xs text-slate-500">{location}</div>
      </div>
      {current ? (
        <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200" style={{ fontWeight: 500 }}>
          Đang dùng
        </span>
      ) : (
        <button className="text-xs text-red-600 hover:text-red-700 hover:underline">Đăng xuất</button>
      )}
    </div>
  );
}
