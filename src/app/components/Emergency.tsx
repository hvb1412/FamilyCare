import { Phone, MapPin, AlertTriangle, Ambulance, Heart } from "lucide-react";

const warnings = [
  "Khó thở nặng hoặc đau ngực dữ dội",
  "Mất ý thức, co giật",
  "Chảy máu không cầm được",
  "Sốt cao trên 39.5°C kéo dài",
  "Đột nhiên yếu liệt một bên cơ thể",
];

const hospitals = [
  { name: "BV Đại học Y Dược", distance: "1.2 km", time: "5 phút" },
  { name: "BV Chợ Rẫy", distance: "3.8 km", time: "12 phút" },
  { name: "BV Nhân dân 115", distance: "5.4 km", time: "18 phút" },
];

export function Emergency() {
  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h2 className="text-slate-900" style={{ fontSize: "28px", fontWeight: 700 }}>Hỗ trợ khẩn cấp</h2>
        <p className="text-slate-500 mt-1">Bình tĩnh — chúng tôi sẽ giúp bạn từng bước</p>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <button className="p-6 rounded-2xl bg-gradient-to-br from-orange-400 to-rose-400 text-white text-left hover:shadow-xl transition-shadow">
          <div className="flex items-center justify-between">
            <Ambulance className="w-8 h-8" />
            <span className="text-xs px-2 py-1 rounded-full bg-white/25">24/7</span>
          </div>
          <div className="mt-6 opacity-90 text-sm">Hotline cấp cứu quốc gia</div>
          <div style={{ fontSize: "32px", fontWeight: 700 }}>115</div>
          <div className="mt-2 inline-flex items-center gap-2 text-sm">
            <Phone className="w-4 h-4" /> Gọi ngay
          </div>
        </button>

        <button className="p-6 rounded-2xl bg-gradient-to-br from-sky-400 to-emerald-400 text-white text-left hover:shadow-xl transition-shadow">
          <div className="flex items-center justify-between">
            <Heart className="w-8 h-8" />
            <span className="text-xs px-2 py-1 rounded-full bg-white/25">Miễn phí</span>
          </div>
          <div className="mt-6 opacity-90 text-sm">Bác sĩ gia đình của bạn</div>
          <div style={{ fontSize: "22px", fontWeight: 700 }}>BS. Nguyễn Ngọc Anh</div>
          <div className="mt-2 inline-flex items-center gap-2 text-sm">
            <Phone className="w-4 h-4" /> Gọi trực tiếp
          </div>
        </button>
      </div>

      <div className="p-6 rounded-2xl bg-white border border-slate-200">
        <div className="flex items-center gap-2 mb-4">
          <AlertTriangle className="w-5 h-5 text-orange-500" />
          <span className="text-slate-800" style={{ fontWeight: 600 }}>Triệu chứng cần đi cấp cứu ngay</span>
        </div>
        <div className="grid sm:grid-cols-2 gap-2">
          {warnings.map((w) => (
            <div key={w} className="flex items-start gap-2 p-3 rounded-xl bg-orange-50/60">
              <span className="w-1.5 h-1.5 rounded-full bg-orange-500 mt-2 shrink-0" />
              <span className="text-sm text-slate-700">{w}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="p-6 rounded-2xl bg-white border border-slate-200">
        <div className="flex items-center gap-2 mb-4">
          <MapPin className="w-5 h-5 text-sky-600" />
          <span className="text-slate-800" style={{ fontWeight: 600 }}>Bệnh viện gần bạn</span>
        </div>
        <div className="space-y-2">
          {hospitals.map((h) => (
            <div key={h.name} className="flex items-center justify-between p-3 rounded-xl hover:bg-slate-50">
              <div>
                <div className="text-slate-800" style={{ fontWeight: 500 }}>{h.name}</div>
                <div className="text-xs text-slate-500">{h.distance} · ~{h.time} di chuyển</div>
              </div>
              <button className="px-3 py-1.5 rounded-lg bg-sky-50 text-sky-700 text-sm hover:bg-sky-100">
                Chỉ đường
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
