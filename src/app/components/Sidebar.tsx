import { useState, useRef, useEffect } from "react";
import { createPortal } from "react-dom";
import {
  Heart,
  CalendarCheck,
  LayoutDashboard,
  BookOpen,
  ClipboardList,
  LogOut,
  Users,
  ClipboardPlus,
  MessageSquare,
  Star,
  Briefcase,
  History,
  ChevronDown,
  Check,
  Bot,
  BarChart3,
  FileHeart,
  Star as StarIcon,
} from "lucide-react";

export type Role =
  | "patient"
  | "clinic"
  | "doctor"
  | "consult";

export type ViewKey =
  | "landing"
  | "chatbot-guest"
  | "chatbot"
  | "result"
  | "booking"
  | "dashboard"
  | "patient-dashboard"
  | "disease-info"
  | "medical-history"
  | "notifications"
  | "family"
  | "emergency"
  | "patient-messages"
  | "patient-reviews"
  | "patient-feedback"
  | "doctor-dashboard"
  | "doctor-schedule"
  | "doctor-patients"
  | "doctor-records"
  | "doctor-notifications"
  | "doctor-messages"
  | "doctor-consult"
  | "doctor-profile"
  | "intake"
  | "consult-dashboard"
  | "consult-services"
  | "consult-booking"
  | "consult-appointments"
  | "expert-chat"
  | "consult-feedback"
  | "consult-ai"
  | "consult-profile"
  | "clinic-patients"
  | "clinic-doctors"
  | "clinic-doctor-schedules"
  | "clinic-chatbot-logs"
  | "clinic-appointments"
  | "clinic-services"
  | "clinic-reports"
  | "clinic-notifications"
  | "clinic-feedback"
  | "clinic-schedule-requests"
  | "doctor-my-schedule"
  | "consult-payment"
  | "auth-login"
  | "auth-register";

const patientItems: {
  key: ViewKey;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  tag?: string;
}[] = [
  {
    key: "booking",
    label: "Đặt lịch khám",
    icon: CalendarCheck,
  },
  {
    key: "chatbot",
    label: "Hỏi đáp với AI",
    icon: Bot,
    tag: "Miễn phí",
  },
  {
    key: "patient-messages",
    label: "Nhắn tin với bác sĩ",
    icon: MessageSquare,
  },
  {
    key: "notifications",
    label: "Nhắc nhở & Thông báo",
    icon: ClipboardList,
  },
  {
    key: "patient-feedback",
    label: "Đánh giá & Phản hồi",
    icon: Star,
  },
  {
    key: "medical-history",
    label: "Hồ sơ & Lịch sử khám",
    icon: History,
  },
];

const doctorItems: {
  key: ViewKey;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    key: "doctor-dashboard",
    label: "Tổng quan & Cảnh báo AI",
    icon: LayoutDashboard,
  },
  {
    key: "doctor-schedule",
    label: "Lịch khám",
    icon: CalendarCheck,
  },
  {
    key: "doctor-my-schedule",
    label: "Lịch làm việc của tôi",
    icon: ClipboardList,
  },
  {
    key: "doctor-records",
    label: "Hồ sơ bệnh án & Kê đơn",
    icon: ClipboardPlus,
  },
  {
    key: "doctor-messages",
    label: "Nhắn tin",
    icon: MessageSquare,
  },
  {
    key: "doctor-consult",
    label: "Hội chẩn nội bộ",
    icon: FileHeart,
  },
];

const consultItems: {
  key: ViewKey;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  tag?: string;
}[] = [
  {
    key: "consult-ai",
    label: "Hỏi đáp với AI",
    icon: Bot,
    tag: "Miễn phí",
  },
  {
    key: "consult-booking",
    label: "Đặt lịch tư vấn",
    icon: CalendarCheck,
  },
  {
    key: "expert-chat",
    label: "Chat với chuyên gia",
    icon: MessageSquare,
  },
  {
    key: "consult-appointments",
    label: "Lịch tư vấn của tôi",
    icon: ClipboardList,
  },
  { key: "consult-feedback", label: "Đánh giá & phản hồi", icon: Star },
  { key: "consult-profile",  label: "Hồ sơ người dùng", icon: History },
];

