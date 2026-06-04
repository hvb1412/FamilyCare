import { useState } from "react";
import { Search, MessageSquare, Eye, Calendar } from "lucide-react";
import { DataTableShell } from "./ui/DataTable";

type Attention = "monitor" | "followup" | "new" | "normal";
const ATTENTION_MAP: Record<Attention, { label: string; cls: string; dot: string }> = {
  monitor:  { label: "Theo dõi",   cls: "bg-rose-50 text-rose-700 border-rose-200",       dot: "bg-rose-500" },
  followup: { label: "Tái khám",   cls: "bg-amber-50 text-amber-700 border-amber-200",     dot: "bg-amber-500" },
  new:      { label: "Mới",        cls: "bg-sky-50 text-sky-700 border-sky-200",           dot: "bg-sky-500" },
  normal:   { label: "Bình thường", cls: "bg-slate-50 text-slate-600 border-slate-200",    dot: "bg-slate-400" },
};

const TODAY = new Date("2026-05-30");
function parseVnDate(s: string) {
  const [d, m, y] = s.split("/").map(Number);
  return new Date(y, m - 1, d);
}
function deriveAttention(p: { age: number; chatbotSessions: number; lastVisit: string }): Attention {
  const days = Math.floor((TODAY.getTime() - parseVnDate(p.lastVisit).getTime()) / 86_400_000);
  if (p.age >= 65 || p.chatbotSessions >= 15) return "monitor";
  if (days >= 14 && days < 35) return "followup";
  if (p.chatbotSessions <= 1) return "new";
  return "normal";
}

type Patient = {
  id: string;
  name: string;
  age: number;
  gender: "Nam" | "Nữ";
  phone: string;
  family: string;
  familyDoctor: string;
  lastVisit: string;
  chatbotSessions: number;
};

const SEED: Patient[] = [
  { id: "BN-0012", name: "Nguyễn Việt Anh", age: 32, gender: "Nam", phone: "0901 234 567", family: "GĐ. Nguyễn Việt Anh", familyDoctor: "BS. Nguyễn Ngọc Anh", lastVisit: "10/05/2026", chatbotSessions: 14 },
  { id: "BN-0013", name: "Trần Thị Hoa", age: 41, gender: "Nữ", phone: "0902 345 678", family: "GĐ. Trần Văn B", familyDoctor: "BS. Trần Minh Hải", lastVisit: "08/05/2026", chatbotSessions: 6 },
  { id: "BN-0014", name: "Lê Quốc Bảo", age: 28, gender: "Nam", phone: "0903 456 789", family: "GĐ. Lê Văn C", familyDoctor: "BS. Lê Thu Hằng", lastVisit: "02/05/2026", chatbotSessions: 22 },
  { id: "BN-0015", name: "Phạm Minh Tú", age: 55, gender: "Nam", phone: "0904 567 890", family: "GĐ. Phạm Đức D", familyDoctor: "BS. Nguyễn Ngọc Anh", lastVisit: "30/04/2026", chatbotSessions: 3 },
  { id: "BN-0016", name: "Hoàng Lan Anh", age: 9, gender: "Nữ", phone: "0905 678 901", family: "GĐ. Hoàng E", familyDoctor: "BS. Lê Thu Hằng", lastVisit: "30/04/2026", chatbotSessions: 1 },
  { id: "BN-0017", name: "Vũ Quang Huy", age: 67, gender: "Nam", phone: "0906 789 012", family: "GĐ. Vũ F", familyDoctor: "BS. Phạm Đức Long", lastVisit: "15/04/2026", chatbotSessions: 9 },
];

