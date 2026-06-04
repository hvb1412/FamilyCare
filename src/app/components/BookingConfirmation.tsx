import { useState } from "react";
import {
  Check,
  ArrowLeft,
  CheckCircle2,
  Calendar,
  Clock,
  User as UserIcon,
  Video,
  MapPin,
  Stethoscope,
  Star,
  CreditCard,
  Smartphone,
  Banknote,
  Info,
} from "lucide-react";
import { ImageWithFallback } from "./figma/ImageWithFallback";

export type BookingDraft = {
  doctor: {
    name: string;
    specialty: string;
    hospital: string;
    rating: number;
    reviews: number;
    image: string;
  };
  date: string;
  weekday: string;
  timeStart: string;
  timeEnd: string;
  patient: string;
  relation: string;
  mode: "online" | "offline";
  location: string;
  reason: string;
  fee: number;
  discount: number;
};

const FALLBACK: BookingDraft = {
  doctor: {
    name: "BS. Lê Thu Hằng",
    specialty: "Nội tổng quát",
    hospital: "Bệnh viện Gia An",
    rating: 4.9,
    reviews: 234,
    image: "https://images.unsplash.com/photo-1594824476967-48c8b964273f?w=200",
  },
  date: "02/06/2026",
  weekday: "Thứ Hai",
  timeStart: "09:00",
  timeEnd: "09:30",
  patient: "Trần Thị Mai",
  relation: "Bản thân",
  mode: "online",
  location: "Gặp qua video call",
  reason:
    "Đau đầu tái phát, mệt mỏi kéo dài 1 tuần. Đã dùng thuốc giảm đau nhưng không khỏi.",
  fee: 300000,
  discount: 30000,
};

const STEPS = ["Chọn bác sĩ", "Chọn lịch", "Xác nhận", "Hoàn tất"];
type PayMethod = "card" | "wallet" | "cash";

