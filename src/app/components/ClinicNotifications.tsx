import { useState } from "react";
import { Bell, AlertTriangle, Megaphone, CalendarCheck, Sparkles, Send, Plus } from "lucide-react";

type Notif = {
  id: string;
  type: "appointment" | "ai" | "system" | "emergency";
  title: string;
  body: string;
  audience: string;
  scheduledAt: string;
  status: "Đã gửi" | "Đang gửi" | "Lên lịch" | "Bản nháp";
};

const SEED: Notif[] = [
  { id: "N-301", type: "appointment", title: "Nhắc lịch khám 12/05", body: "Lịch khám 09:00 với BS. Ngọc Anh.", audience: "Bệnh nhân có lịch hôm nay", scheduledAt: "12/05/2026 07:30", status: "Đã gửi" },
  { id: "N-302", type: "ai", title: "3 hội thoại chatbot cần review", body: "AI gợi ý quản lý kiểm tra các hội thoại có triệu chứng nghi ngờ.", audience: "Quản lý phòng khám", scheduledAt: "12/05/2026 09:30", status: "Đã gửi" },
  { id: "N-303", type: "system", title: "Bảo trì hệ thống", body: "Hệ thống tạm dừng 23:00–01:00 ngày 15/05.", audience: "Toàn bộ người dùng", scheduledAt: "14/05/2026 18:00", status: "Lên lịch" },
  { id: "N-304", type: "emergency", title: "Cảnh báo dịch tay-chân-miệng", body: "Số ca tăng 30% tuần qua. Khuyến cáo khám sớm khi có triệu chứng.", audience: "Bệnh nhân Nhi khoa", scheduledAt: "11/05/2026 10:15", status: "Đã gửi" },
];

const typeMeta: Record<Notif["type"], { label: string; icon: React.ComponentType<{ className?: string }>; color: string }> = {
  appointment: { label: "Lịch hẹn", icon: CalendarCheck, color: "sky" },
  ai: { label: "AI / Chatbot", icon: Sparkles, color: "violet" },
  system: { label: "Hệ thống", icon: Megaphone, color: "emerald" },
  emergency: { label: "Khẩn cấp", icon: AlertTriangle, color: "rose" },
};