export function ClinicPatients() {
  const [q, setQ] = useState("");
  const [doctor, setDoctor] = useState("Tất cả");
  const [selected, setSelected] = useState<Patient | null>(null);

  const doctors = ["Tất cả", ...Array.from(new Set(SEED.map((p) => p.familyDoctor)))];

  const filtered = SEED.filter((p) =>
    (doctor === "Tất cả" || p.familyDoctor === doctor) &&
    `${p.name} ${p.id} ${p.family}`.toLowerCase().includes(q.toLowerCase())
  );

  const totalChatbot = SEED.reduce((s, p) => s + p.chatbotSessions, 0);
  const familyCount = new Set(SEED.map((p) => p.family)).size;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-slate-900" style={{ fontSize: "28px", fontWeight: 700 }}>Quản lý bệnh nhân</h2>
        <p className="text-slate-500 mt-1">Theo dõi hồ sơ gia đình, lịch sử khám và tương tác với chatbot</p>
      </div>

      <div className="grid sm:grid-cols-4 gap-4">
        <KPI label="Tổng bệnh nhân" value={SEED.length.toString()} tone="sky" />
        <KPI label="Số gia đình" value={familyCount.toString()} tone="emerald" />
        <KPI label="Lượt chatbot" value={totalChatbot.toString()} tone="violet" />
        <KPI label="Khám 7 ngày qua" value={SEED.filter((p) => p.lastVisit >= "06/05/2026").length.toString()} tone="orange" />
      </div>

      <div className="p-4 rounded-2xl bg-white border border-slate-200 flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Tìm theo tên, mã BN, gia đình…"
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-emerald-400"
          />
        </div>
        <select value={doctor} onChange={(e) => setDoctor(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white text-slate-700 focus:outline-none focus:border-emerald-400">
          {doctors.map((d) => <option key={d}>{d}</option>)}
        </select>
      </div>

      <DataTableShell maxHeight={560} footer={`Hiển thị ${filtered.length}/${SEED.length} bệnh nhân`}>
        <table className="w-full text-sm">
          <thead className="text-slate-500 [&_th]:sticky [&_th]:top-0 [&_th]:z-10 [&_th]:bg-slate-50 [&_th]:shadow-[inset_0_-1px_0_#e2e8f0]">
            <tr className="text-left">
              <th className="py-3 px-4" style={{ fontWeight: 500 }}>Bệnh nhân</th>
              <th className="py-3 px-4" style={{ fontWeight: 500 }}>Gia đình</th>
              <th className="py-3 px-4" style={{ fontWeight: 500 }}>BS gia đình</th>
              <th className="py-3 px-4" style={{ fontWeight: 500 }}>Lượt chatbot</th>
              <th className="py-3 px-4" style={{ fontWeight: 500 }}>Khám gần nhất</th>
              <th className="py-3 px-4" style={{ fontWeight: 500 }}>Trạng thái chú ý</th>
              <th className="py-3 px-4" style={{ fontWeight: 500 }}></th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((p) => (
              <tr key={p.id} className="border-t border-slate-100 hover:bg-slate-50">
                <td className="py-3 px-4">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-gradient-to-br from-sky-400 to-emerald-400 flex items-center justify-center text-white text-sm">
                      {p.name.split(" ").pop()?.[0]}
                    </div>
                    <div>
                      <div className="text-slate-800" style={{ fontWeight: 600 }}>{p.name}</div>
                      <div className="text-xs text-slate-500">{p.id} · {p.gender} · {p.age} tuổi</div>
                    </div>
                  </div>
                </td>
                <td className="py-3 px-4 text-slate-700">{p.family}</td>
                <td className="py-3 px-4 text-slate-700">{p.familyDoctor}</td>
                <td className="py-3 px-4 text-slate-700">{p.chatbotSessions}</td>
                <td className="py-3 px-4 text-slate-600">{p.lastVisit}</td>
                <td className="py-3 px-4"><AttentionBadge a={deriveAttention(p)} /></td>
                <td className="py-3 px-4 text-right">
                  <button onClick={() => setSelected(p)} className="text-xs text-sky-600 hover:underline inline-flex items-center gap-1">
                    <Eye className="w-3.5 h-3.5" /> Xem hồ sơ
                  </button>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr><td colSpan={7} className="py-10 text-center text-slate-400 text-sm">Không có bệnh nhân phù hợp</td></tr>
            )}
          </tbody>
        </table>
      </DataTableShell>

      {selected && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4" onClick={() => setSelected(null)}>
          <div className="bg-white rounded-2xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="p-6 border-b border-slate-100 flex items-center gap-4">
              <div className="w-14 h-14 rounded-full bg-gradient-to-br from-sky-400 to-emerald-400 flex items-center justify-center text-white text-lg">
                {selected.name.split(" ").pop()?.[0]}
              </div>
              <div className="flex-1">
                <div className="text-slate-900" style={{ fontWeight: 700, fontSize: 18 }}>{selected.name}</div>
                <div className="text-sm text-slate-500">{selected.id} · {selected.family}</div>
              </div>
              <button onClick={() => setSelected(null)} className="text-slate-400 hover:text-slate-600">×</button>
            </div>
            <div className="p-6 space-y-4 text-sm">
              <div className="grid grid-cols-2 gap-4">
                <Field label="Giới tính" value={selected.gender} />
                <Field label="Tuổi" value={selected.age.toString()} />
                <Field label="Số điện thoại" value={selected.phone} />
                <Field label="BS gia đình" value={selected.familyDoctor} />
                <Field label="Lượt chatbot" value={selected.chatbotSessions.toString()} />
                <Field label="Khám gần nhất" value={selected.lastVisit} />
              </div>
              <div className="pt-4 border-t border-slate-100 flex gap-2">
                <button className="flex-1 px-4 py-2 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-700 text-sm flex items-center justify-center gap-2"><Calendar className="w-4 h-4" /> Lịch sử khám</button>
                <button className="flex-1 px-4 py-2 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-700 text-sm flex items-center justify-center gap-2"><MessageSquare className="w-4 h-4" /> Lịch sử chatbot</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function KPI({ label, value, tone }: { label: string; value: string; tone: "sky" | "emerald" | "violet" | "orange" }) {
  const tones: Record<string, string> = {
    sky: "text-sky-600",
    emerald: "text-emerald-600",
    violet: "text-violet-600",
    orange: "text-orange-600",
  };
  return (
    <div className="p-5 rounded-2xl bg-white border border-slate-200">
      <div className="text-sm text-slate-500">{label}</div>
      <div className={`mt-1 ${tones[tone]}`} style={{ fontSize: 26, fontWeight: 700 }}>{value}</div>
    </div>
  );
}

function AttentionBadge({ a }: { a: Attention }) {
  const m = ATTENTION_MAP[a];
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-xs ${m.cls}`} style={{ fontWeight: 500 }}>
      <span className={`w-1.5 h-1.5 rounded-full ${m.dot}`} />
      {m.label}
    </span>
  );
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="text-xs text-slate-500">{label}</div>
      <div className="text-slate-800" style={{ fontWeight: 500 }}>{value}</div>
    </div>
  );
}
