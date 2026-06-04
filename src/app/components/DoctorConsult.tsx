import { useMemo, useState } from "react";
import {
  Plus, Search, FileHeart, Clock, CheckCircle2, AlertTriangle, X, Sparkles,
  Stethoscope, User, Send, ChevronRight,
} from "lucide-react";

type Status = "pending" | "in-progress" | "done";
type Priority = "urgent" | "high" | "normal";

type Request = {
  id: string;
  patient: string;
  age: number;
  specialty: string;
  expert?: string;
  summary: string;
  aiSummary?: string;
  priority: Priority;
  status: Status;
  sentAt: string;
  reply?: string;
};

const initial: Request[] = [
  {
    id: "RP-128",
    patient: "Đỗ Thu Hằng", age: 60, specialty: "Tim mạch",
    expert: "BS. Lê Minh Hoàng",
    summary: "BN nữ 60t, THA + ĐTĐ, HbA1c 9.2%, ECG có ST chênh nhẹ V2-V3. Xin đồng nghiệp chuyên khoa xem giúp.",
    aiSummary: "Nguy cơ tim mạch cao, cần đánh giá thêm troponin, siêu âm tim.",
    priority: "urgent", status: "in-progress", sentAt: "Hôm nay · 08:20",
  },
  {
    id: "RP-127",
    patient: "Hoàng Anh Đức", age: 58, specialty: "Nội tiết",
    expert: "BS. Trần Thu Phương",
    summary: "ĐTĐ type 2, HbA1c 9.2%, đường huyết sáng 13.8. Xin tư vấn phác đồ điều chỉnh.",
    aiSummary: "Cần tăng metformin hoặc thêm SGLT2i.",
    priority: "high", status: "done", sentAt: "Hôm qua · 14:30",
    reply: "Tăng metformin lên 1000mg/ngày, thêm Empagliflozin 10mg/sáng. Tái khám 4 tuần.",
  },
  {
    id: "RP-126",
    patient: "Nguyễn Văn An", age: 45, specialty: "Nội tổng quát",
    summary: "Đau lưng kéo dài 1 tuần, không sốt, không chấn thương. Xin xác nhận hướng xử trí.",
    priority: "normal", status: "pending", sentAt: "Hôm qua · 10:15",
  },
];

const experts = [
  { id: "EX-01", name: "BS. Mai Hương",      specialty: "Nội tổng quát" },
  { id: "EX-02", name: "BS. Lê Minh Hoàng",  specialty: "Tim mạch" },
  { id: "EX-03", name: "BS. Trần Thu Phương", specialty: "Nội tiết" },
];

const SPECIALTIES = ["Nội tổng quát", "Tim mạch", "Nội tiết", "Tiêu hóa", "Hô hấp", "Thần kinh", "Da liễu"];

const statusTone: Record<Status, { bg: string; text: string; label: string; icon: any }> = {
  "pending":     { bg: "bg-amber-50 text-amber-700 border-amber-200",   text: "text-amber-700", label: "Chờ phản hồi",  icon: Clock },
  "in-progress": { bg: "bg-sky-50 text-sky-700 border-sky-200",         text: "text-sky-700",   label: "Đang xử lý",    icon: Sparkles },
  "done":        { bg: "bg-emerald-50 text-emerald-700 border-emerald-200", text: "text-emerald-700", label: "Hoàn tất",   icon: CheckCircle2 },
};

const priorityTone: Record<Priority, string> = {
  urgent: "bg-red-50 text-red-700 border-red-200",
  high:   "bg-amber-50 text-amber-700 border-amber-200",
  normal: "bg-slate-50 text-slate-600 border-slate-200",
};
const priorityLabel: Record<Priority, string> = { urgent: "Khẩn cấp", high: "Cao", normal: "Bình thường" };

type Tab = "all" | Status;