export function ClinicNotifications() {
  const [items] = useState(SEED);
  const [tab, setTab] = useState<"all" | Notif["type"]>("all");
  const [showNew, setShowNew] = useState(false);

  const filtered = items.filter((i) => tab === "all" || i.type === tab);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-start flex-wrap gap-4">
        <div>
          <h2 className="text-slate-900" style={{ fontSize: "28px", fontWeight: 700 }}>Quản lý thông báo</h2>
          <p className="text-slate-500 mt-1">Nhắc lịch, thông báo bác sĩ, công bố hệ thống và cảnh báo khẩn cấp</p>
        </div>
        <button onClick={() => setShowNew(true)} className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm flex items-center gap-2">
          <Plus className="w-4 h-4" /> Tạo thông báo
        </button>
      </div>

      <div className="grid sm:grid-cols-4 gap-4">
        {(Object.keys(typeMeta) as Notif["type"][]).map((t) => {
          const m = typeMeta[t];
          const Icon = m.icon;
          const colorMap: Record<string, string> = {
            sky: "bg-sky-50 text-sky-600", violet: "bg-violet-50 text-violet-600", emerald: "bg-emerald-50 text-emerald-600", rose: "bg-rose-50 text-rose-600",
          };
          return (
            <div key={t} className="p-5 rounded-2xl bg-white border border-slate-200">
              <span className={`w-10 h-10 rounded-xl flex items-center justify-center ${colorMap[m.color]}`}><Icon className="w-5 h-5" /></span>
              <div className="mt-3 text-slate-900" style={{ fontSize: 22, fontWeight: 700 }}>{items.filter((i) => i.type === t).length}</div>
              <div className="text-sm text-slate-500">{m.label}</div>
            </div>
          );
        })}
      </div>

      <div className="p-4 rounded-2xl bg-white border border-slate-200 flex flex-wrap gap-1">
        <div className="bg-slate-100 rounded-xl p-1 text-xs flex flex-wrap">
          {(["all", "appointment", "ai", "system", "emergency"] as const).map((t) => (
            <button key={t} onClick={() => setTab(t)} className={`px-3 py-1.5 rounded-lg ${tab === t ? "bg-white text-emerald-700 shadow-sm" : "text-slate-600"}`} style={{ fontWeight: tab === t ? 600 : 500 }}>
              {t === "all" ? "Tất cả" : typeMeta[t].label}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-3">
        {filtered.map((n) => {
          const m = typeMeta[n.type];
          const Icon = m.icon;
          const colorMap: Record<string, string> = {
            sky: "bg-sky-50 text-sky-600", violet: "bg-violet-50 text-violet-600", emerald: "bg-emerald-50 text-emerald-600", rose: "bg-rose-50 text-rose-600",
          };
          return (
            <div key={n.id} className="p-5 rounded-2xl bg-white border border-slate-200 flex gap-4">
              <span className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${colorMap[m.color]}`}><Icon className="w-5 h-5" /></span>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-slate-900" style={{ fontWeight: 600 }}>{n.title}</span>
                  <StatusBadge status={n.status} />
                </div>
                <p className="text-sm text-slate-600 mt-1">{n.body}</p>
                <div className="text-xs text-slate-500 mt-2 flex items-center gap-3 flex-wrap">
                  <span><Bell className="w-3 h-3 inline mr-1" />{n.audience}</span>
                  <span>· {n.scheduledAt}</span>
                </div>
              </div>
              <div className="flex flex-col gap-2 shrink-0">
                <button className="px-3 py-1.5 rounded-lg bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs">Sửa</button>
                <button className="px-3 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-xs flex items-center gap-1"><Send className="w-3 h-3" /> Gửi lại</button>
              </div>
            </div>
          );
        })}
      </div>

      {showNew && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4" onClick={() => setShowNew(false)}>
          <div className="bg-white rounded-2xl shadow-xl max-w-lg w-full" onClick={(e) => e.stopPropagation()}>
            <div className="p-5 border-b border-slate-100 flex items-center justify-between">
              <div className="text-slate-900" style={{ fontWeight: 700 }}>Tạo thông báo mới</div>
              <button onClick={() => setShowNew(false)} className="text-slate-400 hover:text-slate-600">×</button>
            </div>
            <div className="p-5 space-y-3 text-sm">
              <label className="block">
                <span className="text-xs text-slate-500">Loại thông báo</span>
                <select className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 bg-white">
                  <option>Nhắc lịch hẹn</option><option>AI / Chatbot</option><option>Công bố hệ thống</option><option>Cảnh báo khẩn cấp</option>
                </select>
              </label>
              <label className="block">
                <span className="text-xs text-slate-500">Đối tượng nhận</span>
                <select className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 bg-white">
                  <option>Toàn bộ bệnh nhân</option><option>Toàn bộ bác sĩ</option><option>Theo chuyên khoa…</option>
                </select>
              </label>
              <label className="block">
                <span className="text-xs text-slate-500">Tiêu đề</span>
                <input className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-emerald-400" />
              </label>
              <label className="block">
                <span className="text-xs text-slate-500">Nội dung</span>
                <textarea rows={3} className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-emerald-400" />
              </label>
            </div>
            <div className="p-5 border-t border-slate-100 flex justify-end gap-2">
              <button onClick={() => setShowNew(false)} className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm">Lưu nháp</button>
              <button onClick={() => setShowNew(false)} className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm">Gửi ngay</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    "Đã gửi": "bg-emerald-50 text-emerald-700",
    "Đang gửi": "bg-sky-50 text-sky-700",
    "Lên lịch": "bg-violet-50 text-violet-700",
    "Bản nháp": "bg-slate-100 text-slate-600",
  };
  return <span className={`text-[10px] px-2 py-0.5 rounded-full ${map[status] || "bg-slate-100"}`} style={{ fontWeight: 600 }}>{status}</span>;
}
