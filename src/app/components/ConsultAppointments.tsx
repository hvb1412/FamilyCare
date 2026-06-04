import { useMemo, useState } from "react";
import { Calendar, Clock, Video, MapPin, CheckCircle2, XCircle, Star, FileText, MessageSquare, CalendarCheck } from "lucide-react";
import type { ConsultAppt } from "../App";
import { formatVND } from "../data/consult";
import { ConsultSessionDetail } from "./ConsultSessionDetail";

type Tab = "upcoming" | "completed" | "cancelled";

export function ConsultAppointments({ go, appts, onCancel }: { go: (k: any) => void; appts: ConsultAppt[]; onCancel: (id: string, reason?: string) => void }) {
  const [tab, setTab] = useState<Tab>("upcoming");
  const [replay, setReplay] = useState<ConsultAppt | null>(null);
  const [cancelTarget, setCancelTarget] = useState<ConsultAppt | null>(null);

  const counts = useMemo(() => ({
    total: appts.length,
    upcoming: appts.filter((a) => a.status === "upcoming").length,
    completed: appts.filter((a) => a.status === "completed").length,
    cancelled: appts.filter((a) => a.status === "cancelled").length,
  }), [appts]);

  const filtered = appts.filter((a) => a.status === tab);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-slate-900" style={{ fontSize: "28px", fontWeight: 700 }}>Lịch tư vấn</h2>
        <p className="text-slate-500 mt-1">Theo dõi tất cả phiên tư vấn của bạn ở một nơi.</p>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <Pill label="Tổng phiên" value={counts.total} tone="slate" />
        <Pill label="Sắp tới" value={counts.upcoming} tone="emerald" />
        <Pill label="Đã hoàn thành" value={counts.completed} tone="teal" />
        <Pill label="Đã huỷ" value={counts.cancelled} tone="rose" />
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="flex border-b border-slate-100 px-2">
          <TabBtn active={tab === "upcoming"} onClick={() => setTab("upcoming")} label="Sắp tới" count={counts.upcoming} />
          <TabBtn active={tab === "completed"} onClick={() => setTab("completed")} label="Đã hoàn thành" count={counts.completed} />
          <TabBtn active={tab === "cancelled"} onClick={() => setTab("cancelled")} label="Đã huỷ" count={counts.cancelled} />
        </div>

        <div className="p-4">
          {filtered.length === 0 ? (
            <Empty tab={tab} go={go} />
          ) : (
            <ul className="space-y-3">
              {filtered.map((a) => (
                <ApptCard
                  key={a.id}
                  a={a}
                  onCancel={() => setCancelTarget(a)}
                  onReplay={() => setReplay(a)}
                  onFeedback={() => go("consult-feedback")}
                  onChat={() => go("expert-chat")}
                />
              ))}
            </ul>
          )}
        </div>
      </div>

      {replay && <ConsultSessionDetail appt={replay} onClose={() => setReplay(null)} />}
      {cancelTarget && (
        <CancelModal
          a={cancelTarget}
          onClose={() => setCancelTarget(null)}
          onConfirm={(reason) => { onCancel(cancelTarget.id, reason); setCancelTarget(null); }}
        />
      )}
    </div>
  );
}

function Pill({ label, value, tone }: { label: string; value: number; tone: "slate" | "emerald" | "teal" | "rose" }) {
  const map = {
    slate: "bg-slate-50 text-slate-700",
    emerald: "bg-emerald-50 text-emerald-700",
    teal: "bg-teal-50 text-teal-700",
    rose: "bg-rose-50 text-rose-700",
  }[tone];
  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex items-center justify-between">
      <div>
        <div className="text-xs text-slate-500">{label}</div>
        <div className="text-slate-900 mt-1" style={{ fontSize: "22px", fontWeight: 700 }}>{value}</div>
      </div>
      <span className={`px-2.5 py-1 rounded-full text-xs ${map}`} style={{ fontWeight: 600 }}>{label}</span>
    </div>
  );
}

function TabBtn({ active, onClick, label, count }: { active: boolean; onClick: () => void; label: string; count: number }) {
  return (
    <button
      onClick={onClick}
      className={`px-4 py-3 text-sm border-b-2 transition-colors flex items-center gap-2 ${
        active ? "border-emerald-500 text-emerald-700" : "border-transparent text-slate-500 hover:text-slate-700"
      }`}
      style={{ fontWeight: active ? 600 : 500 }}
    >
      {label}
      <span className={`text-xs px-1.5 rounded-full ${active ? "bg-emerald-100 text-emerald-700" : "bg-slate-100 text-slate-500"}`}>{count}</span>
    </button>
  );
}

function Empty({ tab, go }: { tab: Tab; go: (k: any) => void }) {
  const cfg = {
    upcoming: { title: "Bạn chưa có phiên tư vấn nào sắp tới", desc: "Đặt lịch ngay để được tư vấn cùng chuyên gia.", cta: "Đặt lịch tư vấn", to: "consult-booking" },
    completed: { title: "Chưa có phiên tư vấn nào hoàn thành", desc: "Khám phá dịch vụ và đặt phiên đầu tiên.", cta: "Đặt lịch tư vấn", to: "consult-booking" },
    cancelled: { title: "Không có phiên đã huỷ", desc: "Mọi phiên đặt của bạn đang được giữ trạng thái tốt.", cta: "Về tổng quan", to: "consult-dashboard" },
  }[tab];
  return (
    <div className="px-6 py-12 text-center">
      <div className="w-14 h-14 mx-auto rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-3">
        <Calendar className="w-6 h-6" />
      </div>
      <div className="text-slate-900" style={{ fontWeight: 600 }}>{cfg.title}</div>
      <p className="text-sm text-slate-500 mt-1">{cfg.desc}</p>
      <button
        onClick={() => go(cfg.to)}
        className="mt-4 px-4 h-10 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm inline-flex items-center gap-2"
        style={{ fontWeight: 600 }}
      >
        <CalendarCheck className="w-4 h-4" /> {cfg.cta}
      </button>
    </div>
  );
}