export function DoctorConsult({ go }: { go?: (k: string) => void }) {
  const [requests, setRequests] = useState<Request[]>(initial);
  const [tab, setTab] = useState<Tab>("all");
  const [query, setQuery] = useState("");
  const [createOpen, setCreateOpen] = useState(false);
  const [view, setView] = useState<Request | null>(null);
  void go;

  const counts = useMemo(() => ({
    all: requests.length,
    pending: requests.filter((r) => r.status === "pending").length,
    "in-progress": requests.filter((r) => r.status === "in-progress").length,
    done: requests.filter((r) => r.status === "done").length,
  }), [requests]);

  const filtered = useMemo(() => requests.filter((r) => {
    if (tab !== "all" && r.status !== tab) return false;
    if (query.trim()) {
      const q = query.toLowerCase();
      if (![r.patient, r.specialty, r.summary, r.id, r.expert].some((s) => s?.toLowerCase().includes(q))) return false;
    }
    return true;
  }), [requests, tab, query]);

  const create = (r: Omit<Request, "id" | "status" | "sentAt">) => {
    const id = `RP-${String(129 + requests.length).padStart(3, "0")}`;
    setRequests((p) => [{ ...r, id, status: "pending", sentAt: "Vừa xong" }, ...p]);
    setCreateOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-start flex-wrap gap-3">
        <div>
          <h2 className="text-slate-900" style={{ fontSize: "28px", fontWeight: 700 }}>Hội chẩn nội bộ</h2>
          <p className="text-slate-500 mt-1">Gửi ca khó kèm tóm tắt AI tới đồng nghiệp BS chuyên khoa</p>
        </div>
        <button onClick={() => setCreateOpen(true)} className="px-4 py-2.5 rounded-xl bg-violet-600 text-white text-sm inline-flex items-center gap-2 hover:bg-violet-700 shadow-sm">
          <Plus className="w-4 h-4" /> Tạo yêu cầu hội chẩn
        </button>
      </div>

      <div className="grid sm:grid-cols-3 gap-4">
        <StatCard label="Chờ phản hồi" value={counts.pending} tone="amber" Icon={Clock} />
        <StatCard label="Đang xử lý"   value={counts["in-progress"]} tone="sky" Icon={Sparkles} />
        <StatCard label="Hoàn tất"     value={counts.done} tone="emerald" Icon={CheckCircle2} />
      </div>

      <div className="rounded-2xl bg-white border border-slate-200 shadow-sm">
        <div className="px-4 py-3 border-b border-slate-100 flex items-center gap-3 flex-wrap">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Tìm theo BN, chuyên khoa, mã ca..."
              className="w-full pl-9 pr-3 h-10 rounded-xl border border-slate-200 text-sm focus:border-violet-400 focus:outline-none focus:ring-2 focus:ring-violet-100" />
          </div>
          <div className="flex items-center gap-1.5">
            {([
              { k: "all" as const,         label: "Tất cả",       c: counts.all },
              { k: "pending" as const,     label: "Chờ phản hồi", c: counts.pending },
              { k: "in-progress" as const, label: "Đang xử lý",   c: counts["in-progress"] },
              { k: "done" as const,        label: "Hoàn tất",     c: counts.done },
            ]).map((t) => (
              <button key={t.k} onClick={() => setTab(t.k)}
                className={`px-3 h-9 rounded-lg text-sm inline-flex items-center gap-1.5 transition-colors ${
                  tab === t.k ? "bg-violet-600 text-white" : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-50"
                }`} style={{ fontWeight: 500 }}>
                {t.label}
                <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${tab === t.k ? "bg-white/25 text-white" : "bg-slate-100 text-slate-500"}`} style={{ fontWeight: 600 }}>{t.c}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="divide-y divide-slate-100">
          {filtered.length === 0 && (
            <div className="py-12 text-center text-sm text-slate-400">
              <FileHeart className="w-8 h-8 text-slate-300 mx-auto mb-2" /> Không có yêu cầu nào phù hợp
            </div>
          )}
          {filtered.map((r) => {
            const st = statusTone[r.status];
            const StIcon = st.icon;
            return (
              <button key={r.id} onClick={() => setView(r)} className="w-full text-left p-4 hover:bg-slate-50 flex items-start gap-4 transition-colors">
                <span className="w-10 h-10 rounded-xl bg-violet-50 text-violet-600 inline-flex items-center justify-center shrink-0">
                  <FileHeart className="w-5 h-5" />
                </span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs text-slate-500 font-mono">{r.id}</span>
                    <span className={`text-[10px] px-1.5 py-0.5 rounded-full border ${priorityTone[r.priority]}`} style={{ fontWeight: 600 }}>
                      {priorityLabel[r.priority]}
                    </span>
                    <span className={`text-[10px] px-1.5 py-0.5 rounded-full border inline-flex items-center gap-1 ${st.bg}`} style={{ fontWeight: 600 }}>
                      <StIcon className="w-2.5 h-2.5" /> {st.label}
                    </span>
                  </div>
                  <div className="mt-1.5 text-slate-900" style={{ fontWeight: 600 }}>
                    {r.patient} · {r.age} tuổi <span className="text-slate-400" style={{ fontWeight: 400 }}>· {r.specialty}</span>
                  </div>
                  <div className="text-sm text-slate-600 mt-1 line-clamp-2">{r.summary}</div>
                  <div className="text-xs text-slate-400 mt-1.5">
                    {r.expert ? <>Gửi đến <span className="text-violet-700">{r.expert}</span> · </> : "Chưa phân công · "}
                    {r.sentAt}
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-300 shrink-0 mt-2" />
              </button>
            );
          })}
        </div>
      </div>

      {createOpen && <CreateModal onClose={() => setCreateOpen(false)} onCreate={create} />}
      {view && <ViewModal r={view} onClose={() => setView(null)} />}
    </div>
  );
}

function StatCard({ label, value, tone, Icon }: { label: string; value: number; tone: "amber" | "sky" | "emerald"; Icon: any }) {
  const cls = tone === "amber" ? "bg-amber-50 border-amber-100 text-amber-700"
            : tone === "sky"   ? "bg-sky-50 border-sky-100 text-sky-700"
                               : "bg-emerald-50 border-emerald-100 text-emerald-700";
  return (
    <div className={`p-5 rounded-2xl border shadow-sm ${cls}`}>
      <div className="flex items-center justify-between">
        <div className="text-xs">{label}</div>
        <Icon className="w-4 h-4 opacity-70" />
      </div>
      <div className="mt-2" style={{ fontSize: "26px", fontWeight: 700 }}>{value}</div>
    </div>
  );
}

function CreateModal({ onClose, onCreate }: { onClose: () => void; onCreate: (r: Omit<Request, "id" | "status" | "sentAt">) => void }) {
  const [patient, setPatient] = useState("");
  const [age, setAge] = useState(40);
  const [specialty, setSpecialty] = useState(SPECIALTIES[0]);
  const [expert, setExpert] = useState<string | undefined>(undefined);
  const [priority, setPriority] = useState<Priority>("normal");
  const [summary, setSummary] = useState("");
  const [useAI, setUseAI] = useState(true);

  const valid = patient.trim() && summary.trim();

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto scrollbar-soft" onClick={(e) => e.stopPropagation()}>
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between sticky top-0 bg-white">
          <div className="flex items-center gap-2">
            <span className="w-9 h-9 rounded-xl bg-violet-50 text-violet-600 inline-flex items-center justify-center"><FileHeart className="w-4 h-4" /></span>
            <div>
              <div className="text-slate-900" style={{ fontWeight: 700 }}>Tạo yêu cầu hội chẩn</div>
              <div className="text-xs text-slate-500">Gửi ca khó kèm tóm tắt AI tới đồng nghiệp BS chuyên khoa</div>
            </div>
          </div>
          <button onClick={onClose} className="w-9 h-9 rounded-lg hover:bg-slate-100 inline-flex items-center justify-center"><X className="w-4 h-4 text-slate-600" /></button>
        </div>

        <div className="p-5 space-y-4">
          <div className="grid sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <label className="text-xs text-slate-500 uppercase tracking-wider" style={{ fontWeight: 600 }}>Bệnh nhân *</label>
              <div className="mt-1.5 relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input value={patient} onChange={(e) => setPatient(e.target.value)} placeholder="VD: Nguyễn Văn A"
                  className="w-full pl-9 pr-3 h-10 rounded-lg border border-slate-200 text-sm focus:border-violet-400 focus:outline-none focus:ring-2 focus:ring-violet-100" />
              </div>
            </div>
            <div>
              <label className="text-xs text-slate-500 uppercase tracking-wider" style={{ fontWeight: 600 }}>Tuổi</label>
              <input type="number" value={age} onChange={(e) => setAge(Number(e.target.value) || 0)}
                className="mt-1.5 w-full px-3 h-10 rounded-lg border border-slate-200 text-sm focus:border-violet-400 focus:outline-none focus:ring-2 focus:ring-violet-100" />
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-slate-500 uppercase tracking-wider" style={{ fontWeight: 600 }}>Chuyên khoa</label>
              <select value={specialty} onChange={(e) => setSpecialty(e.target.value)}
                className="mt-1.5 w-full h-10 px-3 rounded-lg border border-slate-200 bg-white text-sm focus:border-violet-400 focus:outline-none">
                {SPECIALTIES.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs text-slate-500 uppercase tracking-wider" style={{ fontWeight: 600 }}>BS chuyên khoa (tuỳ chọn)</label>
              <select value={expert ?? ""} onChange={(e) => setExpert(e.target.value || undefined)}
                className="mt-1.5 w-full h-10 px-3 rounded-lg border border-slate-200 bg-white text-sm focus:border-violet-400 focus:outline-none">
                <option value="">— Để hệ thống tự phân —</option>
                {experts.map((e) => <option key={e.id} value={e.name}>{e.name} · {e.specialty}</option>)}
              </select>
            </div>
          </div>

          <div>
            <label className="text-xs text-slate-500 uppercase tracking-wider" style={{ fontWeight: 600 }}>Mức ưu tiên</label>
            <div className="mt-1.5 grid grid-cols-3 gap-2">
              {(["urgent", "high", "normal"] as Priority[]).map((p) => (
                <button key={p} onClick={() => setPriority(p)}
                  className={`h-10 rounded-lg border text-xs inline-flex items-center justify-center gap-1.5 transition-colors ${
                    priority === p ? "border-violet-500 bg-violet-50 text-violet-700" : "border-slate-200 text-slate-600 hover:bg-slate-50"
                  }`} style={{ fontWeight: 500 }}>
                  {p === "urgent" && <AlertTriangle className="w-3.5 h-3.5" />}
                  {priorityLabel[p]}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-xs text-slate-500 uppercase tracking-wider" style={{ fontWeight: 600 }}>Tóm tắt ca *</label>
            <textarea value={summary} onChange={(e) => setSummary(e.target.value)} rows={5}
              placeholder="Mô tả lâm sàng, kết quả XN, câu hỏi cần đồng nghiệp tư vấn..."
              className="mt-1.5 w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:border-violet-400 focus:outline-none focus:ring-2 focus:ring-violet-100 resize-none" />
          </div>

          <label className="flex items-start gap-2 p-3 rounded-xl bg-violet-50/60 border border-violet-100 cursor-pointer">
            <input type="checkbox" checked={useAI} onChange={(e) => setUseAI(e.target.checked)} className="mt-0.5 accent-violet-600" />
            <div>
              <div className="text-sm text-violet-800 inline-flex items-center gap-1" style={{ fontWeight: 600 }}>
                <Sparkles className="w-3.5 h-3.5" /> Kèm tóm tắt AI
              </div>
              <div className="text-xs text-violet-700 mt-0.5">AI sẽ phân tích ca và đính kèm để đồng nghiệp đọc nhanh.</div>
            </div>
          </label>
        </div>

        <div className="px-5 py-4 border-t border-slate-100 flex items-center justify-end gap-2 sticky bottom-0 bg-white">
          <button onClick={onClose} className="px-4 h-10 rounded-xl bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 text-sm">Huỷ</button>
          <button
            disabled={!valid}
            onClick={() => valid && onCreate({
              patient: patient.trim(), age, specialty, expert, priority,
              summary: summary.trim(),
              aiSummary: useAI ? "AI tóm tắt: cần đánh giá thêm dấu hiệu lâm sàng quan trọng." : undefined,
            })}
            className="px-4 h-10 rounded-xl bg-violet-600 hover:bg-violet-700 disabled:bg-slate-200 disabled:text-slate-400 text-white text-sm inline-flex items-center gap-2"
            style={{ fontWeight: 600 }}
          >
            <Send className="w-4 h-4" /> Gửi yêu cầu
          </button>
        </div>
      </div>
    </div>
  );
}

function ViewModal({ r, onClose }: { r: Request; onClose: () => void }) {
  const st = statusTone[r.status];
  return (
    <div className="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto scrollbar-soft" onClick={(e) => e.stopPropagation()}>
        <div className="px-5 py-4 border-b border-slate-100 flex items-start justify-between sticky top-0 bg-white">
          <div>
            <div className="text-xs text-slate-500 font-mono">{r.id} · {r.sentAt}</div>
            <div className="text-slate-900 mt-0.5" style={{ fontSize: "18px", fontWeight: 700 }}>{r.patient} · {r.age} tuổi</div>
            <div className="flex items-center gap-1.5 mt-1.5">
              <span className={`text-[10px] px-1.5 py-0.5 rounded-full border ${priorityTone[r.priority]}`} style={{ fontWeight: 600 }}>{priorityLabel[r.priority]}</span>
              <span className={`text-[10px] px-1.5 py-0.5 rounded-full border ${st.bg}`} style={{ fontWeight: 600 }}>{st.label}</span>
              <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-sky-50 text-sky-700 border border-sky-200 inline-flex items-center gap-1" style={{ fontWeight: 600 }}>
                <Stethoscope className="w-2.5 h-2.5" /> {r.specialty}
              </span>
            </div>
          </div>
          <button onClick={onClose} className="w-9 h-9 rounded-lg hover:bg-slate-100 inline-flex items-center justify-center"><X className="w-4 h-4 text-slate-600" /></button>
        </div>

        <div className="p-5 space-y-4">
          <div>
            <div className="text-xs uppercase tracking-wider text-slate-500 mb-1.5" style={{ fontWeight: 600 }}>Tóm tắt ca</div>
            <div className="text-sm text-slate-700">{r.summary}</div>
          </div>

          {r.aiSummary && (
            <div className="rounded-xl bg-violet-50/60 border border-violet-100 p-3">
              <div className="text-violet-800 text-sm inline-flex items-center gap-1.5" style={{ fontWeight: 600 }}>
                <Sparkles className="w-4 h-4" /> Tóm tắt AI
              </div>
              <div className="text-sm text-slate-700 mt-1.5">{r.aiSummary}</div>
            </div>
          )}

          <div>
            <div className="text-xs uppercase tracking-wider text-slate-500 mb-1.5" style={{ fontWeight: 600 }}>BS chuyên khoa phụ trách</div>
            <div className="text-sm text-slate-700">{r.expert ?? "— Chưa phân công —"}</div>
          </div>

          {r.reply && (
            <div className="rounded-xl bg-emerald-50/60 border border-emerald-100 p-3">
              <div className="text-emerald-800 text-sm inline-flex items-center gap-1.5" style={{ fontWeight: 600 }}>
                <CheckCircle2 className="w-4 h-4" /> Phản hồi của đồng nghiệp
              </div>
              <div className="text-sm text-slate-700 mt-1.5">{r.reply}</div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default DoctorConsult;
