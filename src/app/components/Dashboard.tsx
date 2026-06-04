import {
  MessageSquare,
  CalendarCheck,
  Users,
  Bell,
  TrendingUp,
  Stethoscope,
  AlertCircle,
  DollarSign,
  ArrowRight,
  Hourglass,
  ClipboardPlus,
} from "lucide-react";
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, AreaChart, Area,
} from "recharts";
import { DataTableShell, StickyTHead, StickyTable, Th } from "./ui/DataTable";
import { KpiCard } from "./ui/KpiCard";
import { StatusBadge as SharedStatusBadge, type StatusKind } from "./ui/StatusBadge";

const APPT_STATUS: Record<string, StatusKind> = {
  "Đang chờ": "waiting",
  "Đang khám": "in-progress",
  "Đã hoàn thành": "done",
  "Đã hủy": "cancelled",
};

const chatData = [
  { day: "T2", value: 240, escalated: 12 },
  { day: "T3", value: 320, escalated: 18 },
  { day: "T4", value: 280, escalated: 14 },
  { day: "T5", value: 410, escalated: 22 },
  { day: "T6", value: 380, escalated: 20 },
  { day: "T7", value: 290, escalated: 11 },
  { day: "CN", value: 200, escalated: 9 },
];

const revenueData = [
  { day: "T2", value: 12.4 }, { day: "T3", value: 15.8 }, { day: "T4", value: 14.2 },
  { day: "T5", value: 19.6 }, { day: "T6", value: 21.3 }, { day: "T7", value: 17.5 }, { day: "CN", value: 9.8 },
];

const diseases = [
  { name: "Cảm cúm", value: 142 }, { name: "Đau đầu", value: 98 }, { name: "Tiêu hóa", value: 76 },
  { name: "Da liễu", value: 54 }, { name: "Dị ứng", value: 41 },
];

const appointments = [
  { time: "09:00", patient: "Nguyễn Việt Anh", doctor: "BS. Nguyễn Ngọc Anh", status: "Đã hoàn thành" },
  { time: "10:30", patient: "Trần Thị Hoa", doctor: "BS. Trần Minh Hải", status: "Đang khám" },
  { time: "13:00", patient: "Lê Quốc Bảo", doctor: "BS. Lê Thu Hằng", status: "Đang chờ" },
  { time: "15:30", patient: "Phạm Minh Tú", doctor: "BS. Nguyễn Ngọc Anh", status: "Đang chờ" },
];

const recentActivities = [
  { icon: ClipboardPlus, color: "sky", text: "BS. Minh Hải vừa hoàn tất kê đơn cho BN Trần Thị Hoa", time: "5 phút trước" },
  { icon: MessageSquare, color: "emerald", text: "Chatbot tiếp nhận 12 lượt tư vấn mới trong giờ qua", time: "20 phút trước" },
  { icon: AlertCircle, color: "orange", text: "Có 3 cuộc hội thoại chatbot cần được review", time: "1 giờ trước" },
  { icon: Users, color: "violet", text: "Gia đình Nguyễn Văn An được phân BS. Thu Hằng làm BS gia đình", time: "2 giờ trước" },
];

