import { useState } from "react";
import {
  Heart,
  Mail,
  Lock,
  User,
  Eye,
  EyeOff,
  ArrowRight,
  X,
  ShieldCheck,
  Stethoscope,
  Building2,
  MessageCircleHeart,
} from "lucide-react";
import type { ViewKey, Role } from "./Sidebar";

const ROLE_OPTIONS: {
  key: Role;
  label: string;
  desc: string;
  icon: React.ReactNode;
  color: "sky" | "violet" | "emerald" | "amber";
  home: ViewKey;
}[] = [
  { key: "patient", label: "Bệnh nhân", desc: "Cá nhân & gia đình", icon: <Heart className="w-4 h-4" />, color: "sky", home: "booking" },
  { key: "doctor", label: "Bác sĩ", desc: "Khám & kê đơn", icon: <Stethoscope className="w-4 h-4" />, color: "violet", home: "doctor-dashboard" },
  { key: "clinic", label: "Quản lý", desc: "Vận hành phòng khám", icon: <Building2 className="w-4 h-4" />, color: "emerald", home: "dashboard" },
  { key: "consult", label: "Tư vấn", desc: "Người cần tư vấn", icon: <MessageCircleHeart className="w-4 h-4" />, color: "amber", home: "consult-ai" },
];

type Mode = "login" | "register" | null;

export function AuthModals({
  mode,
  onClose,
  onSwitch,
  onAuth,
}: {
  mode: Mode;
  onClose: () => void;
  onSwitch: (next: "login" | "register") => void;
  onAuth: (role: Role, home: ViewKey) => void;
}) {
  if (!mode) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={onClose} />
      <div
        className="relative bg-white rounded-2xl shadow-2xl border border-slate-100 w-full max-w-md h-[620px] flex flex-col overflow-hidden"
        role="dialog"
        aria-modal="true"
      >
        <button
          onClick={onClose}
          aria-label="Đóng"
          className="absolute top-3 right-3 w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-slate-100 z-10"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="px-6 pt-5 pb-1 flex items-center gap-2 shrink-0">
          <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-sky-400 to-emerald-400 flex items-center justify-center text-white">
            <Heart className="w-5 h-5" />
          </span>
          <span className="text-slate-900" style={{ fontWeight: 700, fontSize: 18 }}>FamilyCare</span>
        </div>

        <div className={`px-6 pb-5 pt-2 flex-1 min-h-0 flex flex-col ${mode === "login" ? "justify-center" : ""}`}>
          {mode === "login" ? (
            <LoginForm onAuth={onAuth} onSwitch={() => onSwitch("register")} />
          ) : (
            <RegisterForm onAuth={onAuth} onSwitch={() => onSwitch("login")} />
          )}
        </div>
      </div>
    </div>
  );
}

function LoginForm({
  onAuth,
  onSwitch,
}: {
  onAuth: (role: Role, home: ViewKey) => void;
  onSwitch: () => void;
}) {
  const [email, setEmail] = useState("vietanh@familycare.vn");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [role, setRole] = useState<Role>("patient");

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const home = ROLE_OPTIONS.find((r) => r.key === role)?.home ?? "booking";
    onAuth(role, home);
  };

  return (
    <div>
      <h2 className="text-slate-900" style={{ fontSize: 22, fontWeight: 700 }}>Đăng nhập</h2>
      <p className="text-slate-500 mt-1 text-sm">Tiếp tục chăm sóc sức khỏe gia đình bạn.</p>

      <form onSubmit={submit} className="mt-3 space-y-2.5">
        <Field label="Email" icon={<Mail className="w-4 h-4" />}>
          <input
            type="email"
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

        <button
          type="submit"
          className="w-full px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm inline-flex items-center justify-center gap-2"
          style={{ fontWeight: 600 }}
        >
          Đăng nhập <ArrowRight className="w-4 h-4" />
        </button>

        <div className="px-3 py-2 rounded-xl bg-emerald-50 border border-emerald-100 text-xs text-emerald-800 flex items-start gap-2">
          <ShieldCheck className="w-4 h-4 mt-0.5 shrink-0" />
          Phiên đăng nhập được mã hoá đầu cuối, bảo vệ hồ sơ sức khỏe gia đình bạn.
        </div>

        <div className="text-center text-sm text-slate-600 pt-1">
          Chưa có tài khoản?{" "}
          <button
            type="button"
            onClick={onSwitch}
            className="text-emerald-700 hover:underline"
            style={{ fontWeight: 600 }}
          >
            Tạo tài khoản
          </button>
        </div>
      </form>
    </div>
  );
}

