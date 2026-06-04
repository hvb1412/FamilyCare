import { useState } from "react";
import {
  HeartPulse,
  Heart,
  Mail,
  Lock,
  User,
  Phone,
  Eye,
  EyeOff,
  ShieldCheck,
  CheckCircle2,
  ArrowRight,
  Stethoscope,
  Building2,
  MessageCircleHeart,
} from "lucide-react";
import { ImageWithFallback } from "./figma/ImageWithFallback";
import type { ViewKey, Role } from "./Sidebar";

type Mode = "login" | "register";

const ROLE_OPTIONS: {
  key: Role;
  label: string;
  desc: string;
  icon: React.ReactNode;
  color: string;
  home: ViewKey;
}[] = [
  { key: "patient", label: "Bệnh nhân", desc: "Cá nhân & gia đình", icon: <HeartPulse className="w-4 h-4" />, color: "sky", home: "chatbot" },
  { key: "doctor", label: "Bác sĩ", desc: "Khám & kê đơn", icon: <Stethoscope className="w-4 h-4" />, color: "violet", home: "doctor-dashboard" },
  { key: "clinic", label: "Quản lý", desc: "Vận hành phòng khám", icon: <Building2 className="w-4 h-4" />, color: "emerald", home: "dashboard" },
  { key: "consult", label: "Tư vấn", desc: "Người cần tư vấn", icon: <MessageCircleHeart className="w-4 h-4" />, color: "amber", home: "consult-ai" },
];

export function Auth({
  mode,
  go,
  onAuth,
}: {
  mode: Mode;
  go: (k: ViewKey) => void;
  onAuth: (role: Role, home: ViewKey) => void;
}) {
  return (
    <div className="h-screen relative flex items-center justify-center p-3 sm:p-4 lg:p-6 overflow-hidden">
      {/* Backdrop */}
      <div className="absolute inset-0 -z-10 bg-gradient-to-br from-sky-50 via-white to-emerald-50" />
      <div className="absolute inset-0 -z-10 opacity-60 pointer-events-none">
        <div className="absolute -top-32 -left-24 w-[460px] h-[460px] rounded-full bg-sky-200/40 blur-3xl" />
        <div className="absolute -bottom-32 -right-24 w-[520px] h-[520px] rounded-full bg-emerald-200/40 blur-3xl" />
      </div>

      <div className="w-full max-w-5xl h-[720px] bg-white rounded-3xl shadow-xl border border-slate-100 overflow-hidden grid lg:grid-cols-[480px_minmax(0,1fr)]">
        {/* LEFT — Image panel (muted, supportive, not attention-grabbing) */}
        <aside className="relative hidden lg:block overflow-hidden">
          <ImageWithFallback
            src="https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=1100&q=80"
            alt=""
            className="absolute inset-0 w-full h-full object-cover"
          />
          {/* Desaturating + brand-tinted veil so it recedes visually */}
          <div className="absolute inset-0 bg-slate-900/35" />
          <div className="absolute inset-0 bg-gradient-to-br from-sky-500/30 via-emerald-500/25 to-slate-900/40 mix-blend-multiply" />

          {/* Minimal foreground: only brand mark + 1-line caption */}
          <button
            onClick={() => go("landing")}
            className="absolute top-6 left-6 inline-flex items-center gap-2 text-white/95 hover:text-white"
          >
            <span className="w-8 h-8 rounded-lg bg-white/20 backdrop-blur-sm flex items-center justify-center">
              <Heart className="w-4 h-4" />
            </span>
            <span style={{ fontWeight: 600, fontSize: 15 }}>FamilyCare</span>
          </button>

          <div className="absolute bottom-6 left-6 right-6 text-white/85 text-sm leading-relaxed">
            Chăm sóc sức khỏe cả gia đình bạn — tận tâm, an toàn, minh bạch.
          </div>
        </aside>

        {/* RIGHT — Form */}
        <section className="flex items-center justify-center p-5 sm:p-6 lg:p-8">
          <div className="w-full max-w-sm">
            {/* Mobile brand */}
            <button onClick={() => go("landing")} className="lg:hidden inline-flex items-center gap-2 mb-5">
              <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-sky-400 to-emerald-400 flex items-center justify-center text-white">
                <Heart className="w-5 h-5" />
              </span>
              <span className="text-slate-900" style={{ fontWeight: 700, fontSize: 18 }}>FamilyCare</span>
            </button>

            {/* Tabs */}
            <div className="inline-flex p-1 rounded-xl bg-slate-100 mb-3 text-sm">
              <button
                onClick={() => go("auth-login")}
                className={`px-4 py-1.5 rounded-lg ${mode === "login" ? "bg-white text-emerald-700 shadow-sm" : "text-slate-600"}`}
                style={{ fontWeight: mode === "login" ? 600 : 500 }}
              >
                Đăng nhập
              </button>
              <button
                onClick={() => go("auth-register")}
                className={`px-4 py-1.5 rounded-lg ${mode === "register" ? "bg-white text-emerald-700 shadow-sm" : "text-slate-600"}`}
                style={{ fontWeight: mode === "register" ? 600 : 500 }}
              >
                Đăng ký
              </button>
            </div>

            {mode === "login" ? <LoginForm onAuth={onAuth} go={go} /> : <RegisterForm onAuth={onAuth} go={go} />}
          </div>
        </section>
      </div>
    </div>
  );
}