export function BookingConfirmation({
  draft = FALLBACK,
  onBack,
  onConfirm,
}: {
  draft?: BookingDraft;
  onBack?: () => void;
  onConfirm?: (method: PayMethod) => void;
}) {
  const [method, setMethod] = useState<PayMethod>("card");
  const total = draft.fee - draft.discount;
  const fmt = (n: number) => `${n.toLocaleString("vi-VN")} đ`;

  return (
    <div className="min-h-screen bg-[#F5F7FA] pb-32">
      <div className="max-w-[640px] mx-auto px-4 pt-8 pb-6">
        {/* Stepper */}
        <Stepper active={2} />

        {/* Main card */}
        <div className="mt-6 bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
          {/* Section 1 — Title */}
          <div className="px-6 pt-6 pb-5">
            <h1 className="text-slate-900" style={{ fontSize: "20px", fontWeight: 700 }}>
              Xác nhận thông tin đặt lịch
            </h1>
            <p className="text-slate-500 mt-1" style={{ fontSize: "14px" }}>
              Vui lòng kiểm tra lại trước khi xác nhận
            </p>
          </div>

          <Divider />

          {/* Section 2 — Doctor */}
          <div className="px-6 py-5 flex items-center gap-4">
            <ImageWithFallback
              src={draft.doctor.image}
              alt={draft.doctor.name}
              className="w-12 h-12 rounded-full object-cover ring-2 ring-white shadow-sm shrink-0"
            />
            <div className="min-w-0">
              <div className="text-slate-900" style={{ fontSize: "16px", fontWeight: 700 }}>
                {draft.doctor.name}
              </div>
              <div className="text-slate-500" style={{ fontSize: "13px" }}>
                {draft.doctor.specialty} · {draft.doctor.hospital}
              </div>
              <div className="flex items-center gap-1 mt-0.5" style={{ fontSize: "13px" }}>
                <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                <span className="text-slate-700" style={{ fontWeight: 600 }}>
                  {draft.doctor.rating}
                </span>
                <span className="text-slate-500">· {draft.doctor.reviews} đánh giá</span>
              </div>
            </div>
          </div>

          <Divider />

          {/* Section 3 — Details */}
          <div className="px-6 py-5 grid sm:grid-cols-2 gap-x-6 gap-y-4">
            <Field
              icon={<Calendar className="w-4 h-4 text-sky-500" />}
              label="Ngày khám"
              value={`${draft.weekday}, ${draft.date}`}
            />
            <Field
              icon={
                draft.mode === "online" ? (
                  <Video className="w-4 h-4 text-sky-500" />
                ) : (
                  <MapPin className="w-4 h-4 text-sky-500" />
                )
              }
              label="Hình thức"
              value={
                <span
                  className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-sky-50 text-sky-700 border border-sky-100"
                  style={{ fontWeight: 600, fontSize: "13px" }}
                >
                  {draft.mode === "online" ? (
                    <>
                      <Video className="w-3 h-3" /> Khám online
                    </>
                  ) : (
                    <>
                      <MapPin className="w-3 h-3" /> Tại phòng khám
                    </>
                  )}
                </span>
              }
            />
            <Field
              icon={<Clock className="w-4 h-4 text-sky-500" />}
              label="Giờ khám"
              value={`${draft.timeStart} – ${draft.timeEnd}`}
            />
            <Field
              icon={<MapPin className="w-4 h-4 text-sky-500" />}
              label="Địa điểm"
              value={draft.location}
            />
            <Field
              icon={<UserIcon className="w-4 h-4 text-sky-500" />}
              label="Bệnh nhân"
              value={`${draft.patient} (${draft.relation})`}
            />
            <Field
              icon={<Stethoscope className="w-4 h-4 text-sky-500" />}
              label="Chuyên khoa"
              value={draft.doctor.specialty}
            />
          </div>

          <Divider />

          {/* Section 4 — Reason */}
          <div className="px-6 py-5">
            <div className="text-slate-500" style={{ fontSize: "13px" }}>
              Lý do khám
            </div>
            <div
              className="mt-2 p-3 rounded-lg bg-slate-50 border border-slate-100 text-slate-800"
              style={{ fontSize: "14px", lineHeight: 1.6 }}
            >
              {draft.reason}
            </div>
            <div className="text-xs text-slate-500 mt-2 flex items-center gap-1.5">
              <Info className="w-3 h-3" />
              Thông tin này sẽ được chia sẻ với bác sĩ trước buổi khám
            </div>
          </div>

          <Divider />

          {/* Section 5 — Pricing */}
          <div className="px-6 py-5 space-y-2.5">
            <PriceRow label="Phí khám bệnh" value={fmt(draft.fee)} />
            <PriceRow label="Phí nền tảng" value="Miễn phí" tone="emerald" />
            <PriceRow label="Khuyến mãi" value={`–${fmt(draft.discount)}`} tone="emerald" />
            <div className="border-t-2 border-slate-200 my-3" />
            <div className="flex items-center justify-between">
              <span className="text-slate-900" style={{ fontWeight: 700 }}>
                TỔNG THANH TOÁN
              </span>
              <span className="text-sky-600" style={{ fontSize: "22px", fontWeight: 700 }}>
                {fmt(total)}
              </span>
            </div>
          </div>

          <Divider />

          {/* Section 6 — Payment method */}
          <div className="px-6 py-5">
            <div className="text-slate-700 mb-3" style={{ fontSize: "14px", fontWeight: 600 }}>
              Phương thức thanh toán
            </div>
            <div className="grid grid-cols-3 gap-2">
              <PayOption
                active={method === "card"}
                onClick={() => setMethod("card")}
                icon={<CreditCard className="w-5 h-5" />}
                label="Thẻ ngân hàng"
              />
              <PayOption
                active={method === "wallet"}
                onClick={() => setMethod("wallet")}
                icon={<Smartphone className="w-5 h-5" />}
                label="Ví điện tử"
              />
              <PayOption
                active={method === "cash"}
                onClick={() => setMethod("cash")}
                icon={<Banknote className="w-5 h-5" />}
                label="Tiền mặt tại phòng khám"
              />
            </div>
          </div>

          {/* Section 7 — Policy */}
          <div className="px-6 pb-6">
            <div className="rounded-lg bg-amber-50 border-l-[3px] border-amber-400 p-3 flex gap-2.5">
              <Info className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <div className="text-amber-900" style={{ fontSize: "13px", lineHeight: 1.55 }}>
                <span style={{ fontWeight: 600 }}>Chính sách hủy lịch:</span> Hủy miễn phí trước
                2 giờ. Sau thời gian này, phí hủy là 50.000đ.
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom action bar */}
      <div className="fixed bottom-0 inset-x-0 bg-white border-t border-slate-200 z-30">
        <div className="max-w-[640px] mx-auto px-6 py-4 flex items-center justify-between gap-3">
          <button
            onClick={onBack}
            className="px-4 h-12 rounded-xl text-slate-600 hover:bg-slate-100 inline-flex items-center gap-1.5"
            style={{ fontWeight: 500 }}
          >
            <ArrowLeft className="w-4 h-4" /> Quay lại chỉnh sửa
          </button>
          <button
            onClick={() => onConfirm?.(method)}
            className="flex-1 sm:flex-none px-6 h-12 rounded-xl bg-sky-500 hover:bg-sky-600 text-white inline-flex items-center justify-center gap-2 shadow-sm"
            style={{ fontWeight: 600, fontSize: "15px" }}
          >
            <Check className="w-5 h-5" /> Xác nhận đặt lịch
          </button>
        </div>
      </div>
    </div>
  );
}

