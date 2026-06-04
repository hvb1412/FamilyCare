import {
  ShieldCheck,
  Stethoscope,
  MessageCircleHeart,
  ArrowRight,
  CheckCircle2,
  XCircle,
  Sparkles,
  Lock,
  Clock,
  HeartPulse,
  Users,
  Bot,
} from "lucide-react";
import { ImageWithFallback } from "./figma/ImageWithFallback";
import type { ViewKey } from "./Sidebar";

export function Landing({ go }: { go: (k: ViewKey) => void }) {
  return (
    <div className="space-y-20">
      {/* HERO — primary value + dual CTA */}
      <section className="grid lg:grid-cols-[55fr_45fr] gap-10 items-center min-h-[calc(100vh-160px)]">
        <div className="space-y-6">
          <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-50 text-emerald-700 text-sm">
            <Sparkles className="w-4 h-4" /> Tư vấn ban đầu miễn phí · Không cần đăng ký
          </span>
          <h1 className="text-slate-900" style={{ fontSize: "46px", lineHeight: 1.12, fontWeight: 700 }}>
            Hỏi AI trước.<br />
            Đặt lịch khám khi <span className="bg-gradient-to-r from-sky-500 to-emerald-500 bg-clip-text text-transparent">thật sự cần</span>.
          </h1>
          <p className="text-slate-600 max-w-xl" style={{ fontSize: "17px", lineHeight: 1.65 }}>
            FamilyCare là trợ lý sức khỏe gia đình. Bắt đầu bằng một cuộc trò chuyện miễn phí với AI —
            nếu cần can thiệp y tế, hệ thống kết nối bạn với bác sĩ gia đình hoặc đặt lịch chuyên khoa minh bạch.
          </p>
          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => go("chatbot-guest")}
              className="px-6 py-3 rounded-xl bg-sky-500 hover:bg-sky-600 text-white inline-flex items-center gap-2 shadow-sm"
              style={{ fontWeight: 600 }}
            >
              <Bot className="w-4 h-4" /> Thử chatbot miễn phí
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              onClick={() => go("auth-login")}
              className="px-6 py-3 rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 inline-flex items-center gap-2"
            >
              <Stethoscope className="w-4 h-4" /> Tìm bác sĩ phù hợp
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
          <p className="text-xs text-slate-500 -mt-1">
            Không cần email · Không lưu hội thoại nếu bạn không đăng ký · Thoát bất cứ lúc nào.
          </p>
          <div className="flex flex-wrap gap-x-6 gap-y-3 pt-3 text-sm text-slate-600">
            <Trust icon={<Lock className="w-4 h-4" />} text="Mã hoá hồ sơ" />
            <Trust icon={<Stethoscope className="w-4 h-4" />} text="Bác sĩ thật, được cấp phép" />
            <Trust icon={<Clock className="w-4 h-4" />} text="Phản hồi dưới 60 giây" />
          </div>
        </div>
        <div className="relative">
          <div className="absolute -inset-6 bg-gradient-to-tr from-sky-100 via-emerald-100 to-white rounded-[40px] blur-2xl opacity-70" />
          <div className="relative rounded-3xl overflow-hidden border border-white shadow-xl">
            <ImageWithFallback
              src="https://images.unsplash.com/photo-1576091160550-2173dba999ef?w=1200"
              alt="Bác sĩ tư vấn cho bệnh nhân"
              className="w-full h-[420px] object-cover"
            />
          </div>
          <div className="absolute -bottom-6 -left-6 bg-white rounded-2xl shadow-lg p-4 w-72 border border-slate-100">
            <div className="flex items-center gap-2 text-xs text-emerald-600">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" /> Đang trò chuyện
            </div>
            <div className="text-slate-800 mt-1.5" style={{ fontWeight: 600 }}>BS. Minh Châu</div>
            <div className="text-sm text-slate-600 mt-1.5 leading-relaxed">"Tôi có thể giúp gì cho gia đình bạn hôm nay?"</div>
          </div>
        </div>
      </section>

      {/* TRY BEFORE YOU BOOK — 3 step flow */}
      <section>
        <SectionHead
          eyebrow="Cách hoạt động"
          title="3 bước — không áp lực mua dịch vụ"
          desc="Bạn quyết định khi nào cần khám. AI chỉ gợi ý, không tự đặt lịch nếu bạn chưa đồng ý."
        />
        <div className="grid md:grid-cols-3 gap-5 mt-8">
          <Step n={1} tone="sky" title="Mô tả triệu chứng" desc="Trò chuyện tự nhiên với AI. Có chip gợi ý nhanh nếu bạn không biết bắt đầu từ đâu." />
          <Step n={2} tone="emerald" title="Nhận đánh giá ban đầu" desc="AI tổng hợp triệu chứng, đề xuất chuyên khoa phù hợp và mức độ ưu tiên." />
          <Step n={3} tone="amber" title="Bạn chọn bước tiếp theo" desc="Tự chăm sóc tại nhà, nhắn bác sĩ gia đình, hoặc đặt lịch khám chuyên khoa." />
        </div>
      </section>

      {/* CAN / CANNOT — transparency */}
      <section>
        <SectionHead
          eyebrow="Minh bạch về AI"
          title="Chatbot này làm được gì — và không làm gì"
          desc="Để bạn dùng đúng cách. Một số tình huống bắt buộc phải gặp bác sĩ thật."
        />
        <div className="grid md:grid-cols-2 gap-5 mt-8">
          <CapList
            tone="emerald"
            title="Chatbot CÓ THỂ"
            items={[
              "Lắng nghe và phân loại triệu chứng phổ biến",
              "Gợi ý chuyên khoa phù hợp để đặt lịch",
              "Trả lời câu hỏi về thuốc thông thường, dinh dưỡng, sơ cứu",
              "Tóm tắt cuộc trò chuyện gửi cho bác sĩ gia đình",
              "Nhắc lịch khám, lịch uống thuốc, tái khám",
            ]}
            icon={<CheckCircle2 className="w-4 h-4" />}
          />
          <CapList
            tone="rose"
            title="Chatbot KHÔNG"
            items={[
              "Chẩn đoán bệnh hoặc thay thế bác sĩ",
              "Kê đơn thuốc kê toa",
              "Xử lý tình huống cấp cứu — hãy gọi 115 ngay",
              "Đọc kết quả xét nghiệm thay bác sĩ",
              "Tự ý đặt lịch hoặc thanh toán nếu bạn chưa xác nhận",
            ]}
            icon={<XCircle className="w-4 h-4" />}
          />
        </div>
      </section>

      {/* PRICING — free vs paid */}
      <section>
        <SectionHead
          eyebrow="Chi phí minh bạch"
          title="Bạn chỉ trả tiền khi cần khám chuyên sâu"
          desc="Không gói thành viên ẩn, không tự động trừ tiền."
        />
        <div className="grid md:grid-cols-3 gap-5 mt-8">
          <PriceCard
            tone="sky"
            badge="MIỄN PHÍ"
            price="0đ"
            title="Tư vấn AI & Bác sĩ gia đình"
            features={[
              "Trò chuyện AI không giới hạn",
              "Nhắn tin với bác sĩ gia đình",
              "Lưu hồ sơ sức khỏe gia đình",
              "Nhắc lịch tự động",
            ]}
            cta="Bắt đầu miễn phí"
            onClick={() => go("chatbot-guest")}
          />
          <PriceCard
            tone="emerald"
            featured
            badge="THEO LƯỢT"
            price="từ 200.000đ"
            unit="/lượt khám"
            title="Khám chuyên khoa"
            features={[
              "Đặt lịch trực tiếp tại phòng khám",
              "Khám online qua video call",
              "Có hoá đơn điện tử",
              "Bác sĩ chuyên khoa phù hợp",
            ]}
            cta="Xem giá theo chuyên khoa"
            onClick={() => go("auth-login")}
          />
          <PriceCard
            tone="violet"
            badge="GÓI GIA ĐÌNH"
            price="từ 1.490.000đ"
            unit="/năm/4 thành viên"
            title="Chăm sóc trọn năm"
            features={[
              "Bác sĩ gia đình riêng",
              "Khám sức khoẻ định kỳ",
              "Ưu tiên giờ khám",
              "Giảm 20% khám chuyên khoa",
            ]}
            cta="Tìm hiểu gói"
            onClick={() => go("auth-login")}
          />
        </div>
        <p className="text-xs text-slate-500 mt-4 text-center">
          Bạn luôn nhìn thấy giá trước khi xác nhận lịch khám. Không tự động gia hạn.
        </p>
      </section>

      {/* TRUST */}
      <section className="grid md:grid-cols-4 gap-5">
        <TrustCard icon={<ShieldCheck className="w-5 h-5" />} value="HIPAA-ready" label="Tiêu chuẩn lưu trữ y tế" />
        <TrustCard icon={<Stethoscope className="w-5 h-5" />} value="14 bác sĩ" label="Cấp phép hành nghề" />
        <TrustCard icon={<Users className="w-5 h-5" />} value="2.486 GĐ" label="Đang chăm sóc" />
        <TrustCard icon={<HeartPulse className="w-5 h-5" />} value="4.9/5" label="Hài lòng (1.240 đánh giá)" />
      </section>

      {/* FINAL CTA */}
      <section className="rounded-3xl bg-gradient-to-r from-sky-500 to-emerald-500 p-10 md:p-14 text-center text-white">
        <h2 style={{ fontSize: "30px", fontWeight: 700, lineHeight: 1.2 }}>
          Vẫn đang băn khoăn? Hãy thử trước khi đặt lịch.
        </h2>
        <p className="mt-3 max-w-2xl mx-auto opacity-95">
          Một câu hỏi đơn giản với chatbot không tốn phí, không cần đăng ký. Bạn sẽ biết mình có thật sự cần khám hay không.
        </p>
        <div className="mt-6 flex flex-wrap gap-3 justify-center">
          <button
            onClick={() => go("chatbot-guest")}
            className="px-6 py-3 rounded-xl bg-white text-slate-900 hover:bg-slate-50 inline-flex items-center gap-2"
            style={{ fontWeight: 600 }}
          >
            <MessageCircleHeart className="w-4 h-4" /> Bắt đầu trò chuyện miễn phí
          </button>
          <button
            onClick={() => go("auth-login")}
            className="px-6 py-3 rounded-xl border border-white/40 bg-white/10 hover:bg-white/20"
          >
            Xem lịch bác sĩ
          </button>
        </div>
      </section>
    </div>
  );
}