export function Dashboard({ go }: { go?: (k: string) => void }) {
  const goto = (k: string) => go?.(k);

  return (
    <div className="space-y-4">
      {/* Header — context first */}
      <div className="flex justify-between items-start flex-wrap gap-4">
        <div>
          <div className="text-xs text-emerald-600" style={{ fontWeight: 600, letterSpacing: "0.06em" }}>
            BẢNG ĐIỀU KHIỂN · {new Date().toLocaleDateString("vi-VN", { weekday: "long", day: "2-digit", month: "2-digit" })}
          </div>
          <h2 className="mt-1 text-slate-900" style={{ fontSize: "28px", fontWeight: 700 }}>
            Chào buổi sáng, Việt Anh 👋
          </h2>
          <p className="text-slate-500 mt-1">Đây là 4 việc cần bạn xử lý hôm nay.</p>
        </div>
        <div className="flex items-center gap-2">
          <button className="relative w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-50">
            <Bell className="w-5 h-5" />
            <span className="absolute top-2 right-2 w-2 h-2 bg-orange-500 rounded-full" />
          </button>
        </div>
      </div>

      {/* PRIORITY BANNER — most urgent first (F-pattern top-left) */}
      <div className="grid md:grid-cols-2 gap-4">
        <ActionCard
          tone="amber"
          icon={<Hourglass className="w-5 h-5" />}
          count="6"
          title="Yêu cầu đặt lịch chờ duyệt"
          desc="Bệnh nhân đang chờ phản hồi — duyệt sớm để giữ lịch."
          cta="Mở danh sách"
          onClick={() => goto("clinic-appointments")}
        />
        <ActionCard
          tone="rose"
          icon={<AlertCircle className="w-5 h-5" />}
          count="3"
          title="Hội thoại chatbot cần review"
          desc="Có dấu hiệu rủi ro — vui lòng kiểm tra trước khi kết phiên."
          cta="Xem hội thoại"
          onClick={() => goto("clinic-chatbot")}
        />
      </div>

      {/* KPI ROW — daily ops at a glance, consolidated to 4 priority metrics */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard
          tone="amber"
          icon={<CalendarCheck className="w-5 h-5" />}
          label="Lịch hẹn hôm nay"
          value="38"
          deltaLabel="6 chờ · 4 đang khám"
          spark={[28, 32, 30, 35, 33, 36, 38]}
        />
        <KpiCard
          tone="violet"
          icon={<Stethoscope className="w-5 h-5" />}
          label="Bác sĩ trực"
          value="14/16"
          deltaLabel="2 nghỉ phép"
          spark={[15, 14, 16, 15, 14, 15, 14]}
        />
        <KpiCard
          tone="emerald"
          icon={<MessageSquare className="w-5 h-5" />}
          label="Chatbot 24h"
          value="324"
          delta={12}
          spark={chatData.map((d) => d.value)}
        />
        <KpiCard
          tone="sky"
          icon={<DollarSign className="w-5 h-5" />}
          label="Doanh thu hôm nay"
          value="21,3 tr"
          delta={8}
          spark={revenueData.map((d) => d.value)}
        />
      </div>

      {/* CHARTS — secondary tier */}
      <div className="grid lg:grid-cols-3 gap-5">
        <ChartCard
          className="lg:col-span-2"
          title="Hoạt động chatbot 7 ngày"
          subtitle="Tổng lượt tư vấn (sky) và lượt chuyển bác sĩ (cam)"
          delta="+18%"
        >
          <ResponsiveContainer width="100%" height={240} minWidth={0}>
            <LineChart data={chatData} margin={{ top: 8, right: 8, bottom: 0, left: -16 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" horizontal vertical={false} />
              <XAxis dataKey="day" stroke="#94a3b8" xAxisId="x" />
              <YAxis stroke="#94a3b8" yAxisId="y" />
              <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid #e2e8f0" }} />
              <Line xAxisId="x" yAxisId="y" type="monotone" dataKey="value" name="Tư vấn" stroke="#0ea5e9" strokeWidth={3} dot={{ r: 4, fill: "#0ea5e9" }} isAnimationActive={false} />
              <Line xAxisId="x" yAxisId="y" type="monotone" dataKey="escalated" name="Chuyển BS" stroke="#f97316" strokeWidth={2} dot={{ r: 3, fill: "#f97316" }} isAnimationActive={false} />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Doanh thu 7 ngày" subtitle="Đơn vị: triệu đồng">
          <ResponsiveContainer width="100%" height={240} minWidth={0}>
            <AreaChart data={revenueData} margin={{ top: 8, right: 8, bottom: 0, left: -16 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" horizontal vertical={false} />
              <XAxis dataKey="day" stroke="#94a3b8" xAxisId="x" />
              <YAxis stroke="#94a3b8" yAxisId="y" />
              <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid #e2e8f0" }} />
              <Area xAxisId="x" yAxisId="y" type="monotone" dataKey="value" stroke="#10b981" fill="#10b98122" strokeWidth={2} isAnimationActive={false} />
            </AreaChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      {/* OPERATIONS — appointments table + activity feed */}
      <div className="grid lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2">
          <SectionTitle
            title="Lịch hẹn hôm nay"
            action={
              <button onClick={() => goto("clinic-appointments")} className="text-sm text-sky-600 hover:underline flex items-center gap-1">
                Xem tất cả <ArrowRight className="w-3.5 h-3.5" />
              </button>
            }
          />
          <DataTableShell maxHeight={280}>
            <StickyTable>
              <StickyTHead>
                <tr>
                  <Th>Giờ</Th>
                  <Th>Bệnh nhân</Th>
                  <Th>Bác sĩ</Th>
                  <Th>Trạng thái</Th>
                </tr>
              </StickyTHead>
              <tbody>
                {appointments.map((a) => (
                  <tr key={a.time + a.patient} className="hover:bg-slate-50">
                    <td className="py-2.5 px-4 border-b border-slate-100 text-slate-700" style={{ fontWeight: 600 }}>{a.time}</td>
                    <td className="py-2.5 px-4 border-b border-slate-100 text-slate-800">{a.patient}</td>
                    <td className="py-2.5 px-4 border-b border-slate-100 text-slate-600">{a.doctor}</td>
                    <td className="py-2.5 px-4 border-b border-slate-100"><SharedStatusBadge status={APPT_STATUS[a.status] ?? "info"} label={a.status} /></td>
                  </tr>
                ))}
              </tbody>
            </StickyTable>
          </DataTableShell>
        </div>

        <div className="space-y-5">
        <DoctorAvailabilityWidget go={go} />
        <div className="p-5 rounded-2xl bg-white border border-slate-200">
          <div className="text-slate-800 mb-3" style={{ fontWeight: 600 }}>Hoạt động gần đây</div>
          <div className="space-y-3">
            {recentActivities.map((act, i) => {
              const Icon = act.icon;
              const colorMap: Record<string, string> = {
                sky: "bg-sky-50 text-sky-600",
                emerald: "bg-emerald-50 text-emerald-600",
                orange: "bg-orange-50 text-orange-600",
                violet: "bg-violet-50 text-violet-600",
              };
              return (
                <div key={i} className="flex gap-3">
                  <span className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${colorMap[act.color]}`}>
                    <Icon className="w-4 h-4" />
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-slate-700 leading-snug">{act.text}</p>
                    <p className="text-xs text-slate-400 mt-0.5">{act.time}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
        </div>
      </div>

      {/* MONITORING — common symptoms + doctor workload */}
      <div className="grid lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 p-5 rounded-2xl bg-white border border-slate-200">
          <SectionTitle title="Triệu chứng phổ biến qua chatbot" subtle="Giúp bạn dự báo nhân lực chuyên khoa" inline />
          <ResponsiveContainer width="100%" height={220} minWidth={0}>
            <BarChart data={diseases} margin={{ top: 8, right: 8, bottom: 0, left: -16 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" horizontal vertical={false} />
              <XAxis dataKey="name" stroke="#94a3b8" tick={{ fontSize: 11 }} xAxisId="x" />
              <YAxis stroke="#94a3b8" yAxisId="y" />
              <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid #e2e8f0" }} />
              <Bar xAxisId="x" yAxisId="y" dataKey="value" fill="#10b981" radius={[8, 8, 0, 0]} isAnimationActive={false} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-slate-200">
          <SectionTitle title="Khối lượng công việc bác sĩ" subtle="Lịch tuần này" inline />
          <div className="space-y-3 mt-1">
            {[
              { name: "BS. Lê Thu Hằng", role: "Nhi khoa", load: 35, max: 40 },
              { name: "BS. Nguyễn Ngọc Anh", role: "BS gia đình", load: 28, max: 40 },
              { name: "BS. Trần Minh Hải", role: "Nội tổng quát", load: 24, max: 40 },
              { name: "BS. Phạm Đức Long", role: "Da liễu", load: 12, max: 40 },
            ].map((d) => {
              const pct = Math.round((d.load / d.max) * 100);
              const color = pct >= 85 ? "bg-rose-500" : pct >= 60 ? "bg-amber-500" : "bg-emerald-500";
              return (
                <div key={d.name}>
                  <div className="flex items-center justify-between text-sm">
                    <div className="min-w-0">
                      <div className="text-slate-800 truncate" style={{ fontWeight: 500 }}>{d.name}</div>
                      <div className="text-xs text-slate-500">{d.role}</div>
                    </div>
                    <div className="text-xs text-slate-600 ml-2">{d.load}/{d.max}</div>
                  </div>
                  <div className="mt-1.5 h-1.5 rounded-full bg-slate-100 overflow-hidden">
                    <div className={`h-full ${color}`} style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

function DoctorAvailabilityWidget({ go }: { go?: (k: string) => void }) {
  // Mock snapshot — synced với ClinicDoctorSchedules ở mức minh họa
  const total = 16;
  const onLeave = 2;
  const working = total - onLeave;
  return (
    <div className="p-5 rounded-2xl bg-white border border-slate-200">
      <div className="flex items-center justify-between mb-3">
        <div className="text-slate-800" style={{ fontWeight: 600 }}>Khả dụng bác sĩ hôm nay</div>
        <button
          onClick={() => go?.("clinic-doctor-schedules")}
          className="text-xs text-sky-600 hover:underline inline-flex items-center gap-1"
        >
          Quản lý lịch <ArrowRight className="w-3 h-3" />
        </button>
      </div>
      <div className="grid grid-cols-3 gap-2">
        <Stat tone="emerald" value={working} label="Đang trực" />
        <Stat tone="rose" value={onLeave} label="Nghỉ phép" />
        <Stat tone="sky" value={total} label="Tổng bác sĩ" />
      </div>
      <div className="mt-3 h-1.5 rounded-full bg-slate-100 overflow-hidden flex">
        <div className="bg-emerald-500" style={{ width: `${(working / total) * 100}%` }} />
        <div className="bg-rose-400" style={{ width: `${(onLeave / total) * 100}%` }} />
      </div>
      <div className="mt-2 text-xs text-slate-500">
        Tỉ lệ khả dụng: <span className="text-slate-800" style={{ fontWeight: 600 }}>{Math.round((working / total) * 100)}%</span>
      </div>
    </div>
  );
}

function Stat({ tone, value, label }: { tone: "emerald" | "rose" | "sky"; value: number; label: string }) {
  const map = {
    emerald: "bg-emerald-50 text-emerald-700 border-emerald-100",
    rose: "bg-rose-50 text-rose-700 border-rose-100",
    sky: "bg-sky-50 text-sky-700 border-sky-100",
  } as const;
  return (
    <div className={`px-3 py-2 rounded-xl border ${map[tone]} text-center`}>
      <div style={{ fontSize: "20px", fontWeight: 700, lineHeight: 1.1 }}>{value}</div>
      <div className="text-[11px] mt-0.5">{label}</div>
    </div>
  );
}

function ActionCard({
  tone, icon, count, title, desc, cta, onClick,
}: {
  tone: "amber" | "rose";
  icon: React.ReactNode;
  count: string;
  title: string;
  desc: string;
  cta: string;
  onClick: () => void;
}) {
  const map = {
    amber: { bg: "bg-amber-50", border: "border-amber-200", icon: "bg-amber-100 text-amber-700", btn: "bg-amber-600 hover:bg-amber-700", count: "text-amber-700" },
    rose:  { bg: "bg-rose-50",  border: "border-rose-200",  icon: "bg-rose-100 text-rose-700",   btn: "bg-rose-600 hover:bg-rose-700",   count: "text-rose-700"  },
  } as const;
  const c = map[tone];
  return (
    <div className={`p-5 rounded-2xl ${c.bg} border ${c.border} flex items-center gap-4`}>
      <span className={`w-12 h-12 rounded-xl flex items-center justify-center ${c.icon}`}>{icon}</span>
      <div className="flex-1 min-w-0">
        <div className="flex items-baseline gap-2">
          <span className={c.count} style={{ fontSize: 24, fontWeight: 700 }}>{count}</span>
          <span className="text-slate-800" style={{ fontWeight: 600 }}>{title}</span>
        </div>
        <p className="text-sm text-slate-600 mt-0.5">{desc}</p>
      </div>
      <button onClick={onClick} className={`px-3.5 py-2 rounded-xl text-white text-sm whitespace-nowrap ${c.btn}`} style={{ fontWeight: 600 }}>
        {cta}
      </button>
    </div>
  );
}

function ChartCard({
  title, subtitle, delta, children, className = "",
}: {
  title: string; subtitle?: string; delta?: string; children: React.ReactNode; className?: string;
}) {
  return (
    <div className={`p-5 rounded-2xl bg-white border border-slate-200 ${className}`}>
      <div className="flex items-start justify-between mb-3 gap-3">
        <div className="min-w-0">
          <div className="text-slate-800" style={{ fontWeight: 600 }}>{title}</div>
          {subtitle && <div className="text-sm text-slate-500">{subtitle}</div>}
        </div>
        {delta && (
          <span className="inline-flex items-center gap-1 text-sm text-emerald-600 shrink-0">
            <TrendingUp className="w-4 h-4" /> {delta}
          </span>
        )}
      </div>
      {children}
    </div>
  );
}

function SectionTitle({
  title, action, subtle, inline,
}: { title: string; action?: React.ReactNode; subtle?: string; inline?: boolean }) {
  return (
    <div className={`flex items-center justify-between ${inline ? "mb-3" : "mb-3"}`}>
      <div>
        <div className="text-slate-800" style={{ fontWeight: 600 }}>{title}</div>
        {subtle && <div className="text-xs text-slate-500">{subtle}</div>}
      </div>
      {action}
    </div>
  );
}

// Re-export for App.tsx legacy import shape
export { Dashboard as default };