/* ───────────────── Stepper ───────────────── */
function Stepper({ active }: { active: number }) {
  return (
    <div className="flex items-center">
      {STEPS.map((label, i) => {
        const done = i < active;
        const isActive = i === active;
        return (
          <div key={label} className="flex items-center flex-1 last:flex-none">
            <div className="flex flex-col items-center gap-1.5 shrink-0">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center text-xs ${
                  done
                    ? "bg-emerald-500 text-white"
                    : isActive
                    ? "bg-sky-500 text-white ring-4 ring-sky-100"
                    : "bg-slate-200 text-slate-500"
                }`}
                style={{ fontWeight: 600 }}
              >
                {done ? <Check className="w-4 h-4" /> : i + 1}
              </div>
              <span
                className={`text-[11px] whitespace-nowrap ${
                  isActive ? "text-sky-700" : done ? "text-emerald-700" : "text-slate-500"
                }`}
                style={{ fontWeight: isActive ? 600 : 500 }}
              >
                {label}
              </span>
            </div>
            {i < STEPS.length - 1 && (
              <div
                className={`flex-1 h-0.5 mx-2 mb-5 rounded-full ${
                  done ? "bg-emerald-400" : "bg-slate-200"
                }`}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}

function Divider() {
  return <div className="border-t border-slate-100" />;
}

function Field({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: React.ReactNode;
}) {
  return (
    <div>
      <div className="flex items-center gap-1.5 text-slate-500" style={{ fontSize: "12px" }}>
        {icon} {label}
      </div>
      <div className="mt-1 text-slate-900" style={{ fontSize: "14px", fontWeight: 500 }}>
        {value}
      </div>
    </div>
  );
}

function PriceRow({
  label,
  value,
  tone,
}: {
  label: string;
  value: string;
  tone?: "emerald";
}) {
  return (
    <div className="flex items-center justify-between text-sm">
      <span className="text-slate-600">{label}</span>
      <span
        className={tone === "emerald" ? "text-emerald-600" : "text-slate-900"}
        style={{ fontWeight: 600 }}
      >
        {value}
      </span>
    </div>
  );
}

function PayOption({
  active,
  onClick,
  icon,
  label,
}: {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
}) {
  return (
    <button
      onClick={onClick}
      className={`relative p-3 rounded-xl border text-left transition-colors ${
        active
          ? "bg-sky-50 border-sky-400 text-sky-700 ring-1 ring-sky-200"
          : "bg-white border-slate-200 text-slate-700 hover:border-slate-300"
      }`}
    >
      {active && (
        <span className="absolute top-2 right-2 w-4 h-4 rounded-full bg-sky-500 text-white flex items-center justify-center">
          <CheckCircle2 className="w-3 h-3" />
        </span>
      )}
      <div className={active ? "text-sky-600" : "text-slate-500"}>{icon}</div>
      <div className="mt-2 text-xs leading-tight" style={{ fontWeight: 600 }}>
        {label}
      </div>
    </button>
  );
}