function SectionHead({ eyebrow, title, desc }: { eyebrow: string; title: string; desc: string }) {
  return (
    <div className="text-center max-w-2xl mx-auto">
      <div className="text-xs text-emerald-600 tracking-wider" style={{ fontWeight: 600, letterSpacing: "0.08em" }}>
        {eyebrow.toUpperCase()}
      </div>
      <h2 className="mt-2 text-slate-900" style={{ fontSize: "30px", lineHeight: 1.2, fontWeight: 700 }}>{title}</h2>
      <p className="mt-3 text-slate-600">{desc}</p>
    </div>
  );
}

function Trust({ icon, text }: { icon: React.ReactNode; text: string }) {
  return (
    <div className="flex items-center gap-2 text-slate-600">
      <span className="w-7 h-7 rounded-lg bg-sky-50 text-sky-600 flex items-center justify-center">{icon}</span>
      {text}
    </div>
  );
}

function Step({ n, tone, title, desc }: { n: number; tone: "sky" | "emerald" | "amber"; title: string; desc: string }) {
  const map = {
    sky: "text-sky-500",
    emerald: "text-emerald-500",
    amber: "text-amber-500",
  } as const;
  return (
    <div className="p-6 rounded-2xl bg-white border border-slate-100 shadow-sm hover:shadow-md transition-shadow">
      <div className={`${map[tone]}`} style={{ fontSize: "32px", fontWeight: 700, letterSpacing: "-0.02em" }}>
        {String(n).padStart(2, "0")}
      </div>
      <h3 className="mt-3 text-slate-900" style={{ fontSize: "18px", fontWeight: 600 }}>{title}</h3>
      <p className="text-slate-600 mt-2 text-sm leading-relaxed">{desc}</p>
    </div>
  );
}

