import { useState } from "react";
import { Search, Plus, Edit3, Calendar, Users as UsersIcon, Star, Flame, Activity, Coffee } from "lucide-react";

const MAX_LOAD = 40;
type WorkloadKind = "overload" | "normal" | "idle";
function workloadOf(appts: number): WorkloadKind {
  if (appts >= 30) return "overload";
  if (appts < 15) return "idle";
  return "normal";
}
const WORKLOAD_BAR: Record<WorkloadKind, string> = {
  overload: "bg-rose-500",
  normal: "bg-emerald-500",
  idle: "bg-slate-400",
};
const WORKLOAD_LABEL: Record<WorkloadKind, string> = {
  overload: "Quá tải",
  normal: "Bình thường",
  idle: "Nhàn rỗi",
};

type Doctor = {
  id: string;
  name: string;
  specialty: string;
  email: string;
  phone: string;
  families: number;
  apptsThisWeek: number;
  rating: number;
  status: "Sẵn sàng" | "Đang khám" | "Nghỉ phép";
};

const SEED: Doctor[] = [
  { id: "BS-001", name: "BS. Nguyễn Ngọc Anh", specialty: "Bác sĩ gia đình", email: "ngocanh@familycare.vn", phone: "0911 222 333", families: 42, apptsThisWeek: 28, rating: 4.9, status: "Đang khám" },
  { id: "BS-002", name: "BS. Trần Minh Hải", specialty: "Nội tổng quát", email: "minhhai@familycare.vn", phone: "0922 333 444", families: 38, apptsThisWeek: 24, rating: 4.8, status: "Sẵn sàng" },
  { id: "BS-003", name: "BS. Lê Thu Hằng", specialty: "Nhi khoa", email: "thuhang@familycare.vn", phone: "0933 444 555", families: 51, apptsThisWeek: 35, rating: 5.0, status: "Sẵn sàng" },
  { id: "BS-004", name: "BS. Phạm Đức Long", specialty: "Da liễu", email: "duclong@familycare.vn", phone: "0944 555 666", families: 19, apptsThisWeek: 12, rating: 4.7, status: "Nghỉ phép" },
  { id: "BS-005", name: "BS. Vũ Hoàng Nam", specialty: "Tim mạch", email: "hoangnam@familycare.vn", phone: "0955 666 777", families: 14, apptsThisWeek: 9, rating: 4.6, status: "Sẵn sàng" },
];

