import { useState } from "react";
import { TrendingUp, Download, BarChart3 } from "lucide-react";
import { LineChart, Line, BarChart, Bar, AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, PieChart, Pie, Cell, Legend } from "recharts";

const monthly = [
  { m: "T11", chat: 2840, appt: 380, rev: 84 },
  { m: "T12", chat: 3120, appt: 412, rev: 96 },
  { m: "T1", chat: 2980, appt: 405, rev: 92 },
  { m: "T2", chat: 3340, appt: 438, rev: 105 },
  { m: "T3", chat: 3580, appt: 467, rev: 118 },
  { m: "T4", chat: 3840, appt: 502, rev: 132 },
  { m: "T5", chat: 4120, appt: 538, rev: 148 },
];

const docPerf = [
  { name: "BS. Ngọc Anh", appts: 124, rating: 4.9 },
  { name: "BS. Minh Hải", appts: 102, rating: 4.8 },
  { name: "BS. Thu Hằng", appts: 138, rating: 5.0 },
  { name: "BS. Đức Long", appts: 76, rating: 4.7 },
  { name: "BS. Hoàng Nam", appts: 58, rating: 4.6 },
];

const conversion = [
  { name: "Chỉ chatbot", value: 64, color: "#94a3b8" },
  { name: "Chuyển BS gia đình", value: 24, color: "#10b981" },
  { name: "Đặt lịch chuyên khoa", value: 9, color: "#0ea5e9" },
  { name: "Tư vấn chuyên gia", value: 3, color: "#8b5cf6" },
];

export function ClinicReports() {
  const [range, setRange] = useState<"7d" | "30d" | "90d" | "1y">("30d");

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-start flex-wrap gap-4">
        <div>
          <h2 className="text-slate-900" style={{ fontSize: "28px", fontWeight: 700 }}>Báo cáo & Phân tích</h2>
          <p className="text-slate-500 mt-1">Hiệu suất chatbot, lịch hẹn, bác sĩ và tỉ lệ chuyển đổi</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 bg-slate-100 rounded-xl p-1 text-xs">
            {(["7d", "30d", "90d", "1y"] as const).map((r) => (
              <button key={r} onClick={() => setRange(r)} className={`px-3 py-1.5 rounded-lg ${range === r ? "bg-white text-emerald-700 shadow-sm" : "text-slate-600"}`} style={{ fontWeight: range === r ? 600 : 500 }}>
                {r === "7d" ? "7 ngày" : r === "30d" ? "30 ngày" : r === "90d" ? "90 ngày" : "1 năm"}
              </button>
            ))}
          </div>
          <button className="px-3 py-2 rounded-xl bg-white border border-slate-200 text-slate-700 text-sm flex items-center gap-2 hover:bg-slate-50">
            <Download className="w-4 h-4" /> Xuất CSV
          </button>
        </div>
      </div>

      <div className="grid sm:grid-cols-4 gap-4">
        <KPI label="Lượt chatbot" value="4.120" delta="+9,5%" />
        <KPI label="Lịch hẹn" value="538" delta="+7,2%" />
        <KPI label="Tỉ lệ chuyển BS" value="36%" delta="+2,1%" />
        <KPI label="Doanh thu (tr.đ)" value="148" delta="+12%" />
      </div>

      <div className="grid lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 p-6 rounded-2xl bg-white border border-slate-200">
          <div className="text-slate-800 mb-1" style={{ fontWeight: 600 }}>Tăng trưởng theo tháng</div>
          <div className="text-sm text-slate-500 mb-4">Lượt chatbot vs lịch hẹn</div>
          <ResponsiveContainer width="100%" height={280} minWidth={0}>
            <LineChart data={monthly}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" horizontal vertical={false} />
              <XAxis dataKey="m" stroke="#94a3b8" xAxisId="x" />
              <YAxis stroke="#94a3b8" yAxisId="y" />
              <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid #e2e8f0" }} />
              <Legend />
              <Line xAxisId="x" yAxisId="y" type="monotone" dataKey="chat" name="Chatbot" stroke="#10b981" strokeWidth={2} isAnimationActive={false} />
              <Line xAxisId="x" yAxisId="y" type="monotone" dataKey="appt" name="Lịch hẹn" stroke="#0ea5e9" strokeWidth={2} isAnimationActive={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="p-6 rounded-2xl bg-white border border-slate-200">
          <div className="text-slate-800 mb-1" style={{ fontWeight: 600 }}>Tỉ lệ chuyển đổi</div>
          <div className="text-sm text-slate-500 mb-2">Từ chatbot sang dịch vụ</div>
          <ResponsiveContainer width="100%" height={240} minWidth={0}>
            <PieChart>
              <Pie data={conversion} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={50} outerRadius={80} isAnimationActive={false}>
                {conversion.map((c, i) => <Cell key={i} fill={c.color} />)}
              </Pie>
              <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid #e2e8f0" }} />
            </PieChart>
          </ResponsiveContainer>
          <div className="space-y-1.5 mt-2">
            {conversion.map((c) => (
              <div key={c.name} className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-2 text-slate-600"><span className="w-2.5 h-2.5 rounded-sm" style={{ background: c.color }} />{c.name}</span>
                <span className="text-slate-700" style={{ fontWeight: 600 }}>{c.value}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-5">
        <div className="p-6 rounded-2xl bg-white border border-slate-200">
          <div className="text-slate-800 mb-1" style={{ fontWeight: 600 }}>Doanh thu</div>
          <div className="text-sm text-slate-500 mb-4">Đơn vị: triệu đồng</div>
          <ResponsiveContainer width="100%" height={240} minWidth={0}>
            <AreaChart data={monthly}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" horizontal vertical={false} />
              <XAxis dataKey="m" stroke="#94a3b8" xAxisId="x" />
              <YAxis stroke="#94a3b8" yAxisId="y" />
              <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid #e2e8f0" }} />
              <Area xAxisId="x" yAxisId="y" type="monotone" dataKey="rev" stroke="#10b981" fill="#10b98122" strokeWidth={2} isAnimationActive={false} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="p-6 rounded-2xl bg-white border border-slate-200">
          <div className="text-slate-800 mb-1" style={{ fontWeight: 600 }}>Hiệu suất bác sĩ</div>
          <div className="text-sm text-slate-500 mb-4">Số lượt khám trong kỳ</div>
          <ResponsiveContainer width="100%" height={240} minWidth={0}>
            <BarChart data={docPerf} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" horizontal={false} />
              <XAxis type="number" stroke="#94a3b8" xAxisId="x" />
              <YAxis type="category" dataKey="name" stroke="#94a3b8" tick={{ fontSize: 11 }} width={110} yAxisId="y" />
              <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid #e2e8f0" }} />
              <Bar xAxisId="x" yAxisId="y" dataKey="appts" fill="#0ea5e9" radius={[0, 8, 8, 0]} isAnimationActive={false} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

function KPI({ label, value, delta }: { label: string; value: string; delta: string }) {
  return (
    <div className="p-5 rounded-2xl bg-white border border-slate-200">
      <div className="flex items-center justify-between">
        <span className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center"><BarChart3 className="w-5 h-5" /></span>
        <span className="text-xs text-emerald-600 inline-flex items-center gap-1"><TrendingUp className="w-3 h-3" /> {delta}</span>
      </div>
      <div className="mt-3 text-slate-900" style={{ fontSize: 24, fontWeight: 700 }}>{value}</div>
      <div className="text-sm text-slate-500">{label}</div>
    </div>
  );
}
