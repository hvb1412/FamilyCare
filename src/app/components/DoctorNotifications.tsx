import { useState } from "react";
import {
  AlertTriangle, Sparkles, CalendarCheck, Bell, Settings,
  FileText, Video, Eye, Check, X, PhoneOff, Mic, MicOff, VideoOff,
} from "lucide-react";

type NotifType = "emergency" | "ai" | "appointment" | "system";

type Notif = {
  id: string;
  type: NotifType;
  title: string;
  desc: string;
  time: string;
  unread: boolean;
};

const seed: Notif[] = [
  { id: "n1", type: "emergency",   title: "Yêu cầu khẩn cấp · Nguyễn Văn An", desc: "Đau ngực dữ dội, khó thở · Mã BA-2026-0145", time: "5 phút trước", unread: true },
  { id: "n2", type: "ai",          title: "Tóm tắt AI cần duyệt",              desc: "5 cuộc hội thoại Chatbot mới chờ bác sĩ rà soát trước ca khám sáng nay", time: "20 phút trước", unread: true },
  { id: "n3", type: "appointment", title: "Ca khám sắp tới",                   desc: "BN Mai Khánh Linh — 10:00 — Tư vấn dinh dưỡng",                          time: "30 phút trước", unread: true },
  { id: "n4", type: "ai",          title: "Tóm tắt AI · Trần Thị Hoa",         desc: "Triệu chứng sốt + ho khan đã được tóm tắt sẵn",                          time: "1 giờ trước",   unread: false },
  { id: "n5", type: "system",      title: "Cập nhật hệ thống",                  desc: "Mẫu kê đơn điện tử mới đã sẵn sàng",                                     time: "Hôm qua",       unread: false },
  { id: "n6", type: "system",      title: "Bảo trì máy chủ",                    desc: "Hệ thống bảo trì 02:00–03:00 ngày 06/05",                                 time: "Hôm qua",       unread: false },
];

type TabKey = "all" | "unread" | "emergency" | "ai";
const tabs: { key: TabKey; label: string }[] = [
  { key: "all",       label: "Tất cả" },
  { key: "unread",    label: "Chưa đọc" },
  { key: "emergency", label: "Khẩn cấp" },
  { key: "ai",        label: "Cập nhật AI" },
];

