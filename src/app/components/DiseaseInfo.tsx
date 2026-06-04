import { useState } from "react";
import { Search, ChevronRight, AlertCircle, BookOpen, Wind, Heart, Brain, Baby, Leaf, Thermometer, HelpCircle, Pill, CalendarCheck, MessageCircle } from "lucide-react";
import type { ViewKey } from "./Sidebar";

type Disease = {
  id: string;
  name: string;
  category: string;
  level: "nhẹ" | "vừa" | "nặng";
  symptoms: string[];
  causes: string[];
  treatment: string;
  when_to_see_doctor: string;
};

const DISEASES: Disease[] = [
  {
    id: "1",
    name: "Cảm cúm (Influenza)",
    category: "Hô hấp",
    level: "nhẹ",
    symptoms: ["Sốt 38–40°C", "Đau đầu", "Đau nhức cơ thể", "Ho khan", "Sổ mũi", "Mệt mỏi"],
    causes: ["Virus cúm A, B, C", "Lây qua đường hô hấp", "Tiếp xúc người bệnh"],
    treatment: "Nghỉ ngơi, uống nhiều nước, dùng thuốc hạ sốt (Paracetamol) khi sốt cao. Không dùng Aspirin cho trẻ em.",
    when_to_see_doctor: "Sốt trên 39°C kéo dài hơn 3 ngày, khó thở, đau ngực, mất ý thức",
  },
  {
    id: "2",
    name: "Đau dạ dày (Viêm loét dạ dày)",
    category: "Tiêu hóa",
    level: "vừa",
    symptoms: ["Đau thượng vị", "Buồn nôn", "Ợ chua", "Chướng bụng", "Đau khi đói hoặc sau ăn"],
    causes: ["Vi khuẩn H. pylori", "Dùng thuốc NSAIDs dài ngày", "Ăn uống không điều độ", "Stress"],
    treatment: "Ăn đúng giờ, tránh thức ăn cay nóng, rượu bia. Dùng thuốc kháng axit theo chỉ định bác sĩ.",
    when_to_see_doctor: "Đau dữ dội, nôn ra máu, phân đen, sút cân không rõ nguyên nhân",
  },
  {
    id: "3",
    name: "Tăng huyết áp",
    category: "Tim mạch",
    level: "nặng",
    symptoms: ["Đau đầu vùng chẩm", "Chóng mặt", "Hồi hộp", "Mờ mắt", "Đỏ mặt"],
    causes: ["Béo phì", "Ăn mặn", "Ít vận động", "Di truyền", "Stress kéo dài"],
    treatment: "Thay đổi lối sống: giảm muối, tập thể dục đều đặn, giảm cân. Dùng thuốc hạ áp theo đơn bác sĩ.",
    when_to_see_doctor: "Huyết áp > 180/120 mmHg, đau ngực dữ dội, đột ngột yếu liệt, nói khó",
  },
  {
    id: "4",
    name: "Dị ứng (Viêm mũi dị ứng)",
    category: "Dị ứng",
    level: "nhẹ",
    symptoms: ["Hắt hơi liên tục", "Chảy nước mũi", "Ngứa mắt mũi họng", "Nghẹt mũi"],
    causes: ["Phấn hoa", "Bụi nhà", "Lông thú cưng", "Nấm mốc", "Thay đổi thời tiết"],
    treatment: "Tránh tác nhân gây dị ứng, dùng thuốc kháng histamine, rửa mũi bằng nước muối sinh lý.",
    when_to_see_doctor: "Khó thở nghiêm trọng, phát ban toàn thân, sưng phù mặt môi",
  },
  {
    id: "5",
    name: "Tiểu đường type 2",
    category: "Nội tiết",
    level: "nặng",
    symptoms: ["Khát nước nhiều", "Tiểu nhiều lần", "Mệt mỏi", "Nhìn mờ", "Vết thương lâu lành"],
    causes: ["Thừa cân béo phì", "Ít vận động", "Di truyền", "Chế độ ăn nhiều đường tinh"],
    treatment: "Kiểm soát đường huyết qua chế độ ăn, tập thể dục. Dùng thuốc hạ đường huyết hoặc insulin theo chỉ định.",
    when_to_see_doctor: "Đường huyết > 300 mg/dL, nôn mửa không kiểm soát, hôn mê",
  },
  {
    id: "6",
    name: "Đau lưng cơ học",
    category: "Cơ xương khớp",
    level: "nhẹ",
    symptoms: ["Đau vùng thắt lưng", "Cứng lưng buổi sáng", "Đau tăng khi vận động", "Lan xuống mông"],
    causes: ["Ngồi sai tư thế", "Nâng vật nặng sai cách", "Thoái hóa đĩa đệm", "Ít vận động"],
    treatment: "Nghỉ ngơi hợp lý, chườm ấm, tập các bài kéo giãn lưng. Thuốc giảm đau theo hướng dẫn.",
    when_to_see_doctor: "Đau lan xuống chân kèm tê bì, mất kiểm soát đại tiểu tiện, st cao",
  },
  {
    id: "7",
    name: "Viêm họng",
    category: "Hô hấp",
    level: "nhẹ",
    symptoms: ["Đau họng khi nuốt", "Sốt nhẹ", "Sưng amidan", "Khàn giọng", "Mệt mỏi"],
    causes: ["Virus (thường gặp)", "Vi khuẩn Streptococcus", "Không khí khô lạnh"],
    treatment: "Súc miệng nước muối, uống nước ấm, nghỉ ngơi. Kháng sinh chỉ dùng khi do vi khuẩn.",
    when_to_see_doctor: "Không nuốt được, khó thở, sốt cao trên 39°C kéo dài hơn 2 ngày",
  },
  {
    id: "8",
    name: "Mất ngủ (Insomnia)",
    category: "Thần kinh",
    level: "vừa",
    symptoms: ["Khó vào giấc", "Thức giấc giữa đêm", "Dậy sớm không ngủ lại", "Mệt mỏi ban ngày", "Khó tập trung"],
    causes: ["Stress, lo âu", "Caffeine, rượu", "Môi trường ngủ không tốt", "Thay đổi giờ giấc"],
    treatment: "Giữ giờ ngủ đều đặn, tạo môi trường tối yên tĩnh, hạn chế màn hình trước ngủ 1 giờ.",
    when_to_see_doctor: "Mất ngủ kéo dài > 1 tháng ảnh hưởng sinh hoạt, ngủ ngáy nặng, ngừng thở khi ngủ",
  },
];

