import { useState } from "react";
import {
  User, CalendarCheck, Award,
  CheckCircle2, XCircle, CalendarDays,
  Phone, Mail, MapPin, Edit3, Save, X,
  Droplet, Ruler, Weight, Heart, AlertCircle,
  Star, RefreshCw, Target, Plus,
} from "lucide-react";
import type { ConsultAppt } from "../App";
import { experts, formatVND } from "../data/consult";

type HealthInfo = {
  dob: string; gender: string; bloodType: string;
  height: string; weight: string;
  allergies: string; chronic: string; emergencyContact: string;
};

const DEFAULT_HEALTH: HealthInfo = {
  dob: "15/03/1995", gender: "Nam", bloodType: "O+",
  height: "172", weight: "70",
  allergies: "Penicillin", chronic: "Không có",
  emergencyContact: "0912 345 678 (Mẹ)",
};

const INIT_GOALS = [
  { id: 1, text: "Thực hành thở 4-7-8 mỗi tối trước khi ngủ", done: true },
  { id: 2, text: "Viết nhật ký cảm xúc 10 phút/ngày", done: true },
  { id: 3, text: "Giảm 5kg trong 3 tháng theo hướng dẫn dinh dưỡng", done: false },
  { id: 4, text: "Tái tư vấn sau mỗi 2 tuần", done: false },
];