export function DoctorNotifications({ go }: { go?: (k: string) => void }) {
  const [items, setItems] = useState<Notif[]>(seed);
  const [tab, setTab] = useState<TabKey>("all");
  const [toast, setToast] = useState<string | null>(null);
  const [callPatient, setCallPatient] = useState<string | null>(null);

  const counts = {
    all: items.length,
    unread: items.filter((n) => n.unread).length,
    emergency: items.filter((n) => n.type === "emergency").length,
    ai: items.filter((n) => n.type === "ai").length,
  };

  const filtered = items.filter((n) => {
    if (tab === "all") return true;
    if (tab === "unread") return n.unread;
    if (tab === "emergency") return n.type === "emergency";
    if (tab === "ai") return n.type === "ai";
    return true;
  });

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast((t) => (t === msg ? null : t)), 2400);
  };

  const markAllRead = () => {
    setItems((arr) => arr.map((n) => ({ ...n, unread: false })));
    showToast("Đã đánh dấu tất cả là đã đọc");
  };
  const markRead = (id: string) =>
    setItems((arr) => arr.map((n) => (n.id === id ? { ...n, unread: false } : n)));
  const toggleRead = (id: string) =>
    setItems((arr) => arr.map((n) => (n.id === id ? { ...n, unread: !n.unread } : n)));
  const dismiss = (id: string) => {
    setItems((arr) => arr.filter((n) => n.id !== id));
    showToast("Đã ẩn thông báo");
  };

  const handleAction = (n: Notif, action: "view" | "call") => {
    markRead(n.id);
    if (action === "call") {
      setCallPatient(n.title.replace("Yêu cầu khẩn cấp · ", ""));
      return;
    }
    if (n.type === "emergency" || n.type === "ai") {
      go?.("doctor-records");
      showToast("Mở hồ sơ bệnh án...");
    } else if (n.type === "appointment") {
      go?.("doctor-schedule");
      showToast("Mở lịch khám bệnh...");
    }
  };

  return (
    <div className="space-y-6 relative">
      {/* Header */}
      <div className="flex items-start justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-slate-900" style={{ fontSize: "28px", fontWeight: 700 }}>
            Thông báo & Cảnh báo
          </h2>
          <p className="text-slate-500 mt-1">
            Cập nhật quan trọng dành cho BS. Nguyễn Việt Anh
          </p>
        </div>
        <button
          onClick={markAllRead}
          disabled={counts.unread === 0}
          className="text-sm text-sky-600 hover:text-sky-700 disabled:text-slate-400 disabled:cursor-not-allowed flex items-center gap-1.5"
          style={{ fontWeight: 500 }}
        >
          <Check className="w-4 h-4" /> Đánh dấu đã đọc tất cả
        </button>
      </div>

      {/* Tabs */}
      <div className="border-b border-slate-200">
        <div className="flex gap-1 overflow-x-auto">
          {tabs.map((t) => {
            const active = tab === t.key;
            const count = counts[t.key];
            return (
              <button
                key={t.key}
                onClick={() => setTab(t.key)}
                className={`px-4 py-2.5 text-sm whitespace-nowrap border-b-2 transition-colors flex items-center gap-2 ${
                  active
                    ? "border-sky-500 text-sky-700"
                    : "border-transparent text-slate-500 hover:text-slate-700"
                }`}
                style={{ fontWeight: active ? 600 : 500 }}
              >
                {t.label}
                <span className={`px-1.5 py-0.5 rounded-full text-xs ${
                  active ? "bg-sky-100 text-sky-700" : "bg-slate-100 text-slate-500"
                }`}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* List */}
      <div className="space-y-3">
        {filtered.map((n) => (
          <NotificationCard
            key={n.id}
            notif={n}
            onAction={(a) => handleAction(n, a)}
            onToggleRead={() => toggleRead(n.id)}
            onDismiss={() => dismiss(n.id)}
          />
        ))}
        {filtered.length === 0 && (
          <div className="rounded-2xl border border-dashed border-slate-200 bg-white py-12 text-center">
            <Bell className="w-8 h-8 text-slate-300 mx-auto" />
            <div className="mt-3 text-slate-500 text-sm">Không có thông báo nào trong mục này</div>
          </div>
        )}
      </div>

      {/* Toast */}
      {toast && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-xl bg-slate-900 text-white text-sm shadow-lg flex items-center gap-2 animate-in fade-in">
          <Check className="w-4 h-4 text-emerald-300" /> {toast}
        </div>
      )}

      {/* Video call modal */}
      {callPatient && (
        <VideoCallModal patient={callPatient} onClose={() => setCallPatient(null)} />
      )}
    </div>
  );
}

function NotificationCard({
  notif, onAction, onToggleRead, onDismiss,
}: {
  notif: Notif;
  onAction: (a: "view" | "call") => void;
  onToggleRead: () => void;
  onDismiss: () => void;
}) {
  if (notif.type === "emergency")
    return <EmergencyCard notif={notif} onAction={onAction} onToggleRead={onToggleRead} onDismiss={onDismiss} />;
  if (notif.type === "system")
    return <SystemCard notif={notif} onDismiss={onDismiss} />;
  return <StandardCard notif={notif} onAction={onAction} onToggleRead={onToggleRead} onDismiss={onDismiss} />;
}

function EmergencyCard({
  notif, onAction, onToggleRead, onDismiss,
}: {
  notif: Notif;
  onAction: (a: "view" | "call") => void;
  onToggleRead: () => void;
  onDismiss: () => void;
}) {
  return (
    <div className="relative rounded-2xl border border-red-200 bg-gradient-to-r from-red-50 to-rose-50/40 shadow-sm overflow-hidden group">
      <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-red-500" />
      <button
        onClick={onDismiss}
        aria-label="Ẩn thông báo"
        className="absolute top-2 right-2 w-7 h-7 rounded-lg text-red-400 hover:bg-red-100 hover:text-red-600 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
      >
        <X className="w-4 h-4" />
      </button>
      <div className="pl-5 pr-4 py-4 flex items-start gap-4">
        <div className="w-10 h-10 rounded-xl bg-red-500 text-white flex items-center justify-center shrink-0 shadow-sm">
          <AlertTriangle className="w-5 h-5" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full bg-red-600 text-white" style={{ fontWeight: 700 }}>
              Khẩn cấp
            </span>
            <div className="text-slate-900" style={{ fontWeight: 700 }}>{notif.title}</div>
            {notif.unread && <span className="w-2 h-2 rounded-full bg-red-500 shrink-0" aria-label="chưa đọc" />}
          </div>
          <div className="text-sm text-slate-700 mt-1">{notif.desc}</div>
          <div className="flex items-center gap-3 mt-1">
            <div className="text-xs text-red-600" style={{ fontWeight: 500 }}>{notif.time}</div>
            <button
              onClick={onToggleRead}
              className="text-xs text-slate-500 hover:text-slate-700"
            >
              {notif.unread ? "Đánh dấu đã đọc" : "Đánh dấu chưa đọc"}
            </button>
          </div>

          <div className="mt-3 flex flex-wrap gap-2">
            <button
              onClick={() => onAction("view")}
              className="px-3.5 py-2 rounded-lg bg-red-600 hover:bg-red-700 active:bg-red-800 text-white text-sm flex items-center gap-1.5 shadow-sm transition-colors"
              style={{ fontWeight: 600 }}
            >
              <FileText className="w-4 h-4" /> Xem bệnh án khẩn
            </button>
            <button
              onClick={() => onAction("call")}
              className="px-3.5 py-2 rounded-lg bg-white hover:bg-red-50 active:bg-red-100 text-red-700 border border-red-300 text-sm flex items-center gap-1.5 transition-colors"
              style={{ fontWeight: 600 }}
            >
              <Video className="w-4 h-4" /> Gọi Video ngay
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function StandardCard({
  notif, onAction, onToggleRead, onDismiss,
}: {
  notif: Notif;
  onAction: (a: "view" | "call") => void;
  onToggleRead: () => void;
  onDismiss: () => void;
}) {
  const isAI = notif.type === "ai";
  const tone = isAI
    ? { wrap: "bg-violet-50 text-violet-600", label: "Cập nhật AI", btn: "bg-violet-600 hover:bg-violet-700 active:bg-violet-800", icon: <Sparkles className="w-5 h-5" />, action: "Duyệt tóm tắt" }
    : { wrap: "bg-sky-50 text-sky-600",       label: "Ca khám",     btn: "bg-sky-600 hover:bg-sky-700 active:bg-sky-800",          icon: <CalendarCheck className="w-5 h-5" />, action: "Xem chi tiết" };

  return (
    <div className={`relative rounded-2xl border bg-white shadow-sm p-4 flex items-start gap-4 transition-all hover:shadow-md group ${
      notif.unread ? "border-slate-200" : "border-slate-100 opacity-90"
    }`}>
      <button
        onClick={onDismiss}
        aria-label="Ẩn thông báo"
        className="absolute top-2 right-2 w-7 h-7 rounded-lg text-slate-300 hover:bg-slate-100 hover:text-slate-600 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
      >
        <X className="w-4 h-4" />
      </button>
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${tone.wrap}`}>
        {tone.icon}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          {notif.unread && <span className="w-2 h-2 rounded-full bg-sky-500 shrink-0" aria-label="chưa đọc" />}
          <span className="text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full bg-slate-100 text-slate-600" style={{ fontWeight: 600 }}>
            {tone.label}
          </span>
          <div className="text-slate-900" style={{ fontWeight: 600 }}>{notif.title}</div>
        </div>
        <div className="text-sm text-slate-600 mt-1">{notif.desc}</div>
        <div className="flex items-center gap-3 mt-1">
          <div className="text-xs text-slate-400">{notif.time}</div>
          <button
            onClick={onToggleRead}
            className="text-xs text-slate-500 hover:text-slate-700"
          >
            {notif.unread ? "Đánh dấu đã đọc" : "Đánh dấu chưa đọc"}
          </button>
        </div>

        <div className="mt-3">
          <button
            onClick={() => onAction("view")}
            className={`px-3.5 py-2 rounded-lg text-white text-sm flex items-center gap-1.5 transition-colors ${tone.btn}`}
            style={{ fontWeight: 500 }}
          >
            <Eye className="w-4 h-4" /> {tone.action}
          </button>
        </div>
      </div>
    </div>
  );
}

function SystemCard({ notif, onDismiss }: { notif: Notif; onDismiss: () => void }) {
  return (
    <div className="rounded-xl border border-slate-100 bg-slate-50/60 p-3 flex items-center gap-3 hover:bg-slate-100/60 transition-colors">
      <div className="w-8 h-8 rounded-lg bg-white border border-slate-200 text-slate-500 flex items-center justify-center shrink-0">
        <Settings className="w-4 h-4" />
      </div>
      <div className="flex-1 min-w-0">
        <div className="text-slate-700 text-sm" style={{ fontWeight: 500 }}>{notif.title}</div>
        <div className="text-xs text-slate-500 truncate">{notif.desc} · {notif.time}</div>
      </div>
      <button
        onClick={onDismiss}
        className="w-7 h-7 rounded-lg text-slate-400 hover:bg-slate-200/60 hover:text-slate-600 flex items-center justify-center shrink-0"
        aria-label="Đóng thông báo"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}

function VideoCallModal({ patient, onClose }: { patient: string; onClose: () => void }) {
  const [muted, setMuted] = useState(false);
  const [camOff, setCamOff] = useState(false);

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-lg rounded-2xl bg-slate-900 text-white shadow-2xl overflow-hidden">
        <div className="px-5 py-3 border-b border-white/10 flex items-center justify-between">
          <div>
            <div className="text-xs text-red-300" style={{ fontWeight: 600 }}>Cuộc gọi khẩn cấp</div>
            <div style={{ fontWeight: 600 }}>{patient}</div>
          </div>
          <span className="px-2 py-0.5 rounded-full bg-red-500/20 text-red-300 text-xs flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-red-400 animate-pulse" /> Đang kết nối
          </span>
        </div>

        <div className="aspect-video bg-gradient-to-br from-slate-800 to-slate-700 flex items-center justify-center relative">
          <div className="w-20 h-20 rounded-full bg-white/10 flex items-center justify-center">
            <Video className="w-8 h-8 text-white/70" />
          </div>
          <div className="absolute bottom-3 right-3 w-24 h-16 rounded-lg bg-slate-700 border border-white/20 flex items-center justify-center text-xs text-white/60">
            Bạn
          </div>
        </div>

        <div className="px-5 py-4 flex items-center justify-center gap-3">
          <button
            onClick={() => setMuted((v) => !v)}
            className={`w-11 h-11 rounded-full flex items-center justify-center transition-colors ${
              muted ? "bg-white/20 text-white" : "bg-white text-slate-700 hover:bg-slate-100"
            }`}
            aria-label="Tắt/bật mic"
          >
            {muted ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
          </button>
          <button
            onClick={() => setCamOff((v) => !v)}
            className={`w-11 h-11 rounded-full flex items-center justify-center transition-colors ${
              camOff ? "bg-white/20 text-white" : "bg-white text-slate-700 hover:bg-slate-100"
            }`}
            aria-label="Tắt/bật camera"
          >
            {camOff ? <VideoOff className="w-5 h-5" /> : <Video className="w-5 h-5" />}
          </button>
          <button
            onClick={onClose}
            className="px-5 h-11 rounded-full bg-red-600 hover:bg-red-700 flex items-center gap-2 transition-colors"
            style={{ fontWeight: 600 }}
          >
            <PhoneOff className="w-4 h-4" /> Kết thúc
          </button>
        </div>
      </div>
    </div>
  );
}