const CATEGORIES = [
  { name: "Tất cả", icon: BookOpen },
  { name: "Hô hấp", icon: Wind },
  { name: "Tim mạch", icon: Heart },
  { name: "Tiêu hóa", icon: Leaf },
  { name: "Dị ứng", icon: AlertCircle },
  { name: "Thần kinh", icon: Brain },
  { name: "Nhi khoa", icon: Baby },
];

const levelStyle = {
  nhẹ: { bg: "bg-emerald-50", text: "text-emerald-700", dot: "bg-emerald-400", label: "Mức độ nhẹ" },
  vừa: { bg: "bg-orange-50", text: "text-orange-700", dot: "bg-orange-400", label: "Mức độ vừa" },
  nặng: { bg: "bg-rose-50", text: "text-rose-700", dot: "bg-rose-400", label: "Cần theo dõi" },
};

export function DiseaseInfo({ go }: { go: (k: ViewKey) => void }) {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("Tất cả");
  const [selected, setSelected] = useState<Disease | null>(null);

  const filtered = DISEASES.filter((d) => {
    const matchCat = category === "Tất cả" || d.category === category;
    const matchSearch =
      d.name.toLowerCase().includes(search.toLowerCase()) ||
      d.symptoms.some((s) => s.toLowerCase().includes(search.toLowerCase()));
    return matchCat && matchSearch;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-slate-900" style={{ fontSize: "28px", fontWeight: 700 }}>
          Tra cứu thông tin bệnh
        </h2>
        <p className="text-slate-500 mt-1">Tìm hiểu triệu chứng, nguyên nhân và cách xử lý các bệnh phổ biến</p>
      </div>

      {/* Search bar */}
      <div className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Tìm tên bệnh hoặc triệu chứng... (vd: sốt, đau đầu, ho)"
          className="w-full pl-12 pr-4 py-3.5 rounded-2xl border border-slate-200 bg-white outline-none focus:border-sky-400 focus:ring-2 focus:ring-sky-100 text-slate-800 placeholder:text-slate-400 transition-all"
        />
      </div>

      {/* Categories */}
      <div className="flex flex-wrap gap-2">
        {CATEGORIES.map((cat) => {
          const Icon = cat.icon;
          const active = category === cat.name;
          return (
            <button
              key={cat.name}
              onClick={() => setCategory(cat.name)}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-sm transition-colors ${
                active
                  ? "bg-sky-500 text-white shadow-sm"
                  : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-50"
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {cat.name}
            </button>
          );
        })}
      </div>

      {/* Content grid */}
      <div className="grid lg:grid-cols-[1fr_420px] gap-6">
        {/* Disease list */}
        <div className="space-y-3">
          {filtered.length === 0 && (
            <div className="py-16 text-center text-slate-400">
              <Search className="w-10 h-10 mx-auto mb-3 opacity-40" />
              <div>Không tìm thấy bệnh phù hợp</div>
              <button
                onClick={() => go("chatbot")}
                className="mt-3 px-4 py-2 rounded-xl bg-sky-50 text-sky-600 text-sm hover:bg-sky-100"
              >
                Hỏi AI bác sĩ →
              </button>
            </div>
          )}
          {filtered.map((d) => {
            const lvl = levelStyle[d.level];
            const isActive = selected?.id === d.id;
            return (
              <button
                key={d.id}
                onClick={() => setSelected(isActive ? null : d)}
                className={`w-full text-left p-5 rounded-2xl border transition-all ${
                  isActive
                    ? "border-sky-400 bg-sky-50 shadow-md"
                    : "bg-white border-slate-200 hover:shadow-sm hover:border-slate-300"
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-slate-900" style={{ fontWeight: 600 }}>{d.name}</span>
                      <span className={`px-2 py-0.5 rounded-full text-xs ${lvl.bg} ${lvl.text}`}>
                        {lvl.label}
                      </span>
                    </div>
                    <div className="text-xs text-slate-400 mt-0.5">{d.category}</div>
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {d.symptoms.slice(0, 3).map((s) => (
                        <span key={s} className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 text-xs">{s}</span>
                      ))}
                      {d.symptoms.length > 3 && (
                        <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-400 text-xs">+{d.symptoms.length - 3}</span>
                      )}
                    </div>
                  </div>
                  <ChevronRight className={`w-5 h-5 shrink-0 mt-1 transition-transform ${isActive ? "rotate-90 text-sky-500" : "text-slate-300"}`} />
                </div>
              </button>
            );
          })}
        </div>

        {/* Detail panel */}
        <div className="space-y-4">
          {selected ? (
            <>
              <div className="p-6 rounded-2xl bg-white border border-slate-200 space-y-5">
                <div>
                  <div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm ${levelStyle[selected.level].bg} ${levelStyle[selected.level].text} mb-2`}>
                    <span className={`w-1.5 h-1.5 rounded-full ${levelStyle[selected.level].dot}`} />
                    {levelStyle[selected.level].label}
                  </div>
                  <h3 className="text-slate-900" style={{ fontSize: "20px", fontWeight: 700 }}>{selected.name}</h3>
                  <span className="text-xs text-slate-500 px-2 py-0.5 rounded-md bg-slate-100">{selected.category}</span>
                </div>

                <Section icon={<Thermometer className="w-4 h-4" />} title="Triệu chứng thường gặp">
                  <ul className="space-y-1.5">
                    {selected.symptoms.map((s) => (
                      <li key={s} className="flex items-center gap-2 text-sm text-slate-700">
                        <span className="w-1.5 h-1.5 rounded-full bg-sky-400 shrink-0" />
                        {s}
                      </li>
                    ))}
                  </ul>
                </Section>

                <Section icon={<HelpCircle className="w-4 h-4" />} title="Nguyên nhân">
                  <ul className="space-y-1.5">
                    {selected.causes.map((c) => (
                      <li key={c} className="flex items-center gap-2 text-sm text-slate-700">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0" />
                        {c}
                      </li>
                    ))}
                  </ul>
                </Section>

                <Section icon={<Pill className="w-4 h-4" />} title="Cách xử lý ban đầu">
                  <p className="text-sm text-slate-700 leading-relaxed">{selected.treatment}</p>
                </Section>

                <div className="p-4 rounded-xl bg-orange-50 border border-orange-100">
                  <div className="flex items-center gap-2 text-orange-700 mb-2">
                    <AlertCircle className="w-4 h-4" />
                    <span className="text-sm" style={{ fontWeight: 600 }}>Khi nào cần gặp bác sĩ?</span>
                  </div>
                  <p className="text-sm text-orange-800 leading-relaxed">{selected.when_to_see_doctor}</p>
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={() => go("chatbot")}
                    className="flex-1 py-2.5 rounded-xl bg-sky-500 text-white text-sm hover:bg-sky-600 transition-colors flex items-center justify-center gap-1.5"
                    style={{ fontWeight: 600 }}
                  >
                    <MessageCircle className="w-4 h-4" /> Hỏi AI về bệnh này
                  </button>
                  <button
                    onClick={() => go("booking")}
                    className="flex-1 py-2.5 rounded-xl border border-slate-200 text-slate-700 text-sm hover:bg-slate-50 transition-colors flex items-center justify-center gap-1.5"
                  >
                    <CalendarCheck className="w-4 h-4" /> Đặt lịch khám
                  </button>
                </div>
              </div>
            </>
          ) : (
            <div className="p-8 rounded-2xl bg-gradient-to-br from-sky-50 to-emerald-50 border border-sky-100 text-center">
              <BookOpen className="w-10 h-10 text-sky-400 mx-auto mb-3" />
              <div className="text-slate-700" style={{ fontWeight: 600 }}>Chọn một bệnh để xem chi tiết</div>
              <p className="text-sm text-slate-500 mt-2 leading-relaxed">
                Triệu chứng, nguyên nhân, cách xử lý và khi nào cần đến bác sĩ
              </p>
              <div className="mt-4 p-4 rounded-xl bg-white border border-sky-100">
                <div className="text-xs text-slate-500 mb-1">Không tìm thấy bệnh bạn cần?</div>
                <button
                  onClick={() => go("chatbot")}
                  className="text-sky-600 text-sm hover:underline"
                  style={{ fontWeight: 600 }}
                >
                  Hỏi AI bác sĩ ngay (miễn phí) →
                </button>
              </div>
            </div>
          )}

          {/* Disclaimer */}
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex gap-2 text-xs text-slate-500">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>Thông tin chỉ mang tính tham khảo. Không thay thế chẩn đoán y tế chuyên nghiệp.</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function Section({ icon, title, children }: { icon: React.ReactNode; title: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="flex items-center gap-1.5 text-slate-700 mb-2" style={{ fontWeight: 600, fontSize: "14px" }}>
        <span className="text-slate-400">{icon}</span>
        {title}
      </div>
      {children}
    </div>
  );
}