function CapList({
  tone,
  title,
  items,
  icon,
}: {
  tone: "emerald" | "rose";
  title: string;
  items: string[];
  icon: React.ReactNode;
}) {
  const head =
    tone === "emerald"
      ? "bg-emerald-50 text-emerald-700 border-emerald-100"
      : "bg-rose-50 text-rose-700 border-rose-100";
  const dot = tone === "emerald" ? "text-emerald-500" : "text-rose-500";
  return (
    <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
      <div className={`px-5 py-3 border-b ${head} flex items-center gap-2`} style={{ fontWeight: 600 }}>
        {icon} {title}
      </div>
      <ul className="p-5 space-y-3 text-sm text-slate-700">
        {items.map((it) => (
          <li key={it} className="flex items-start gap-2.5">
            <span className={`mt-0.5 ${dot}`}>{tone === "emerald" ? <CheckCircle2 className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}</span>
            {it}
          </li>
        ))}
      </ul>
    </div>
  );
}

function PriceCard({
  tone,
  badge,
  price,
  unit,
  title,
  features,
  cta,
  onClick,
  featured,
}: {
  tone: "sky" | "emerald" | "violet";
  badge: string;
  price: string;
  unit?: string;
  title: string;
  features: string[];
  cta: string;
  onClick: () => void;
  featured?: boolean;
}) {
  const map = {
    sky: { badge: "bg-sky-50 text-sky-700", btn: "bg-sky-500 hover:bg-sky-600" },
    emerald: { badge: "bg-emerald-50 text-emerald-700", btn: "bg-emerald-600 hover:bg-emerald-700" },
    violet: { badge: "bg-violet-50 text-violet-700", btn: "bg-violet-600 hover:bg-violet-700" },
  } as const;
  return (
    <div
      className={`p-6 rounded-2xl bg-white border ${
        featured ? "border-emerald-300 ring-2 ring-emerald-100 shadow-md relative" : "border-slate-200"
      }`}
    >
      {featured && (
        <span className="absolute -top-3 left-6 px-2.5 py-1 rounded-full bg-emerald-600 text-white text-[11px]" style={{ fontWeight: 600 }}>
          PHỔ BIẾN NHẤT
        </span>
      )}
      <span className={`inline-block px-2.5 py-1 rounded-full text-[11px] ${map[tone].badge}`} style={{ fontWeight: 600 }}>
        {badge}
      </span>
      <h3 className="mt-3 text-slate-900" style={{ fontSize: "18px", fontWeight: 600 }}>{title}</h3>
      <div className="mt-3 flex items-baseline gap-1">
        <span className="text-slate-900" style={{ fontSize: "28px", fontWeight: 700 }}>{price}</span>
        {unit && <span className="text-sm text-slate-500">{unit}</span>}
      </div>
      <ul className="mt-4 space-y-2 text-sm text-slate-700">
        {features.map((f) => (
          <li key={f} className="flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 mt-0.5 text-emerald-500 shrink-0" />
            {f}
          </li>
        ))}
      </ul>
      <button
        onClick={onClick}
        className={`mt-6 w-full px-4 py-2.5 rounded-xl text-white text-sm ${map[tone].btn}`}
        style={{ fontWeight: 600 }}
      >
        {cta}
      </button>
    </div>
  );
}

function TrustCard({ icon, value, label }: { icon: React.ReactNode; value: string; label: string }) {
  return (
    <div className="p-5 rounded-2xl bg-white border border-slate-100 flex items-center gap-3">
      <span className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">{icon}</span>
      <div>
        <div className="text-slate-900" style={{ fontWeight: 700 }}>{value}</div>
        <div className="text-xs text-slate-500">{label}</div>
      </div>
    </div>
  );
}