function LoginForm({ onAuth, go }: { onAuth: (role: Role, home: ViewKey) => void; go: (k: ViewKey) => void }) {
  const [email, setEmail] = useState("vietanh@familycare.vn");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [role, setRole] = useState<Role>("patient");
  const [remember, setRemember] = useState(true);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const home = ROLE_OPTIONS.find((r) => r.key === role)?.home ?? "patient-dashboard";
    onAuth(role, home);
  };

  return (
    <div>
      <h2 className="text-slate-900" style={{ fontSize: 22, fontWeight: 700 }}>Chào mừng trở lại 👋</h2>
      <p className="text-slate-500 mt-1 text-sm">Đăng nhập để tiếp tục chăm sóc sức khỏe gia đình bạn.</p>

      <form onSubmit={submit} className="mt-4 space-y-3">
        <Field label="Email hoặc số điện thoại" icon={<Mail className="w-4 h-4" />}>
          <input
            type="text"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="ban@familycare.vn"
            className="w-full pl-10 pr-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100"
            required
          />
        </Field>

        <Field
          label="Mật khẩu"
          icon={<Lock className="w-4 h-4" />}
          right={
            <button type="button" className="text-xs text-sky-600 hover:underline">
              Quên mật khẩu?
            </button>
          }
        >
          <div className="relative">
            <input
              type={showPw ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full pl-10 pr-10 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100"
              required
            />
            <button
              type="button"
              onClick={() => setShowPw((s) => !s)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              aria-label={showPw ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
            >
              {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </Field>

        <RolePicker value={role} onChange={setRole} />

        <label className="flex items-center gap-2 text-sm text-slate-600 select-none">
          <input
            type="checkbox"
            checked={remember}
            onChange={(e) => setRemember(e.target.checked)}
            className="w-4 h-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-400"
          />
          Ghi nhớ đăng nhập trên thiết bị này
        </label>

        <button
          type="submit"
          className="w-full px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm inline-flex items-center justify-center gap-2"
          style={{ fontWeight: 600 }}
        >
          Đăng nhập <ArrowRight className="w-4 h-4" />
        </button>

        <Divider>hoặc</Divider>

        <div className="grid grid-cols-2 gap-2">
          <SocialButton label="Google" />
          <SocialButton label="Apple" />
        </div>

        <p className="text-sm text-slate-600 text-center pt-2">
          Chưa có tài khoản?{" "}
          <button type="button" onClick={() => go("auth-register")} className="text-emerald-700 hover:underline" style={{ fontWeight: 600 }}>
            Đăng ký miễn phí
          </button>
        </p>
      </form>
    </div>
  );
}

function RegisterForm({ onAuth, go }: { onAuth: (role: Role, home: ViewKey) => void; go: (k: ViewKey) => void }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [agree, setAgree] = useState(false);
  const [role, setRole] = useState<Role>("patient");

  const strength = pwStrength(password);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!agree) return;
    const home = ROLE_OPTIONS.find((r) => r.key === role)?.home ?? "patient-dashboard";
    onAuth(role, home);
  };

  return (
    <div>
      <h2 className="text-slate-900" style={{ fontSize: 22, fontWeight: 700 }}>Tạo tài khoản miễn phí</h2>
      <p className="text-slate-500 mt-1 text-sm">
        Mất chưa tới 1 phút. Bạn có thể thử chatbot ngay sau khi đăng ký.
      </p>

      <form onSubmit={submit} className="mt-4 space-y-3">
        <Field label="Họ và tên" icon={<User className="w-4 h-4" />}>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Nguyễn Việt Anh"
            className="w-full pl-10 pr-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100"
            required
          />
        </Field>

        <div className="grid sm:grid-cols-2 gap-3">
          <Field label="Email" icon={<Mail className="w-4 h-4" />}>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="ban@gmail.com"
              className="w-full pl-10 pr-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100"
              required
            />
          </Field>
          <Field label="Số điện thoại" icon={<Phone className="w-4 h-4" />}>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="09xx xxx xxx"
              className="w-full pl-10 pr-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100"
              required
            />
          </Field>
        </div>

        <Field label="Mật khẩu" icon={<Lock className="w-4 h-4" />}>
          <div className="relative">
            <input
              type={showPw ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Tối thiểu 8 ký tự"
              className="w-full pl-10 pr-10 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100"
              required
              minLength={8}
            />
            <button
              type="button"
              onClick={() => setShowPw((s) => !s)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
            >
              {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          {password && (
            <div className="mt-2 flex items-center gap-2">
              <div className="flex-1 h-1.5 rounded-full bg-slate-100 overflow-hidden flex gap-0.5">
                {[0, 1, 2, 3].map((i) => (
                  <span
                    key={i}
                    className={`flex-1 ${
                      i < strength.score
                        ? strength.score <= 1
                          ? "bg-rose-500"
                          : strength.score === 2
                          ? "bg-amber-500"
                          : "bg-emerald-500"
                        : "bg-slate-200"
                    }`}
                  />
                ))}
              </div>
              <span className="text-xs text-slate-500">{strength.label}</span>
            </div>
          )}
        </Field>

        <RolePicker value={role} onChange={setRole} />

        <label className="flex items-start gap-2 text-sm text-slate-600 select-none">
          <input
            type="checkbox"
            checked={agree}
            onChange={(e) => setAgree(e.target.checked)}
            className="mt-0.5 w-4 h-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-400"
          />
          <span>
            Tôi đồng ý với <a className="text-emerald-700 hover:underline">Điều khoản dịch vụ</a> và{" "}
            <a className="text-emerald-700 hover:underline">Chính sách bảo mật y tế</a>.
          </span>
        </label>

        <button
          type="submit"
          disabled={!agree}
          className="w-full px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white text-sm inline-flex items-center justify-center gap-2"
          style={{ fontWeight: 600 }}
        >
          Tạo tài khoản <ArrowRight className="w-4 h-4" />
        </button>

        <div className="px-3 py-2 rounded-xl bg-emerald-50 border border-emerald-100 text-xs text-emerald-800 flex items-start gap-2">
          <ShieldCheck className="w-4 h-4 mt-0.5 shrink-0" />
          Hồ sơ sức khỏe của bạn được mã hoá đầu cuối. FamilyCare không chia sẻ dữ liệu với bên thứ ba khi chưa có sự đồng ý của bạn.
        </div>

        <p className="text-sm text-slate-600 text-center pt-1">
          Đã có tài khoản?{" "}
          <button type="button" onClick={() => go("auth-login")} className="text-emerald-700 hover:underline" style={{ fontWeight: 600 }}>
            Đăng nhập
          </button>
        </p>
      </form>
    </div>
  );
}

function Field({
  label,
  icon,
  right,
  children,
}: {
  label: string;
  icon?: React.ReactNode;
  right?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <div className="flex items-center justify-between mb-1.5">
        <span className="text-xs text-slate-600" style={{ fontWeight: 500 }}>{label}</span>
        {right}
      </div>
      <div className="relative">
        {icon && (
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">
            {icon}
          </span>
        )}
        {children}
      </div>
    </label>
  );
}

function RolePicker({ value, onChange }: { value: Role; onChange: (r: Role) => void }) {
  return (
    <div>
      <div className="text-xs text-slate-600 mb-1.5" style={{ fontWeight: 500 }}>
        Bạn là ai?{" "}
        <span className="text-slate-400" style={{ fontWeight: 400 }}>(prototype — chọn để xem giao diện theo vai trò)</span>
      </div>
      <div className="grid grid-cols-2 gap-2">
        {ROLE_OPTIONS.map((r) => {
          const active = r.key === value;
          const colorMap: Record<string, string> = {
            sky: "border-sky-300 ring-sky-100 bg-sky-50 text-sky-700",
            violet: "border-violet-300 ring-violet-100 bg-violet-50 text-violet-700",
            emerald: "border-emerald-300 ring-emerald-100 bg-emerald-50 text-emerald-700",
            amber: "border-amber-300 ring-amber-100 bg-amber-50 text-amber-700",
          };
          return (
            <button
              key={r.key}
              type="button"
              onClick={() => onChange(r.key)}
              className={`text-left px-3 py-2 rounded-xl border text-sm flex items-center gap-2.5 transition-shadow ${
                active ? `${colorMap[r.color]} ring-2` : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
              }`}
            >
              <span
                className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                  active ? "bg-white/70" : "bg-slate-100 text-slate-500"
                }`}
              >
                {r.icon}
              </span>
              <span className="min-w-0">
                <span className="block truncate" style={{ fontWeight: 600 }}>{r.label}</span>
                <span className={`block text-xs truncate ${active ? "" : "text-slate-500"}`}>{r.desc}</span>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function Divider({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-3 text-xs text-slate-400">
      <span className="flex-1 h-px bg-slate-200" />
      <span>{children}</span>
      <span className="flex-1 h-px bg-slate-200" />
    </div>
  );
}

function SocialButton({ label }: { label: string }) {
  return (
    <button
      type="button"
      className="px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-sm text-slate-700 inline-flex items-center justify-center gap-2"
    >
      <span className="w-4 h-4 rounded-full bg-gradient-to-br from-sky-400 to-emerald-400" />
      Tiếp tục với {label}
    </button>
  );
}

function pwStrength(pw: string): { score: 0 | 1 | 2 | 3 | 4; label: string } {
  if (!pw) return { score: 0, label: "" };
  let s = 0;
  if (pw.length >= 8) s++;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) s++;
  if (/\d/.test(pw)) s++;
  if (/[^A-Za-z0-9]/.test(pw)) s++;
  const labels = ["", "Yếu", "Trung bình", "Khá mạnh", "Mạnh"];
  return { score: s as 0 | 1 | 2 | 3 | 4, label: labels[s] };
}
