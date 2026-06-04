import { useState } from "react";
import { MessageCircle, AlertTriangle, CheckCircle2, CalendarCheck, Search, Bot, User } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import { DataTableShell } from "./ui/DataTable";

type Log = {
  id: string;
  patient: string;
  startedAt: string;
  duration: string;
  symptoms: string[];
  status: "Hoàn thành" | "Đã đặt lịch khám" | "Bỏ giữa chừng" | "Cần review";
  messages: { from: "bot" | "user"; text: string }[];
};

const SEED: Log[] = [
  {
    id: "CB-1042", patient: "Nguyễn Việt Anh", startedAt: "12/05/2026 09:14", duration: "4'12\"",
    symptoms: ["Đau đầu", "Mệt mỏi"], status: "Hoàn thành",
    messages: [
      { from: "user", text: "Tôi bị đau đầu kéo dài 3 ngày." },
      { from: "bot", text: "Bạn có kèm các triệu chứng như sốt, buồn nôn, mất ngủ không?" },
      { from: "user", text: "Có mất ngủ và mệt." },
      { from: "bot", text: "Có thể là đau đầu căng thẳng. Bạn nên nghỉ ngơi, uống đủ nước. Nếu không cải thiện trong 48h, hãy đặt lịch khám bác sĩ gia đình." },
    ],
  },
  {
    id: "CB-1043", patient: "Trần Thị Hoa", startedAt: "12/05/2026 10:02", duration: "6'45\"",
    symptoms: ["Đau ngực trái"], status: "Đã đặt lịch khám",
    messages: [
      { from: "user", text: "Tôi bị đau ngực bên trái lan xuống tay." },
      { from: "bot", text: "Triệu chứng này cần bác sĩ đánh giá sớm. Bạn có thể đặt lịch khám với BS. Trần Minh Hải (Nội tổng quát) — khung gần nhất 10:30 hôm nay." },
      { from: "user", text: "Đặt giúp mình lịch 10:30." },
      { from: "bot", text: "Đã ghi nhận yêu cầu đặt lịch. Bạn có thể xem chi tiết trong mục Lịch khám." },
    ],
  },
  {
    id: "CB-1044", patient: "Lê Quốc Bảo", startedAt: "12/05/2026 10:55", duration: "1'08\"",
    symptoms: ["—"], status: "Bỏ giữa chừng",
    messages: [
      { from: "user", text: "Cho hỏi…" },
      { from: "bot", text: "Bạn có thể mô tả triệu chứng để tôi hỗ trợ?" },
    ],
  },
  {
    id: "CB-1045", patient: "Phạm Minh Tú", startedAt: "12/05/2026 11:22", duration: "8'30\"",
    symptoms: ["Khó thở", "Ho khan"], status: "Cần review",
    messages: [
      { from: "user", text: "Tôi khó thở mấy hôm nay." },
      { from: "bot", text: "Bạn có tiền sử hen suyễn không?" },
      { from: "user", text: "Không rõ." },
      { from: "bot", text: "Tôi khuyên bạn đến khám trực tiếp tại phòng khám." },
    ],
  },
];

const symptomStats = [
  { name: "Đau đầu", value: 98 },
  { name: "Cảm cúm", value: 142 },
  { name: "Tiêu hóa", value: 76 },
  { name: "Khó thở", value: 34 },
  { name: "Đau ngực", value: 18 },
  { name: "Da liễu", value: 54 },
];

type InsightTab = "overview" | "conversations" | "issues";