type ClinicNav =
  | { kind: "section"; label: string }
  | {
      kind?: "item";
      key: ViewKey;
      label: string;
      icon: React.ComponentType<{ className?: string }>;
    };

const clinicItems: ClinicNav[] = [
  { key: "dashboard", label: "Tổng quan", icon: LayoutDashboard },
  { key: "clinic-appointments", label: "Vận hành lịch khám", icon: CalendarCheck },
  { key: "clinic-patients", label: "Bệnh nhân & Gia đình", icon: Users },
  { key: "clinic-doctors", label: "Đội ngũ bác sĩ", icon: Briefcase },
  { key: "clinic-chatbot-logs", label: "Giám sát Chatbot AI", icon: Bot },
  { key: "clinic-reports", label: "Báo cáo & Phân tích", icon: BarChart3 },
  { key: "clinic-feedback", label: "Phản hồi & Khiếu nại", icon: StarIcon },
];

export const ROLES: {
  value: Role;
  label: string;
  short: string;
  color: string;
  lightColor: string;
  bg: string;
  bgHover: string;
  border: string;
  dot: string;
  iconFrom: string;
  iconTo: string;
  ring: string;
}[] = [
  {
    value: "patient",
    label: "Bệnh nhân",
    short: "BN",
    color: "text-sky-700",
    lightColor: "text-sky-500",
    bg: "bg-sky-50",
    bgHover: "hover:bg-sky-50",
    border: "border-sky-200",
    dot: "bg-sky-500",
    iconFrom: "from-sky-400",
    iconTo: "to-sky-600",
    ring: "ring-sky-300",
  },
  {
    value: "doctor",
    label: "Bác sĩ",
    short: "BS",
    color: "text-violet-700",
    lightColor: "text-violet-500",
    bg: "bg-violet-50",
    bgHover: "hover:bg-violet-50",
    border: "border-violet-200",
    dot: "bg-violet-500",
    iconFrom: "from-violet-400",
    iconTo: "to-violet-600",
    ring: "ring-violet-300",
  },
  {
    value: "clinic",
    label: "Quản lý phòng khám",
    short: "QL",
    color: "text-emerald-700",
    lightColor: "text-emerald-500",
    bg: "bg-emerald-50",
    bgHover: "hover:bg-emerald-50",
    border: "border-emerald-200",
    dot: "bg-emerald-500",
    iconFrom: "from-emerald-400",
    iconTo: "to-emerald-600",
    ring: "ring-emerald-300",
  },
  {
    value: "consult",
    label: "Người cần tư vấn",
    short: "TV",
    color: "text-amber-700",
    lightColor: "text-amber-500",
    bg: "bg-amber-50",
    bgHover: "hover:bg-amber-50",
    border: "border-amber-200",
    dot: "bg-amber-500",
    iconFrom: "from-amber-400",
    iconTo: "to-amber-600",
    ring: "ring-amber-300",
  },
];

const roleHome: Record<Role, ViewKey> = {
  patient: "chatbot",
  doctor: "doctor-dashboard",
  clinic: "dashboard",
  consult: "consult-ai",
};

