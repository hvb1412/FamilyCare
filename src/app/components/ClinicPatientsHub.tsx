import { useMemo, useState } from "react";
import {
  Users, Home, UserCheck, IdCard, Search, Eye, MessageSquare, Calendar,
  Phone, ArrowRightLeft, AlertCircle, ShieldCheck, ShieldAlert, Hourglass,
  Heart, Stethoscope, ChevronRight, BadgeCheck, Mail, Filter, CheckSquare,
  Square, X, Sparkles,
} from "lucide-react";
import { DataTableShell } from "./ui/DataTable";
import { ToastHost, useToasts } from "./ui/Toast";
import { trackEvent } from "../lib/track";

type AccountStatus = "active" | "pending" | "suspended";
type CareStatus = "normal" | "follow-up" | "high-priority";

const ACCOUNT_LABEL: Record<AccountStatus, string> = {
  active: "Hoạt động",
  pending: "Chờ xác minh",
  suspended: "Tạm khoá",
};
const CARE_LABEL: Record<CareStatus, string> = {
  normal: "Bình thường",
  "follow-up": "Theo dõi định kỳ",
  "high-priority": "Ưu tiên cao",
};

type Patient = {
  id: string;
  name: string;
  age: number;
  gender: "Nam" | "Nữ";
  phone: string;
  email: string;
  family: string;
  role: "Cha" | "Mẹ" | "Con" | "Ông" | "Bà";
  familyDoctor: string;
  lastVisit: string;
  chatbotSessions: number;
  account: AccountStatus;
  care: CareStatus;
};

const DOCTORS = [
  "BS. Nguyễn Ngọc Anh",
  "BS. Trần Minh Hải",
  "BS. Lê Thu Hằng",
  "BS. Phạm Đức Long",
  "BS. Vũ Hoàng Nam",
];

const PATIENTS: Patient[] = [
  { id: "BN-0012", name: "Nguyễn Việt Anh", age: 32, gender: "Nam", phone: "0901 234 567", email: "vietanh@familycare.vn", family: "GĐ. Nguyễn Việt Anh", role: "Cha", familyDoctor: "BS. Nguyễn Ngọc Anh", lastVisit: "10/05/2026", chatbotSessions: 14, account: "active", care: "normal" },
  { id: "BN-0013", name: "Trần Thị Hoa", age: 41, gender: "Nữ", phone: "0902 345 678", email: "hoa.tt@familycare.vn", family: "GĐ. Trần Văn B", role: "Mẹ", familyDoctor: "BS. Trần Minh Hải", lastVisit: "08/05/2026", chatbotSessions: 6, account: "active", care: "follow-up" },
  { id: "BN-0014", name: "Lê Quốc Bảo", age: 28, gender: "Nam", phone: "0903 456 789", email: "bao.lq@familycare.vn", family: "GĐ. Lê Văn C", role: "Cha", familyDoctor: "BS. Lê Thu Hằng", lastVisit: "02/05/2026", chatbotSessions: 22, account: "active", care: "normal" },
  { id: "BN-0015", name: "Phạm Minh Tú", age: 55, gender: "Nam", phone: "0904 567 890", email: "tu.pm@familycare.vn", family: "GĐ. Phạm Đức D", role: "Cha", familyDoctor: "BS. Nguyễn Ngọc Anh", lastVisit: "30/04/2026", chatbotSessions: 3, account: "active", care: "high-priority" },
  { id: "BN-0016", name: "Hoàng Lan Anh", age: 9, gender: "Nữ", phone: "0905 678 901", email: "—", family: "GĐ. Hoàng E", role: "Con", familyDoctor: "BS. Lê Thu Hằng", lastVisit: "30/04/2026", chatbotSessions: 1, account: "pending", care: "normal" },
  { id: "BN-0017", name: "Vũ Quang Huy", age: 67, gender: "Nam", phone: "0906 789 012", email: "huy.vq@familycare.vn", family: "GĐ. Vũ F", role: "Ông", familyDoctor: "BS. Phạm Đức Long", lastVisit: "15/04/2026", chatbotSessions: 9, account: "active", care: "high-priority" },
  { id: "BN-0018", name: "Nguyễn Bảo Nam", age: 6, gender: "Nam", phone: "—", email: "—", family: "GĐ. Nguyễn Việt Anh", role: "Con", familyDoctor: "BS. Nguyễn Ngọc Anh", lastVisit: "20/04/2026", chatbotSessions: 0, account: "pending", care: "follow-up" },
  { id: "BN-0019", name: "Lê Mai Hương", age: 30, gender: "Nữ", phone: "0907 333 222", email: "huong.lm@familycare.vn", family: "GĐ. Lê Văn C", role: "Mẹ", familyDoctor: "BS. Lê Thu Hằng", lastVisit: "12/05/2026", chatbotSessions: 7, account: "active", care: "normal" },
  { id: "BN-0020", name: "Trần Quốc Cường", age: 12, gender: "Nam", phone: "—", email: "—", family: "GĐ. Trần Văn B", role: "Con", familyDoctor: "BS. Trần Minh Hải", lastVisit: "01/05/2026", chatbotSessions: 2, account: "active", care: "normal" },
  { id: "BN-0021", name: "Phạm Hoàng Yến", age: 50, gender: "Nữ", phone: "0908 111 999", email: "yen.ph@familycare.vn", family: "GĐ. Phạm Đức D", role: "Mẹ", familyDoctor: "BS. Nguyễn Ngọc Anh", lastVisit: "11/05/2026", chatbotSessions: 4, account: "suspended", care: "follow-up" },
];

