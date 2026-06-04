import { useState } from "react";
import {
  ClipboardCheck, Activity, MessageSquare, Check, Sparkles, User, Bot,
} from "lucide-react";
import { preScreenings, updateVitals, type Vitals, type PreScreening } from "../data/preScreening";

const today = [
  { mrn: "BA-2026-0142", patient: "Trần Thị Hoa",   time: "08:30", doctor: "BS. Nguyễn Việt Anh", chatDone: true,  vitalsDone: true,  status: "Đang khám" },
  { mrn: "BA-2026-0143", patient: "Lê Quốc Bảo",    time: "09:00", doctor: "BS. Nguyễn Việt Anh", chatDone: true,  vitalsDone: false, status: "Chờ đo sinh hiệu" },
  { mrn: "BA-2026-0144", patient: "Phạm Minh Tú",   time: "09:30", doctor: "BS. Nguyễn Việt Anh", chatDone: false, vitalsDone: false, status: "Chờ tiền khám" },
  { mrn: "BA-2026-0139", patient: "Mai Khánh Linh", time: "10:00", doctor: "BS. Nguyễn Việt Anh", chatDone: true,  vitalsDone: false, status: "Chờ đo sinh hiệu" },
  { mrn: "BA-2026-0138", patient: "Hoàng Anh Đức",  time: "10:30", doctor: "BS. Nguyễn Việt Anh", chatDone: false, vitalsDone: false, status: "Chờ tiền khám" },
];