/* ─────────────────────────────────────────
   Custom Role Dropdown (portal-based)
───────────────────────────────────────── */
function RoleDropdown({
  role,
  onSelect,
  triggerRef,
  open,
  onClose,
}: {
  role: Role;
  onSelect: (r: Role) => void;
  triggerRef: React.RefObject<HTMLElement | null>;
  open: boolean;
  onClose: () => void;
}) {
  const [pos, setPos] = useState({ top: 0, left: 0, width: 0 });
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (open && triggerRef.current) {
      const rect = triggerRef.current.getBoundingClientRect();
      const dropH = ROLES.length * 48 + 16;
      const spaceAbove = rect.top;
      const spaceBelow = window.innerHeight - rect.bottom;
      const openUpward =
        spaceAbove > dropH || spaceAbove > spaceBelow;
      setPos({
        top: openUpward
          ? rect.top - dropH - 6
          : rect.bottom + 6,
        left: rect.left,
        width: rect.width,
      });
      requestAnimationFrame(() => setVisible(true));
    } else {
      setVisible(false);
    }
  }, [open]);

  if (!open) return null;

  return createPortal(
    <>
      {/* backdrop */}
      <div
        className="fixed inset-0 z-[998]"
        onClick={onClose}
      />
      {/* panel */}
      <div
        style={{
          position: "fixed",
          top: pos.top,
          left: pos.left,
          width: Math.max(pos.width, 200),
          zIndex: 999,
          transform: visible
            ? "translateY(0) scale(1)"
            : "translateY(6px) scale(0.97)",
          opacity: visible ? 1 : 0,
          transition:
            "transform 0.15s ease, opacity 0.15s ease",
        }}
        className="bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden py-2"
      >
        {/* header */}
        <div className="px-3 pb-2 pt-1 border-b border-slate-100">
          <p
            className="text-[10px] text-slate-400 uppercase tracking-wider"
            style={{ fontWeight: 600 }}
          >
            Chọn giao diện
          </p>
        </div>

        {/* options */}
        {ROLES.map((r) => {
          const isActive = r.value === role;
          return (
            <button
              key={r.value}
              onClick={() => {
                onSelect(r.value);
                onClose();
              }}
              className={`w-full flex items-center gap-3 px-3 py-2.5 transition-colors group ${
                isActive ? `${r.bg}` : `hover:bg-slate-50`
              }`}
            >
              {/* avatar */}
              <div
                className={`w-8 h-8 rounded-xl bg-gradient-to-br ${r.iconFrom} ${r.iconTo} flex items-center justify-center shadow-sm shrink-0 transition-transform group-hover:scale-105`}
              >
                <span
                  className="text-white text-[10px]"
                  style={{
                    fontWeight: 800,
                    letterSpacing: "0.03em",
                  }}
                >
                  {r.short}
                </span>
              </div>

              {/* label */}
              <span
                className={`flex-1 text-sm text-left transition-colors ${isActive ? r.color : "text-slate-600 group-hover:text-slate-800"}`}
                style={{ fontWeight: isActive ? 700 : 500 }}
              >
                {r.label}
              </span>

              {/* check */}
              {isActive ? (
                <div
                  className={`w-5 h-5 rounded-full bg-gradient-to-br ${r.iconFrom} ${r.iconTo} flex items-center justify-center shrink-0`}
                >
                  <Check className="w-3 h-3 text-white" />
                </div>
              ) : (
                <div className="w-5 h-5 rounded-full border border-slate-200 shrink-0 group-hover:border-slate-300" />
              )}
            </button>
          );
        })}
      </div>
    </>,
    document.body,
  );
}