type Tab = "directory" | "families" | "assignment";

export function ClinicPatientsHub() {
  const [tab, setTab] = useState<Tab>("directory");

  return (
    <div className="space-y-5">
      <div>
        <div className="text-xs text-emerald-600" style={{ fontWeight: 600, letterSpacing: "0.06em" }}>
          QUẢN LÝ PHÒNG KHÁM · BỆNH NHÂN & GIA ĐÌNH
        </div>
        <h2 className="mt-1 text-slate-900" style={{ fontSize: "28px", fontWeight: 700 }}>
          Bệnh nhân & Gia đình
        </h2>
        <p className="text-slate-500 mt-1">
          Hồ sơ bệnh nhân, theo dõi hộ gia đình và phân công bác sĩ gia đình trong toàn phòng khám.
        </p>
      </div>

      <div className="inline-flex p-1 rounded-xl bg-slate-100 text-sm flex-wrap">
        <Pill active={tab === "directory"} onClick={() => setTab("directory")} icon={<IdCard className="w-4 h-4" />}>
          Danh bạ bệnh nhân
        </Pill>
        <Pill active={tab === "families"} onClick={() => setTab("families")} icon={<Home className="w-4 h-4" />}>
          Hộ gia đình
        </Pill>
        <Pill active={tab === "assignment"} onClick={() => setTab("assignment")} icon={<UserCheck className="w-4 h-4" />}>
          Phân công bác sĩ gia đình
        </Pill>
      </div>

      {tab === "directory" && <Directory />}
      {tab === "families" && <Families onJumpAssignment={() => setTab("assignment")} />}
      {tab === "assignment" && <Assignment />}
    </div>
  );
}