export function Intake() {
  const [selected, setSelected] = useState<string>("BA-2026-0142");
  const [toast, setToast] = useState<string>("");

  const session: PreScreening | undefined = preScreenings[selected];
  const [form, setForm] = useState<Vitals>(session?.vitals ?? {});

  const onSelect = (mrn: string) => {
    setSelected(mrn);
    setForm(preScreenings[mrn]?.vitals ?? {});
  };

  const onSave = () => {
    updateVitals(selected, { ...form, takenAt: form.takenAt || new Date().toTimeString().slice(0, 5), takenBy: form.takenBy || "ĐD. Lê Thị Mai" });
    setToast(`Đã lưu sinh hiệu cho ${session?.patient}`);
    setTimeout(() => setToast(""), 2400);
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-slate-900" style={{ fontSize: "28px", fontWeight: 700 }}>
          Tiếp nhận & Đo sinh hiệu
        </h2>
        <p className="text-slate-500 mt-1">
          Nhập sinh hiệu trước khi bệnh nhân vào phòng khám · Dữ liệu sẽ tự động đẩy vào hồ sơ bác sĩ
        </p>
      </div>

      <div className="grid lg:grid-cols-5 gap-6">
        {/* Queue */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 shadow-sm">
          <div className="px-5 py-4 border-b border-slate-100">
            <h3 className="text-slate-900" style={{ fontSize: "15px", fontWeight: 600 }}>
              Hàng chờ tiếp nhận hôm nay
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">{today.length} bệnh nhân</p>
          </div>
          <ul className="p-2 space-y-1">
            {today.map((t) => {
              const active = selected === t.mrn;
              return (
                <li key={t.mrn}>
                  <button
                    onClick={() => onSelect(t.mrn)}
                    className={`w-full text-left px-3 py-3 rounded-xl border transition-colors ${
                      active ? "bg-sky-50 border-sky-200" : "bg-white border-slate-100 hover:bg-slate-50"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="text-sky-600 w-12 text-center" style={{ fontWeight: 600 }}>{t.time}</div>
                      <div className="flex-1 min-w-0">
                        <div className="text-slate-900 text-sm truncate" style={{ fontWeight: 500 }}>{t.patient}</div>
                        <div className="text-xs text-slate-500 truncate">{t.mrn} · {t.doctor}</div>
                      </div>
                    </div>
                    <div className="mt-2 flex items-center gap-1.5 flex-wrap">
                      <Pill ok={t.chatDone} icon={<MessageSquare className="w-3 h-3" />} label="Chat AI" />
                      <Pill ok={t.vitalsDone} icon={<Activity className="w-3 h-3" />} label="Sinh hiệu" />
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        {/* Detail */}
        <div className="lg:col-span-3 space-y-4">
          {session ? (
            <>
              {/* AI summary preview */}
              <div className="rounded-2xl border border-violet-200 bg-gradient-to-br from-violet-50 to-white p-5 shadow-sm">
                <div className="flex items-center gap-2 text-violet-700">
                  <Sparkles className="w-4 h-4" />
                  <span style={{ fontWeight: 600 }}>Tóm tắt phiên chat tiền khám</span>
                  <span className="ml-auto text-xs text-slate-500">
                    {session.chatStartedAt}–{session.chatEndedAt}
                  </span>
                </div>
                <ul className="mt-3 space-y-1 text-sm text-slate-700">
                  {session.symptoms.map((s) => (
                    <li key={s} className="flex gap-2">
                      <span className="mt-1.5 w-1 h-1 rounded-full bg-violet-500 shrink-0" />
                      {s}
                    </li>
                  ))}
                </ul>
                <div className="mt-3 text-xs text-slate-600">
                  <span style={{ fontWeight: 600 }}>Tiền sử: </span>{session.history}
                </div>
                <details className="mt-3 group">
                  <summary className="text-xs text-violet-700 cursor-pointer hover:underline">
                    Xem nguyên văn hội thoại ({session.transcript.length} lượt)
                  </summary>
                  <div className="mt-3 max-h-60 overflow-y-auto space-y-2 pr-1">
                    {session.transcript.map((t, i) => (
                      <div key={i} className={`flex gap-2 ${t.role === "user" ? "flex-row-reverse" : ""}`}>
                        <div className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 ${
                          t.role === "bot" ? "bg-violet-100 text-violet-600" : "bg-slate-200 text-slate-600"
                        }`}>
                          {t.role === "bot" ? <Bot className="w-3 h-3" /> : <User className="w-3 h-3" />}
                        </div>
                        <div className={`max-w-[80%] px-3 py-1.5 rounded-xl text-xs ${
                          t.role === "bot" ? "bg-white border border-slate-100 text-slate-700" : "bg-sky-500 text-white"
                        }`}>
                          <div className="text-[10px] opacity-60 mb-0.5">{t.time}</div>
                          {t.text}
                        </div>
                      </div>
                    ))}
                  </div>
                </details>
              </div>

              {/* Vitals form */}
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm">
                <div className="px-5 py-4 border-b border-slate-100 flex items-center gap-2">
                  <Activity className="w-4 h-4 text-sky-600" />
                  <h3 className="text-slate-900" style={{ fontSize: "15px", fontWeight: 600 }}>
                    Sinh hiệu đo tại quầy
                  </h3>
                  <span className="ml-auto text-xs text-slate-500">
                    {session.patient} · {session.mrn}
                  </span>
                </div>
                <div className="p-5 grid grid-cols-2 sm:grid-cols-3 gap-4">
                  <VField label="Huyết áp"      value={form.bp || ""}     onChange={(v) => setForm({ ...form, bp: v })}     placeholder="118/76 mmHg" />
                  <VField label="Nhịp tim"      value={form.hr || ""}     onChange={(v) => setForm({ ...form, hr: v })}     placeholder="82 bpm" />
                  <VField label="SpO₂"          value={form.spo2 || ""}   onChange={(v) => setForm({ ...form, spo2: v })}   placeholder="98%" />
                  <VField label="Nhiệt độ"      value={form.temp || ""}   onChange={(v) => setForm({ ...form, temp: v })}   placeholder="37.8°C" />
                  <VField label="Cân nặng"      value={form.weight || ""} onChange={(v) => setForm({ ...form, weight: v })} placeholder="54 kg" />
                  <VField label="Người đo"      value={form.takenBy || ""} onChange={(v) => setForm({ ...form, takenBy: v })} placeholder="ĐD. Lê Thị Mai" />
                </div>
                <div className="px-5 py-3 border-t border-slate-100 bg-slate-50/40 rounded-b-2xl flex items-center justify-end gap-2">
                  <button
                    onClick={onSave}
                    className="px-4 h-10 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm flex items-center gap-1.5 shadow-sm"
                    style={{ fontWeight: 600 }}
                  >
                    <Check className="w-4 h-4" /> Lưu & gửi tới bác sĩ
                  </button>
                </div>
              </div>
            </>
          ) : (
            <div className="bg-white rounded-2xl border border-dashed border-slate-200 p-10 text-center text-slate-500 text-sm flex flex-col items-center gap-3">
              <ClipboardCheck className="w-8 h-8 text-slate-300" />
              Chọn một bệnh nhân từ hàng chờ để bắt đầu tiếp nhận
            </div>
          )}
        </div>
      </div>

      {toast && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-xl bg-emerald-600 text-white text-sm shadow-lg flex items-center gap-2">
          <Check className="w-4 h-4" /> {toast}
        </div>
      )}
    </div>
  );
}

function Pill({ ok, icon, label }: { ok: boolean; icon: React.ReactNode; label: string }) {
  return (
    <span className={`inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-full border ${
      ok ? "bg-emerald-50 text-emerald-700 border-emerald-200" : "bg-slate-50 text-slate-500 border-slate-200"
    }`}>
      {icon}
      {label}
      {ok && <Check className="w-3 h-3" />}
    </span>
  );
}

function VField({ label, value, onChange, placeholder }: { label: string; value: string; onChange: (v: string) => void; placeholder?: string }) {
  return (
    <div>
      <label className="text-xs text-slate-500 uppercase tracking-wider" style={{ fontWeight: 600 }}>{label}</label>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="mt-1.5 w-full h-10 px-3 rounded-lg border border-slate-200 text-sm focus:border-sky-400 focus:outline-none focus:ring-2 focus:ring-sky-100"
      />
    </div>
  );
}