function ApptCard({ a, onCancel, onReplay, onFeedback, onChat }: {
  a: ConsultAppt;
  onCancel: () => void;
  onReplay: () => void;
  onFeedback: () => void;
  onChat: () => void;
}) {
  return (
    <li className="rounded-xl border border-slate-200 p-4 flex flex-wrap lg:flex-nowrap items-center gap-4">
      <div className="w-16 h-16 rounded-xl bg-emerald-100 text-emerald-700 flex flex-col items-center justify-center shrink-0">
        <span className="text-[10px] uppercase tracking-wider">{a.date.slice(3, 5)}/{a.date.slice(0, 2)}</span>
        <span style={{ fontWeight: 700, fontSize: "16px" }}>{a.time}</span>
      </div>
      <div className="flex-1 min-w-0">
        <div className="text-slate-900 truncate" style={{ fontSize: "15px", fontWeight: 600 }}>{a.title}</div>
        <div className="text-xs text-slate-500 truncate mt-0.5">{a.expert} · {a.field}</div>
        <div className="text-xs text-slate-500 mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1">
          <span className="inline-flex items-center gap-1"><Calendar className="w-3.5 h-3.5" /> {a.weekday}, {a.date}</span>
          <span className="inline-flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> {a.duration} phút</span>
          <span className="inline-flex items-center gap-1">
            {a.mode === "online" ? <Video className="w-3.5 h-3.5" /> : <MapPin className="w-3.5 h-3.5" />}
            {a.mode === "online" ? "Online" : "Trực tiếp"}
          </span>
          <span className="text-emerald-700" style={{ fontWeight: 600 }}>{formatVND(a.price)}</span>
        </div>
        {a.cancelReason && (
          <div className="text-xs text-rose-600 mt-1.5">Lý do huỷ: {a.cancelReason}</div>
        )}
      </div>
      <div className="flex items-center gap-2 shrink-0 w-full lg:w-auto justify-end">
        {a.status === "upcoming" && (
          <>
            <button onClick={onChat} className="px-3 h-9 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 text-sm inline-flex items-center gap-1.5">
              <MessageSquare className="w-4 h-4" /> Nhắn tin
            </button>
            <button className="px-3 h-9 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-sm inline-flex items-center gap-1.5" style={{ fontWeight: 600 }}>
              <Video className="w-4 h-4" /> Vào phòng
            </button>
            <button onClick={onCancel} className="px-3 h-9 rounded-lg border border-rose-200 text-rose-600 hover:bg-rose-50 text-sm">Huỷ</button>
          </>
        )}
        {a.status === "completed" && (
          <>
            <button onClick={onReplay} className="px-3 h-9 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 text-sm inline-flex items-center gap-1.5">
              <FileText className="w-4 h-4" /> Xem lại
            </button>
            <button onClick={onFeedback} className="px-3 h-9 rounded-lg bg-amber-500 hover:bg-amber-600 text-white text-sm inline-flex items-center gap-1.5" style={{ fontWeight: 600 }}>
              <Star className="w-4 h-4" /> Đánh giá
            </button>
          </>
        )}
        {a.status === "cancelled" && (
          <span className="px-3 h-9 rounded-lg bg-slate-100 text-slate-500 text-sm inline-flex items-center gap-1.5">
            <XCircle className="w-4 h-4" /> Đã huỷ
          </span>
        )}
      </div>
    </li>
  );
}


function CancelModal({ a, onClose, onConfirm }: { a: ConsultAppt; onClose: () => void; onConfirm: (reason: string) => void }) {
  const [reason, setReason] = useState("");
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 animate-in fade-in" onClick={onClose}>
      <div className="bg-white rounded-2xl w-full max-w-md p-6 shadow-2xl animate-in zoom-in-95" onClick={(e) => e.stopPropagation()}>
        <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto">
          <XCircle className="w-6 h-6" />
        </div>
        <div className="mt-3 text-center text-slate-900" style={{ fontSize: "18px", fontWeight: 700 }}>Huỷ phiên tư vấn?</div>
        <p className="text-sm text-slate-500 text-center mt-1">{a.title} · {a.weekday}, {a.date} · {a.time}</p>
        <div className="mt-4">
          <div className="text-xs text-slate-500 mb-1.5">Lý do huỷ (tuỳ chọn)</div>
          <textarea
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            rows={3}
            placeholder="Vd: Bận đột xuất, đổi lịch khác..."
            className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-rose-400 resize-none"
          />
        </div>
        <div className="mt-5 flex gap-2">
          <button onClick={onClose} className="flex-1 h-10 rounded-xl border border-slate-200 text-slate-600 text-sm hover:bg-slate-50">Giữ lịch</button>
          <button onClick={() => onConfirm(reason.trim() || "Người dùng huỷ")} className="flex-1 h-10 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm" style={{ fontWeight: 600 }}>
            Xác nhận huỷ
          </button>
        </div>
      </div>
    </div>
  );
}