/* ---------- Directory ---------- */
function Directory() {
  const [q, setQ] = useState("");
  const [doctor, setDoctor] = useState("Tất cả");
  const [acc, setAcc] = useState<"all" | AccountStatus>("all");
  const [care, setCare] = useState<"all" | CareStatus>("all");
  const [selected, setSelected] = useState<Patient | null>(null);

  const doctors = ["Tất cả", ...DOCTORS];
  const filtered = PATIENTS.filter((p) =>
    (doctor === "Tất cả" || p.familyDoctor === doctor) &&
    (acc === "all" || p.account === acc) &&
    (care === "all" || p.care === care) &&
    `${p.name} ${p.id} ${p.family}`.toLowerCase().includes(q.toLowerCase())
  );

  return (
    <div className="space-y-5">
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <KPI icon={<Users className="w-4 h-4" />} tone="sky" label="Tổng bệnh nhân" value={PATIENTS.length.toString()} />
        <KPI icon={<ShieldCheck className="w-4 h-4" />} tone="emerald" label="Tài khoản hoạt động" value={PATIENTS.filter((p) => p.account === "active").length.toString()} />
        <KPI icon={<Hourglass className="w-4 h-4" />} tone="amber" label="Chờ xác minh" value={PATIENTS.filter((p) => p.account === "pending").length.toString()} />
        <KPI icon={<AlertCircle className="w-4 h-4" />} tone="rose" label="Ưu tiên cao" value={PATIENTS.filter((p) => p.care === "high-priority").length.toString()} />
      </div>

      <div className="p-3 rounded-2xl bg-white border border-slate-200 flex flex-wrap items-center gap-2">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Tìm theo tên, mã BN, gia đình…"
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-emerald-400"
          />
        </div>
        <Select value={doctor} onChange={setDoctor} options={doctors} />
        <Select
          value={acc === "all" ? "Tất cả tài khoản" : `Tài khoản: ${ACCOUNT_LABEL[acc]}`}
          onChange={(v) => {
            const m: Record<string, "all" | AccountStatus> = {
              "Tất cả tài khoản": "all",
              "Tài khoản: Hoạt động": "active",
              "Tài khoản: Chờ xác minh": "pending",
              "Tài khoản: Tạm khoá": "suspended",
            };
            setAcc(m[v]);
          }}
          options={["Tất cả tài khoản", "Tài khoản: Hoạt động", "Tài khoản: Chờ xác minh", "Tài khoản: Tạm khoá"]}
        />
        <Select
          value={care === "all" ? "Tất cả mức chăm sóc" : `Chăm sóc: ${CARE_LABEL[care]}`}
          onChange={(v) => {
            const m: Record<string, "all" | CareStatus> = {
              "Tất cả mức chăm sóc": "all",
              "Chăm sóc: Bình thường": "normal",
              "Chăm sóc: Theo dõi định kỳ": "follow-up",
              "Chăm sóc: Ưu tiên cao": "high-priority",
            };
            setCare(m[v]);
          }}
          options={["Tất cả mức chăm sóc", "Chăm sóc: Bình thường", "Chăm sóc: Theo dõi định kỳ", "Chăm sóc: Ưu tiên cao"]}
        />
      </div>

      <DataTableShell maxHeight={560} footer={`Hiển thị ${filtered.length}/${PATIENTS.length} bệnh nhân`}>
        <table className="w-full text-sm">
          <thead className="text-slate-500 [&_th]:sticky [&_th]:top-0 [&_th]:z-10 [&_th]:bg-slate-50 [&_th]:shadow-[inset_0_-1px_0_#e2e8f0]">
            <tr className="text-left">
              <th className="py-3 px-4" style={{ fontWeight: 500 }}>Bệnh nhân</th>
              <th className="py-3 px-4" style={{ fontWeight: 500 }}>Gia đình</th>
              <th className="py-3 px-4" style={{ fontWeight: 500 }}>BS gia đình</th>
              <th className="py-3 px-4" style={{ fontWeight: 500 }}>Tài khoản</th>
              <th className="py-3 px-4" style={{ fontWeight: 500 }}>Mức chăm sóc</th>
              <th className="py-3 px-4" style={{ fontWeight: 500 }}>Khám gần nhất</th>
              <th className="py-3 px-4" style={{ fontWeight: 500 }}></th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((p) => (
              <tr key={p.id} className="border-t border-slate-100 hover:bg-slate-50">
                <td className="py-3 px-4">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-gradient-to-br from-sky-400 to-emerald-400 flex items-center justify-center text-white text-sm">
                      {p.name.split(" ").pop()?.[0]}
                    </div>
                    <div>
                      <div className="text-slate-800" style={{ fontWeight: 600 }}>{p.name}</div>
                      <div className="text-xs text-slate-500">{p.id} · {p.gender} · {p.age} tuổi</div>
                    </div>
                  </div>
                </td>
                <td className="py-3 px-4 text-slate-700">{p.family}</td>
                <td className="py-3 px-4 text-slate-700">{p.familyDoctor}</td>
                <td className="py-3 px-4"><AccountBadge a={p.account} /></td>
                <td className="py-3 px-4"><CareBadge c={p.care} /></td>
                <td className="py-3 px-4 text-slate-600">{p.lastVisit}</td>
                <td className="py-3 px-4 text-right">
                  <button onClick={() => setSelected(p)} className="text-xs text-sky-600 hover:underline inline-flex items-center gap-1">
                    <Eye className="w-3.5 h-3.5" /> Xem hồ sơ
                  </button>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr><td colSpan={7} className="py-10 text-center text-slate-400 text-sm">Không có bệnh nhân phù hợp</td></tr>
            )}
          </tbody>
        </table>
      </DataTableShell>

      {selected && <PatientModal p={selected} onClose={() => setSelected(null)} />}
    </div>
  );
}