/* ─────────────────────────────────────────
   Role Switcher Card (used inside Sidebar)
───────────────────────────────────────── */
function RoleSwitcherCard({
  role,
  expanded,
  onSelect,
}: {
  role: Role;
  expanded: boolean;
  onSelect: (r: Role) => void;
}) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const cur = ROLES.find((r) => r.value === role)!;

  return (
    <>
      {/* ── Collapsed: avatar badge ── */}
      <div
        className={`absolute inset-0 flex items-center justify-center transition-opacity duration-150 ${
          expanded
            ? "opacity-0 pointer-events-none"
            : "opacity-100"
        }`}
      >
        <div
          className={`w-9 h-9 rounded-xl bg-gradient-to-br ${cur.iconFrom} ${cur.iconTo} flex items-center justify-center shadow-md ring-2 ring-white`}
        >
          <span
            className="text-white text-[11px]"
            style={{ fontWeight: 800, letterSpacing: "0.04em" }}
          >
            {cur.short}
          </span>
        </div>
      </div>

      {/* ── Expanded: full card ── */}
      <div
        className={`transition-opacity duration-150 ${
          expanded
            ? "opacity-100"
            : "opacity-0 pointer-events-none"
        }`}
      >
        {/* info row */}
        <div className="flex items-center gap-2 px-3 pt-3 pb-2">
          <div
            className={`w-7 h-7 rounded-xl bg-gradient-to-br ${cur.iconFrom} ${cur.iconTo} flex items-center justify-center shadow-sm shrink-0`}
          >
            <span
              className="text-white text-[9px]"
              style={{ fontWeight: 800 }}
            >
              {cur.short}
            </span>
          </div>
          <div className="flex-1 min-w-0">
            <p
              className="text-[9px] text-slate-400 leading-none mb-0.5"
              style={{ fontWeight: 500 }}
            >
              Giao diện
            </p>
            <p
              className={`text-xs truncate ${cur.color}`}
              style={{ fontWeight: 700 }}
            >
              {cur.label}
            </p>
          </div>
          {/* live pulse */}
          <span className="relative flex h-2.5 w-2.5 shrink-0">
            <span
              className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-50 ${cur.dot}`}
            />
            <span
              className={`relative inline-flex rounded-full h-2.5 w-2.5 ${cur.dot}`}
            />
          </span>
        </div>

        {/* trigger button */}
        <div className="px-3 pb-3">
          <button
            ref={triggerRef}
            onClick={() => setOpen(true)}
            className={`w-full flex items-center gap-2 rounded-xl px-3 py-2 bg-white border ${cur.border} shadow-sm transition-all hover:shadow-md hover:${cur.border} group`}
          >
            <span
              className={`flex-1 text-left text-xs truncate ${cur.color}`}
              style={{ fontWeight: 600 }}
            >
              Chuyển giao diện
            </span>
            <div
              className={`w-5 h-5 rounded-lg bg-gradient-to-br ${cur.iconFrom} ${cur.iconTo} flex items-center justify-center shrink-0 transition-transform group-hover:rotate-180`}
              style={{ transitionDuration: "300ms" }}
            >
              <ChevronDown className="w-3 h-3 text-white" />
            </div>
          </button>
        </div>
      </div>

      <RoleDropdown
        role={role}
        onSelect={onSelect}
        triggerRef={triggerRef}
        open={open}
        onClose={() => setOpen(false)}
      />
    </>
  );
}

/* ─────────────────────────────────────────
   Role Switcher Pill (used in MobileNav)
───────────────────────────────────────── */
function RoleSwitcherPill({
  role,
  onSelect,
}: {
  role: Role;
  onSelect: (r: Role) => void;
}) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const cur = ROLES.find((r) => r.value === role)!;

  return (
    <>
      <button
        ref={triggerRef}
        onClick={() => setOpen(true)}
        className={`relative flex items-center gap-2 rounded-xl px-2.5 py-1.5 border ${cur.bg} ${cur.border} shadow-sm transition-all hover:shadow-md group`}
      >
        {/* colored avatar */}
        <div
          className={`w-5 h-5 rounded-lg bg-gradient-to-br ${cur.iconFrom} ${cur.iconTo} flex items-center justify-center shrink-0`}
        >
          <span
            className="text-white text-[8px]"
            style={{ fontWeight: 800 }}
          >
            {cur.short}
          </span>
        </div>
        <span
          className={`text-xs whitespace-nowrap ${cur.color}`}
          style={{ fontWeight: 700 }}
        >
          {cur.label}
        </span>
        <ChevronDown
          className={`w-3 h-3 ${cur.lightColor} shrink-0 transition-transform group-hover:rotate-180`}
          style={{ transitionDuration: "300ms" }}
        />
        {/* pulse dot */}
        <span className="absolute -top-0.5 -right-0.5 flex h-2 w-2">
          <span
            className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-60 ${cur.dot}`}
          />
          <span
            className={`relative inline-flex rounded-full h-2 w-2 ${cur.dot}`}
          />
        </span>
      </button>

      <RoleDropdown
        role={role}
        onSelect={onSelect}
        triggerRef={triggerRef}
        open={open}
        onClose={() => setOpen(false)}
      />
    </>
  );
}

