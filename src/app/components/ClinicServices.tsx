import { useState } from "react";
import { Gift, Tag, ShieldCheck, Edit3, Plus, Info } from "lucide-react";

type Service = {
  id: string;
  name: string;
  desc: string;
  type: "free" | "paid";
  price?: number;
  category: string;
  active: boolean;
};

const SEED: Service[] = [
  { id: "S-001", name: "Kiểm tra triệu chứng AI", desc: "Chatbot phân tích triệu chứng, đưa hướng dẫn ban đầu — không kê đơn", type: "free", category: "Chatbot", active: true },
  { id: "S-002", name: "Tư vấn sơ bộ với chatbot", desc: "Hỏi đáp y khoa cơ bản, gợi ý đặt lịch khám khi cần", type: "free", category: "Chatbot", active: true },
  { id: "S-003", name: "Khám với BS gia đình", desc: "Buổi khám 1-1 với bác sĩ gia đình (đã đăng ký) — miễn phí trong gói gia đình", type: "free", category: "Bác sĩ gia đình", active: true },
  { id: "S-004", name: "Tra cứu thông tin bệnh", desc: "Thư viện kiến thức y khoa, hướng dẫn chăm sóc cơ bản", type: "free", category: "Nội dung", active: true },
  { id: "S-101", name: "Khám chuyên khoa (online)", desc: "Tư vấn online với BS chuyên khoa: tim mạch, da liễu, nhi…", type: "paid", price: 250000, category: "Bác sĩ chuyên khoa", active: true },
  { id: "S-102", name: "Khám chuyên khoa (tại phòng)", desc: "Khám trực tiếp với BS chuyên khoa tại phòng khám", type: "paid", price: 350000, category: "Bác sĩ chuyên khoa", active: true },
  { id: "S-103", name: "Tư vấn chuyên gia", desc: "Hội chẩn, tư vấn dài hạn với chuyên gia đầu ngành", type: "paid", price: 350000, category: "Chuyên gia", active: true },
];

export function ClinicServices() {
  const [services, setServices] = useState(SEED);

  const toggle = (id: string) => setServices((p) => p.map((s) => (s.id === id ? { ...s, active: !s.active } : s)));

  const free = services.filter((s) => s.type === "free");
  const paid = services.filter((s) => s.type === "paid");

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-slate-900" style={{ fontSize: "28px", fontWeight: 700 }}>Dịch vụ & Bảng giá</h2>
        <p className="text-slate-500 mt-1">Phân tách rõ ràng dịch vụ miễn phí và trả phí · Cam kết minh bạch, không upsell</p>
      </div>

      <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-start gap-3">
        <ShieldCheck className="w-5 h-5 text-emerald-600 mt-0.5 shrink-0" />
        <div className="text-sm text-emerald-800">
          <div style={{ fontWeight: 600 }}>Cam kết minh bạch</div>
          <div className="mt-0.5 text-emerald-700">FamilyCare luôn hiển thị rõ giá, không ép buộc nâng cấp dịch vụ trả phí. Bệnh nhân được tự do sử dụng dịch vụ miễn phí mà không bị giới hạn trải nghiệm.</div>
        </div>
      </div>

      {/* FREE */}
      <section>
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <span className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center"><Gift className="w-5 h-5" /></span>
            <div>
              <div className="text-slate-900" style={{ fontWeight: 600, fontSize: 16 }}>Dịch vụ miễn phí</div>
              <div className="text-xs text-slate-500">Có sẵn cho mọi bệnh nhân, không cần thanh toán</div>
            </div>
          </div>
          <button className="text-sm text-emerald-700 hover:underline flex items-center gap-1"><Plus className="w-4 h-4" /> Thêm dịch vụ</button>
        </div>
        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
          {free.map((s) => <ServiceCard key={s.id} s={s} onToggle={() => toggle(s.id)} />)}
        </div>
      </section>

      {/* PAID */}
      <section>
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <span className="w-9 h-9 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center"><Tag className="w-5 h-5" /></span>
            <div>
              <div className="text-slate-900" style={{ fontWeight: 600, fontSize: 16 }}>Dịch vụ trả phí</div>
              <div className="text-xs text-slate-500">Hiển thị giá rõ ràng trước khi đặt lịch</div>
            </div>
          </div>
          <button className="text-sm text-sky-700 hover:underline flex items-center gap-1"><Plus className="w-4 h-4" /> Thêm dịch vụ</button>
        </div>
        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
          {paid.map((s) => <ServiceCard key={s.id} s={s} onToggle={() => toggle(s.id)} />)}
        </div>
      </section>
    </div>
  );
}

function ServiceCard({ s, onToggle }: { s: Service; onToggle: () => void }) {
  const isFree = s.type === "free";
  return (
    <div className="p-5 rounded-2xl bg-white border border-slate-200 hover:shadow-md transition-shadow flex flex-col">
      <div className="flex items-start justify-between gap-2 mb-2">
        <span className={`text-[10px] px-2 py-0.5 rounded-full ${isFree ? "bg-emerald-50 text-emerald-700" : "bg-sky-50 text-sky-700"}`} style={{ fontWeight: 600 }}>
          {isFree ? "MIỄN PHÍ" : "TRẢ PHÍ"}
        </span>
        <span className="text-xs text-slate-400">{s.category}</span>
      </div>
      <div className="text-slate-800" style={{ fontWeight: 600 }}>{s.name}</div>
      <div className="text-sm text-slate-500 mt-1 flex-1">{s.desc}</div>
      <div className="mt-3 flex items-end justify-between">
        <div>
          {isFree ? (
            <span className="text-emerald-600" style={{ fontWeight: 700, fontSize: 18 }}>0 đ</span>
          ) : (
            <>
              <span className="text-slate-900" style={{ fontWeight: 700, fontSize: 18 }}>{s.price?.toLocaleString("vi-VN")} đ</span>
              <span className="text-xs text-slate-500"> /lượt</span>
            </>
          )}
        </div>
        <div className="flex items-center gap-2">
          <button title="Sửa" className="w-8 h-8 rounded-lg hover:bg-slate-50 text-slate-600 flex items-center justify-center"><Edit3 className="w-4 h-4" /></button>
          <button onClick={onToggle} className={`text-xs px-2.5 py-1 rounded-full ${s.active ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-500"}`} style={{ fontWeight: 600 }}>
            {s.active ? "Đang bật" : "Đã tắt"}
          </button>
        </div>
      </div>
    </div>
  );
}