function PatientModal({ p, onClose }: { p: Patient; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-white rounded-2xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        <div className="p-6 border-b border-slate-100 flex items-center gap-4">
          <div className="w-14 h-14 rounded-full bg-gradient-to-br from-sky-400 to-emerald-400 flex items-center justify-center text-white text-lg">
            {p.name.split(" ").pop()?.[0]}
          </div>
          <div className="flex-1">
            <div className="text-slate-900" style={{ fontWeight: 700, fontSize: 18 }}>{p.name}</div>
            <div className="text-sm text-slate-500">{p.id} · {p.family} · {p.role}</div>
            <div className="flex items-center gap-2 mt-1.5">
              <AccountBadge a={p.account} />
              <CareBadge c={p.care} />
            </div>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600">×</button>
        </div>
        <div className="p-6 space-y-4 text-sm">
          <div className="grid grid-cols-2 gap-4">
            <Field label="Giới tính" value={p.gender} />
            <Field label="Tuổi" value={`${p.age} tuổi`} />
            <Field label="Số điện thoại" value={p.phone} icon={<Phone className="w-3 h-3" />} />
            <Field label="Email" value={p.email} icon={<Mail className="w-3 h-3" />} />
            <Field label="BS gia đình" value={p.familyDoctor} icon={<Stethoscope className="w-3 h-3" />} />
            <Field label="Khám gần nhất" value={p.lastVisit} icon={<Calendar className="w-3 h-3" />} />
            <Field label="Lượt chatbot" value={p.chatbotSessions.toString()} icon={<MessageSquare className="w-3 h-3" />} />
          </div>
          <div className="pt-4 border-t border-slate-100 flex gap-2 flex-wrap">
            <button className="flex-1 min-w-[160px] px-4 py-2 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-700 text-sm flex items-center justify-center gap-2">
              <Calendar className="w-4 h-4" /> Lịch sử khám
            </button>
            <button className="flex-1 min-w-[160px] px-4 py-2 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-700 text-sm flex items-center justify-center gap-2">
              <MessageSquare className="w-4 h-4" /> Lịch sử chatbot
            </button>
            <button className="flex-1 min-w-[160px] px-4 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-sm flex items-center justify-center gap-2">
              <ArrowRightLeft className="w-4 h-4" /> Đổi BS gia đình
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------- Families ---------- */
type FamilyGroup = {
  id: string;
  name: string;
  doctor: string;
  members: Patient[];
  highPriority: number;
  pendingMembers: number;
  address: string;
};

function buildFamilies(): FamilyGroup[] {
  const map = new Map<string, FamilyGroup>();
  PATIENTS.forEach((p) => {
    if (!map.has(p.family)) {
      map.set(p.family, {
        id: p.family,
        name: p.family,
        doctor: p.familyDoctor,
        members: [],
        highPriority: 0,
        pendingMembers: 0,
        address: "Quận 1, TP.HCM",
      });
    }
    const f = map.get(p.family)!;
    f.members.push(p);
    if (p.care === "high-priority") f.highPriority += 1;
    if (p.account === "pending") f.pendingMembers += 1;
  });
  return Array.from(map.values());
}

function Families({ onJumpAssignment }: { onJumpAssignment: () => void }) {
  const families = useMemo(buildFamilies, []);
  const [q, setQ] = useState("");
  const [openId, setOpenId] = useState<string | null>(null);

  const filtered = families.filter((f) =>
    `${f.name} ${f.doctor}`.toLowerCase().includes(q.toLowerCase())
  );

  return (
    <div className="space-y-5">
      <div className="grid sm:grid-cols-3 gap-3">
        <KPI icon={<Home className="w-4 h-4" />} tone="emerald" label="Hộ gia đình" value={families.length.toString()} />
        <KPI icon={<Users className="w-4 h-4" />} tone="sky" label="Tổng thành viên" value={PATIENTS.length.toString()} />
        <KPI icon={<Heart className="w-4 h-4" />} tone="rose" label="Cần ưu tiên cao" value={families.reduce((s, f) => s + f.highPriority, 0).toString()} />
      </div>

      <div className="p-3 rounded-2xl bg-white border border-slate-200 flex items-center gap-2">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Tìm theo tên gia đình hoặc BS phụ trách…"
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-emerald-400"
          />
        </div>
        <button
          onClick={onJumpAssignment}
          className="px-3 h-9 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs flex items-center gap-1.5"
          style={{ fontWeight: 600 }}
        >
          <ArrowRightLeft className="w-3.5 h-3.5" /> Phân công hàng loạt
        </button>
      </div>

      <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filtered.map((f) => {
          const open = openId === f.id;
          return (
            <div key={f.id} className="rounded-2xl bg-white border border-slate-200 overflow-hidden">
              <button onClick={() => setOpenId(open ? null : f.id)} className="w-full p-4 text-left hover:bg-slate-50 flex items-start gap-3">
                <span className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                  <Home className="w-5 h-5" />
                </span>
                <div className="flex-1 min-w-0">
                  <div className="text-slate-900" style={{ fontWeight: 700 }}>{f.name}</div>
                  <div className="text-xs text-slate-500 mt-0.5">{f.address}</div>
                  <div className="text-xs text-slate-600 mt-1.5 flex items-center gap-1.5">
                    <Stethoscope className="w-3 h-3 text-slate-400" />
                    <span>{f.doctor}</span>
                  </div>
                  <div className="flex items-center gap-2 mt-2 flex-wrap">
                    <span className="text-[11px] px-2 py-0.5 rounded-full bg-sky-50 text-sky-700" style={{ fontWeight: 600 }}>
                      {f.members.length} thành viên
                    </span>
                    {f.highPriority > 0 && (
                      <span className="text-[11px] px-2 py-0.5 rounded-full bg-rose-50 text-rose-700" style={{ fontWeight: 600 }}>
                        {f.highPriority} ưu tiên cao
                      </span>
                    )}
                    {f.pendingMembers > 0 && (
                      <span className="text-[11px] px-2 py-0.5 rounded-full bg-amber-50 text-amber-700" style={{ fontWeight: 600 }}>
                        {f.pendingMembers} chờ xác minh
                      </span>
                    )}
                  </div>
                </div>
                <ChevronRight className={`w-4 h-4 text-slate-400 mt-1 transition-transform ${open ? "rotate-90" : ""}`} />
              </button>
              {open && (
                <div className="border-t border-slate-100 divide-y divide-slate-100">
                  {f.members.map((m) => (
                    <div key={m.id} className="px-4 py-2.5 flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-sky-400 to-emerald-400 flex items-center justify-center text-white text-xs">
                        {m.name.split(" ").pop()?.[0]}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-sm text-slate-800 truncate" style={{ fontWeight: 600 }}>{m.name}</div>
                        <div className="text-[11px] text-slate-500">{m.role} · {m.age} tuổi</div>
                      </div>
                      <CareBadge c={m.care} compact />
                    </div>
                  ))}
                  <div className="px-4 py-2.5 flex items-center gap-2 bg-slate-50/50">
                    <button className="px-3 h-8 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs flex items-center gap-1.5" style={{ fontWeight: 500 }}>
                      <Heart className="w-3.5 h-3.5" /> Tóm tắt sức khoẻ
                    </button>
                    <button className="px-3 h-8 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-xs flex items-center gap-1.5" style={{ fontWeight: 500 }}>
                      <Stethoscope className="w-3.5 h-3.5" /> Đổi BS gia đình
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ---------- Assignment ---------- */
function Assignment() {
  const families = useMemo(buildFamilies, []);
  const [fromDoctor, setFromDoctor] = useState<string>(DOCTORS[0]);
  const [toDoctor, setToDoctor] = useState<string>(DOCTORS[1]);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [confirming, setConfirming] = useState(false);
  const [familiesState, setFamiliesState] = useState(families);
  const toasts = useToasts();

  const fromList = familiesState.filter((f) => f.doctor === fromDoctor);
  const allSelected = fromList.length > 0 && fromList.every((f) => selected.has(f.id));

  const toggle = (id: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleAll = () => {
    if (allSelected) setSelected(new Set());
    else setSelected(new Set(fromList.map((f) => f.id)));
  };

  const apply = () => {
    setFamiliesState((prev) =>
      prev.map((f) => (selected.has(f.id) ? { ...f, doctor: toDoctor } : f))
    );
    trackEvent("clinic.assignment.bulk", { from: fromDoctor, to: toDoctor, count: selected.size });
    toasts.push({
      message: `Đã chuyển ${selected.size} gia đình từ ${fromDoctor} sang ${toDoctor}`,
      tone: "success",
    });
    setSelected(new Set());
    setConfirming(false);
  };

  const totalMembers = fromList
    .filter((f) => selected.has(f.id))
    .reduce((s, f) => s + f.members.length, 0);

  return (
    <div className="space-y-5">
      <div className="rounded-2xl bg-gradient-to-r from-emerald-50 to-sky-50 border border-emerald-100 p-4 flex items-start gap-3">
        <span className="w-9 h-9 rounded-xl bg-white text-emerald-600 flex items-center justify-center shrink-0 shadow-sm">
          <Sparkles className="w-5 h-5" />
        </span>
        <div className="flex-1">
          <div className="text-slate-900" style={{ fontWeight: 600 }}>Phân công bác sĩ gia đình</div>
          <p className="text-xs text-slate-600 mt-0.5">
            Chuyển một, nhiều hoặc toàn bộ gia đình giữa các bác sĩ — không cần chỉnh từng hồ sơ. Mọi thay đổi đều được log lại để truy vết.
          </p>
        </div>
      </div>

      <div className="rounded-2xl bg-white border border-slate-200 overflow-hidden">
        <div className="p-4 border-b border-slate-100 grid sm:grid-cols-2 gap-3">
          <div>
            <div className="text-xs text-slate-500 mb-1">Từ bác sĩ</div>
            <select
              value={fromDoctor}
              onChange={(e) => { setFromDoctor(e.target.value); setSelected(new Set()); }}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:border-emerald-400"
            >
              {DOCTORS.map((d) => <option key={d}>{d}</option>)}
            </select>
            <div className="text-[11px] text-slate-500 mt-1">{fromList.length} gia đình hiện đang phụ trách</div>
          </div>
          <div>
            <div className="text-xs text-slate-500 mb-1">Sang bác sĩ</div>
            <select
              value={toDoctor}
              onChange={(e) => setToDoctor(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:border-emerald-400"
            >
              {DOCTORS.filter((d) => d !== fromDoctor).map((d) => <option key={d}>{d}</option>)}
            </select>
            <div className="text-[11px] text-slate-500 mt-1">{familiesState.filter((f) => f.doctor === toDoctor).length} gia đình hiện đang phụ trách</div>
          </div>
        </div>

        <div className="p-3 border-b border-slate-100 flex items-center gap-2 flex-wrap">
          <button onClick={toggleAll} className="px-3 h-8 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs flex items-center gap-1.5" style={{ fontWeight: 500 }}>
            {allSelected ? <CheckSquare className="w-3.5 h-3.5" /> : <Square className="w-3.5 h-3.5" />}
            {allSelected ? "Bỏ chọn tất cả" : "Chọn tất cả"}
          </button>
          <span className="text-xs text-slate-500">
            Đã chọn <span className="text-slate-800" style={{ fontWeight: 600 }}>{selected.size}</span> gia đình · <span className="text-slate-800" style={{ fontWeight: 600 }}>{totalMembers}</span> thành viên
          </span>
          <div className="flex-1" />
          <button
            disabled={selected.size === 0}
            onClick={() => setConfirming(true)}
            className="px-4 h-9 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm disabled:bg-slate-200 disabled:text-slate-400 flex items-center gap-1.5"
            style={{ fontWeight: 600 }}
          >
            <ArrowRightLeft className="w-4 h-4" /> Chuyển {selected.size > 0 ? `${selected.size} gia đình` : ""}
          </button>
        </div>

        <div className="divide-y divide-slate-100 max-h-[420px] overflow-y-auto">
          {fromList.length === 0 ? (
            <div className="py-10 text-center text-sm text-slate-400">Bác sĩ này chưa phụ trách gia đình nào</div>
          ) : (
            fromList.map((f) => {
              const checked = selected.has(f.id);
              return (
                <button
                  key={f.id}
                  onClick={() => toggle(f.id)}
                  className={`w-full px-4 py-3 flex items-center gap-3 text-left ${checked ? "bg-emerald-50/40" : "hover:bg-slate-50"}`}
                >
                  {checked ? <CheckSquare className="w-4 h-4 text-emerald-600" /> : <Square className="w-4 h-4 text-slate-300" />}
                  <span className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                    <Home className="w-4 h-4" />
                  </span>
                  <div className="flex-1 min-w-0">
                    <div className="text-slate-800 truncate" style={{ fontWeight: 600 }}>{f.name}</div>
                    <div className="text-xs text-slate-500">{f.members.length} thành viên · {f.address}</div>
                  </div>
                  {f.highPriority > 0 && (
                    <span className="text-[11px] px-2 py-0.5 rounded-full bg-rose-50 text-rose-700" style={{ fontWeight: 600 }}>
                      {f.highPriority} ưu tiên
                    </span>
                  )}
                </button>
              );
            })
          )}
        </div>
      </div>

      {confirming && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4" onClick={() => setConfirming(false)}>
          <div className="bg-white rounded-2xl shadow-xl max-w-md w-full" onClick={(e) => e.stopPropagation()}>
            <div className="p-5 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                  <BadgeCheck className="w-5 h-5" />
                </span>
                <div className="text-slate-900" style={{ fontWeight: 700 }}>Xác nhận chuyển gia đình</div>
              </div>
              <button onClick={() => setConfirming(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 space-y-3 text-sm">
              <p className="text-slate-600">
                Bạn sắp chuyển <span className="text-slate-900" style={{ fontWeight: 700 }}>{selected.size}</span> gia đình
                (<span className="text-slate-900" style={{ fontWeight: 700 }}>{totalMembers}</span> thành viên) từ
                <span className="text-rose-600 mx-1">{fromDoctor}</span>
                sang
                <span className="text-emerald-600 mx-1">{toDoctor}</span>.
              </p>
              <ul className="text-xs text-slate-500 space-y-1 list-disc pl-4">
                <li>Tất cả lịch hẹn tương lai sẽ được tự động chuyển sang BS mới.</li>
                <li>Bệnh nhân nhận thông báo về việc thay đổi BS gia đình.</li>
                <li>Hành động này có thể được hoàn tác trong vòng 24 giờ.</li>
              </ul>
            </div>
            <div className="p-5 border-t border-slate-100 flex justify-end gap-2">
              <button onClick={() => setConfirming(false)} className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm">
                Quay lại
              </button>
              <button onClick={apply} className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm" style={{ fontWeight: 600 }}>
                Xác nhận chuyển
              </button>
            </div>
          </div>
        </div>
      )}

      <ToastHost items={toasts.items} onDismiss={toasts.dismiss} />
    </div>
  );
}

/* ---------- shared atoms ---------- */
function Pill({ active, onClick, icon, children }: { active: boolean; onClick: () => void; icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      className={`px-4 py-1.5 rounded-lg inline-flex items-center gap-2 ${
        active ? "bg-white text-emerald-700 shadow-sm" : "text-slate-600 hover:text-slate-800"
      }`}
      style={{ fontWeight: active ? 600 : 500 }}
    >
      {icon}
      {children}
    </button>
  );
}

function Select({ value, onChange, options }: { value: string; onChange: (v: string) => void; options: string[] }) {
  return (
    <div className="relative">
      <Filter className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="pl-8 pr-3 py-2 rounded-xl border border-slate-200 text-sm bg-white text-slate-700 focus:outline-none focus:border-emerald-400"
      >
        {options.map((o) => <option key={o}>{o}</option>)}
      </select>
    </div>
  );
}

function KPI({ icon, label, value, tone }: { icon: React.ReactNode; label: string; value: string; tone: "sky" | "emerald" | "amber" | "rose" }) {
  const tones: Record<string, string> = {
    sky: "bg-sky-50 text-sky-600",
    emerald: "bg-emerald-50 text-emerald-600",
    amber: "bg-amber-50 text-amber-600",
    rose: "bg-rose-50 text-rose-600",
  };
  return (
    <div className="p-4 rounded-2xl bg-white border border-slate-200">
      <div className="flex items-center justify-between">
        <span className="text-sm text-slate-500">{label}</span>
        <span className={`w-7 h-7 rounded-lg flex items-center justify-center ${tones[tone]}`}>{icon}</span>
      </div>
      <div className="mt-1 text-slate-900" style={{ fontSize: 24, fontWeight: 700 }}>{value}</div>
    </div>
  );
}

function AccountBadge({ a }: { a: AccountStatus }) {
  const meta = a === "active"
    ? { tone: "bg-emerald-50 text-emerald-700 border-emerald-200", icon: <ShieldCheck className="w-3 h-3" /> }
    : a === "pending"
      ? { tone: "bg-amber-50 text-amber-700 border-amber-200", icon: <Hourglass className="w-3 h-3" /> }
      : { tone: "bg-slate-100 text-slate-600 border-slate-200", icon: <ShieldAlert className="w-3 h-3" /> };
  return (
    <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full border text-[11px] ${meta.tone}`} style={{ fontWeight: 500 }}>
      {meta.icon}
      {ACCOUNT_LABEL[a]}
    </span>
  );
}

function CareBadge({ c, compact = false }: { c: CareStatus; compact?: boolean }) {
  const meta = c === "high-priority"
    ? { tone: "bg-rose-50 text-rose-700 border-rose-200", icon: <AlertCircle className="w-3 h-3" /> }
    : c === "follow-up"
      ? { tone: "bg-amber-50 text-amber-700 border-amber-200", icon: <Calendar className="w-3 h-3" /> }
      : { tone: "bg-slate-50 text-slate-600 border-slate-200", icon: <Heart className="w-3 h-3" /> };
  return (
    <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full border text-[11px] ${meta.tone}`} style={{ fontWeight: 500 }}>
      {meta.icon}
      {compact ? CARE_LABEL[c].split(" ")[0] : CARE_LABEL[c]}
    </span>
  );
}

function Field({ label, value, icon }: { label: string; value: string; icon?: React.ReactNode }) {
  return (
    <div>
      <div className="text-xs text-slate-500 flex items-center gap-1">{icon}{label}</div>
      <div className="text-slate-800 mt-0.5" style={{ fontWeight: 500 }}>{value}</div>
    </div>
  );
}
