import { useState, useRef, useEffect } from "react";
import {
  Sparkles, Check, Pencil, Search, Plus, Trash2, Printer, Save, FileText,
  Stethoscope, History, Pill, ChevronDown, AlertCircle, MessageSquare, Activity, X, Bot, User,
  IdCard, ChevronsUpDown, Phone, Calendar,
} from "lucide-react";
import { getPreScreening } from "../data/preScreening";
import { patients } from "./DoctorPatients";

type Med = { id: string; name: string; dose: string; usage: string; days: string };

const DEFAULT_MRN = "BA-2026-0142";

function buildContext(mrn: string) {
  const s = getPreScreening(mrn);
  if (s) {
    const vitalsLine = [
      s.vitals.bp && `HA ${s.vitals.bp}`,
      s.vitals.hr && `Nhịp tim ${s.vitals.hr}`,
      s.vitals.spo2 && `SpO₂ ${s.vitals.spo2}`,
      s.vitals.temp && `Nhiệt độ ${s.vitals.temp}`,
    ].filter(Boolean).join(" · ");
    return {
      session: s,
      aiSummary: {
        patient: s.patient,
        age: s.age,
        gender: s.gender,
        mrn: s.mrn,
        symptoms: s.symptoms,
        history: s.history,
        vitals: vitalsLine,
        primaryDx: s.primaryDx,
        suggestion: s.suggestion,
        advice: s.advice,
      },
    };
  }
  const p = patients.find((x) => x.mrn === mrn);
  return {
    session: null as ReturnType<typeof getPreScreening>,
    aiSummary: {
      patient: p?.name ?? "Bệnh nhân",
      age: p?.age ?? 0,
      gender: (p?.gender ?? "Nam") as "Nam" | "Nữ",
      mrn,
      symptoms: [] as string[],
      history: "Chưa có dữ liệu tiền sử từ chatbot.",
      vitals: "Chưa có sinh hiệu.",
      primaryDx: "",
      suggestion: "Chưa có gợi ý AI cho phiên này.",
      advice: "",
    },
  };
}

const patientHistory: { date: string; doctor: string; diagnosis: string; meds: string }[] = [
  { date: "12/02/2026", doctor: "BS. Nguyễn Việt Anh", diagnosis: "Viêm mũi dị ứng",     meds: "Loratadin 10mg × 7 ngày" },
  { date: "05/11/2025", doctor: "BS. Trần Minh Hải",   diagnosis: "Cảm cúm thông thường", meds: "Paracetamol, Vitamin C" },
  { date: "20/06/2025", doctor: "BS. Nguyễn Việt Anh", diagnosis: "Khám sức khỏe định kỳ", meds: "Không kê đơn" },
  { date: "14/01/2025", doctor: "BS. Phạm Thu Hằng",   diagnosis: "Đau dạ dày",            meds: "Omeprazol 20mg × 14 ngày" },
];

const icd10Suggestions = [
  { code: "J02.9", label: "Viêm họng cấp, không đặc hiệu" },
  { code: "J00",   label: "Viêm mũi họng cấp (cảm thường)" },
  { code: "J06.9", label: "Nhiễm trùng đường hô hấp trên cấp" },
  { code: "J03.9", label: "Viêm amidan cấp, không đặc hiệu" },
  { code: "R50.9", label: "Sốt, không đặc hiệu" },
];

const medSuggestions = [
  "Paracetamol 500mg", "Amoxicillin 500mg", "Ibuprofen 400mg",
  "Loratadin 10mg", "Vitamin C 1000mg", "Cefuroxim 500mg", "Bromhexin 8mg",
];

