import { Pill, CalendarClock, FileText, Heart } from "lucide-react";

const members = [
  { name: "Nguyễn Việt Anh", relation: "Bố", age: 52, status: "Tốt", color: "from-sky-400 to-blue-500" },
  { name: "Trần Thị Lan", relation: "Mẹ", age: 48, status: "Theo dõi", color: "from-emerald-400 to-teal-500" },
  { name: "Nguyễn Minh Anh", relation: "Con gái", age: 16, status: "Tốt", color: "from-pink-400 to-rose-400" },
  { name: "Nguyễn Bảo Nam", relation: "Con trai", age: 9, status: "Tốt", color: "from-amber-400 to-orange-400" },
];

const timeline = [
  { date: "28/04", title: "Khám định kỳ - Mẹ", desc: "Huyết áp ổn định 120/80", tone: "emerald" },
  { date: "21/04", title: "Tư vấn AI - Con trai", desc: "Triệu chứng ho nhẹ - đã hết", tone: "sky" },
  { date: "10/04", title: "Tiêm phòng - Con gái", desc: "Vaccine cúm mùa", tone: "orange" },
  { date: "02/04", title: "Khám tổng quát - Bố", desc: "Kết quả tốt", tone: "emerald" },
];

const meds = [
  { name: "Vitamin D3", member: "Mẹ", time: "Sáng - 8h", left: "12 ngày" },
  { name: "Canxi", member: "Bố", time: "Tối - 21h", left: "20 ngày" },
];

export function Family() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-slate-900" style={{ fontSize: "28px", fontWeight: 700 }}>Hồ sơ gia đình</h2>
        <p className="text-slate-500 mt-1">Theo dõi sức khỏe của tất cả thành viên trong gia đình</p>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {members.map((m) => (
          <div key={m.name} className="p-5 rounded-2xl bg-white border border-slate-200">
            <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${m.color} flex items-center justify-center text-white`}>
              <Heart className="w-6 h-6" />
            </div>
            <div className="mt-3 text-slate-900" style={{ fontWeight: 600 }}>{m.name}</div>
            <div className="text-sm text-slate-500">{m.relation} · {m.age} tuổi</div>
            <div className="mt-3 flex items-center justify-between">
              <span className={`text-xs px-2 py-1 rounded-full ${
                m.status === "Tốt" ? "bg-emerald-50 text-emerald-700" : "bg-orange-50 text-orange-700"
              }`}>
                {m.status}
              </span>
              <button className="text-sm text-sky-600 hover:underline">Xem hồ sơ</button>
            </div>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 p-6 rounded-2xl bg-white border border-slate-200">
          <div className="flex items-center gap-2 mb-4">
            <FileText className="w-5 h-5 text-slate-600" />
            <span className="text-slate-800" style={{ fontWeight: 600 }}>Dòng thời gian sức khỏe</span>
          </div>
          <div className="space-y-4">
            {timeline.map((t, i) => (
              <div key={i} className="flex gap-4">
                <div className="flex flex-col items-center">
                  <div className={`w-3 h-3 rounded-full ${
                    t.tone === "emerald" ? "bg-emerald-400" : t.tone === "sky" ? "bg-sky-400" : "bg-orange-400"
                  }`} />
                  {i < timeline.length - 1 && <div className="flex-1 w-px bg-slate-200 mt-1" />}
                </div>
                <div className="pb-3">
                  <div className="text-xs text-slate-500">{t.date}</div>
                  <div className="text-slate-800 mt-0.5" style={{ fontWeight: 500 }}>{t.title}</div>
                  <div className="text-sm text-slate-600">{t.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-5">
          <div className="p-6 rounded-2xl bg-white border border-slate-200">
            <div className="flex items-center gap-2 mb-3">
              <CalendarClock className="w-5 h-5 text-sky-600" />
              <span className="text-slate-800" style={{ fontWeight: 600 }}>Lịch hẹn sắp tới</span>
            </div>
            <div className="space-y-3">
              <div className="p-3 rounded-xl bg-sky-50">
                <div className="text-xs text-sky-700">05/05 · 09:00</div>
                <div className="text-slate-800 text-sm" style={{ fontWeight: 500 }}>Khám định kỳ - Mẹ</div>
                <div className="text-xs text-slate-600">BS. Ngọc Anh</div>
              </div>
              <div className="p-3 rounded-xl bg-emerald-50">
                <div className="text-xs text-emerald-700">12/05 · 14:30</div>
                <div className="text-slate-800 text-sm" style={{ fontWeight: 500 }}>Tiêm phòng - Con trai</div>
                <div className="text-xs text-slate-600">BS. Thu Hằng</div>
              </div>
            </div>
          </div>

          <div className="p-6 rounded-2xl bg-white border border-slate-200">
            <div className="flex items-center gap-2 mb-3">
              <Pill className="w-5 h-5 text-orange-600" />
              <span className="text-slate-800" style={{ fontWeight: 600 }}>Nhắc uống thuốc</span>
            </div>
            <div className="space-y-3">
              {meds.map((m) => (
                <div key={m.name} className="flex items-center gap-3">
                  <span className="w-9 h-9 rounded-lg bg-orange-50 text-orange-600 flex items-center justify-center">
                    <Pill className="w-4 h-4" />
                  </span>
                  <div className="flex-1 min-w-0">
                    <div className="text-slate-800 text-sm" style={{ fontWeight: 500 }}>{m.name}</div>
                    <div className="text-xs text-slate-500">{m.member} · {m.time}</div>
                  </div>
                  <span className="text-xs text-slate-500">{m.left}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}