import { useMemo, useState, useEffect } from "react";
import {
  Search, Star, Clock, Video, MapPin, ArrowRight, ArrowLeft,
  Calendar, CheckCircle2, Sparkles, ChevronRight, X,
} from "lucide-react";
import type { ConsultAppt } from "../App";
import { experts, services, fields, formatVND, type Service } from "../data/consult";
import { nextDays } from "./ConsultServices";

type Step = 1 | 2 | 3;

const SLOTS = ["08:30", "09:00", "10:30", "14:00", "15:30", "16:30", "19:00", "20:00", "20:30"];

export function ConsultBooking({
  go,
  onBook,
  onPay,
  preset,
  onPresetConsumed,
}: {
  go: (k: any) => void;
  onBook: (a: ConsultAppt) => void;
  onPay?: (a: ConsultAppt) => void;
  preset?: { expertId: string } | null;
  onPresetConsumed?: () => void;
}) {
  const days = useMemo(() => nextDays(14), []);

  // Resolve preset service once on mount
  const presetService = useMemo(() => {
    if (!preset?.expertId) return null;
    return services.find((s) => s.expertId === preset.expertId) ?? null;
  }, [preset]);

  // Step 1 state
  const [q, setQ] = useState("");
  const [field, setField] = useState("Tất cả");
  const [selectedService, setSelectedService] = useState<Service | null>(presetService);

  // Step 2 state
  const [mode, setMode] = useState<"online" | "offline">(
    presetService?.mode === "offline" ? "offline" : "online"
  );
  const [day, setDay] = useState(days[0]);
  const [time, setTime] = useState("");
  const [reason, setReason] = useState("");

  // Navigation — jump to step 2 if preset provided
  const [step, setStep] = useState<Step>(presetService ? 2 : 1);

  // Clear preset from parent after consuming it
  useEffect(() => {
    if (presetService) onPresetConsumed?.();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filtered = useMemo(() => {
    return services.filter((s) => {
      const matchQ = !q || s.name.toLowerCase().includes(q.toLowerCase()) || s.field.toLowerCase().includes(q.toLowerCase());
      const matchF = field === "Tất cả" || s.field === field;
      return matchQ && matchF;
    });
  }, [q, field]);

  const expert = selectedService ? experts.find((e) => e.id === selectedService.expertId) : null;

  const selectService = (s: Service) => {
    setSelectedService(s);
    setMode(s.mode === "offline" ? "offline" : "online");
    setTime("");
    setReason("");
    setStep(2);
  };

  const goToConfirm = () => {
    if (!selectedService || !time) return;
    setStep(3);
  };

  const submit = () => {
    if (!selectedService || !expert || !time) return;
    const appt: ConsultAppt = {
      id: `C-${Math.random().toString(36).slice(2, 8).toUpperCase()}`,
      title: selectedService.name,
      expert: expert.name,
      field: selectedService.field,
      mode,
      date: day.date,
      weekday: day.weekday,
      time,
      duration: selectedService.duration,
      price: selectedService.price,
      reason: reason.trim() || undefined,
      status: "upcoming",
    };
    if (onPay) onPay(appt);
    else { onBook(appt); go("consult-appointments"); }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        {step > 1 && (
          <button
            onClick={() => setStep((s) => (s - 1) as Step)}
            className="w-10 h-10 rounded-xl border border-slate-200 hover:bg-slate-50 flex items-center justify-center shrink-0"
          >
            <ArrowLeft className="w-4 h-4 text-slate-600" />
          </button>
        )}
        <div className="flex-1 min-w-0">
          <h2 className="text-slate-900" style={{ fontSize: "26px", fontWeight: 700 }}>
            {step === 1 ? "Chọn dịch vụ tư vấn" : step === 2 ? "Chọn lịch hẹn" : "Xác nhận đặt lịch"}
          </h2>
          <p className="text-slate-500 text-sm mt-0.5">
            {step === 1 ? `${services.length} dịch vụ từ các chuyên gia hàng đầu`
              : step === 2 ? `${selectedService?.name} · ${expert?.name}`
              : "Kiểm tra thông tin trước khi thanh toán"}
          </p>
        </div>
      </div>

      {/* Stepper */}
      <StepIndicator current={step} />

      {/* ─── Step 1: Browse services ─── */}
      {step === 1 && (
        <div className="space-y-5">
          {/* Search + Filter */}
          <div className="flex flex-wrap gap-3 items-center">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Tìm dịch vụ, chuyên khoa..."
                className="w-full pl-9 pr-3 h-10 rounded-xl border border-slate-200 bg-white text-sm focus:outline-none focus:border-emerald-400"
              />
            </div>
            <div className="flex flex-wrap gap-2">
              {["Tất cả", ...fields].map((f) => (
                <button
                  key={f}
                  onClick={() => setField(f)}
                  className={`px-3 h-8 rounded-full text-sm border transition-colors ${
                    field === f
                      ? "bg-emerald-600 text-white border-emerald-600"
                      : "bg-white text-slate-600 border-slate-200 hover:border-emerald-300"
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>

          {filtered.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
              <Sparkles className="w-10 h-10 mx-auto text-slate-300 mb-3" />
              <div className="text-slate-700" style={{ fontWeight: 600 }}>Không tìm thấy dịch vụ phù hợp</div>
              <p className="text-sm text-slate-500 mt-1">Thử bỏ bớt bộ lọc hoặc tìm từ khoá khác.</p>
              <button onClick={() => { setQ(""); setField("Tất cả"); }} className="mt-3 text-sm text-emerald-600 hover:underline">Xoá bộ lọc</button>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filtered.map((s) => {
                const ex = experts.find((e) => e.id === s.expertId)!;
                return (
                  <button
                    key={s.id}
                    onClick={() => selectService(s)}
                    className="text-left bg-white rounded-2xl border border-slate-200 p-5 shadow-sm hover:border-emerald-400 hover:shadow-md transition-all flex flex-col group"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs px-2 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200" style={{ fontWeight: 500 }}>{s.field}</span>
                      <span className="inline-flex items-center gap-0.5 text-amber-600 text-xs">
                        <Star className="w-3 h-3 fill-amber-500 text-amber-500" /> {s.rating}
                        <span className="text-slate-400 ml-0.5">({s.reviews})</span>
                      </span>
                    </div>
                    <div className="mt-3 text-slate-900" style={{ fontSize: "15px", fontWeight: 600 }}>{s.name}</div>
                    <p className="text-sm text-slate-500 mt-1 line-clamp-2 flex-1">{s.description}</p>
                    <div className="mt-3 flex items-center gap-2 text-xs text-slate-500">
                      <div className="w-7 h-7 rounded-full bg-gradient-to-br from-sky-400 to-emerald-400 text-white flex items-center justify-center text-[10px]" style={{ fontWeight: 700 }}>
                        {ex.name.split(" ").slice(-2).map((p) => p[0]).join("")}
                      </div>
                      <span className="truncate">{ex.name}</span>
                      {ex.online && <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0" title="Đang online" />}
                    </div>
                    <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                      <div className="flex items-center gap-3 text-xs text-slate-500">
                        <span className="inline-flex items-center gap-1"><Clock className="w-3.5 h-3.5" />{s.duration} phút</span>
                        <span className="inline-flex items-center gap-1">
                          {s.mode === "offline" ? <MapPin className="w-3.5 h-3.5" /> : <Video className="w-3.5 h-3.5" />}
                          {s.mode === "online" ? "Online" : s.mode === "offline" ? "Trực tiếp" : "Online/Trực tiếp"}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-emerald-700 text-sm" style={{ fontWeight: 700 }}>{formatVND(s.price)}</span>
                        <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-emerald-500 transition-colors" />
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ─── Step 2: Pick schedule ─── */}
      {step === 2 && selectedService && expert && (
        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-5">
            {/* Service summary strip */}
            <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 flex items-center gap-3">
              <div className="flex-1 min-w-0">
                <div className="text-sm text-emerald-800" style={{ fontWeight: 600 }}>{selectedService.name}</div>
                <div className="text-xs text-emerald-700 mt-0.5 flex items-center gap-3">
                  <span className="inline-flex items-center gap-1"><Clock className="w-3 h-3" />{selectedService.duration} phút</span>
                  <span className="inline-flex items-center gap-1"><Star className="w-3 h-3 fill-amber-400 text-amber-400" />{selectedService.rating}</span>
                  <span style={{ fontWeight: 700 }}>{formatVND(selectedService.price)}</span>
                </div>
              </div>
              <button
                onClick={() => setStep(1)}
                className="text-xs text-emerald-700 hover:text-emerald-900 flex items-center gap-1 px-3 h-8 rounded-lg border border-emerald-300 hover:bg-emerald-100 shrink-0"
              >
                <X className="w-3.5 h-3.5" /> Đổi
              </button>
            </div>

            {/* Expert card */}
            <Section title="Chuyên gia phụ trách">
              <div className="flex items-start gap-3">
                <div className="w-14 h-14 rounded-full bg-gradient-to-br from-sky-400 to-emerald-400 text-white flex items-center justify-center shrink-0" style={{ fontWeight: 700 }}>
                  {expert.name.split(" ").slice(-2).map((p) => p[0]).join("")}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-slate-900" style={{ fontWeight: 600 }}>{expert.name}</span>
                    {expert.online && (
                      <span className="inline-flex items-center gap-1 text-xs text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />Đang online
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-slate-500 mt-0.5">{expert.title} · {expert.yearsExp} năm kinh nghiệm</div>
                  <div className="flex items-center gap-1 mt-1 text-xs text-amber-600">
                    {[1,2,3,4,5].map((n) => (
                      <Star key={n} className={`w-3.5 h-3.5 ${expert.rating >= n ? "fill-amber-400 text-amber-400" : "text-slate-200"}`} />
                    ))}
                    <span className="ml-1 text-slate-500">{expert.rating} ({expert.reviews} đánh giá)</span>
                  </div>
                  <p className="text-sm text-slate-600 mt-2">{expert.bio}</p>
                </div>
              </div>
            </Section>

            {/* Mode */}
            {selectedService.mode === "both" && (
              <Section title="Hình thức tư vấn">
                <div className="grid grid-cols-2 gap-3">
                  <ModeCard active={mode === "online"} onClick={() => setMode("online")} icon={<Video className="w-5 h-5" />} title="Online" desc="Gọi video tiện lợi tại nhà." />
                  <ModeCard active={mode === "offline"} onClick={() => setMode("offline")} icon={<MapPin className="w-5 h-5" />} title="Tại phòng khám" desc="Gặp trực tiếp tại FamilyCare." />
                </div>
              </Section>
            )}

            {/* Date */}
            <Section title="Chọn ngày">
              <div className="flex gap-2 overflow-x-auto pb-1">
                {days.map((d) => (
                  <button
                    key={d.date}
                    onClick={() => setDay(d)}
                    className={`shrink-0 px-3 py-2 rounded-xl border text-xs text-center min-w-[70px] transition-colors ${
                      day.date === d.date
                        ? "border-emerald-500 bg-emerald-50 text-emerald-700"
                        : "border-slate-200 text-slate-600 hover:border-emerald-300"
                    }`}
                  >
                    <div className="text-[10px]">{d.weekday}</div>
                    <div style={{ fontWeight: 700 }}>{d.date.slice(0, 5)}</div>
                  </button>
                ))}
              </div>
            </Section>

            {/* Time */}
            <Section title="Chọn giờ">
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                {SLOTS.map((s) => (
                  <button
                    key={s}
                    onClick={() => setTime(s)}
                    className={`h-10 rounded-lg border text-sm transition-colors ${
                      time === s
                        ? "border-emerald-500 bg-emerald-50 text-emerald-700"
                        : "border-slate-200 text-slate-600 hover:border-emerald-300"
                    }`}
                    style={{ fontWeight: time === s ? 600 : 400 }}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </Section>

            {/* Reason */}
            <Section title="Lý do tư vấn (tuỳ chọn)">
              <textarea
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                rows={3}
                placeholder="Mô tả ngắn gọn vấn đề bạn muốn được tư vấn..."
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-emerald-400 resize-none"
              />
            </Section>
          </div>

          {/* Sidebar summary */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm sticky top-6 space-y-4">
              <div className="text-slate-900" style={{ fontWeight: 600 }}>Tóm tắt</div>
              <SummaryRow label="Dịch vụ" value={selectedService.name} />
              <SummaryRow label="Chuyên gia" value={expert.name} />
              <SummaryRow
                label="Hình thức"
                value={mode === "online" ? "Online" : "Tại phòng khám"}
                icon={mode === "online" ? <Video className="w-3.5 h-3.5" /> : <MapPin className="w-3.5 h-3.5" />}
              />
              <SummaryRow
                label="Ngày"
                value={`${day.weekday}, ${day.date.slice(0, 5)}`}
                icon={<Calendar className="w-3.5 h-3.5" />}
              />
              <SummaryRow label="Giờ" value={time || "Chưa chọn"} />
              <SummaryRow label="Thời lượng" value={`${selectedService.duration} phút`} />
              <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                <span className="text-sm text-slate-500">Phí dịch vụ</span>
                <span className="text-emerald-700" style={{ fontWeight: 700, fontSize: "18px" }}>{formatVND(selectedService.price)}</span>
              </div>
              <button
                disabled={!time}
                onClick={goToConfirm}
                className="w-full h-11 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-200 disabled:text-slate-400 text-white text-sm flex items-center justify-center gap-2"
                style={{ fontWeight: 600 }}
              >
                Tiếp theo <ArrowRight className="w-4 h-4" />
              </button>
              {!time && <p className="text-xs text-slate-400 text-center">Vui lòng chọn giờ tư vấn.</p>}
            </div>
          </div>
        </div>
      )}

      {/* ─── Step 3: Confirm ─── */}
      {step === 3 && selectedService && expert && (
        <div className="max-w-xl mx-auto space-y-4">
          {/* Expert */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-gradient-to-br from-sky-400 to-emerald-400 text-white flex items-center justify-center shrink-0" style={{ fontWeight: 700 }}>
              {expert.name.split(" ").slice(-2).map((p) => p[0]).join("")}
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-slate-900" style={{ fontWeight: 700 }}>{expert.name}</div>
              <div className="text-xs text-slate-500 mt-0.5">{expert.title}</div>
              <div className="flex items-center gap-1 mt-1">
                {[1,2,3,4,5].map((n) => (
                  <Star key={n} className={`w-3.5 h-3.5 ${expert.rating >= n ? "fill-amber-400 text-amber-400" : "text-slate-200"}`} />
                ))}
                <span className="text-xs text-slate-500 ml-1">{expert.rating}</span>
              </div>
            </div>
          </div>

          {/* Details */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3">
            <div className="text-slate-900 mb-1" style={{ fontWeight: 600 }}>Chi tiết đặt lịch</div>
            <ConfirmRow label="Dịch vụ" value={selectedService.name} />
            <ConfirmRow label="Chuyên khoa" value={selectedService.field} />
            <ConfirmRow label="Hình thức" value={mode === "online" ? "Tư vấn Online" : "Tại phòng khám FamilyCare"} />
            <ConfirmRow label="Thời gian" value={`${day.weekday}, ${day.date} · ${time}`} />
            <ConfirmRow label="Thời lượng" value={`${selectedService.duration} phút`} />
            {reason && <ConfirmRow label="Lý do" value={reason} />}
          </div>

          {/* What you get */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
            <div className="text-slate-900 mb-3" style={{ fontWeight: 600 }}>Bạn sẽ nhận được</div>
            <ul className="space-y-2">
              {selectedService.outcomes.map((o) => (
                <li key={o} className="flex items-start gap-2.5 text-sm text-slate-600">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 mt-0.5 shrink-0" />{o}
                </li>
              ))}
            </ul>
          </div>

          {/* Price + CTA */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-slate-500">Phí dịch vụ</span>
              <span className="text-emerald-700" style={{ fontWeight: 700, fontSize: "22px" }}>{formatVND(selectedService.price)}</span>
            </div>
            <button
              onClick={submit}
              className="w-full h-12 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white flex items-center justify-center gap-2 shadow-sm"
              style={{ fontWeight: 700 }}
            >
              Tiến hành thanh toán <ArrowRight className="w-4 h-4" />
            </button>
            <p className="text-xs text-slate-400 text-center">Bằng cách đặt lịch, bạn đồng ý với điều khoản dịch vụ của FamilyCare.</p>
          </div>
        </div>
      )}
    </div>
  );
}

/* ── Sub-components ── */

function StepIndicator({ current }: { current: Step }) {
  const steps = [
    { n: 1, label: "Chọn dịch vụ" },
    { n: 2, label: "Chọn lịch" },
    { n: 3, label: "Xác nhận" },
  ];
  return (
    <div className="flex items-center gap-0">
      {steps.map((s, i) => (
        <div key={s.n} className="flex items-center gap-0 flex-1">
          <div className="flex items-center gap-2">
            <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs shrink-0 transition-colors ${
              current > s.n
                ? "bg-emerald-500 text-white"
                : current === s.n
                ? "bg-emerald-600 text-white"
                : "bg-slate-100 text-slate-400"
            }`} style={{ fontWeight: 700 }}>
              {current > s.n ? <CheckCircle2 className="w-4 h-4" /> : s.n}
            </div>
            <span className={`text-sm hidden sm:block ${current === s.n ? "text-emerald-700" : current > s.n ? "text-slate-500" : "text-slate-400"}`}
              style={{ fontWeight: current === s.n ? 600 : 400 }}>
              {s.label}
            </span>
          </div>
          {i < steps.length - 1 && (
            <div className={`flex-1 h-0.5 mx-3 ${current > s.n ? "bg-emerald-400" : "bg-slate-200"}`} />
          )}
        </div>
      ))}
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
      <div className="text-slate-900 mb-3" style={{ fontWeight: 600 }}>{title}</div>
      {children}
    </div>
  );
}

function ModeCard({ active, onClick, icon, title, desc }: { active: boolean; onClick: () => void; icon: React.ReactNode; title: string; desc: string }) {
  return (
    <button
      onClick={onClick}
      className={`text-left rounded-xl border p-4 flex items-start gap-3 transition-colors ${
        active ? "border-emerald-500 bg-emerald-50" : "border-slate-200 hover:border-emerald-300"
      }`}
    >
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${active ? "bg-emerald-600 text-white" : "bg-slate-100 text-slate-600"}`}>
        {icon}
      </div>
      <div>
        <div className="text-slate-900" style={{ fontWeight: 600 }}>{title}</div>
        <p className="text-xs text-slate-500 mt-0.5">{desc}</p>
      </div>
    </button>
  );
}

function SummaryRow({ label, value, icon }: { label: string; value: string; icon?: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-3 text-sm">
      <span className="text-slate-500 shrink-0">{label}</span>
      <span className="text-slate-800 text-right inline-flex items-center gap-1.5" style={{ fontWeight: 500 }}>{icon}{value}</span>
    </div>
  );
}

function ConfirmRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-3 py-2 border-b border-slate-100 last:border-0 text-sm">
      <span className="text-slate-500 shrink-0">{label}</span>
      <span className="text-slate-800 text-right" style={{ fontWeight: 500 }}>{value}</span>
    </div>
  );
}