/* ─────────────────────────────────────────
   Sidebar
───────────────────────────────────────── */
export function Sidebar({
  current,
  onChange,
  role,
  onLogout,
  userName = "Nguyễn Việt Anh",
}: {
  current: ViewKey;
  onChange: (k: ViewKey) => void;
  role: Role;
  onLogout: () => void;
  userName?: string;
}) {
  const items =
    role === "patient"
      ? patientItems
      : role === "doctor"
        ? doctorItems
        : role === "consult"
          ? consultItems
          : clinicItems;

  const expanded = true;
  const cur = ROLES.find((r) => r.value === role)!;

  const EXPANDED = 272;

  return (
    <aside
      className="hidden lg:flex flex-col bg-white border-r border-slate-200 p-3 gap-1 h-full overflow-hidden scrollbar-soft relative z-30 shadow-sm"
      style={{ width: EXPANDED }}
    >
      {/* Logo */}
      <div className="flex items-center gap-3 px-1.5 py-3 mb-1">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-sky-400 to-emerald-400 flex items-center justify-center text-white shrink-0">
          <Heart className="w-5 h-5" />
        </div>
        <div
          className={`overflow-hidden whitespace-nowrap transition-opacity duration-150 ${expanded ? "opacity-100" : "opacity-0"}`}
        >
          <div
            className="text-slate-800"
            style={{ fontWeight: 700 }}
          >
            FamilyCare
          </div>
          <div className="text-xs text-slate-500">
            Phòng khám gia đình
          </div>
        </div>
      </div>

      {/* Nav items */}
      <div
        className={`flex-1 flex flex-col gap-1 ${expanded ? "overflow-y-auto scrollbar-soft" : "overflow-hidden"}`}
      >
        {items.map((it, idx) => {
          if ("kind" in it && it.kind === "section") {
            return (
              <div
                key={`sec-${idx}`}
                className={`mt-3 mb-1 px-2.5 text-[10px] uppercase tracking-wider text-slate-400 ${expanded ? "block" : "hidden"}`}
                style={{ fontWeight: 600, letterSpacing: "0.08em" }}
              >
                {it.label}
              </div>
            );
          }
          const item = it as Extract<ClinicNav, { key: ViewKey }> & { tag?: string };
          const Icon = item.icon;
          const active = current === item.key;
          return (
            <button
              key={item.key}
              onClick={() => onChange(item.key)}
              title={!expanded ? item.label : undefined}
              className={`flex items-center gap-3 px-2.5 py-2.5 rounded-xl text-left transition-colors group ${
                active
                  ? "bg-sky-50 text-sky-700"
                  : "text-slate-600 hover:bg-slate-50"
              }`}
            >
              <Icon className="w-5 h-5 shrink-0" />
              <span
                className={`flex-1 text-sm whitespace-nowrap overflow-hidden transition-opacity duration-150 ${expanded ? "opacity-100" : "opacity-0"}`}
              >
                {item.label}
              </span>
              {"tag" in item && item.tag && expanded && (
                <span
                  className={`text-[10px] px-1.5 py-0.5 rounded-full shrink-0 whitespace-nowrap ${
                    active
                      ? "bg-sky-200 text-sky-700"
                      : "bg-emerald-100 text-emerald-700"
                  }`}
                >
                  {item.tag}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Bottom — User card + Logout */}
      <div className="mt-2 pt-2 border-t border-slate-100 space-y-2">
        <div
          className={`flex items-center gap-2.5 px-2 py-2 rounded-xl border ${cur.bg} ${cur.border}`}
          title={!expanded ? `${userName} · ${cur.label}` : undefined}
        >
          <div
            className={`w-9 h-9 rounded-full bg-gradient-to-br ${cur.iconFrom} ${cur.iconTo} text-white flex items-center justify-center shrink-0 text-sm`}
            style={{ fontWeight: 700 }}
          >
            {userName.split(" ").pop()?.[0] ?? "U"}
          </div>
          <div className={`flex-1 min-w-0 ${expanded ? "" : "hidden"}`}>
            <div className="text-slate-800 truncate text-sm" style={{ fontWeight: 600 }}>
              {userName}
            </div>
            <div className={`text-xs truncate ${cur.color}`}>{cur.label}</div>
          </div>
        </div>

        <button
          onClick={onLogout}
          title={!expanded ? "Đăng xuất" : undefined}
          className="w-full px-2.5 py-2.5 rounded-xl bg-white border border-slate-200 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700 text-slate-600 text-sm flex items-center gap-2 transition-colors overflow-hidden"
        >
          <LogOut className="w-4 h-4 shrink-0" />
          <span
            className={`flex-1 text-left whitespace-nowrap overflow-hidden transition-opacity duration-150 ${expanded ? "opacity-100" : "opacity-0"}`}
            style={{ fontWeight: 500 }}
          >
            Đăng xuất
          </span>
        </button>
      </div>
    </aside>
  );
}

/* ─────────────────────────────────────────
   MobileNav
───────────────────────────────────────── */
export function MobileNav({
  current,
  onChange,
  role,
  onLogout,
  userName = "Nguyễn Việt Anh",
}: {
  current: ViewKey;
  onChange: (k: ViewKey) => void;
  role: Role;
  onLogout: () => void;
  userName?: string;
}) {
  const items =
    role === "patient"
      ? patientItems
      : role === "doctor"
        ? doctorItems
        : role === "consult"
          ? consultItems
          : clinicItems;
  const cur = ROLES.find((r) => r.value === role)!;

  return (
    <nav className="lg:hidden bg-white border-b border-slate-200 sticky top-0 z-20">
      {/* Top bar */}
      <div className="flex items-center gap-2 px-3 py-2 border-b border-slate-100">
        <div className="flex items-center gap-1.5 shrink-0">
          <div className="w-6 h-6 rounded-lg bg-gradient-to-br from-sky-400 to-emerald-400 flex items-center justify-center">
            <Heart className="w-3.5 h-3.5 text-white" />
          </div>
          <span
            className="text-slate-700 text-sm"
            style={{ fontWeight: 700 }}
          >
            FamilyCare
          </span>
        </div>
        <div className="flex-1" />
        <div className={`flex items-center gap-1.5 px-2 py-1 rounded-full ${cur.bg} ${cur.border} border`}>
          <div className={`w-5 h-5 rounded-full bg-gradient-to-br ${cur.iconFrom} ${cur.iconTo} text-white text-[10px] flex items-center justify-center`} style={{ fontWeight: 700 }}>
            {userName.split(" ").pop()?.[0] ?? "U"}
          </div>
          <span className={`text-xs ${cur.color}`} style={{ fontWeight: 600 }}>{cur.short}</span>
        </div>
        <button
          onClick={onLogout}
          className="w-8 h-8 rounded-lg border border-slate-200 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700 text-slate-600 flex items-center justify-center"
          aria-label="Đăng xuất"
          title="Đăng xuất"
        >
          <LogOut className="w-4 h-4" />
        </button>
      </div>

      {/* Nav tabs */}
      <div className="flex overflow-x-auto px-2 gap-1">
        {items.map((it, idx) => {
          if ("kind" in it && it.kind === "section") return null;
          const item = it as { key: ViewKey; label: string };
          const active = current === item.key;
          return (
            <button
              key={`m-${idx}`}
              onClick={() => onChange(item.key)}
              className={`px-3 py-3 whitespace-nowrap text-sm border-b-2 transition-colors ${
                active
                  ? "border-sky-500 text-sky-700"
                  : "border-transparent text-slate-600"
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>
    </nav>
  );
}