function RegisterForm({
  onAuth,
  onSwitch,
}: {
  onAuth: (role: Role, home: ViewKey) => void;
  onSwitch: () => void;
}) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [role, setRole] = useState<Role>("patient");

  const mismatch = confirm.length > 0 && confirm !== password;

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (mismatch) return;
    const home = ROLE_OPTIONS.find((r) => r.key === role)?.home ?? "booking";
    onAuth(role, home);
  };

  return (
    <div>
      <h2 className="text-slate-900" style={{ fontSize: 22, fontWeight: 700 }}>Tạo tài khoản</h2>
      <p className="text-slate-500 mt-1 text-sm">Mất chưa tới 1 phút để bắt đầu.</p>

      <form onSubmit={submit} className="mt-3 space-y-2.5">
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
        </Field>

        <Field label="Nhập lại mật khẩu" icon={<Lock className="w-4 h-4" />}>
          <input
            type={showPw ? "text" : "password"}
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            placeholder="Nhập lại mật khẩu"
            className={`w-full pl-10 pr-3 py-2 rounded-xl border text-sm focus:outline-none focus:ring-2 ${
              mismatch
                ? "border-rose-300 focus:border-rose-400 focus:ring-rose-100"
                : "border-slate-200 focus:border-emerald-400 focus:ring-emerald-100"
            }`}
            required
          />
          {mismatch && (
            <div className="mt-1.5 text-xs text-rose-600">Mật khẩu nhập lại không khớp.</div>
          )}
        </Field>

        <RolePicker value={role} onChange={setRole} />

        <button
          type="submit"
          disabled={mismatch}
          className="w-full px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white text-sm inline-flex items-center justify-center gap-2"
          style={{ fontWeight: 600 }}
        >
          Đăng ký <ArrowRight className="w-4 h-4" />
        </button>

        <div className="text-center text-sm text-slate-600 pt-1">
          Đã có tài khoản?{" "}
          <button
            type="button"
            onClick={onSwitch}
            className="text-emerald-700 hover:underline"
            style={{ fontWeight: 600 }}
          >
            Đăng nhập
          </button>
        </div>
      </form>
    </div>
  );
}

function RolePicker({ value, onChange }: { value: Role; onChange: (r: Role) => void }) {
  const colorMap: Record<string, string> = {
    sky: "border-sky-300 bg-sky-50 text-sky-700",
    violet: "border-violet-300 bg-violet-50 text-violet-700",
    emerald: "border-emerald-300 bg-emerald-50 text-emerald-700",
    amber: "border-amber-300 bg-amber-50 text-amber-700",
  };
  const active = ROLE_OPTIONS.find((r) => r.key === value);
  return (
    <div>
      <div className="text-xs text-slate-600 mb-1.5 flex items-center justify-between" style={{ fontWeight: 500 }}>
        <span>Bạn là ai?</span>
        {active && (
          <span className="text-slate-400 text-xs truncate" style={{ fontWeight: 400 }}>{active.desc}</span>
        )}
      </div>
      <div className="grid grid-cols-4 gap-1.5">
        {ROLE_OPTIONS.map((r) => {
          const isActive = r.key === value;
          return (
            <button
              key={r.key}
              type="button"
              onClick={() => onChange(r.key)}
              title={`${r.label} — ${r.desc}`}
              className={`px-2 py-2 rounded-xl border text-xs flex flex-col items-center gap-1 transition-colors ${
                isActive ? colorMap[r.color] : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
              }`}
            >
              <span
                className={`w-7 h-7 rounded-lg flex items-center justify-center ${
                  isActive ? "bg-white/70" : "bg-slate-100 text-slate-500"
                }`}
              >
                {r.icon}
              </span>
              <span className="truncate w-full text-center" style={{ fontWeight: 600 }}>{r.label}</span>
            </button>
          );
        })}
      </div>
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
