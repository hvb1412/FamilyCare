import { Bell, Calendar, Check, Clock, AlertTriangle, ArrowLeft, ClipboardList, MessageSquare, Search } from "lucide-react";

type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";
type ButtonSize = "sm" | "md" | "lg";

const sizeClass: Record<ButtonSize, string> = {
  sm: "h-9 px-4 text-sm",
  md: "h-11 px-6 text-sm",
  lg: "h-12 px-7 text-base",
};

const variantClass: Record<ButtonVariant, string> = {
  primary: "bg-sky-500 text-white hover:bg-sky-600",
  secondary: "bg-white border border-slate-200 text-slate-700 hover:bg-slate-50",
  ghost: "bg-transparent text-sky-500 hover:bg-sky-50",
  danger: "bg-white border border-red-200 text-red-600 hover:bg-red-50",
};

function Btn({ variant = "primary", size = "md", children, className = "" }: { variant?: ButtonVariant; size?: ButtonSize; children: React.ReactNode; className?: string }) {
  return (
    <button className={`${sizeClass[size]} ${variantClass[variant]} rounded-xl font-medium transition-colors duration-150 inline-flex items-center justify-center gap-2 ${className}`}>
      {children}
    </button>
  );
}

function IconBtn({ children, withDot = false }: { children: React.ReactNode; withDot?: boolean }) {
  return (
    <button className="relative w-10 h-10 rounded-xl bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 transition-colors inline-flex items-center justify-center">
      {children}
      {withDot && <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-red-500" />}
    </button>
  );
}

function SectionTitle({ n, children }: { n: string; children: React.ReactNode }) {
  return <h2 className="text-xs font-semibold tracking-widest uppercase text-slate-400 mb-6">{n} — {children}</h2>;
}

function Label({ children }: { children: React.ReactNode }) {
  return <span className="block mt-2 text-[11px] text-slate-400 text-center">{children}</span>;
}

export function ComponentShowcase() {
  const variants: ButtonVariant[] = ["primary", "secondary", "ghost", "danger"];
  const sizes: ButtonSize[] = ["sm", "md", "lg"];
  const variantLabel: Record<ButtonVariant, string> = { primary: "Primary", secondary: "Secondary", ghost: "Ghost", danger: "Danger" };

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-900">
      <nav className="sticky top-0 z-30 bg-white border-b border-slate-200 h-12 px-6 flex items-center justify-between">
        <div className="text-sm font-semibold text-slate-700">FamilyCare · Component Showcase</div>
        <div className="flex items-center gap-5">
          {[
            { id: "buttons", label: "Buttons" },
            { id: "headers", label: "Headers" },
            { id: "cards", label: "Cards" },
            { id: "empty", label: "Empty States" },
          ].map((l) => (
            <a key={l.id} href={`#${l.id}`} className="text-sm text-slate-500 hover:text-sky-600 transition-colors">{l.label}</a>
          ))}
        </div>
      </nav>

      {/* SECTION 1 — BUTTONS */}
      <section id="buttons" className="py-12 px-6 max-w-5xl mx-auto scroll-mt-16">
        <SectionTitle n="01">Buttons</SectionTitle>
        <div className="space-y-8">
          {variants.map((v) => (
            <div key={v}>
              <div className="grid grid-cols-3 gap-6 max-w-2xl">
                {sizes.map((s) => (
                  <div key={s}>
                    <Btn variant={v} size={s}>Đặt lịch ngay</Btn>
                    <Label>{variantLabel[v]} / {s.toUpperCase()}</Label>
                  </div>
                ))}
              </div>
            </div>
          ))}
          <div>
            <IconBtn><Bell className="w-5 h-5" /></IconBtn>
            <Label>Icon-only / 40×40</Label>
          </div>
        </div>
      </section>

      {/* SECTION 2 — PAGE HEADERS */}
      <section id="headers" className="py-12 px-6 max-w-5xl mx-auto scroll-mt-16">
        <SectionTitle n="02">Page Headers</SectionTitle>
        <div className="space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-6">
            <h1 className="text-2xl font-bold text-slate-900">Hỗ trợ khẩn cấp</h1>
            <p className="text-sm text-slate-500 mt-1">Bình tĩnh — chúng tôi sẽ giúp bạn từng bước</p>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-6">
            <a href="#" className="text-sm text-slate-500 hover:text-sky-600 mb-2 inline-flex items-center gap-1">
              <ArrowLeft className="w-4 h-4" /> Quay lại tư vấn
            </a>
            <h1 className="text-2xl font-bold text-slate-900">Kết quả phân tích triệu chứng</h1>
            <p className="text-sm text-slate-500 mt-1">Dựa trên cuộc trò chuyện với AI</p>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-6 flex items-start justify-between gap-4">
            <div>
              <div className="text-xs font-semibold tracking-widest text-emerald-600 uppercase mb-1">Bảng điều khiển · Thứ Ba, 03/06</div>
              <h1 className="text-2xl font-bold text-slate-900">Chào buổi chiều, Việt Anh 👋</h1>
              <p className="text-sm text-slate-500 mt-1">Đây là 4 việc cần bạn xử lý hôm nay.</p>
            </div>
            <IconBtn withDot><Bell className="w-5 h-5" /></IconBtn>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-6">
            <h1 className="text-2xl font-bold text-slate-900">Đặt lịch khám</h1>
          </div>
        </div>
      </section>

      {/* SECTION 3 — CARDS */}
      <section id="cards" className="py-12 px-6 max-w-5xl mx-auto scroll-mt-16">
        <SectionTitle n="03">Cards</SectionTitle>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Content card */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6">
            <h3 className="text-base font-semibold text-slate-800">Hồ sơ bệnh nhân</h3>
            <p className="text-sm text-slate-500 mt-1">Lê Quốc Bảo · BA-2026-0143</p>
            <div className="mt-4">
              <Btn variant="ghost" size="sm">Xem chi tiết →</Btn>
            </div>
          </div>

          {/* Highlight cards 2x2 */}
          <div className="md:col-span-2 grid grid-cols-2 gap-4">
            {[
              { bg: "bg-sky-50", border: "border-sky-200", iconBg: "bg-sky-100", iconColor: "text-sky-600", icon: Calendar, label: "Lịch hẹn hôm nay", value: "6" },
              { bg: "bg-emerald-50", border: "border-emerald-200", iconBg: "bg-emerald-100", iconColor: "text-emerald-600", icon: Check, label: "Đã hoàn thành", value: "4" },
              { bg: "bg-amber-50", border: "border-amber-200", iconBg: "bg-amber-100", iconColor: "text-amber-600", icon: Clock, label: "Đang chờ", value: "2" },
              { bg: "bg-rose-50", border: "border-rose-200", iconBg: "bg-rose-100", iconColor: "text-rose-600", icon: AlertTriangle, label: "Cần xử lý", value: "3" },
            ].map((c) => {
              const I = c.icon;
              return (
                <div key={c.label} className={`${c.bg} ${c.border} border rounded-2xl p-5`}>
                  <div className={`w-9 h-9 rounded-full ${c.iconBg} ${c.iconColor} inline-flex items-center justify-center mb-3`}>
                    <I className="w-5 h-5" />
                  </div>
                  <div className="text-sm text-slate-600">{c.label}</div>
                  <div className="text-2xl font-bold text-slate-900 mt-1">{c.value}</div>
                </div>
              );
            })}
          </div>
        </div>

        {/* List rows card */}
        <div className="mt-6 bg-white rounded-2xl border border-slate-200 p-2">
          {[
            { name: "BS. Nguyễn Ngọc Anh", sub: "Bác sĩ gia đình · 09:00", badge: "Sắp tới", badgeClass: "bg-sky-50 text-sky-600" },
            { name: "BS. Lê Thu Hằng", sub: "Nhi khoa · 14:30", badge: "Đã xác nhận", badgeClass: "bg-emerald-50 text-emerald-600" },
            { name: "ThS. Trần Bích Hà", sub: "Tâm lý · 19:30", badge: "Đang chờ", badgeClass: "bg-amber-50 text-amber-700" },
          ].map((r, i, arr) => (
            <div key={r.name} className={`flex items-center gap-3 px-4 py-3 hover:bg-slate-50 rounded-xl cursor-pointer ${i < arr.length - 1 ? "border-b border-slate-100" : ""}`}>
              <div className="w-9 h-9 rounded-lg bg-slate-100 shrink-0" />
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium text-slate-800">{r.name}</div>
                <div className="text-xs text-slate-400">{r.sub}</div>
              </div>
              <span className={`rounded-full px-2 py-0.5 text-xs ${r.badgeClass}`}>{r.badge}</span>
            </div>
          ))}
        </div>
      </section>

      {/* SECTION 4 — EMPTY STATES */}
      <section id="empty" className="py-12 px-6 max-w-5xl mx-auto scroll-mt-16">
        <SectionTitle n="04">Empty States</SectionTitle>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            { icon: Bell, iconColor: "text-slate-300", circleBg: "bg-slate-50", title: "Không có thông báo mới", body: "Nhắc nhở và cập nhật sẽ hiện ở đây.", cta: null },
            { icon: Calendar, iconColor: "text-sky-300", circleBg: "bg-sky-50", title: "Chưa có lịch khám nào", body: "Hãy bắt đầu bằng cách hỏi AI về triệu chứng.", cta: { variant: "primary" as const, label: "Hỏi đáp với AI" } },
            { icon: ClipboardList, iconColor: "text-slate-300", circleBg: "bg-slate-50", title: "Hồ sơ y tế trống", body: "Lịch sử khám sẽ được lưu sau buổi khám đầu tiên.", cta: { variant: "secondary" as const, label: "Đặt lịch khám" } },
            { icon: MessageSquare, iconColor: "text-slate-300", circleBg: "bg-slate-50", title: "Chưa có tin nhắn", body: "Nhắn tin với bác sĩ sau khi đặt lịch thành công.", cta: null },
            { icon: Search, iconColor: "text-slate-300", circleBg: "bg-slate-50", title: "Không tìm thấy kết quả", body: "Thử thay đổi từ khóa hoặc bỏ bộ lọc.", cta: { variant: "ghost" as const, label: "Xóa bộ lọc" } },
          ].map((e) => {
            const I = e.icon;
            return (
              <div key={e.title} className="bg-white rounded-2xl border border-slate-200 p-8 flex flex-col items-center text-center gap-3">
                <div className={`w-20 h-20 rounded-full ${e.circleBg} inline-flex items-center justify-center`}>
                  <I className={`w-12 h-12 ${e.iconColor}`} strokeWidth={1.5} />
                </div>
                <h3 className="text-base font-semibold text-slate-700">{e.title}</h3>
                <p className="text-sm text-slate-400 max-w-xs">{e.body}</p>
                {e.cta && <Btn variant={e.cta.variant} size="sm">{e.cta.label}</Btn>}
              </div>
            );
          })}
        </div>
      </section>

      <footer className="py-12 text-center text-xs text-slate-400">FamilyCare Design System · v1.0</footer>
    </div>
  );
}