export function DoctorRecords({ initialMrn }: { initialMrn?: string } = {}) {
  const [currentMrn, setCurrentMrn] = useState<string>(initialMrn || DEFAULT_MRN);
  const ctx = buildContext(currentMrn);
  const session = ctx.session;
  const aiSummary = ctx.aiSummary;
  const [accepted, setAccepted] = useState(false);
  const [editing, setEditing] = useState(false);
  const [summary, setSummary] = useState(aiSummary);

  useEffect(() => {
    if (initialMrn && initialMrn !== currentMrn) {
      setCurrentMrn(initialMrn);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialMrn]);

  useEffect(() => {
    setSummary(buildContext(currentMrn).aiSummary);
    setAccepted(false);
    setPrimaryDx("");
    setIcdCode("");
    setNotes("");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentMrn]);
  const [primaryDx, setPrimaryDx] = useState("");
  const [icdCode, setIcdCode] = useState("");
  const [notes, setNotes] = useState("");
  const [icdOpen, setIcdOpen] = useState(false);
  const [transcriptOpen, setTranscriptOpen] = useState(false);

  const rightColRef = useRef<HTMLDivElement>(null);

  const [meds, setMeds] = useState<Med[]>([
    { id: "1", name: "Paracetamol 500mg", dose: "1 viên", usage: "Uống khi sốt > 38.5°C, cách 6 giờ", days: "3" },
  ]);
  const [search, setSearch] = useState("");
  const [pickerOpen, setPickerOpen] = useState(false);
  const [pickerQuery, setPickerQuery] = useState("");
  const pickerRef = useRef<HTMLDivElement>(null);
  const currentPatient = patients.find((p) => p.mrn === aiSummary.mrn);
  const initials = (n: string) => n.split(" ").slice(-2).map((s) => s[0]).join("").toUpperCase();
  const filteredPatients = patients.filter((p) =>
    !pickerQuery || p.name.toLowerCase().includes(pickerQuery.toLowerCase()) || p.mrn.includes(pickerQuery)
  );

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (pickerRef.current && !pickerRef.current.contains(e.target as Node)) setPickerOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  const acceptAI = () => {
    setAccepted(true);
    setPrimaryDx(summary.primaryDx.replace(/\s*\([^)]*\)\s*$/, ""));
    const match = summary.primaryDx.match(/\(([^)]+)\)/);
    if (match) setIcdCode(match[1]);
    setNotes((prev) => prev || summary.advice);
    rightColRef.current?.scrollTo({ top: 0, behavior: "smooth" });
  };

  const pickIcd = (code: string, label: string) => {
    setIcdCode(code);
    setPrimaryDx(label);
    setIcdOpen(false);
  };

  const addMed = (name = "") => {
    setMeds((m) => [...m, { id: crypto.randomUUID(), name, dose: "", usage: "", days: "" }]);
    setSearch("");
  };
  const updateMed = (id: string, patch: Partial<Med>) =>
    setMeds((m) => m.map((x) => (x.id === id ? { ...x, ...patch } : x)));
  const removeMed = (id: string) => setMeds((m) => m.filter((x) => x.id !== id));

  const filteredMeds = search
    ? medSuggestions.filter((s) => s.toLowerCase().includes(search.toLowerCase()))
    : [];

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div>
        <h2 className="text-slate-900" style={{ fontSize: "28px", fontWeight: 700 }}>
          Hồ sơ bệnh án & Kê đơn
        </h2>
        <p className="text-slate-500 mt-1">Đang lập hồ sơ cho phiên khám hôm nay</p>
      </div>

      {/* Patient identity bar */}
      <div className="rounded-2xl border-2 border-sky-200 bg-gradient-to-r from-sky-50 via-white to-white p-4 shadow-sm flex items-center gap-4 flex-wrap">
        <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-sky-500 to-emerald-500 text-white flex items-center justify-center shrink-0" style={{ fontSize: "18px", fontWeight: 700 }}>
          {initials(aiSummary.patient)}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-[11px] uppercase tracking-wider text-sky-700 px-2 py-0.5 rounded-full bg-sky-100" style={{ fontWeight: 600 }}>
              Bệnh nhân đang khám
            </span>
            {currentPatient?.ai.kind === "warning" && (
              <span className="inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-full bg-red-50 text-red-700 border border-red-200" style={{ fontWeight: 600 }}>
                <AlertCircle className="w-3 h-3" /> Ưu tiên
              </span>
            )}
          </div>
          <div className="mt-1 flex items-baseline gap-2 flex-wrap">
            <div className="text-slate-900" style={{ fontSize: "20px", fontWeight: 700 }}>{aiSummary.patient}</div>
            <span className="text-sm text-slate-500">{aiSummary.age} tuổi · {aiSummary.gender}</span>
          </div>
          <div className="mt-1 flex items-center gap-3 text-xs text-slate-500 flex-wrap">
            <span className="inline-flex items-center gap-1"><IdCard className="w-3.5 h-3.5" /> <span className="font-mono">{aiSummary.mrn}</span></span>
            {currentPatient?.last && (
              <span className="inline-flex items-center gap-1"><Calendar className="w-3.5 h-3.5" /> Khám gần nhất: {currentPatient.last}</span>
            )}
            <span className="inline-flex items-center gap-1"><Phone className="w-3.5 h-3.5" /> 0912 345 678</span>
            {currentPatient?.chronic?.length ? (
              <span className="flex items-center gap-1 flex-wrap">
                {currentPatient.chronic.map((c) => (
                  <span key={c} className="px-1.5 py-0.5 rounded-md bg-amber-50 text-amber-700 border border-amber-200 text-[11px]" style={{ fontWeight: 500 }}>{c}</span>
                ))}
              </span>
            ) : null}
          </div>
        </div>
        <div className="relative" ref={pickerRef}>
          <button
            onClick={() => setPickerOpen((v) => !v)}
            className="px-3 h-10 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-sm text-slate-700 flex items-center gap-2"
            style={{ fontWeight: 500 }}
          >
            <ChevronsUpDown className="w-4 h-4 text-slate-400" /> Đổi bệnh nhân
          </button>
          {pickerOpen && (
            <div className="absolute right-0 mt-2 w-80 rounded-2xl border border-slate-200 bg-white shadow-lg z-30 overflow-hidden">
              <div className="px-3 py-2 border-b border-slate-100">
                <div className="relative">
                  <Search className="w-4 h-4 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                  <input
                    autoFocus
                    value={pickerQuery}
                    onChange={(e) => setPickerQuery(e.target.value)}
                    placeholder="Tìm theo tên hoặc mã BA..."
                    className="w-full h-9 pl-8 pr-2 rounded-lg border border-slate-200 text-sm focus:border-sky-400 focus:outline-none focus:ring-2 focus:ring-sky-100"
                  />
                </div>
              </div>
              <ul className="max-h-72 overflow-y-auto">
                {filteredPatients.map((p) => {
                  const isCurrent = p.mrn === aiSummary.mrn;
                  return (
                    <li key={p.mrn}>
                      <button
                        onClick={() => { setPickerOpen(false); if (!isCurrent) setCurrentMrn(p.mrn); }}
                        className={`w-full text-left px-3 py-2.5 flex items-center gap-2.5 border-b border-slate-50 hover:bg-sky-50/50 ${isCurrent ? "bg-sky-50/60" : ""}`}
                      >
                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-sky-400 to-emerald-400 text-white flex items-center justify-center text-[10px] shrink-0" style={{ fontWeight: 600 }}>
                          {initials(p.name)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="text-sm text-slate-900 truncate" style={{ fontWeight: 500 }}>{p.name}</div>
                          <div className="text-[11px] text-slate-500 font-mono truncate">{p.mrn} · {p.age} tuổi</div>
                        </div>
                        {isCurrent && <Check className="w-4 h-4 text-sky-600 shrink-0" />}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </div>
      </div>

      {/* Top row: AI summary + Patient history side by side */}
      <div className="grid lg:grid-cols-2 gap-6">
          {/* AI Summary */}
          <div className="rounded-2xl border border-violet-200 bg-gradient-to-br from-violet-50 to-white p-5 shadow-sm">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-violet-100 text-violet-600 flex items-center justify-center shrink-0">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-slate-900" style={{ fontWeight: 600 }}>
                    Tóm tắt rà soát từ Chatbot AI
                  </div>
                  <div className="text-xs text-slate-500 mt-0.5 flex items-center gap-2 flex-wrap">
                    {session ? (
                      <>
                        <span>Phiên chat AI {session.chatStartedAt}–{session.chatEndedAt}</span>
                        <span>·</span>
                        <button
                          onClick={() => setTranscriptOpen(true)}
                          className="inline-flex items-center gap-1 text-violet-600 hover:text-violet-700 hover:underline"
                        >
                          <MessageSquare className="w-3 h-3" /> Xem nguyên văn ({session.transcript.length} lượt)
                        </button>
                      </>
                    ) : (
                      <span>Chưa có phiên chatbot AI cho bệnh nhân này.</span>
                    )}
                  </div>
                </div>
              </div>
              {accepted && (
                <span className="inline-flex items-center gap-1 text-xs px-2 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 shrink-0">
                  <Check className="w-3.5 h-3.5" /> Đã nhập
                </span>
              )}
            </div>

            <div className="mt-4 space-y-3 text-sm">
              <Field label="Triệu chứng chính">
                {editing ? (
                  <textarea
                    value={summary.symptoms.join("\n")}
                    onChange={(e) => setSummary({ ...summary, symptoms: e.target.value.split("\n") })}
                    rows={3}
                    className="w-full px-2 py-1.5 rounded-md border border-violet-200 bg-white focus:border-violet-400 focus:outline-none focus:ring-2 focus:ring-violet-100 text-sm"
                  />
                ) : (
                  <ul className="space-y-1 text-slate-700">
                    {summary.symptoms.map((s) => (
                      <li key={s} className="flex gap-2">
                        <span className="mt-1.5 w-1 h-1 rounded-full bg-violet-500 shrink-0" />
                        {s}
                      </li>
                    ))}
                  </ul>
                )}
              </Field>
              <Field label="Tiền sử">
                {editing ? (
                  <input
                    value={summary.history}
                    onChange={(e) => setSummary({ ...summary, history: e.target.value })}
                    className="w-full h-9 px-2 rounded-md border border-violet-200 bg-white focus:border-violet-400 focus:outline-none focus:ring-2 focus:ring-violet-100 text-sm"
                  />
                ) : summary.history}
              </Field>
              <Field label="Sinh hiệu">
                {editing ? (
                  <input
                    value={summary.vitals}
                    onChange={(e) => setSummary({ ...summary, vitals: e.target.value })}
                    className="w-full h-9 px-2 rounded-md border border-violet-200 bg-white focus:border-violet-400 focus:outline-none focus:ring-2 focus:ring-violet-100 text-sm"
                  />
                ) : (
                  <div>
                    <div>{summary.vitals}</div>
                    {session && (
                      <div className="text-xs text-slate-500 mt-1 flex items-center gap-1">
                        <Activity className="w-3 h-3" />
                        Đo lúc {session.vitals.takenAt} bởi {session.vitals.takenBy}
                      </div>
                    )}
                  </div>
                )}
              </Field>
              <Field label="Gợi ý của AI">
                {editing ? (
                  <textarea
                    value={summary.suggestion}
                    onChange={(e) => setSummary({ ...summary, suggestion: e.target.value })}
                    rows={2}
                    className="w-full px-2 py-1.5 rounded-md border border-violet-200 bg-white focus:border-violet-400 focus:outline-none focus:ring-2 focus:ring-violet-100 text-sm"
                  />
                ) : (
                  <span className="text-slate-800">{summary.suggestion}</span>
                )}
              </Field>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-2 pt-3 border-t border-violet-100">
              <button
                onClick={acceptAI}
                disabled={accepted}
                className="px-3 py-2 rounded-lg bg-violet-600 hover:bg-violet-700 disabled:bg-violet-300 text-white text-sm flex items-center gap-1.5 transition-colors"
                style={{ fontWeight: 600 }}
              >
                <Check className="w-4 h-4" />
                {accepted ? "Đã chấp nhận" : "Chấp nhận"}
                {!accepted && <span className="text-violet-200 text-xs">→ tự điền form</span>}
              </button>
              <button
                onClick={() => setEditing((v) => !v)}
                className={`px-3 py-2 rounded-lg border text-sm flex items-center gap-1.5 transition-colors ${
                  editing
                    ? "border-violet-300 bg-violet-100 text-violet-700"
                    : "border-slate-200 hover:bg-white text-slate-700"
                }`}
              >
                {editing ? <><Check className="w-4 h-4" /> Xong</> : <><Pencil className="w-4 h-4" /> Chỉnh sửa</>}
              </button>
            </div>
          </div>

          {/* Patient History */}
          <div className="rounded-2xl border border-slate-200 bg-white shadow-sm self-start">
            <div className="px-5 py-4 border-b border-slate-100 flex items-center gap-2">
              <History className="w-4 h-4 text-sky-600" />
              <h3 className="text-slate-900" style={{ fontSize: "15px", fontWeight: 600 }}>
                Lịch sử khám bệnh
              </h3>
              <span className="ml-auto text-xs text-slate-400">{patientHistory.length} lượt</span>
            </div>
            <ol className="relative px-5 py-4 space-y-4">
              <span className="absolute left-[26px] top-4 bottom-4 w-px bg-slate-200" aria-hidden />
              {patientHistory.map((h, i) => (
                <li key={i} className="relative pl-7">
                  <span className="absolute left-0 top-1 w-3 h-3 rounded-full bg-white border-2 border-sky-400" />
                  <div className="text-xs text-slate-400">{h.date} · {h.doctor}</div>
                  <div className="text-slate-900 text-sm mt-0.5" style={{ fontWeight: 600 }}>
                    {h.diagnosis}
                  </div>
                  <div className="text-xs text-slate-600 mt-1 flex items-start gap-1.5">
                    <Pill className="w-3 h-3 mt-0.5 text-slate-400 shrink-0" />
                    <span>{h.meds}</span>
                  </div>
                </li>
              ))}
            </ol>
          </div>
      </div>

      {/* Bottom: Diagnosis + Prescription full width */}
      <div ref={rightColRef} className="space-y-4">
          {/* Diagnosis Section */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm">
            <div className="px-5 py-4 border-b border-slate-100 flex items-center gap-2">
              <Stethoscope className="w-4 h-4 text-sky-600" />
              <h3 className="text-slate-900" style={{ fontSize: "16px", fontWeight: 600 }}>
                Chẩn đoán & Ghi chú
              </h3>
              {accepted && (
                <span className="ml-auto inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full bg-violet-50 text-violet-700 border border-violet-200">
                  <Sparkles className="w-3 h-3" /> Đã điền từ AI
                </span>
              )}
            </div>

            <div className="p-5 space-y-4">
              {/* Primary Dx with ICD-10 lookup */}
              <div>
                <label className="text-xs text-slate-500 uppercase tracking-wider" style={{ fontWeight: 600 }}>
                  Chẩn đoán chính
                </label>
                <div className="mt-1.5 grid grid-cols-12 gap-2">
                  <div className="col-span-3 relative">
                    <input
                      value={icdCode}
                      onChange={(e) => setIcdCode(e.target.value.toUpperCase())}
                      placeholder="ICD-10"
                      className="w-full h-10 px-3 rounded-lg border border-slate-200 text-sm font-mono focus:border-sky-400 focus:outline-none focus:ring-2 focus:ring-sky-100"
                    />
                  </div>
                  <div className="col-span-9 relative">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      value={primaryDx}
                      onChange={(e) => { setPrimaryDx(e.target.value); setIcdOpen(true); }}
                      onFocus={() => setIcdOpen(true)}
                      placeholder="Tra cứu chẩn đoán theo ICD-10..."
                      className="w-full h-10 pl-9 pr-9 rounded-lg border border-slate-200 text-sm focus:border-sky-400 focus:outline-none focus:ring-2 focus:ring-sky-100"
                    />
                    <button
                      onClick={() => setIcdOpen((v) => !v)}
                      className="absolute right-2 top-1/2 -translate-y-1/2 w-7 h-7 rounded-md hover:bg-slate-100 text-slate-400 flex items-center justify-center"
                      aria-label="Mở danh sách ICD-10"
                    >
                      <ChevronDown className={`w-4 h-4 transition-transform ${icdOpen ? "rotate-180" : ""}`} />
                    </button>
                    {icdOpen && (
                      <div className="absolute z-20 mt-1 w-full bg-white border border-slate-200 rounded-xl shadow-lg overflow-hidden">
                        {icd10Suggestions
                          .filter((s) => !primaryDx || s.label.toLowerCase().includes(primaryDx.toLowerCase()) || s.code.includes(primaryDx.toUpperCase()))
                          .map((s) => (
                            <button
                              key={s.code}
                              onClick={() => pickIcd(s.code, s.label)}
                              className="w-full text-left px-3 py-2 text-sm hover:bg-sky-50 flex items-center gap-3"
                            >
                              <span className="font-mono text-xs text-sky-600 w-14 shrink-0">{s.code}</span>
                              <span className="text-slate-700">{s.label}</span>
                            </button>
                          ))}
                      </div>
                    )}
                  </div>
                </div>
                <p className="text-xs text-slate-400 mt-1.5 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" /> Mã ICD-10 sẽ tự động đính kèm vào hồ sơ in
                </p>
              </div>

              {/* Notes */}
              <div>
                <label className="text-xs text-slate-500 uppercase tracking-wider" style={{ fontWeight: 600 }}>
                  Lời dặn / Ghi chú thêm
                </label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={4}
                  className="mt-1.5 w-full px-3 py-2 rounded-lg border border-slate-200 focus:border-sky-400 focus:outline-none focus:ring-2 focus:ring-sky-100 text-sm resize-y"
                  placeholder="Hướng điều trị, dặn dò, hẹn tái khám..."
                />
              </div>
            </div>
          </div>

          {/* Prescription Section */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm">
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between flex-wrap gap-3">
              <div className="flex items-center gap-2">
                <Pill className="w-4 h-4 text-sky-600" />
                <h3 className="text-slate-900" style={{ fontSize: "16px", fontWeight: 600 }}>
                  Kê đơn thuốc
                </h3>
                <span className="text-xs text-slate-400">{meds.length} thuốc</span>
              </div>
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Autocomplete: nhập tên thuốc..."
                  className="pl-9 pr-3 h-9 rounded-lg border border-slate-200 text-sm w-64 focus:border-sky-400 focus:outline-none focus:ring-2 focus:ring-sky-100"
                />
                {filteredMeds.length > 0 && (
                  <div className="absolute z-20 mt-1 w-64 bg-white border border-slate-200 rounded-xl shadow-lg overflow-hidden">
                    {filteredMeds.map((s) => (
                      <button
                        key={s}
                        onClick={() => addMed(s)}
                        className="w-full text-left px-3 py-2 text-sm hover:bg-sky-50 text-slate-700 flex items-center gap-2"
                      >
                        <Pill className="w-3.5 h-3.5 text-slate-400" /> {s}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Compact table */}
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-slate-500 text-xs uppercase tracking-wider bg-slate-50/60">
                    <th className="px-4 py-2" style={{ fontWeight: 600 }}>Tên thuốc</th>
                    <th className="px-3 py-2" style={{ fontWeight: 600 }}>Liều</th>
                    <th className="px-3 py-2" style={{ fontWeight: 600 }}>Cách dùng</th>
                    <th className="px-3 py-2" style={{ fontWeight: 600 }}>Ngày</th>
                    <th className="px-3 py-2" />
                  </tr>
                </thead>
                <tbody>
                  {meds.map((m, i) => (
                    <tr key={m.id} className="border-t border-slate-100">
                      <td className="px-4 py-2 w-2/5">
                        <input
                          value={m.name}
                          onChange={(e) => updateMed(m.id, { name: e.target.value })}
                          className="w-full h-9 px-2 rounded-md border border-transparent hover:border-slate-200 focus:border-sky-400 focus:outline-none focus:ring-2 focus:ring-sky-100 text-sm"
                          placeholder={`Thuốc #${i + 1}`}
                        />
                      </td>
                      <td className="px-3 py-2 w-20">
                        <input
                          value={m.dose}
                          onChange={(e) => updateMed(m.id, { dose: e.target.value })}
                          className="w-full h-9 px-2 rounded-md border border-transparent hover:border-slate-200 focus:border-sky-400 focus:outline-none focus:ring-2 focus:ring-sky-100 text-sm"
                          placeholder="1 viên"
                        />
                      </td>
                      <td className="px-3 py-2">
                        <input
                          value={m.usage}
                          onChange={(e) => updateMed(m.id, { usage: e.target.value })}
                          className="w-full h-9 px-2 rounded-md border border-transparent hover:border-slate-200 focus:border-sky-400 focus:outline-none focus:ring-2 focus:ring-sky-100 text-sm"
                          placeholder="Sau ăn, sáng - tối"
                        />
                      </td>
                      <td className="px-3 py-2 w-16">
                        <input
                          value={m.days}
                          onChange={(e) => updateMed(m.id, { days: e.target.value })}
                          className="w-full h-9 px-2 rounded-md border border-transparent hover:border-slate-200 focus:border-sky-400 focus:outline-none focus:ring-2 focus:ring-sky-100 text-sm text-center"
                          placeholder="5"
                        />
                      </td>
                      <td className="px-3 py-2 w-10">
                        <button
                          onClick={() => removeMed(m.id)}
                          className="w-8 h-8 rounded-md text-slate-400 hover:bg-red-50 hover:text-red-600 flex items-center justify-center"
                          aria-label="Xóa thuốc"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="px-4 py-3 border-t border-slate-100">
              <button
                onClick={() => addMed()}
                className="w-full py-2 rounded-lg border border-dashed border-slate-300 text-slate-500 hover:bg-slate-50 hover:text-slate-700 text-sm flex items-center justify-center gap-2"
              >
                <Plus className="w-4 h-4" /> Thêm thuốc
              </button>
            </div>

            {/* Sticky-ish action bar */}
            <div className="px-5 py-3 border-t border-slate-100 bg-slate-50/40 flex items-center justify-between rounded-b-2xl flex-wrap gap-2">
              <div className="text-xs text-slate-500 flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5" /> Tự lưu nháp mỗi 30 giây
              </div>
              <div className="flex items-center gap-2">
                <button className="px-4 h-10 rounded-xl border border-slate-200 hover:bg-white text-slate-700 text-sm flex items-center gap-1.5">
                  <Save className="w-4 h-4" /> Lưu nháp
                </button>
                <button className="px-4 h-10 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm flex items-center gap-1.5 shadow-sm" style={{ fontWeight: 600 }}>
                  <Printer className="w-4 h-4" /> Kê đơn & In
                </button>
              </div>
            </div>
          </div>
      </div>

      {transcriptOpen && session && (
        <div
          onClick={() => setTranscriptOpen(false)}
          className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl shadow-xl border border-slate-200 max-w-2xl w-full max-h-[80vh] flex flex-col"
          >
            <div className="px-5 py-4 border-b border-slate-100 flex items-center gap-2">
              <div className="w-9 h-9 rounded-xl bg-violet-100 text-violet-600 flex items-center justify-center">
                <MessageSquare className="w-4 h-4" />
              </div>
              <div className="flex-1">
                <div className="text-slate-900" style={{ fontWeight: 600 }}>Phiên chat tiền khám</div>
                <div className="text-xs text-slate-500">
                  {session.patient} · {session.chatStartedAt}–{session.chatEndedAt} · {session.transcript.length} lượt
                </div>
              </div>
              <button
                onClick={() => setTranscriptOpen(false)}
                className="w-8 h-8 rounded-lg hover:bg-slate-100 text-slate-500 flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-5 space-y-3 bg-slate-50/40">
              {session.transcript.map((t, i) => (
                <div key={i} className={`flex gap-2 ${t.role === "user" ? "flex-row-reverse" : ""}`}>
                  <div className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 ${
                    t.role === "bot" ? "bg-violet-100 text-violet-600" : "bg-slate-200 text-slate-600"
                  }`}>
                    {t.role === "bot" ? <Bot className="w-3.5 h-3.5" /> : <User className="w-3.5 h-3.5" />}
                  </div>
                  <div className={`max-w-[78%] px-3 py-2 rounded-2xl text-sm ${
                    t.role === "bot"
                      ? "bg-white border border-slate-100 text-slate-800 rounded-tl-sm"
                      : "bg-sky-500 text-white rounded-tr-sm"
                  }`}>
                    <div className={`text-[10px] mb-0.5 ${t.role === "bot" ? "text-slate-400" : "text-white/70"}`}>{t.time}</div>
                    {t.text}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="text-xs text-slate-500 uppercase tracking-wider mb-1" style={{ fontWeight: 600 }}>
        {label}
      </div>
      <div className="text-slate-700">{children}</div>
    </div>
  );
}
