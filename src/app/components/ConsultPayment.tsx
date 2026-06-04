import { useState } from "react";
import {
  ArrowLeft, CheckCircle2, Copy, CreditCard, Smartphone, Building2,
  QrCode, Tag, Clock, Calendar, Video, MapPin, ShieldCheck,
  ChevronRight, Loader2, Receipt, Star,
} from "lucide-react";
import type { ConsultAppt } from "../App";
import { experts, formatVND } from "../data/consult";

type PayMethod = "momo" | "vnpay" | "banking" | "card";

const PROMO_CODES: Record<string, { label: string; discount: (price: number) => number }> = {
  CARE10:   { label: "Giảm 10%",        discount: (p) => Math.round(p * 0.1) },
  FAMILY20: { label: "Giảm 20%",        discount: (p) => Math.round(p * 0.2) },
  FIRST:    { label: "Giảm 50.000đ (lần đầu)", discount: () => 50000 },
  NEWUSER:  { label: "Giảm 30%",        discount: (p) => Math.round(p * 0.3) },
};

function fakeTransactionId() {
  return "TXN" + Date.now().toString(36).toUpperCase().slice(-8);
}

export function ConsultPayment({
  appt,
  go,
  onBook,
}: {
  appt: ConsultAppt;
  go: (k: any) => void;
  onBook: (a: ConsultAppt) => void;
}) {
  const expert = experts.find((e) => e.name === appt.expert);

  const [method, setMethod] = useState<PayMethod>("momo");
  const [promoInput, setPromoInput] = useState("");
  const [promoApplied, setPromoApplied] = useState<string | null>(null);
  const [promoError, setPromoError] = useState("");
  const [cardNumber, setCardNumber] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCvv, setCardCvv] = useState("");
  const [cardName, setCardName] = useState("");
  const [step, setStep] = useState<"form" | "processing" | "success">("form");
  const [txnId] = useState(fakeTransactionId);
  const [copied, setCopied] = useState(false);

  const discount = promoApplied ? PROMO_CODES[promoApplied].discount(appt.price) : 0;
  const total = Math.max(0, appt.price - discount);

  const applyPromo = () => {
    const code = promoInput.trim().toUpperCase();
    if (PROMO_CODES[code]) {
      setPromoApplied(code);
      setPromoError("");
    } else {
      setPromoError("Mã không hợp lệ hoặc đã hết hạn.");
    }
  };

  const removePromo = () => {
    setPromoApplied(null);
    setPromoInput("");
    setPromoError("");
  };

  const pay = () => {
    if (method === "card") {
      if (!cardNumber || cardNumber.replace(/\s/g, "").length < 16) return;
      if (!cardExpiry || !cardCvv || !cardName) return;
    }
    setStep("processing");
    setTimeout(() => {
      onBook(appt);
      setStep("success");
    }, 1800);
  };

  const canPay = method !== "card" || (
    cardNumber.replace(/\s/g, "").length === 16 &&
    cardExpiry.length === 5 &&
    cardCvv.length >= 3 &&
    cardName.trim().length > 2
  );

  if (step === "processing") {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-5">
        <div className="w-20 h-20 rounded-full bg-amber-50 border-4 border-amber-200 flex items-center justify-center">
          <Loader2 className="w-9 h-9 text-amber-500 animate-spin" />
        </div>
        <div className="text-center">
          <p className="text-slate-900" style={{ fontWeight: 700, fontSize: "18px" }}>Đang xử lý thanh toán…</p>
          <p className="text-slate-500 text-sm mt-1">Vui lòng không đóng trang này.</p>
        </div>
        <div className="flex gap-1.5">
          {[0, 1, 2].map((i) => (
            <span key={i} className="w-2 h-2 rounded-full bg-amber-400 animate-bounce" style={{ animationDelay: `${i * 0.15}s` }} />
          ))}
        </div>
      </div>
    );
  }

  if (step === "success") {
    const now = new Date();
    const timeStr = `${now.getHours().toString().padStart(2, "0")}:${now.getMinutes().toString().padStart(2, "0")} — ${now.getDate().toString().padStart(2, "0")}/${(now.getMonth() + 1).toString().padStart(2, "0")}/${now.getFullYear()}`;
    const methodLabel: Record<PayMethod, string> = {
      momo: "Ví MoMo",
      vnpay: "VNPay",
      banking: "Chuyển khoản ngân hàng",
      card: "Thẻ tín dụng/ghi nợ",
    };

    return (
      <div className="max-w-lg mx-auto">
        {/* Success header */}
        <div className="bg-gradient-to-br from-emerald-500 to-teal-600 rounded-2xl p-8 text-white text-center shadow-lg">
          <div className="w-16 h-16 mx-auto rounded-full bg-white/20 flex items-center justify-center mb-4">
            <CheckCircle2 className="w-9 h-9 text-white" />
          </div>
          <p style={{ fontWeight: 700, fontSize: "22px" }}>Thanh toán thành công!</p>
          <p className="text-emerald-100 text-sm mt-1">Lịch tư vấn đã được xác nhận</p>
          <div className="mt-4 inline-flex items-center gap-2 bg-white/15 rounded-xl px-4 py-2">
            <Receipt className="w-4 h-4" />
            <span className="text-sm" style={{ fontWeight: 600 }}>{txnId}</span>
            <button
              onClick={() => { navigator.clipboard?.writeText(txnId); setCopied(true); setTimeout(() => setCopied(false), 2000); }}
              className="ml-1 opacity-70 hover:opacity-100"
            >
              {copied ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>

        {/* Receipt body */}
        <div className="mt-4 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          {/* Expert strip */}
          <div className="p-5 flex items-center gap-3 border-b border-slate-100">
            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-sky-400 to-emerald-400 text-white flex items-center justify-center" style={{ fontWeight: 700, fontSize: "15px" }}>
              {appt.expert.split(" ").slice(-2).map((p) => p[0]).join("")}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-slate-900 truncate" style={{ fontWeight: 600 }}>{appt.expert}</p>
              <p className="text-sm text-slate-500">{appt.field}</p>
            </div>
            {expert && (
              <div className="flex items-center gap-1 text-amber-600 text-sm">
                <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                <span style={{ fontWeight: 600 }}>{expert.rating}</span>
              </div>
            )}
          </div>

          {/* Appointment details */}
          <div className="p-5 space-y-3 border-b border-slate-100">
            <ReceiptRow icon={<Calendar className="w-4 h-4 text-slate-400" />} label="Thời gian" value={`${appt.weekday}, ${appt.date} · ${appt.time}`} />
            <ReceiptRow icon={<Clock className="w-4 h-4 text-slate-400" />} label="Thời lượng" value={`${appt.duration} phút`} />
            <ReceiptRow
              icon={appt.mode === "online" ? <Video className="w-4 h-4 text-slate-400" /> : <MapPin className="w-4 h-4 text-slate-400" />}
              label="Hình thức"
              value={appt.mode === "online" ? "Tư vấn online" : "Tại phòng khám"}
            />
          </div>

          {/* Payment breakdown */}
          <div className="p-5 space-y-2.5 border-b border-slate-100">
            <div className="flex justify-between text-sm">
              <span className="text-slate-500">Phí tư vấn</span>
              <span className="text-slate-800" style={{ fontWeight: 500 }}>{formatVND(appt.price)}</span>
            </div>
            {discount > 0 && (
              <div className="flex justify-between text-sm">
                <span className="text-emerald-600">Mã giảm giá ({promoApplied})</span>
                <span className="text-emerald-600" style={{ fontWeight: 500 }}>−{formatVND(discount)}</span>
              </div>
            )}
            <div className="flex justify-between items-center pt-2 border-t border-dashed border-slate-200">
              <span className="text-slate-900" style={{ fontWeight: 600 }}>Tổng đã thanh toán</span>
              <span className="text-emerald-700" style={{ fontWeight: 700, fontSize: "20px" }}>{formatVND(total)}</span>
            </div>
          </div>

          {/* Transaction meta */}
          <div className="p-5 space-y-2.5">
            <ReceiptRow label="Phương thức" value={methodLabel[method]} />
            <ReceiptRow label="Thời gian TT" value={timeStr} />
            <ReceiptRow label="Trạng thái" value="Thành công" valueClass="text-emerald-600" />
          </div>
        </div>

        {/* Notice */}
        <div className="mt-4 flex items-start gap-2.5 bg-sky-50 border border-sky-100 rounded-xl p-4 text-sm text-sky-800">
          <ShieldCheck className="w-4 h-4 mt-0.5 shrink-0 text-sky-500" />
          <span>Chuyên gia sẽ xác nhận và gửi link tư vấn trước <strong>30 phút</strong>. Kiểm tra email.</span>
        </div>

        {/* Actions */}
        <div className="mt-5 flex gap-3">
          <button
            onClick={() => go("consult-appointments")}
            className="flex-1 h-11 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm flex items-center justify-center gap-1.5"
            style={{ fontWeight: 600 }}
          >
            Xem lịch của tôi <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Header */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => go("consult-booking")}
          className="w-10 h-10 rounded-xl border border-slate-200 hover:bg-slate-50 flex items-center justify-center"
        >
          <ArrowLeft className="w-4 h-4 text-slate-600" />
        </button>
        <div>
          <h2 className="text-slate-900" style={{ fontSize: "24px", fontWeight: 700 }}>Thanh toán</h2>
          <p className="text-slate-500 text-sm mt-0.5">Hoàn tất thanh toán để xác nhận lịch tư vấn.</p>
        </div>
      </div>

      <div className="grid lg:grid-cols-5 gap-6">
        {/* Left: Payment method */}
        <div className="lg:col-span-3 space-y-5">
          {/* Method selector */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
            <p className="text-slate-900 mb-4" style={{ fontWeight: 600 }}>Phương thức thanh toán</p>
            <div className="space-y-2.5">
              <MethodOption
                id="momo"
                active={method === "momo"}
                onClick={() => setMethod("momo")}
                icon={<MomoIcon />}
                label="Ví MoMo"
                desc="Thanh toán qua ví điện tử MoMo"
                badge="Phổ biến"
              />
              <MethodOption
                id="vnpay"
                active={method === "vnpay"}
                onClick={() => setMethod("vnpay")}
                icon={<VNPayIcon />}
                label="VNPay"
                desc="QR hoặc cổng thanh toán VNPay"
              />
              <MethodOption
                id="banking"
                active={method === "banking"}
                onClick={() => setMethod("banking")}
                icon={<Building2 className="w-5 h-5 text-blue-600" />}
                label="Chuyển khoản ngân hàng"
                desc="Vietcombank, BIDV, Techcombank…"
              />
              <MethodOption
                id="card"
                active={method === "card"}
                onClick={() => setMethod("card")}
                icon={<CreditCard className="w-5 h-5 text-violet-600" />}
                label="Thẻ tín dụng / Ghi nợ"
                desc="Visa, Mastercard, JCB"
              />
            </div>
          </div>

          {/* Method-specific UI */}
          {method === "momo" && (
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-xl bg-pink-50 flex items-center justify-center">
                  <QrCode className="w-5 h-5 text-pink-600" />
                </div>
                <div>
                  <p className="text-slate-900 text-sm" style={{ fontWeight: 600 }}>Quét mã QR MoMo</p>
                  <p className="text-xs text-slate-500">Mở app MoMo → Quét QR → Thanh toán</p>
                </div>
              </div>
              <div className="flex justify-center">
                <div className="w-44 h-44 rounded-xl border-2 border-dashed border-pink-200 bg-pink-50 flex flex-col items-center justify-center gap-2">
                  <QrCode className="w-16 h-16 text-pink-400" />
                  <span className="text-xs text-pink-500" style={{ fontWeight: 500 }}>QR tự động tạo</span>
                </div>
              </div>
              <p className="text-center text-xs text-slate-400 mt-3">Mã có hiệu lực trong <span className="text-pink-600" style={{ fontWeight: 600 }}>15 phút</span></p>
            </div>
          )}

          {method === "vnpay" && (
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center">
                  <QrCode className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <p className="text-slate-900 text-sm" style={{ fontWeight: 600 }}>Quét mã QR VNPay</p>
                  <p className="text-xs text-slate-500">Hỗ trợ hầu hết ứng dụng ngân hàng</p>
                </div>
              </div>
              <div className="flex justify-center">
                <div className="w-44 h-44 rounded-xl border-2 border-dashed border-blue-200 bg-blue-50 flex flex-col items-center justify-center gap-2">
                  <QrCode className="w-16 h-16 text-blue-400" />
                  <span className="text-xs text-blue-500" style={{ fontWeight: 500 }}>QR tự động tạo</span>
                </div>
              </div>
              <p className="text-center text-xs text-slate-400 mt-3">Thanh toán nhanh · Bảo mật OTP</p>
            </div>
          )}

          {method === "banking" && (
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3">
              <p className="text-slate-900 text-sm" style={{ fontWeight: 600 }}>Thông tin chuyển khoản</p>
              <BankRow label="Ngân hàng" value="Vietcombank (VCB)" />
              <BankRow label="Số tài khoản" value="1030 2697 4801" copyable />
              <BankRow label="Tên tài khoản" value="CONG TY FAMILYCARE JSC" />
              <BankRow label="Số tiền" value={formatVND(total)} highlight />
              <BankRow label="Nội dung CK" value={`FC ${appt.id}`} copyable />
              <div className="mt-2 p-3 rounded-xl bg-amber-50 border border-amber-100 text-xs text-amber-800 flex items-start gap-2">
                <span>⚠️</span>
                <span>Nhập đúng nội dung chuyển khoản để hệ thống tự động xác nhận. Lịch sẽ được kích hoạt trong vòng <strong>10 phút</strong> sau khi nhận tiền.</span>
              </div>
            </div>
          )}

          {method === "card" && (
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
              <p className="text-slate-900 text-sm mb-1" style={{ fontWeight: 600 }}>Thông tin thẻ</p>
              {/* Card number */}
              <div>
                <label className="block text-xs text-slate-500 mb-1.5">Số thẻ</label>
                <div className="relative">
                  <input
                    value={cardNumber}
                    onChange={(e) => {
                      const v = e.target.value.replace(/\D/g, "").slice(0, 16);
                      setCardNumber(v.replace(/(.{4})/g, "$1 ").trim());
                    }}
                    placeholder="0000 0000 0000 0000"
                    className="w-full h-11 px-4 pr-12 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-violet-400 tracking-widest"
                  />
                  <CreditCard className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-slate-500 mb-1.5">Ngày hết hạn</label>
                  <input
                    value={cardExpiry}
                    onChange={(e) => {
                      let v = e.target.value.replace(/\D/g, "").slice(0, 4);
                      if (v.length > 2) v = v.slice(0, 2) + "/" + v.slice(2);
                      setCardExpiry(v);
                    }}
                    placeholder="MM/YY"
                    className="w-full h-11 px-4 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-violet-400"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-500 mb-1.5">CVV / CVC</label>
                  <input
                    value={cardCvv}
                    onChange={(e) => setCardCvv(e.target.value.replace(/\D/g, "").slice(0, 4))}
                    placeholder="•••"
                    type="password"
                    className="w-full h-11 px-4 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-violet-400"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs text-slate-500 mb-1.5">Tên chủ thẻ</label>
                <input
                  value={cardName}
                  onChange={(e) => setCardName(e.target.value.toUpperCase())}
                  placeholder="NGUYEN VIET ANH"
                  className="w-full h-11 px-4 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-violet-400 tracking-wider"
                />
              </div>
              <div className="flex items-center gap-2 text-xs text-slate-400">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
                <span>Thông tin thẻ được mã hóa SSL 256-bit. FamilyCare không lưu trữ dữ liệu thẻ.</span>
              </div>
            </div>
          )}

          {/* Promo code */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
            <div className="flex items-center gap-2 mb-3">
              <Tag className="w-4 h-4 text-emerald-600" />
              <p className="text-slate-900 text-sm" style={{ fontWeight: 600 }}>Mã giảm giá</p>
            </div>
            {promoApplied ? (
              <div className="flex items-center justify-between bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-3">
                <div>
                  <span className="text-emerald-800 text-sm" style={{ fontWeight: 600 }}>{promoApplied}</span>
                  <span className="text-emerald-600 text-xs ml-2">{PROMO_CODES[promoApplied].label}</span>
                </div>
                <button onClick={removePromo} className="text-xs text-slate-500 hover:text-red-500">Xoá</button>
              </div>
            ) : (
              <div className="flex gap-2">
                <input
                  value={promoInput}
                  onChange={(e) => { setPromoInput(e.target.value); setPromoError(""); }}
                  onKeyDown={(e) => e.key === "Enter" && applyPromo()}
                  placeholder="Nhập mã (vd: CARE10)"
                  className="flex-1 h-10 px-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-emerald-400 uppercase"
                />
                <button
                  onClick={applyPromo}
                  className="px-4 h-10 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm"
                  style={{ fontWeight: 500 }}
                >
                  Áp dụng
                </button>
              </div>
            )}
            {promoError && <p className="text-xs text-red-500 mt-1.5">{promoError}</p>}
            <p className="text-xs text-slate-400 mt-2">Thử: CARE10 · FAMILY20 · FIRST · NEWUSER</p>
          </div>
        </div>

        {/* Right: Order summary */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm sticky top-6 space-y-4">
            <p className="text-slate-900" style={{ fontWeight: 600 }}>Đơn hàng</p>

            {/* Expert card */}
            <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl">
              <div className="w-11 h-11 rounded-full bg-gradient-to-br from-sky-400 to-emerald-400 text-white flex items-center justify-center text-sm" style={{ fontWeight: 700 }}>
                {appt.expert.split(" ").slice(-2).map((p) => p[0]).join("")}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-slate-900 text-sm truncate" style={{ fontWeight: 600 }}>{appt.expert}</p>
                <p className="text-xs text-slate-500">{appt.field}</p>
              </div>
            </div>

            {/* Appointment detail rows */}
            <div className="space-y-2 text-sm">
              <SummaryLine icon={<Calendar className="w-3.5 h-3.5 text-slate-400" />} label="Ngày" value={`${appt.weekday}, ${appt.date}`} />
              <SummaryLine icon={<Clock className="w-3.5 h-3.5 text-slate-400" />} label="Giờ" value={`${appt.time} (${appt.duration} phút)`} />
              <SummaryLine
                icon={appt.mode === "online" ? <Video className="w-3.5 h-3.5 text-slate-400" /> : <MapPin className="w-3.5 h-3.5 text-slate-400" />}
                label="Hình thức"
                value={appt.mode === "online" ? "Online" : "Tại phòng khám"}
              />
              <SummaryLine icon={<Smartphone className="w-3.5 h-3.5 text-slate-400" />} label="Lĩnh vực" value={appt.field} />
            </div>

            {/* Price breakdown */}
            <div className="pt-3 border-t border-slate-100 space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-slate-500">Phí tư vấn</span>
                <span className="text-slate-800" style={{ fontWeight: 500 }}>{formatVND(appt.price)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-sm">
                  <span className="text-emerald-600">Giảm giá</span>
                  <span className="text-emerald-600" style={{ fontWeight: 500 }}>−{formatVND(discount)}</span>
                </div>
              )}
              <div className="flex justify-between items-center pt-2 border-t border-dashed border-slate-200">
                <span className="text-slate-900" style={{ fontWeight: 600 }}>Tổng thanh toán</span>
                <span className="text-emerald-700" style={{ fontWeight: 700, fontSize: "20px" }}>{formatVND(total)}</span>
              </div>
            </div>

            {/* Pay button */}
            <button
              onClick={pay}
              disabled={!canPay}
              className="w-full h-12 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 disabled:from-slate-200 disabled:to-slate-200 disabled:text-slate-400 text-white flex items-center justify-center gap-2 shadow-sm"
              style={{ fontWeight: 700 }}
            >
              Thanh toán {formatVND(total)}
            </button>

            {method === "card" && !canPay && (
              <p className="text-xs text-slate-400 text-center">Vui lòng điền đầy đủ thông tin thẻ.</p>
            )}

            <div className="flex items-center justify-center gap-1.5 text-xs text-slate-400">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
              <span>Thanh toán an toàn · Bảo mật SSL</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function MethodOption({
  id, active, onClick, icon, label, desc, badge,
}: {
  id: string; active: boolean; onClick: () => void;
  icon: React.ReactNode; label: string; desc: string; badge?: string;
}) {
  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center gap-3 p-3.5 rounded-xl border text-left transition-colors ${
        active ? "border-amber-400 bg-amber-50" : "border-slate-200 hover:border-amber-200 hover:bg-slate-50"
      }`}
    >
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${active ? "bg-white shadow-sm" : "bg-slate-100"}`}>
        {icon}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="text-slate-900 text-sm" style={{ fontWeight: 600 }}>{label}</span>
          {badge && (
            <span className="px-1.5 py-0.5 rounded-full bg-amber-100 text-amber-700 text-xs" style={{ fontWeight: 500 }}>{badge}</span>
          )}
        </div>
        <p className="text-xs text-slate-500 mt-0.5">{desc}</p>
      </div>
      <div className={`w-4 h-4 rounded-full border-2 shrink-0 flex items-center justify-center ${
        active ? "border-amber-500" : "border-slate-300"
      }`}>
        {active && <div className="w-2 h-2 rounded-full bg-amber-500" />}
      </div>
    </button>
  );
}

function BankRow({ label, value, copyable, highlight }: { label: string; value: string; copyable?: boolean; highlight?: boolean }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="flex items-center justify-between py-1.5 border-b border-slate-100 last:border-0">
      <span className="text-xs text-slate-500">{label}</span>
      <div className="flex items-center gap-1.5">
        <span className={`text-sm ${highlight ? "text-emerald-700" : "text-slate-800"}`} style={{ fontWeight: highlight ? 700 : 500 }}>{value}</span>
        {copyable && (
          <button
            onClick={() => { navigator.clipboard?.writeText(value.replace(/\s/g, "")); setCopied(true); setTimeout(() => setCopied(false), 2000); }}
            className="text-slate-400 hover:text-slate-700"
          >
            {copied ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
          </button>
        )}
      </div>
    </div>
  );
}

function SummaryLine({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-center justify-between">
      <span className="flex items-center gap-1.5 text-slate-500">{icon}{label}</span>
      <span className="text-slate-700" style={{ fontWeight: 500 }}>{value}</span>
    </div>
  );
}

function ReceiptRow({ icon, label, value, valueClass }: { icon?: React.ReactNode; label: string; value: string; valueClass?: string }) {
  return (
    <div className="flex items-center justify-between text-sm">
      <span className="flex items-center gap-1.5 text-slate-500">{icon}{label}</span>
      <span className={valueClass ?? "text-slate-800"} style={{ fontWeight: 500 }}>{value}</span>
    </div>
  );
}

function MomoIcon() {
  return (
    <div className="w-7 h-7 rounded-full bg-pink-600 flex items-center justify-center">
      <span className="text-white" style={{ fontWeight: 800, fontSize: "10px" }}>M</span>
    </div>
  );
}

function VNPayIcon() {
  return (
    <div className="w-7 h-7 rounded-full bg-blue-700 flex items-center justify-center">
      <span className="text-white" style={{ fontWeight: 800, fontSize: "8px" }}>VP</span>
    </div>
  );
}