export function ClinicChatbotLogs() {
  const [q, setQ] = useState("");
  const [tab, setTab] = useState<"all" | "Đã đặt lịch khám" | "Cần review" | "Bỏ giữa chừng">("all");
  const [active, setActive] = useState<Log | null>(null);
  const [insightTab, setInsightTab] = useState<InsightTab>("overview");

  const issueSet = SEED.filter((l) => l.status === "Cần review" || l.status === "Bỏ giữa chừng");

  const baseList = insightTab === "issues" ? issueSet : SEED;
  const filtered = baseList.filter((l) =>
    (tab === "all" || l.status === tab) &&
    `${l.patient} ${l.id} ${l.symptoms.join(" ")}`.toLowerCase().includes(q.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-slate-900" style={{ fontSize: "28px", fontWeight: 700 }}>Giám sát Chatbot</h2>
        <p className="text-slate-500 mt-1">Nhật ký hội thoại, phân tích triệu chứng phổ biến và theo dõi escalation</p>
      </div>

      <div className="flex items-center gap-1 bg-slate-100 rounded-xl p-1 text-sm w-fit">
        {([
          { k: "overview" as const, l: "Tổng quan" },
          { k: "conversations" as const, l: "Hội thoại" },
          { k: "issues" as const, l: "Vấn đề", count: issueSet.length },
        ]).map((t) => (
          <button key={t.k} onClick={() => setInsightTab(t.k)}
            className={`px-3.5 py-1.5 rounded-lg flex items-center gap-1.5 ${insightTab === t.k ? "bg-white text-emerald-700 shadow-sm" : "text-slate-600"}`}
            style={{ fontWeight: insightTab === t.k ? 600 : 500 }}>
            {t.l}
            {"count" in t && t.count > 0 && (
              <span className="px-1.5 py-px rounded-full bg-rose-500 text-white text-[10px]" style={{ fontWeight: 700 }}>{t.count}</span>
            )}
          </button>
        ))}
      </div>

      {insightTab === "overview" && <>
      <div className="grid sm:grid-cols-4 gap-4">
        <KPI icon={<MessageCircle className="w-5 h-5" />} label="Hội thoại 24h" value="324" tone="sky" />
        <KPI icon={<CalendarCheck className="w-5 h-5" />} label="Đã đặt lịch khám" value="22" tone="violet" />
        <KPI icon={<CheckCircle2 className="w-5 h-5" />} label="Hoàn thành" value="287" tone="emerald" />
        <KPI icon={<AlertTriangle className="w-5 h-5" />} label="Cần review" value="3" tone="rose" />
      </div>

      <div className="p-6 rounded-2xl bg-white border border-slate-200">
        <div className="text-slate-800 mb-4" style={{ fontWeight: 600 }}>Triệu chứng phổ biến (7 ngày)</div>
        <ResponsiveContainer width="100%" height={240} minWidth={0}>
          <BarChart data={symptomStats}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" horizontal vertical={false} />
            <XAxis dataKey="name" stroke="#94a3b8" tick={{ fontSize: 11 }} xAxisId="x" />
            <YAxis stroke="#94a3b8" yAxisId="y" />
            <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid #e2e8f0" }} />
            <Bar xAxisId="x" yAxisId="y" dataKey="value" fill="#10b981" radius={[8, 8, 0, 0]} isAnimationActive={false} />
          </BarChart>
        </ResponsiveContainer>
      </div>
      </>}

      {(insightTab === "conversations" || insightTab === "issues") && <>
      {insightTab === "issues" && (
        <div className="px-4 py-3 rounded-xl bg-rose-50 border border-rose-200 text-sm text-rose-800 flex items-start gap-2">
          <AlertTriangle className="w-4 h-4 text-rose-600 mt-0.5 shrink-0" />
          <span>
            Hiển thị <span style={{ fontWeight: 700 }}>{issueSet.length}</span> hội thoại cần xử lý: cần review hoặc bỏ giữa chừng. Hãy kiểm tra trước khi đóng phiên.
          </span>
        </div>
      )}

      <div className="p-4 rounded-2xl bg-white border border-slate-200 flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Tìm theo bệnh nhân, mã hoặc triệu chứng…" className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-emerald-400" />
        </div>
        <div className="flex items-center gap-1 bg-slate-100 rounded-xl p-1 text-xs">
          {[
            { k: "all", l: "Tất cả" },
            { k: "Đã đặt lịch khám", l: "Đã đặt lịch" },
            { k: "Cần review", l: "Cần review" },
            { k: "Bỏ giữa chừng", l: "Dở dang" },
          ].map((t) => (
            <button key={t.k} onClick={() => setTab(t.k as typeof tab)}
              className={`px-3 py-1.5 rounded-lg ${tab === t.k ? "bg-white text-emerald-700 shadow-sm" : "text-slate-600"}`}
              style={{ fontWeight: tab === t.k ? 600 : 500 }}>{t.l}</button>
          ))}
        </div>
      </div>

      <DataTableShell maxHeight={520} footer={`Hiển thị ${filtered.length}/${SEED.length} hội thoại`}>
        <table className="w-full text-sm">
          <thead className="text-slate-500 [&_th]:sticky [&_th]:top-0 [&_th]:z-10 [&_th]:bg-slate-50 [&_th]:shadow-[inset_0_-1px_0_#e2e8f0]">
            <tr className="text-left">
              <th className="py-3 px-4" style={{ fontWeight: 500 }}>Mã / Bệnh nhân</th>
              <th className="py-3 px-4" style={{ fontWeight: 500 }}>Bắt đầu</th>
              <th className="py-3 px-4" style={{ fontWeight: 500 }}>Thời lượng</th>
              <th className="py-3 px-4" style={{ fontWeight: 500 }}>Triệu chứng</th>
              <th className="py-3 px-4" style={{ fontWeight: 500 }}>Trạng thái</th>
              <th className="py-3 px-4" style={{ fontWeight: 500 }}></th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((l) => (
              <tr key={l.id} className="border-t border-slate-100 hover:bg-slate-50">
                <td className="py-3 px-4">
                  <div className="text-slate-800" style={{ fontWeight: 600 }}>{l.patient}</div>
                  <div className="text-xs text-slate-500">{l.id}</div>
                </td>
                <td className="py-3 px-4 text-slate-600">{l.startedAt}</td>
                <td className="py-3 px-4 text-slate-700">{l.duration}</td>
                <td className="py-3 px-4">
                  <div className="flex flex-wrap gap-1">
                    {l.symptoms.map((s) => <span key={s} className="text-xs px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">{s}</span>)}
                  </div>
                </td>
                <td className="py-3 px-4">
                  <StatusBadge status={l.status} />
                </td>
                <td className="py-3 px-4 text-right">
                  <button onClick={() => setActive(l)} className="text-sky-600 hover:underline text-xs">Xem hội thoại</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </DataTableShell>
      </>}

      {active && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4" onClick={() => setActive(null)}>
          <div className="bg-white rounded-2xl shadow-xl max-w-2xl w-full max-h-[90vh] flex flex-col" onClick={(e) => e.stopPropagation()}>
            <div className="p-5 border-b border-slate-100 flex items-center justify-between">
              <div>
                <div className="text-slate-900" style={{ fontWeight: 700 }}>{active.patient} · {active.id}</div>
                <div className="text-xs text-slate-500">{active.startedAt} · {active.duration}</div>
              </div>
              <button onClick={() => setActive(null)} className="text-slate-400 hover:text-slate-600">×</button>
            </div>
            <div className="flex-1 overflow-y-auto p-5 space-y-3">
              {active.messages.map((m, i) => (
                <div key={i} className={`flex gap-2 ${m.from === "user" ? "flex-row-reverse" : ""}`}>
                  <div className={`w-8 h-8 rounded-full shrink-0 flex items-center justify-center ${m.from === "bot" ? "bg-emerald-100 text-emerald-600" : "bg-sky-100 text-sky-600"}`}>
                    {m.from === "bot" ? <Bot className="w-4 h-4" /> : <User className="w-4 h-4" />}
                  </div>
                  <div className={`max-w-[75%] rounded-2xl px-4 py-2 text-sm ${m.from === "bot" ? "bg-slate-100 text-slate-800" : "bg-sky-500 text-white"}`}>
                    {m.text}
                  </div>
                </div>
              ))}
            </div>
            <div className="p-4 border-t border-slate-100 flex gap-2">
              <button className="flex-1 px-3 py-2 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-700 text-sm">Đóng</button>
              <button className="flex-1 px-3 py-2 rounded-xl bg-violet-50 hover:bg-violet-100 text-violet-700 text-sm">Gắn cờ review</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function KPI({ icon, label, value, tone }: { icon: React.ReactNode; label: string; value: string; tone: "sky" | "emerald" | "violet" | "rose" }) {
  const tones: Record<string, string> = {
    sky: "bg-sky-50 text-sky-600", emerald: "bg-emerald-50 text-emerald-600", violet: "bg-violet-50 text-violet-600", rose: "bg-rose-50 text-rose-600",
  };
  return (
    <div className="p-5 rounded-2xl bg-white border border-slate-200">
      <span className={`w-10 h-10 rounded-xl flex items-center justify-center ${tones[tone]}`}>{icon}</span>
      <div className="mt-3 text-slate-900" style={{ fontSize: 24, fontWeight: 700 }}>{value}</div>
      <div className="text-sm text-slate-500">{label}</div>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    "Hoàn thành": "bg-emerald-50 text-emerald-700",
    "Đã đặt lịch khám": "bg-violet-50 text-violet-700",
    "Bỏ giữa chừng": "bg-slate-100 text-slate-600",
    "Cần review": "bg-rose-50 text-rose-700",
  };
  return <span className={`text-xs px-2.5 py-1 rounded-full ${map[status] || "bg-slate-100"}`}>{status}</span>;
}
