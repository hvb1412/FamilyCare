import { useMemo, useState } from "react";
import { Search, Star, Clock, Video, MapPin, X, CheckCircle2, ArrowRight, Sparkles } from "lucide-react";
import type { ConsultAppt } from "../App";
import { experts, services, fields, formatVND, type Service } from "../data/consult";

export function ConsultServices({ go, onBook }: { go: (k: any) => void; onBook: (a: ConsultAppt) => void }) {
  const [q, setQ] = useState("");
  const [field, setField] = useState<string>("Tất cả");
  const [active, setActive] = useState<Service | null>(null);
  const [success, setSuccess] = useState<ConsultAppt | null>(null);

  const filtered = useMemo(() => {
    return services.filter((s) => {
      const matchQ = !q || s.name.toLowerCase().includes(q.toLowerCase()) || s.description.toLowerCase().includes(q.toLowerCase());
      const matchF = field === "Tất cả" || s.field === field;
      return matchQ && matchF;
    });
  }, [q, field]);

  const fieldChips = ["Tất cả", ...fields];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-slate-900" style={{ fontSize: "28px", fontWeight: 700 }}>Dịch vụ tư vấn</h2>
          <p className="text-slate-500 mt-1">Khám phá hơn {services.length} dịch vụ tư vấn cùng chuyên gia hàng đầu.</p>
        </div>
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Tìm dịch vụ, mô tả..."
            className="w-full pl-9 pr-3 h-10 rounded-xl border border-slate-200 bg-white text-sm focus:outline-none focus:border-emerald-400"
          />
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {fieldChips.map((f) => (
          <button
            key={f}
            onClick={() => setField(f)}
            className={`px-3 h-8 rounded-full text-sm border transition-colors ${
              field === f
                ? "bg-emerald-600 text-white border-emerald-600"
                : "bg-white text-slate-600 border-slate-200 hover:border-emerald-300 hover:text-emerald-700"
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
          <Sparkles className="w-10 h-10 mx-auto text-slate-300" />
          <div className="mt-3 text-slate-700" style={{ fontWeight: 600 }}>Không tìm thấy dịch vụ phù hợp</div>
          <p className="text-sm text-slate-500 mt-1">Thử bỏ bớt bộ lọc hoặc tìm với từ khoá khác.</p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((s) => {
            const ex = experts.find((e) => e.id === s.expertId)!;
            return (
              <button
                key={s.id}
                onClick={() => setActive(s)}
                className="text-left bg-white rounded-2xl border border-slate-200 p-5 shadow-sm hover:border-emerald-300 hover:shadow-md transition-all flex flex-col"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs px-2 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200" style={{ fontWeight: 500 }}>
                    {s.field}
                  </span>
                  <span className="inline-flex items-center gap-0.5 text-amber-600 text-xs">
                    <Star className="w-3 h-3 fill-amber-500 text-amber-500" /> {s.rating} <span className="text-slate-400">({s.reviews})</span>
                  </span>
                </div>
                <div className="mt-3 text-slate-900" style={{ fontSize: "16px", fontWeight: 600 }}>{s.name}</div>
                <p className="text-sm text-slate-500 mt-1 line-clamp-2">{s.description}</p>
                <div className="mt-3 flex items-center gap-2 text-xs text-slate-500">
                  <div className="w-7 h-7 rounded-full bg-gradient-to-br from-sky-400 to-emerald-400 text-white flex items-center justify-center" style={{ fontWeight: 700, fontSize: "10px" }}>
                    {ex.name.split(" ").slice(-2).map((p) => p[0]).join("")}
                  </div>
                  <span className="truncate">{ex.name}</span>
                </div>
                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                  <span className="inline-flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> {s.duration} phút</span>
                  <span className="inline-flex items-center gap-1">
                    {s.mode === "offline" ? <MapPin className="w-3.5 h-3.5" /> : <Video className="w-3.5 h-3.5" />}
                    {s.mode === "online" ? "Online" : s.mode === "offline" ? "Tại phòng khám" : "Online/Trực tiếp"}
                  </span>
                  <span className="text-emerald-700" style={{ fontWeight: 700 }}>{formatVND(s.price)}</span>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {active && (
        <ServiceDetailModal
          service={active}
          onClose={() => setActive(null)}
          onBook={(appt) => {
            onBook(appt);
            setActive(null);
            setSuccess(appt);
          }}
        />
      )}

      {success && (
        <BookingSuccessModal
          appt={success}
          onClose={() => setSuccess(null)}
          onView={() => { setSuccess(null); go("consult-appointments"); }}
        />
      )}
    </div>
  );
}

function ServiceDetailModal({ service, onClose, onBook }: { service: Service; onClose: () => void; onBook: (a: ConsultAppt) => void }) {
  const ex = experts.find((e) => e.id === service.expertId)!;
  const days = nextDays(7);
  const slots = ["09:00", "10:30", "14:00", "15:30", "19:00", "20:30"];
  const [day, setDay] = useState(days[0]);
  const [time, setTime] = useState(slots[0]);
  const [mode, setMode] = useState<"online" | "offline">(service.mode === "offline" ? "offline" : "online");
  const [reason, setReason] = useState("");

  const submit = () => {
    onBook({
      id: `C-${Math.random().toString(36).slice(2, 8).toUpperCase()}`,
      title: service.name,
      expert: ex.name,
      field: service.field,
      mode,
      date: day.date,
      weekday: day.weekday,
      time,
      duration: service.duration,
      price: service.price,
      reason: reason.trim() || undefined,
      status: "upcoming",
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 animate-in fade-in" onClick={onClose}>
      <div
        className="bg-white rounded-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto shadow-2xl animate-in zoom-in-95"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between sticky top-0 bg-white">
          <div>
            <div className="text-xs text-emerald-700">{service.field}</div>
            <h3 className="text-slate-900" style={{ fontSize: "20px", fontWeight: 700 }}>{service.name}</h3>
          </div>
          <button onClick={onClose} className="w-9 h-9 rounded-xl hover:bg-slate-100 flex items-center justify-center">
            <X className="w-5 h-5 text-slate-500" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          <div className="grid sm:grid-cols-3 gap-3 text-sm">
            <Info icon={<Clock className="w-4 h-4" />} label="Thời lượng" value={`${service.duration} phút`} />
            <Info icon={service.mode === "offline" ? <MapPin className="w-4 h-4" /> : <Video className="w-4 h-4" />} label="Hình thức" value={service.mode === "online" ? "Online" : service.mode === "offline" ? "Tại phòng khám" : "Online / Trực tiếp"} />
            <Info icon={<Star className="w-4 h-4 fill-amber-500 text-amber-500" />} label="Đánh giá" value={`${service.rating} (${service.reviews})`} />
          </div>

          <div className="bg-slate-50 rounded-xl p-4 flex items-start gap-3">
            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-sky-400 to-emerald-400 text-white flex items-center justify-center" style={{ fontWeight: 700 }}>
              {ex.name.split(" ").slice(-2).map((p) => p[0]).join("")}
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-slate-900" style={{ fontWeight: 600 }}>{ex.name}</div>
              <div className="text-xs text-slate-500">{ex.title} · {ex.yearsExp} năm kinh nghiệm</div>
              <p className="text-sm text-slate-600 mt-1">{ex.bio}</p>
            </div>
            <div className="text-emerald-700 shrink-0" style={{ fontWeight: 700 }}>{formatVND(service.price)}</div>
          </div>

          <div>
            <div className="text-sm text-slate-700 mb-2" style={{ fontWeight: 600 }}>Mô tả phiên</div>
            <p className="text-sm text-slate-600">{service.description}</p>
          </div>

          <div>
            <div className="text-sm text-slate-700 mb-2" style={{ fontWeight: 600 }}>Bạn sẽ nhận được</div>
            <ul className="space-y-1.5">
              {service.outcomes.map((o) => (
                <li key={o} className="flex items-start gap-2 text-sm text-slate-600">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 mt-0.5 shrink-0" /> {o}
                </li>
              ))}
            </ul>
          </div>

          <div className="border-t border-slate-100 pt-5 space-y-4">
            <div className="text-slate-900" style={{ fontWeight: 600 }}>Đặt lịch nhanh</div>

            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => setMode("online")}
                className={`px-3 h-10 rounded-xl border text-sm flex items-center justify-center gap-1.5 ${
                  mode === "online" ? "border-emerald-500 bg-emerald-50 text-emerald-700" : "border-slate-200 text-slate-600"
                }`}
              >
                <Video className="w-4 h-4" /> Online
              </button>
              <button
                onClick={() => setMode("offline")}
                className={`px-3 h-10 rounded-xl border text-sm flex items-center justify-center gap-1.5 ${
                  mode === "offline" ? "border-emerald-500 bg-emerald-50 text-emerald-700" : "border-slate-200 text-slate-600"
                }`}
              >
                <MapPin className="w-4 h-4" /> Tại phòng khám
              </button>
            </div>

            <div>
              <div className="text-xs text-slate-500 mb-1.5">Chọn ngày</div>
              <div className="flex gap-2 overflow-x-auto pb-1">
                {days.map((d) => (
                  <button
                    key={d.date}
                    onClick={() => setDay(d)}
                    className={`shrink-0 px-3 py-2 rounded-xl border text-xs text-center min-w-[64px] ${
                      day.date === d.date ? "border-emerald-500 bg-emerald-50 text-emerald-700" : "border-slate-200 text-slate-600"
                    }`}
                  >
                    <div>{d.weekday}</div>
                    <div style={{ fontWeight: 700 }}>{d.date.slice(0, 5)}</div>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="text-xs text-slate-500 mb-1.5">Chọn giờ</div>
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                {slots.map((s) => (
                  <button
                    key={s}
                    onClick={() => setTime(s)}
                    className={`h-9 rounded-lg border text-sm ${
                      time === s ? "border-emerald-500 bg-emerald-50 text-emerald-700" : "border-slate-200 text-slate-600"
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="text-xs text-slate-500 mb-1.5">Lý do tư vấn (tuỳ chọn)</div>
              <textarea
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                rows={3}
                placeholder="Mô tả ngắn gọn vấn đề bạn muốn được tư vấn..."
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-emerald-400 resize-none"
              />
            </div>
          </div>
        </div>

        <div className="px-6 py-4 border-t border-slate-100 flex items-center justify-between sticky bottom-0 bg-white">
          <div className="text-sm text-slate-500">Tổng <span className="text-emerald-700" style={{ fontWeight: 700 }}>{formatVND(service.price)}</span></div>
          <div className="flex gap-2">
            <button onClick={onClose} className="px-4 h-10 rounded-xl border border-slate-200 text-slate-600 text-sm hover:bg-slate-50">Đóng</button>
            <button onClick={submit} className="px-5 h-10 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm flex items-center gap-2" style={{ fontWeight: 600 }}>
              Đặt lịch ngay <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function BookingSuccessModal({ appt, onClose, onView }: { appt: ConsultAppt; onClose: () => void; onView: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 animate-in fade-in" onClick={onClose}>
      <div className="bg-white rounded-2xl w-full max-w-md p-6 shadow-2xl animate-in zoom-in-95 text-center" onClick={(e) => e.stopPropagation()}>
        <div className="w-16 h-16 mx-auto rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center">
          <CheckCircle2 className="w-9 h-9" />
        </div>
        <div className="mt-4 text-slate-900" style={{ fontSize: "20px", fontWeight: 700 }}>Đặt lịch thành công!</div>
        <p className="text-sm text-slate-500 mt-1">Phiên tư vấn của bạn đã được ghi nhận.</p>
        <div className="mt-4 bg-slate-50 rounded-xl p-4 text-left text-sm text-slate-700 space-y-1">
          <div><span className="text-slate-500">Dịch vụ:</span> <span style={{ fontWeight: 600 }}>{appt.title}</span></div>
          <div><span className="text-slate-500">Chuyên gia:</span> {appt.expert}</div>
          <div><span className="text-slate-500">Thời gian:</span> {appt.weekday}, {appt.date} · {appt.time}</div>
          <div><span className="text-slate-500">Hình thức:</span> {appt.mode === "online" ? "Online" : "Tại phòng khám"}</div>
        </div>
        <div className="mt-5 flex gap-2">
          <button onClick={onClose} className="flex-1 h-10 rounded-xl border border-slate-200 text-slate-600 text-sm hover:bg-slate-50">Đóng</button>
          <button onClick={onView} className="flex-1 h-10 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm" style={{ fontWeight: 600 }}>
            Xem lịch của tôi
          </button>
        </div>
      </div>
    </div>
  );
}

function Info({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="rounded-xl border border-slate-100 bg-slate-50 px-3 py-2.5 flex items-center gap-2">
      <span className="text-emerald-600">{icon}</span>
      <div className="min-w-0">
        <div className="text-xs text-slate-500">{label}</div>
        <div className="text-sm text-slate-800 truncate" style={{ fontWeight: 600 }}>{value}</div>
      </div>
    </div>
  );
}

export function nextDays(n: number) {
  const weekdays = ["Chủ Nhật", "Thứ Hai", "Thứ Ba", "Thứ Tư", "Thứ Năm", "Thứ Sáu", "Thứ Bảy"];
  const out: { date: string; weekday: string }[] = [];
  const today = new Date(2026, 4, 12);
  for (let i = 1; i <= n; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() + i);
    const dd = String(d.getDate()).padStart(2, "0");
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const yy = d.getFullYear();
    out.push({ date: `${dd}/${mm}/${yy}`, weekday: weekdays[d.getDay()] });
  }
  return out;
}