export function ConsultProfile({ appts, go }: { appts: ConsultAppt[]; go?: (k: string) => void }) {
  const totalSessions  = appts.filter((a) => a.status === "completed").length;
  const totalUpcoming  = appts.filter((a) => a.status === "upcoming").length;
  const totalSpent     = appts.filter((a) => a.status === "completed").reduce((s, a) => s + a.price, 0);
  const totalCancelled = appts.filter((a) => a.status === "cancelled").length;

  // Health info edit state
  const [health, setHealth] = useState<HealthInfo>(DEFAULT_HEALTH);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState<HealthInfo>(DEFAULT_HEALTH);

  const saveHealth = () => { setHealth(draft); setEditing(false); };
  const cancelEdit = () => { setDraft(health); setEditing(false); };

  // Goals state
  const [goals, setGoals] = useState(INIT_GOALS);
  const [newGoal, setNewGoal] = useState("");
  const toggleGoal = (id: number) =>
    setGoals((prev) => prev.map((g) => g.id === id ? { ...g, done: !g.done } : g));
  const addGoal = () => {
    if (!newGoal.trim()) return;
    setGoals((prev) => [...prev, { id: Date.now(), text: newGoal.trim(), done: false }]);
    setNewGoal("");
  };

  // Experts the user has seen
  const seenExpertIds = [...new Set(appts.filter((a) => a.status === "completed").map((a) => a.expert))];
  const seenExperts = seenExpertIds.map((name) => experts.find((e) => e.name === name)).filter(Boolean) as typeof experts;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-slate-900" style={{ fontSize: "24px", fontWeight: 700 }}>
          Hồ sơ người dùng
        </h2>
        <p className="text-slate-500 text-sm mt-0.5">
          Quản lý thông tin cá nhân và xem lại toàn bộ lịch sử phiên tư vấn của bạn.
        </p>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Profile card */}
        <div className="lg:col-span-1 space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            {/* Cover */}
            <div className="h-20 bg-gradient-to-r from-amber-400 to-amber-600" />
            {/* Avatar + info */}
            <div className="px-5 pb-5">
              <div className="-mt-8 mb-3 flex items-end justify-between">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center border-4 border-white shadow-md">
                  <User className="w-8 h-8 text-white" />
                </div>
                <button className="flex items-center gap-1.5 px-3 h-8 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 text-xs mt-10 transition-colors" style={{ fontWeight: 500 }}>
                  <Edit3 className="w-3.5 h-3.5" /> Chỉnh sửa
                </button>
              </div>
              <div className="text-slate-900 text-lg" style={{ fontWeight: 700 }}>Nguyễn Việt Anh</div>
              <div className="text-sm text-amber-600 mt-0.5" style={{ fontWeight: 500 }}>Người dùng FamilyCare</div>

              <div className="mt-4 space-y-2.5">
                <InfoRow icon={<Mail className="w-4 h-4" />} value="vietanh.nguyen@gmail.com" />
                <InfoRow icon={<Phone className="w-4 h-4" />} value="0901 234 567" />
                <InfoRow icon={<MapPin className="w-4 h-4" />} value="Quận 1, TP. Hồ Chí Minh" />
                <InfoRow icon={<CalendarDays className="w-4 h-4" />} value="Tham gia: 01/2025" />
              </div>
            </div>
          </div>

          {/* Stats */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-3">
            <h3 className="text-slate-900 text-sm" style={{ fontWeight: 700 }}>Thống kê tư vấn</h3>
            <StatRow icon={<CheckCircle2 className="w-4 h-4 text-emerald-600" />} label="Phiên hoàn thành" value={String(totalSessions)} tone="emerald" />
            <StatRow icon={<CalendarCheck className="w-4 h-4 text-sky-600" />}     label="Sắp diễn ra"       value={String(totalUpcoming)}  tone="sky" />
            <StatRow icon={<XCircle className="w-4 h-4 text-red-500" />}           label="Đã hủy"             value={String(totalCancelled)} tone="red" />
            <StatRow icon={<Award className="w-4 h-4 text-amber-600" />}           label="Tổng chi tiêu"      value={formatVND(totalSpent)}  tone="amber" />
          </div>

          {/* Badges */}
          <div className="bg-gradient-to-br from-amber-50 to-amber-100 rounded-2xl border border-amber-200 p-5">
            <h3 className="text-amber-800 text-sm mb-3" style={{ fontWeight: 700 }}>Huy hiệu của bạn</h3>
            <div className="space-y-2">
              {[
                { icon: "🌱", label: "Người mới bắt đầu", desc: "Hoàn thành phiên đầu tiên" },
                { icon: "💬", label: "Tích cực chia sẻ",  desc: "Gửi 10+ tin nhắn" },
                { icon: "⭐", label: "Đánh giá nhiệt tình", desc: "Để lại phản hồi 5 lần" },
              ].map((b) => (
                <div key={b.label} className="flex items-center gap-3 px-3 py-2 bg-white/60 rounded-xl">
                  <span className="text-xl">{b.icon}</span>
                  <div>
                    <div className="text-amber-900 text-xs" style={{ fontWeight: 600 }}>{b.label}</div>
                    <div className="text-amber-700 text-[11px]">{b.desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right column */}
        <div className="lg:col-span-2 space-y-5">

          {/* ── Thông tin sức khỏe ── */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Heart className="w-4 h-4 text-rose-500" />
                <span className="text-slate-900 text-sm" style={{ fontWeight: 700 }}>Thông tin sức khỏe</span>
              </div>
              {!editing ? (
                <button
                  onClick={() => { setDraft(health); setEditing(true); }}
                  className="flex items-center gap-1.5 px-3 h-8 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 text-xs"
                  style={{ fontWeight: 500 }}
                >
                  <Edit3 className="w-3.5 h-3.5" /> Chỉnh sửa
                </button>
              ) : (
                <div className="flex gap-2">
                  <button onClick={cancelEdit} className="flex items-center gap-1 px-3 h-8 rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50 text-xs">
                    <X className="w-3.5 h-3.5" /> Huỷ
                  </button>
                  <button onClick={saveHealth} className="flex items-center gap-1 px-3 h-8 rounded-lg bg-amber-500 hover:bg-amber-600 text-white text-xs" style={{ fontWeight: 600 }}>
                    <Save className="w-3.5 h-3.5" /> Lưu
                  </button>
                </div>
              )}
            </div>
            <div className="p-5">
              {!editing ? (
                <div className="grid sm:grid-cols-2 gap-x-8 gap-y-3">
                  <HealthRow icon={<CalendarDays className="w-4 h-4 text-slate-400" />} label="Ngày sinh" value={health.dob} />
                  <HealthRow icon={<User className="w-4 h-4 text-slate-400" />}         label="Giới tính"  value={health.gender} />
                  <HealthRow icon={<Droplet className="w-4 h-4 text-rose-400" />}       label="Nhóm máu"   value={health.bloodType} highlight />
                  <HealthRow icon={<Ruler className="w-4 h-4 text-slate-400" />}        label="Chiều cao"  value={health.height + " cm"} />
                  <HealthRow icon={<Weight className="w-4 h-4 text-slate-400" />}       label="Cân nặng"   value={health.weight + " kg"} />
                  <HealthRow icon={<AlertCircle className="w-4 h-4 text-amber-500" />}  label="Dị ứng"     value={health.allergies} warn />
                  <HealthRow icon={<Heart className="w-4 h-4 text-slate-400" />}        label="Bệnh mãn tính" value={health.chronic} />
                  <HealthRow icon={<Phone className="w-4 h-4 text-slate-400" />}        label="Liên hệ khẩn" value={health.emergencyContact} />
                </div>
              ) : (
                <div className="grid sm:grid-cols-2 gap-4">
                  {([
                    ["Ngày sinh",      "dob"],
                    ["Giới tính",      "gender"],
                    ["Nhóm máu",       "bloodType"],
                    ["Chiều cao (cm)", "height"],
                    ["Cân nặng (kg)",  "weight"],
                    ["Dị ứng",         "allergies"],
                    ["Bệnh mãn tính",  "chronic"],
                    ["Liên hệ khẩn cấp", "emergencyContact"],
                  ] as [string, keyof HealthInfo][]).map(([label, key]) => (
                    <div key={key}>
                      <label className="block text-xs text-slate-500 mb-1">{label}</label>
                      <input
                        value={draft[key]}
                        onChange={(e) => setDraft((d) => ({ ...d, [key]: e.target.value }))}
                        className="w-full h-9 px-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-amber-400"
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* ── Chuyên gia đã gặp ── */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100 flex items-center gap-2">
              <Star className="w-4 h-4 text-amber-500" />
              <span className="text-slate-900 text-sm" style={{ fontWeight: 700 }}>Chuyên gia đã tư vấn</span>
              <span className="text-xs text-slate-400 bg-slate-100 px-2 py-0.5 rounded-full ml-1">{seenExperts.length}</span>
            </div>
            {seenExperts.length === 0 ? (
              <div className="px-5 py-10 text-center text-sm text-slate-500">
                Bạn chưa hoàn thành phiên tư vấn nào.
              </div>
            ) : (
              <div className="divide-y divide-slate-50">
                {seenExperts.map((e) => {
                  const sessions = appts.filter((a) => a.expert === e.name && a.status === "completed");
                  const spent = sessions.reduce((s, a) => s + a.price, 0);
                  return (
                    <div key={e.id} className="px-5 py-4 flex items-center gap-4">
                      <div className="relative shrink-0">
                        <div className="w-12 h-12 rounded-full bg-gradient-to-br from-sky-400 to-emerald-400 text-white flex items-center justify-center text-sm" style={{ fontWeight: 700 }}>
                          {e.name.split(" ").slice(-2).map((p) => p[0]).join("")}
                        </div>
                        {e.online && <span className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-emerald-500 border-2 border-white" />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-slate-900 text-sm truncate" style={{ fontWeight: 600 }}>{e.name}</div>
                        <div className="text-xs text-slate-500 mt-0.5">{e.title}</div>
                        <div className="flex items-center gap-3 mt-1.5 text-xs text-slate-500">
                          <span className="flex items-center gap-1">
                            <Star className="w-3 h-3 fill-amber-400 text-amber-400" />{e.rating}
                          </span>
                          <span>{sessions.length} phiên</span>
                          <span className="text-emerald-700" style={{ fontWeight: 600 }}>{formatVND(spent)}</span>
                        </div>
                      </div>
                      <button
                        onClick={() => go?.("consult-booking")}
                        className="flex items-center gap-1.5 px-3 h-9 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-700 text-xs shrink-0 transition-colors"
                        style={{ fontWeight: 600 }}
                      >
                        <RefreshCw className="w-3.5 h-3.5" /> Đặt lại
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* ── Mục tiêu sức khỏe ── */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Target className="w-4 h-4 text-emerald-600" />
                <span className="text-slate-900 text-sm" style={{ fontWeight: 700 }}>Mục tiêu sức khỏe</span>
              </div>
              <span className="text-xs text-slate-400">
                {goals.filter((g) => g.done).length}/{goals.length} hoàn thành
              </span>
            </div>
            <div className="p-5 space-y-3">
              {/* Progress bar */}
              <div className="h-1.5 rounded-full bg-slate-100 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-amber-400 to-emerald-500 transition-all"
                  style={{ width: `${goals.length ? (goals.filter((g) => g.done).length / goals.length) * 100 : 0}%` }}
                />
              </div>

              <ul className="space-y-2.5">
                {goals.map((g) => (
                  <li
                    key={g.id}
                    onClick={() => toggleGoal(g.id)}
                    className="flex items-start gap-3 cursor-pointer group"
                  >
                    <div className={`mt-0.5 w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors ${
                      g.done ? "border-emerald-500 bg-emerald-500" : "border-slate-300 group-hover:border-amber-400"
                    }`}>
                      {g.done && <CheckCircle2 className="w-3.5 h-3.5 text-white" />}
                    </div>
                    <span className={`text-sm leading-relaxed transition-colors ${g.done ? "line-through text-slate-400" : "text-slate-700 group-hover:text-slate-900"}`}>
                      {g.text}
                    </span>
                  </li>
                ))}
              </ul>

              {/* Add goal */}
              <div className="flex gap-2 pt-1">
                <input
                  value={newGoal}
                  onChange={(e) => setNewGoal(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && addGoal()}
                  placeholder="Thêm mục tiêu mới..."
                  className="flex-1 h-9 px-3 rounded-xl border border-dashed border-slate-300 text-sm focus:outline-none focus:border-amber-400 bg-slate-50"
                />
                <button
                  onClick={addGoal}
                  disabled={!newGoal.trim()}
                  className="w-9 h-9 rounded-xl bg-amber-500 hover:bg-amber-600 disabled:bg-slate-200 text-white flex items-center justify-center"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}

function InfoRow({ icon, value }: { icon: React.ReactNode; value: string }) {
  return (
    <div className="flex items-center gap-2.5 text-sm text-slate-600">
      <span className="text-slate-400 shrink-0">{icon}</span>
      <span>{value}</span>
    </div>
  );
}

function StatRow({ icon, label, value, tone }: {
  icon: React.ReactNode; label: string; value: string;
  tone: "emerald" | "sky" | "red" | "amber";
}) {
  const bg = { emerald: "bg-emerald-50", sky: "bg-sky-50", red: "bg-red-50", amber: "bg-amber-50" }[tone];
  return (
    <div className={`flex items-center gap-3 px-3 py-2.5 rounded-xl ${bg}`}>
      <span className="shrink-0">{icon}</span>
      <span className="flex-1 text-xs text-slate-600">{label}</span>
      <span className="text-sm text-slate-900" style={{ fontWeight: 700 }}>{value}</span>
    </div>
  );
}

function HealthRow({ icon, label, value, highlight, warn }: {
  icon: React.ReactNode; label: string; value: string; highlight?: boolean; warn?: boolean;
}) {
  return (
    <div className="flex items-center gap-2.5">
      <span className="shrink-0">{icon}</span>
      <div className="min-w-0">
        <div className="text-[10px] text-slate-400 uppercase tracking-wide">{label}</div>
        <div className={`text-sm mt-0.5 ${highlight ? "text-rose-600" : warn ? "text-amber-700" : "text-slate-700"}`}
          style={{ fontWeight: highlight || warn ? 600 : 500 }}>
          {value}
        </div>
      </div>
    </div>
  );
}