export function ClinicDoctors() {
  const [q, setQ] = useState("");
  const [specialty, setSpecialty] = useState("Tất cả");
  const [doctors] = useState(SEED);
  const [showAdd, setShowAdd] = useState(false);

  const specs = ["Tất cả", ...Array.from(new Set(doctors.map((d) => d.specialty)))];
  const filtered = doctors.filter((d) =>
    (specialty === "Tất cả" || d.specialty === specialty) &&
    `${d.name} ${d.id}`.toLowerCase().includes(q.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-start flex-wrap gap-4">
        <div>
          <h2 className="text-slate-900" style={{ fontSize: "28px", fontWeight: 700 }}>Quản lý bác sĩ</h2>
          <p className="text-slate-500 mt-1">Danh sách, lịch trực, khối lượng công việc và phân công gia đình</p>
        </div>
        <button onClick={() => setShowAdd(true)} className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm flex items-center gap-2">
          <Plus className="w-4 h-4" /> Thêm bác sĩ
        </button>
      </div>

      <div className="grid sm:grid-cols-4 gap-4">
        <KPI label="Tổng số bác sĩ" value={doctors.length.toString()} tone="sky" hint={`${doctors.filter(d => d.status === "Nghỉ phép").length} nghỉ phép`} />
        <KPI label="Quá tải" value={doctors.filter((d) => workloadOf(d.apptsThisWeek) === "overload").length.toString()} tone="rose" icon={<Flame className="w-4 h-4" />} hint="≥ 30 ca/tuần" />
        <KPI label="Bình thường" value={doctors.filter((d) => workloadOf(d.apptsThisWeek) === "normal").length.toString()} tone="emerald" icon={<Activity className="w-4 h-4" />} hint="15–29 ca/tuần" />
        <KPI label="Nhàn rỗi" value={doctors.filter((d) => workloadOf(d.apptsThisWeek) === "idle").length.toString()} tone="slate" icon={<Coffee className="w-4 h-4" />} hint="< 15 ca/tuần" />
      </div>

      <div className="p-4 rounded-2xl bg-white border border-slate-200 flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Tìm bác sĩ…" className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-emerald-400" />
        </div>
        <select value={specialty} onChange={(e) => setSpecialty(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white text-slate-700 focus:outline-none focus:border-emerald-400">
          {specs.map((s) => <option key={s}>{s}</option>)}
        </select>
      </div>

      <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filtered.map((d) => (
          <div key={d.id} className="p-5 rounded-2xl bg-white border border-slate-200 hover:shadow-md transition-shadow">
            <div className="flex items-start gap-3">
              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-violet-400 to-sky-400 flex items-center justify-center text-white">
                {d.name.split(" ").pop()?.[0]}
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-slate-800" style={{ fontWeight: 600 }}>{d.name}</div>
                <div className="text-xs text-slate-500">{d.specialty} · {d.id}</div>
                <div className="text-xs text-slate-500 mt-1 flex items-center gap-1">
                  <Star className="w-3 h-3 text-amber-500 fill-amber-500" /> {d.rating.toFixed(1)}
                </div>
              </div>
              <span className={`text-[10px] px-2 py-1 rounded-full whitespace-nowrap ${
                d.status === "Đang khám" ? "bg-sky-50 text-sky-700"
                : d.status === "Sẵn sàng" ? "bg-emerald-50 text-emerald-700"
                : "bg-slate-100 text-slate-600"
              }`}>{d.status}</span>
            </div>

            <div className="grid grid-cols-2 gap-3 mt-4">
              <Mini icon={<UsersIcon className="w-3.5 h-3.5" />} label="Gia đình" value={d.families.toString()} />
              <Mini icon={<Calendar className="w-3.5 h-3.5" />} label="Lịch tuần" value={d.apptsThisWeek.toString()} />
            </div>

            {(() => {
              const wl = workloadOf(d.apptsThisWeek);
              const pct = Math.min(100, Math.round((d.apptsThisWeek / MAX_LOAD) * 100));
              return (
                <div className="mt-3">
                  <div className="flex items-center justify-between text-[11px] text-slate-500 mb-1">
                    <span>Khối lượng tuần · <span className="text-slate-700" style={{ fontWeight: 600 }}>{WORKLOAD_LABEL[wl]}</span></span>
                    <span className="tabular-nums">{d.apptsThisWeek}/{MAX_LOAD}</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-slate-100 overflow-hidden">
                    <div className={`h-full ${WORKLOAD_BAR[wl]}`} style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })()}

            <div className="flex gap-2 mt-4">
              <button className="flex-1 px-3 py-2 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs flex items-center justify-center gap-1.5"><Edit3 className="w-3.5 h-3.5" /> Sửa</button>
              <button className="flex-1 px-3 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-xs flex items-center justify-center gap-1.5"><Calendar className="w-3.5 h-3.5" /> Lịch trực</button>
              <button className="flex-1 px-3 py-2 rounded-xl bg-violet-50 hover:bg-violet-100 text-violet-700 text-xs flex items-center justify-center gap-1.5"><UsersIcon className="w-3.5 h-3.5" /> Phân GĐ</button>
            </div>
          </div>
        ))}
      </div>

      {showAdd && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4" onClick={() => setShowAdd(false)}>
          <div className="bg-white rounded-2xl shadow-xl max-w-lg w-full" onClick={(e) => e.stopPropagation()}>
            <div className="p-5 border-b border-slate-100 flex items-center justify-between">
              <div className="text-slate-900" style={{ fontWeight: 700 }}>Thêm bác sĩ mới</div>
              <button onClick={() => setShowAdd(false)} className="text-slate-400 hover:text-slate-600">×</button>
            </div>
            <div className="p-5 space-y-3 text-sm">
              {[
                { l: "Họ và tên", p: "BS. Nguyễn Văn A" },
                { l: "Chuyên khoa", p: "Nội tổng quát" },
                { l: "Email", p: "vana@familycare.vn" },
                { l: "Số điện thoại", p: "09xx xxx xxx" },
              ].map((f) => (
                <label key={f.l} className="block">
                  <span className="text-xs text-slate-500">{f.l}</span>
                  <input placeholder={f.p} className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-emerald-400" />
                </label>
              ))}
            </div>
            <div className="p-5 border-t border-slate-100 flex justify-end gap-2">
              <button onClick={() => setShowAdd(false)} className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm">Huỷ</button>
              <button onClick={() => setShowAdd(false)} className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm">Thêm</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function KPI({ label, value, tone, icon, hint }: { label: string; value: string; tone: "sky" | "emerald" | "violet" | "orange" | "rose" | "slate"; icon?: React.ReactNode; hint?: string }) {
  const tones: Record<string, { text: string; bg: string }> = {
    sky:     { text: "text-sky-600",     bg: "bg-sky-50 text-sky-600" },
    emerald: { text: "text-emerald-600", bg: "bg-emerald-50 text-emerald-600" },
    violet:  { text: "text-violet-600",  bg: "bg-violet-50 text-violet-600" },
    orange:  { text: "text-orange-600",  bg: "bg-orange-50 text-orange-600" },
    rose:    { text: "text-rose-600",    bg: "bg-rose-50 text-rose-600" },
    slate:   { text: "text-slate-600",   bg: "bg-slate-100 text-slate-600" },
  };
  const t = tones[tone];
  return (
    <div className="p-5 rounded-2xl bg-white border border-slate-200">
      <div className="flex items-center justify-between">
        <div className="text-sm text-slate-500">{label}</div>
        {icon && <span className={`w-7 h-7 rounded-lg flex items-center justify-center ${t.bg}`}>{icon}</span>}
      </div>
      <div className={`mt-1 ${t.text}`} style={{ fontSize: 26, fontWeight: 700 }}>{value}</div>
      {hint && <div className="text-xs text-slate-400 mt-0.5">{hint}</div>}
    </div>
  );
}

function Mini({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="rounded-xl bg-slate-50 p-3">
      <div className="text-[10px] text-slate-500 flex items-center gap-1">{icon}{label}</div>
      <div className="text-slate-800 mt-0.5" style={{ fontWeight: 600 }}>{value}</div>
    </div>
  );
}
