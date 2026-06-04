import { useState } from "react";
import { Star, MessageSquare, AlertCircle, CheckCircle2 } from "lucide-react";

type Item = {
  id: string;
  type: "feedback" | "complaint";
  patient: string;
  about: string;
  rating?: number;
  content: string;
  date: string;
  status: "Mới" | "Đang xử lý" | "Đã xử lý";
};

const SEED: Item[] = [
  { id: "FB-501", type: "feedback", patient: "Nguyễn Việt Anh", about: "BS. Ngọc Anh", rating: 5, content: "Bác sĩ rất tận tâm, giải thích dễ hiểu. Phòng khám sạch sẽ.", date: "11/05/2026", status: "Đã xử lý" },
  { id: "FB-502", type: "feedback", patient: "Trần Thị Hoa", about: "Chatbot AI", rating: 4, content: "Chatbot trả lời nhanh nhưng đôi khi câu hỏi lặp lại.", date: "10/05/2026", status: "Đang xử lý" },
  { id: "FB-503", type: "complaint", patient: "Lê Quốc Bảo", about: "Lễ tân", rating: 2, content: "Phải chờ 25 phút mới được tiếp nhận, đề nghị cải thiện.", date: "10/05/2026", status: "Mới" },
  { id: "FB-504", type: "feedback", patient: "Phạm Minh Tú", about: "BS. Minh Hải", rating: 5, content: "Khám online tiện lợi, BS rất chuyên nghiệp.", date: "09/05/2026", status: "Đã xử lý" },
  { id: "FB-505", type: "complaint", patient: "Vũ Quang Huy", about: "Hệ thống đặt lịch", rating: 3, content: "Lịch bị trùng giờ, phải đặt lại 2 lần.", date: "08/05/2026", status: "Đang xử lý" },
];

export function ClinicFeedback() {
  const [items, setItems] = useState(SEED);
  const [tab, setTab] = useState<"all" | "feedback" | "complaint">("all");

  const filtered = items.filter((i) => tab === "all" || i.type === tab);
  const avg = items.filter((i) => i.rating).reduce((s, i) => s + (i.rating || 0), 0) / items.filter((i) => i.rating).length;
  const newCount = items.filter((i) => i.status === "Mới").length;
  const complaintCount = items.filter((i) => i.type === "complaint").length;

  const setStatus = (id: string, s: Item["status"]) => setItems((prev) => prev.map((i) => (i.id === id ? { ...i, status: s } : i)));

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-slate-900" style={{ fontSize: "28px", fontWeight: 700 }}>Phản hồi & Khiếu nại</h2>
        <p className="text-slate-500 mt-1">Theo dõi mức độ hài lòng và xử lý khiếu nại bệnh nhân</p>
      </div>

      <div className="grid sm:grid-cols-4 gap-4">
        <KPI icon={<Star className="w-5 h-5" />} label="Đánh giá TB" value={avg.toFixed(1)} tone="amber" />
        <KPI icon={<MessageSquare className="w-5 h-5" />} label="Tổng phản hồi" value={items.length.toString()} tone="sky" />
        <KPI icon={<AlertCircle className="w-5 h-5" />} label="Khiếu nại" value={complaintCount.toString()} tone="rose" />
        <KPI icon={<CheckCircle2 className="w-5 h-5" />} label="Cần xử lý" value={newCount.toString()} tone="orange" />
      </div>

      <div className="p-4 rounded-2xl bg-white border border-slate-200">
        <div className="bg-slate-100 rounded-xl p-1 text-xs inline-flex">
          {[
            { k: "all", l: "Tất cả" },
            { k: "feedback", l: "Phản hồi" },
            { k: "complaint", l: "Khiếu nại" },
          ].map((t) => (
            <button key={t.k} onClick={() => setTab(t.k as typeof tab)} className={`px-3 py-1.5 rounded-lg ${tab === t.k ? "bg-white text-emerald-700 shadow-sm" : "text-slate-600"}`} style={{ fontWeight: tab === t.k ? 600 : 500 }}>{t.l}</button>
          ))}
        </div>
      </div>

      <div className="space-y-3">
        {filtered.map((i) => (
          <div key={i.id} className="p-5 rounded-2xl bg-white border border-slate-200">
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-sky-400 to-emerald-400 flex items-center justify-center text-white shrink-0">
                {i.patient.split(" ").pop()?.[0]}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-slate-900" style={{ fontWeight: 600 }}>{i.patient}</span>
                  <span className="text-xs text-slate-500">về</span>
                  <span className="text-sm text-slate-700">{i.about}</span>
                  <span className={`text-[10px] px-2 py-0.5 rounded-full ${i.type === "complaint" ? "bg-rose-50 text-rose-700" : "bg-emerald-50 text-emerald-700"}`} style={{ fontWeight: 600 }}>
                    {i.type === "complaint" ? "KHIẾU NẠI" : "PHẢN HỒI"}
                  </span>
                  <StatusBadge status={i.status} />
                </div>
                {i.rating && (
                  <div className="flex items-center gap-0.5 mt-1">
                    {Array.from({ length: 5 }).map((_, idx) => (
                      <Star key={idx} className={`w-3.5 h-3.5 ${idx < i.rating! ? "fill-amber-400 text-amber-400" : "text-slate-200"}`} />
                    ))}
                  </div>
                )}
                <p className="text-sm text-slate-700 mt-2">{i.content}</p>
                <div className="text-xs text-slate-400 mt-2">{i.date} · {i.id}</div>
              </div>
              <div className="flex flex-col gap-2 shrink-0">
                {i.status !== "Đã xử lý" && (
                  <>
                    {i.status === "Mới" && <button onClick={() => setStatus(i.id, "Đang xử lý")} className="px-3 py-1.5 rounded-lg bg-sky-50 hover:bg-sky-100 text-sky-700 text-xs">Tiếp nhận</button>}
                    <button onClick={() => setStatus(i.id, "Đã xử lý")} className="px-3 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-xs">Đánh dấu xử lý</button>
                  </>
                )}
                <button className="px-3 py-1.5 rounded-lg bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs">Trả lời</button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function KPI({ icon, label, value, tone }: { icon: React.ReactNode; label: string; value: string; tone: "sky" | "amber" | "rose" | "orange" }) {
  const tones: Record<string, string> = {
    sky: "bg-sky-50 text-sky-600", amber: "bg-amber-50 text-amber-600", rose: "bg-rose-50 text-rose-600", orange: "bg-orange-50 text-orange-600",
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
    "Mới": "bg-orange-50 text-orange-700",
    "Đang xử lý": "bg-sky-50 text-sky-700",
    "Đã xử lý": "bg-emerald-50 text-emerald-700",
  };
  return <span className={`text-[10px] px-2 py-0.5 rounded-full ${map[status] || "bg-slate-100"}`} style={{ fontWeight: 600 }}>{status}</span>;
}
