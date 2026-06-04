import { useState } from "react";
import {
  X, CheckCircle2, FileText, Download, MessageSquare, StickyNote,
  Star, Video, MapPin, Clock, Calendar, ChevronRight, User, Bot,
  Lightbulb, Target, AlertCircle, Save, Edit3, BookOpen,
} from "lucide-react";
import type { ConsultAppt } from "../App";
import { experts, formatVND } from "../data/consult";

type Tab = "overview" | "transcript" | "docs" | "notes";

type Message = {
  role: "user" | "expert";
  time: string;
  text: string;
};

type SessionData = {
  summary: string;
  keyPoints: string[];
  recommendations: string[];
  actionItems: string[];
  messages: Message[];
  docs: { name: string; size: string; type: string }[];
};

function getSessionData(field: string, expertName: string): SessionData {
  const base: Record<string, SessionData> = {
    "Tâm lý": {
      summary:
        "Phiên tư vấn tập trung vào tình trạng lo âu và mất ngủ kéo dài của thân chủ. Chuyên gia đã đánh giá mức độ stress thông qua thang GAD-7 và hướng dẫn các kỹ thuật thư giãn cụ thể. Thân chủ phản hồi tích cực với bài tập hơi thở 4-7-8 và thể hiện động lực thực hành.",
      keyPoints: [
        "Điểm GAD-7 ở mức lo âu nhẹ–trung bình (9/21 điểm)",
        "Nguyên nhân chính: áp lực công việc và overthinking trước khi ngủ",
        "Giấc ngủ trung bình dưới 6 giờ/đêm trong 3 tuần liên tiếp",
        "Chưa từng thực hành kỹ thuật thư giãn trước đây",
      ],
      recommendations: [
        "Thực hành hơi thở 4-7-8 mỗi tối trước khi ngủ, ít nhất 5 chu kỳ",
        "Viết nhật ký cảm xúc 10 phút/ngày — không đánh giá, chỉ ghi nhận",
        "Hạn chế thiết bị điện tử 60 phút trước khi ngủ",
        "Tái tư vấn sau 2 tuần để đánh giá tiến triển",
      ],
      actionItems: [
        "Tải và đọc tài liệu hướng dẫn thở 4-7-8",
        "Bắt đầu nhật ký cảm xúc từ ngày mai",
        "Đặt lịch nhắc nhở tập thư giãn lúc 21:30 mỗi ngày",
        "Đặt lịch tái tư vấn trong 2 tuần tới",
      ],
      messages: [
        { role: "expert", time: "19:02", text: `Xin chào! Tôi là ${expertName}. Bạn có thể chia sẻ điều gì đang khiến bạn lo lắng gần đây không?` },
        { role: "user",   time: "19:03", text: "Chào chuyên gia. Tôi đang bị mất ngủ và hay lo lắng không kiểm soát được. Cứ lên giường là đầu lại nghĩ liên tục, không tắt được." },
        { role: "expert", time: "19:04", text: "Tôi hiểu, đó là trải nghiệm rất mệt mỏi. Tình trạng này bắt đầu từ bao lâu rồi và bạn có nhận ra điều gì kích hoạt nó không?" },
        { role: "user",   time: "19:06", text: "Khoảng 3 tuần nay, từ khi dự án mới bắt đầu. Hay nghĩ về deadline, sợ làm không tốt, rồi lo đủ thứ chuyện." },
        { role: "expert", time: "19:07", text: "Nghe có vẻ như bạn đang trải qua lo âu liên quan đến hiệu suất công việc. Tôi sẽ hỏi bạn vài câu để đánh giá mức độ — bạn thấy ổn không?" },
        { role: "user",   time: "19:08", text: "Được ạ, tôi sẵn sàng." },
        { role: "expert", time: "19:09", text: "Trong 2 tuần qua, bạn có cảm thấy bất an, lo lắng hoặc căng thẳng không? Thang từ 0–3 (0: không bao giờ, 3: gần như hằng ngày)." },
        { role: "user",   time: "19:10", text: "Tôi chọn 2 — khá thường xuyên, nhất là buổi tối." },
        { role: "expert", time: "19:14", text: "Cảm ơn bạn đã chia sẻ thành thật. Điểm tổng của bạn ở mức lo âu nhẹ–trung bình. Tin tốt là có nhiều kỹ thuật hiệu quả cho tình trạng này. Bạn đã thử cách gì chưa?" },
        { role: "user",   time: "19:15", text: "Chưa, tôi không biết bắt đầu từ đâu nên mới tìm đến đây." },
        { role: "expert", time: "19:16", text: "Tốt lắm khi bạn chủ động tìm hỗ trợ. Tôi sẽ hướng dẫn bạn kỹ thuật hơi thở 4-7-8 ngay bây giờ — đây là một trong những cách hiệu quả nhất để xoa dịu hệ thần kinh." },
        { role: "expert", time: "19:17", text: "Bước 1: Hít vào bằng mũi, đếm đến 4. Bước 2: Nín thở, đếm đến 7. Bước 3: Thở ra bằng miệng, đếm đến 8. Lặp lại 4–5 lần. Bạn thử ngay nhé?" },
        { role: "user",   time: "19:22", text: "Tôi vừa thử xong, cảm giác đầu óc nhẹ hơn một chút. Bình thường tôi toàn thở nhanh không để ý." },
        { role: "expert", time: "19:23", text: "Tuyệt vời! Khi chúng ta lo lắng, hơi thở thường nông và nhanh — điều đó kích hoạt hệ thần kinh giao cảm. Hơi thở 4-7-8 làm ngược lại. Dùng mỗi tối sẽ cải thiện giấc ngủ đáng kể." },
        { role: "user",   time: "19:25", text: "Tôi sẽ cố gắng. Còn về việc suy nghĩ nhiều trước khi ngủ thì làm sao ạ?" },
        { role: "expert", time: "19:26", text: "Bài tập nhật ký cảm xúc rất phù hợp cho bạn. Mỗi tối trước khi ngủ, dành 10 phút viết ra những gì đang chiếm tâm trí — không cần giải quyết, chỉ cần 'đổ' ra giấy. Não sẽ không cần 'giữ' nó nữa." },
        { role: "user",   time: "19:29", text: "Nghe hợp lý đấy. Tôi sẽ thử. Cảm ơn chuyên gia rất nhiều, tôi cảm thấy nhẹ nhõm hơn sau buổi hôm nay." },
        { role: "expert", time: "19:30", text: "Rất vui được hỗ trợ bạn! Hãy thực hành đều đặn 2 tuần và chúng ta sẽ gặp lại để đánh giá tiến triển. Chúc bạn ngủ ngon tối nay nhé 🌙" },
      ],
      docs: [
        { name: "Huong-dan-tho-4-7-8.pdf", size: "320 KB", type: "pdf" },
        { name: "Mau-nhat-ky-cam-xuc.pdf", size: "180 KB", type: "pdf" },
        { name: "Thang-danh-gia-GAD7.pdf", size: "95 KB", type: "pdf" },
      ],
    },
    "Dinh dưỡng": {
      summary:
        "Phiên tư vấn tập trung phân tích thói quen ăn uống và xây dựng kế hoạch dinh dưỡng cá nhân hoá hướng đến mục tiêu giảm cân khoa học. Chuyên gia đã tính toán nhu cầu calo dựa trên chỉ số BMI và mức độ vận động, đồng thời thiết kế thực đơn 7 ngày phù hợp với khẩu vị và lịch sinh hoạt.",
      keyPoints: [
        "BMI hiện tại: 27.3 (thừa cân nhẹ) — mục tiêu về 23–24 trong 3 tháng",
        "Thói quen bỏ bữa sáng và ăn nhiều vào buổi tối là nguyên nhân chính",
        "Tiêu thụ >500ml đồ uống có đường/ngày cần điều chỉnh ngay",
        "Nhu cầu calo đề xuất: 1.600 kcal/ngày (deficit 400 kcal)",
      ],
      recommendations: [
        "Ăn sáng trong vòng 1 giờ sau khi thức dậy, ưu tiên protein + tinh bột phức hợp",
        "Thay đồ uống có đường bằng nước lọc hoặc trà xanh không đường",
        "Ăn tối trước 19h, khẩu phần nhỏ hơn bữa trưa",
        "Ăn chậm, nhai kỹ — nguyên tắc ăn đến 80% no (Hara Hachi Bu)",
      ],
      actionItems: [
        "Tải và in thực đơn 7 ngày đính kèm",
        "Mua bình nước 1L và đặt mục tiêu uống 2L/ngày",
        "Cài app theo dõi calo (gợi ý: MyFitnessPal hoặc Easy Calo)",
        "Cân trọng lượng vào mỗi sáng thứ Hai, ghi lại theo dõi",
      ],
      messages: [
        { role: "expert", time: "10:02", text: `Chào bạn, tôi là ${expertName}. Trước tiên cho tôi hỏi mục tiêu chính của bạn khi tìm đến tư vấn dinh dưỡng là gì?` },
        { role: "user",   time: "10:03", text: "Tôi muốn giảm khoảng 7–8kg trong 3 tháng. Tôi hay ăn uống không điều độ, bỏ bữa sáng rồi tối ăn nhiều." },
        { role: "expert", time: "10:05", text: "Mục tiêu giảm 7–8kg trong 3 tháng là hoàn toàn khả thi nếu làm đúng. Bạn cho tôi biết chiều cao, cân nặng hiện tại và mức độ vận động không?" },
        { role: "user",   time: "10:06", text: "Tôi cao 165cm, nặng 74kg. Công việc văn phòng, gần như ngồi cả ngày, thi thoảng đi bộ cuối tuần." },
        { role: "expert", time: "10:08", text: "BMI của bạn là 27.3 — ngưỡng thừa cân nhẹ. Với mức vận động ít, TDEE (tổng năng lượng tiêu thụ) khoảng 2.000 kcal/ngày. Để giảm cân lành mạnh, mình sẽ đặt mục tiêu 1.600 kcal — tạo deficit 400 kcal/ngày, tương đương giảm ~0.5kg/tuần." },
        { role: "user",   time: "10:10", text: "Nghe có vẻ ổn. Nhưng tôi không biết ăn gì cho đủ 1.600 kcal mà không đói." },
        { role: "expert", time: "10:11", text: "Bí quyết là ưu tiên thực phẩm thể tích lớn nhưng calo thấp: rau xanh, protein nạc, ngũ cốc nguyên hạt. Chúng giúp no lâu mà không tăng calo. Bạn thường ăn gì trong ngày?" },
        { role: "user",   time: "10:13", text: "Sáng thường bỏ bữa hoặc chỉ uống cà phê. Trưa cơm văn phòng. Tối ăn nhiều vì đói. Hay uống trà sữa, nước ngọt." },
        { role: "expert", time: "10:15", text: "Đây chính là vòng lặp cần phá vỡ: bỏ sáng → đói dồn → ăn nhiều tối → mỡ tích lũy. Trà sữa 1 ly ~ 400–500 kcal — đó là 30% cả ngày của bạn đấy!" },
        { role: "user",   time: "10:16", text: "Ôi, nhiều vậy sao. Tôi không biết. Vậy thay bằng gì được ạ?" },
        { role: "expert", time: "10:18", text: "Trà xanh không đường, nước chanh, nước dừa ít ngọt. Hoặc nếu thèm thì chọn matcha latte với sữa hạnh nhân, ít đường — khoảng 120 kcal. Tôi sẽ thiết kế thực đơn 7 ngày đa dạng, có tính đến các món quen thuộc của bạn." },
        { role: "user",   time: "10:30", text: "Cảm ơn chuyên gia! Thực đơn nghe rất thực tế, không phải ăn kiêng kiểu nhịn đói. Tôi tự tin hơn rồi." },
        { role: "expert", time: "10:31", text: "Đúng vậy, không cần nhịn đói — chỉ cần ăn đúng. Theo dõi 2 tuần đầu và nhắn tin cho tôi nếu có câu hỏi. Hẹn gặp lại sau 1 tháng để review tiến độ nhé!" },
      ],
      docs: [
        { name: "Thuc-don-7-ngay-1600kcal.pdf", size: "540 KB", type: "pdf" },
        { name: "Bang-calo-thuc-pham-Viet.xlsx", size: "210 KB", type: "xlsx" },
        { name: "Huong-dan-theo-doi-can-nang.pdf", size: "120 KB", type: "pdf" },
      ],
    },
    "Nhi khoa": {
      summary:
        "Phiên tư vấn về dinh dưỡng và phát triển toàn diện cho bé 18 tháng tuổi. Chuyên gia đánh giá các mốc phát triển vận động, ngôn ngữ và giải đáp thắc mắc của phụ huynh về chế độ ăn dặm, giấc ngủ và lịch tiêm chủng cần cập nhật.",
      keyPoints: [
        "Bé 18 tháng đang phát triển trong ngưỡng bình thường (cân nặng 10.5kg, chiều cao 81cm)",
        "Chế độ ăn dặm đã đa dạng nhưng cần tăng cường thêm sắt và kẽm",
        "Giấc ngủ đêm còn thức nhiều lần — cần điều chỉnh thói quen ngủ",
        "Cần tiêm bổ sung vaccine viêm não Nhật Bản mũi 2",
      ],
      recommendations: [
        "Bổ sung gan, thịt đỏ, đậu lăng 3–4 lần/tuần để tăng sắt",
        "Thực hành sleep training nhẹ nhàng (Ferber method hoặc Chair method)",
        "Đọc sách, kể chuyện 15–20 phút trước khi ngủ để tạo thói quen",
        "Đặt lịch tiêm vaccine viêm não Nhật Bản mũi 2 trong tháng này",
      ],
      actionItems: [
        "Tải lịch tiêm chủng đã cập nhật theo độ tuổi bé",
        "Thực hành sleep training theo hướng dẫn trong tài liệu đính kèm",
        "Ghi chép nhật ký ăn của bé trong 1 tuần để theo dõi lượng sắt/kẽm",
        "Kiểm tra cân nặng bé mỗi tháng, so sánh với biểu đồ WHO",
      ],
      messages: [
        { role: "expert", time: "14:02", text: `Xin chào! Tôi là ${expertName}. Hôm nay bạn cần hỗ trợ gì cho bé nhà mình?` },
        { role: "user",   time: "14:03", text: "Bé nhà em 18 tháng, gần đây hay thức đêm nhiều, mỗi đêm 3–4 lần. Em lo quá không biết có vấn đề gì không." },
        { role: "expert", time: "14:05", text: "Thức đêm ở độ tuổi này khá phổ biến. Bé có đang mọc răng không? Hoặc có thay đổi gì gần đây trong sinh hoạt không?" },
        { role: "user",   time: "14:06", text: "Đang mọc răng hàm ạ, nên hay quấy. Ban ngày bé ăn uống bình thường, chơi vui vẻ." },
        { role: "expert", time: "14:08", text: "Mọc răng hàm thường gây khó chịu nhiều — đó là nguyên nhân chính. Bé nặng bao nhiêu và cao bao nhiêu hiện tại?" },
        { role: "user",   time: "14:09", text: "10.5kg và 81cm ạ." },
        { role: "expert", time: "14:10", text: "Tốt lắm! Bé đang phát triển trong ngưỡng bình thường của WHO. Bạn có thể chia sẻ bé ăn gì trong ngày không — bữa chính và bữa phụ?" },
        { role: "user",   time: "14:12", text: "Sáng: cháo hoặc bún. Trưa: cơm nát + rau + cá/thịt. Tối: cháo nhẹ. Bé không thích thịt đỏ lắm." },
        { role: "expert", time: "14:14", text: "Chế độ ăn đa dạng rồi, nhưng nếu bé ít ăn thịt đỏ thì cần chú ý bổ sung sắt từ nguồn khác. Gan gà, đậu lăng, rau bina hấp — bé thường chấp nhận tốt hơn thịt bò." },
        { role: "user",   time: "14:16", text: "À, em hay cho bé ăn gan gà rồi ạ. Vậy lịch tiêm phòng thì sao? Em hay quên." },
        { role: "expert", time: "14:18", text: "Bé 18 tháng cần tiêm: DTP mũi nhắc, MMR mũi 1 (nếu chưa), và quan trọng là viêm não Nhật Bản mũi 2. Tôi sẽ gửi bảng lịch đầy đủ." },
        { role: "user",   time: "14:25", text: "Cảm ơn bác sĩ nhiều lắm. Em yên tâm hơn rồi, hóa ra không có vấn đề nghiêm trọng." },
        { role: "expert", time: "14:26", text: "Đúng vậy, bé phát triển tốt! Giai đoạn mọc răng hàm sẽ qua trong 2–4 tuần. Có gì lo ngại hãy nhắn tin tôi nhé. Chúc bé mau lớn!" },
      ],
      docs: [
        { name: "Lich-tiem-chung-18-36-thang.pdf", size: "280 KB", type: "pdf" },
        { name: "Huong-dan-sleep-training.pdf", size: "350 KB", type: "pdf" },
        { name: "Thuc-don-dam-giau-sat-kem.pdf", size: "195 KB", type: "pdf" },
      ],
    },
  };

  return base[field] ?? base["Tâm lý"];
}

export function ConsultSessionDetail({ appt, onClose }: { appt: ConsultAppt; onClose: () => void }) {
  const [tab, setTab] = useState<Tab>("overview");
  const [checkedItems, setCheckedItems] = useState<Set<number>>(new Set());
  const [note, setNote] = useState("");
  const [savedNote, setSavedNote] = useState("");
  const [editingNote, setEditingNote] = useState(false);

  const expert = experts.find((e) => e.name === appt.expert);
  const data = getSessionData(appt.field, appt.expert);

  const toggleCheck = (i: number) => {
    setCheckedItems((prev) => {
      const next = new Set(prev);
      next.has(i) ? next.delete(i) : next.add(i);
      return next;
    });
  };

  const saveNote = () => {
    setSavedNote(note);
    setEditingNote(false);
  };

  const doneCount = checkedItems.size;
  const totalActions = data.actionItems.length;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-900/60 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl w-full max-w-3xl max-h-[92vh] flex flex-col shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-100 flex items-start gap-3 shrink-0">
          <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-sky-400 to-emerald-400 text-white flex items-center justify-center text-sm shrink-0" style={{ fontWeight: 700 }}>
            {appt.expert.split(" ").slice(-2).map((p) => p[0]).join("")}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-slate-900" style={{ fontWeight: 700, fontSize: "16px" }}>{appt.title}</span>
              <span className="px-2 py-0.5 rounded-full bg-teal-50 text-teal-700 text-xs" style={{ fontWeight: 500 }}>Đã hoàn thành</span>
            </div>
            <div className="text-xs text-slate-500 mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-0.5">
              <span>{appt.expert}</span>
              <span className="flex items-center gap-1"><Calendar className="w-3 h-3" />{appt.weekday}, {appt.date} · {appt.time}</span>
              <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{appt.duration} phút</span>
              {appt.mode === "online"
                ? <span className="flex items-center gap-1"><Video className="w-3 h-3" />Online</span>
                : <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />Trực tiếp</span>}
              {expert && (
                <span className="flex items-center gap-1 text-amber-600">
                  <Star className="w-3 h-3 fill-amber-400 text-amber-400" />{expert.rating}
                </span>
              )}
            </div>
          </div>
          <button onClick={onClose} className="w-9 h-9 rounded-xl hover:bg-slate-100 flex items-center justify-center shrink-0">
            <X className="w-5 h-5 text-slate-500" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-slate-100 px-2 shrink-0 overflow-x-auto">
          <TabBtn active={tab === "overview"}    onClick={() => setTab("overview")}    icon={<BookOpen className="w-4 h-4" />}       label="Tổng quan" />
          <TabBtn active={tab === "transcript"}  onClick={() => setTab("transcript")}  icon={<MessageSquare className="w-4 h-4" />}  label="Nhật ký tư vấn" />
          <TabBtn active={tab === "docs"}        onClick={() => setTab("docs")}        icon={<FileText className="w-4 h-4" />}       label="Tài liệu" count={data.docs.length} />
          <TabBtn active={tab === "notes"}       onClick={() => setTab("notes")}       icon={<StickyNote className="w-4 h-4" />}     label="Ghi chú" hasContent={!!savedNote} />
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto">
          {tab === "overview" && (
            <div className="p-5 space-y-5">
              {/* Summary */}
              <Section icon={<BookOpen className="w-4 h-4 text-teal-600" />} title="Tóm tắt phiên" accent="teal">
                <p className="text-sm text-slate-600 leading-relaxed">{data.summary}</p>
              </Section>

              {/* Key points */}
              <Section icon={<Lightbulb className="w-4 h-4 text-amber-600" />} title="Điểm chính" accent="amber">
                <ul className="space-y-2">
                  {data.keyPoints.map((pt, i) => (
                    <li key={i} className="flex items-start gap-2.5 text-sm text-slate-600">
                      <span className="mt-0.5 w-5 h-5 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center text-xs shrink-0" style={{ fontWeight: 700 }}>{i + 1}</span>
                      {pt}
                    </li>
                  ))}
                </ul>
              </Section>

              {/* Recommendations */}
              <Section icon={<ChevronRight className="w-4 h-4 text-violet-600" />} title="Khuyến nghị từ chuyên gia" accent="violet">
                <ul className="space-y-2">
                  {data.recommendations.map((r, i) => (
                    <li key={i} className="flex items-start gap-2.5 text-sm text-slate-600">
                      <CheckCircle2 className="w-4 h-4 text-violet-500 mt-0.5 shrink-0" />
                      {r}
                    </li>
                  ))}
                </ul>
              </Section>

              {/* Action items */}
              <Section icon={<Target className="w-4 h-4 text-emerald-600" />} title={`Việc cần làm (${doneCount}/${totalActions})`} accent="emerald">
                <div className="mb-2 h-1.5 rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-emerald-500 transition-all"
                    style={{ width: `${totalActions > 0 ? (doneCount / totalActions) * 100 : 0}%` }}
                  />
                </div>
                <ul className="space-y-2">
                  {data.actionItems.map((item, i) => (
                    <li
                      key={i}
                      onClick={() => toggleCheck(i)}
                      className="flex items-center gap-2.5 text-sm cursor-pointer group"
                    >
                      <div className={`w-5 h-5 rounded border-2 flex items-center justify-center shrink-0 transition-colors ${
                        checkedItems.has(i) ? "border-emerald-500 bg-emerald-500" : "border-slate-300 group-hover:border-emerald-400"
                      }`}>
                        {checkedItems.has(i) && <CheckCircle2 className="w-3.5 h-3.5 text-white" />}
                      </div>
                      <span className={checkedItems.has(i) ? "line-through text-slate-400" : "text-slate-600"}>{item}</span>
                    </li>
                  ))}
                </ul>
              </Section>

              {/* Price summary */}
              <div className="flex items-center justify-between p-4 rounded-xl bg-slate-50 border border-slate-200">
                <div className="text-sm text-slate-500">Phí đã thanh toán</div>
                <div className="text-emerald-700" style={{ fontWeight: 700, fontSize: "18px" }}>{formatVND(appt.price)}</div>
              </div>
            </div>
          )}

          {tab === "transcript" && (
            <div className="p-5 space-y-4">
              <div className="flex items-center gap-2 text-xs text-slate-400 justify-center">
                <AlertCircle className="w-3.5 h-3.5" />
                <span>Nhật ký tư vấn được tóm tắt để bảo vệ quyền riêng tư</span>
              </div>

              {data.messages.map((msg, i) => (
                <div key={i} className={`flex gap-3 ${msg.role === "user" ? "flex-row-reverse" : ""}`}>
                  {/* Avatar */}
                  <div className={`w-8 h-8 rounded-full shrink-0 flex items-center justify-center text-white text-xs ${
                    msg.role === "expert"
                      ? "bg-gradient-to-br from-teal-500 to-emerald-500"
                      : "bg-gradient-to-br from-sky-500 to-blue-500"
                  }`} style={{ fontWeight: 700 }}>
                    {msg.role === "expert"
                      ? appt.expert.split(" ").slice(-1)[0][0]
                      : <User className="w-4 h-4" />}
                  </div>
                  {/* Bubble */}
                  <div className={`max-w-[78%] space-y-1 ${msg.role === "user" ? "items-end" : "items-start"} flex flex-col`}>
                    <div className={`px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${
                      msg.role === "expert"
                        ? "bg-slate-100 text-slate-800 rounded-tl-sm"
                        : "bg-sky-500 text-white rounded-tr-sm"
                    }`}>
                      {msg.text}
                    </div>
                    <span className="text-[10px] text-slate-400 px-1">{msg.time}</span>
                  </div>
                </div>
              ))}

              <div className="flex items-center gap-2 text-xs text-slate-400 justify-center pt-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                <span>Phiên kết thúc · Tổng {data.messages.length} lượt trao đổi · {appt.duration} phút</span>
              </div>
            </div>
          )}

          {tab === "docs" && (
            <div className="p-5 space-y-3">
              <p className="text-sm text-slate-500">Tài liệu được chia sẻ trong phiên tư vấn.</p>
              {data.docs.map((doc, i) => (
                <DocRow key={i} doc={doc} />
              ))}
              <div className="pt-3 border-t border-slate-100">
                <p className="text-xs text-slate-400 flex items-start gap-1.5">
                  <AlertCircle className="w-3.5 h-3.5 mt-0.5 shrink-0" />
                  Tài liệu lưu trữ trong 90 ngày kể từ ngày tư vấn. Tải về máy để giữ lại lâu dài.
                </p>
              </div>
            </div>
          )}

          {tab === "notes" && (
            <div className="p-5 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-700" style={{ fontWeight: 600 }}>Ghi chú cá nhân</p>
                  <p className="text-xs text-slate-400 mt-0.5">Chỉ bạn thấy nội dung này.</p>
                </div>
                {savedNote && !editingNote && (
                  <button
                    onClick={() => { setNote(savedNote); setEditingNote(true); }}
                    className="flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-700 px-3 h-8 rounded-lg border border-slate-200 hover:bg-slate-50"
                  >
                    <Edit3 className="w-3.5 h-3.5" /> Chỉnh sửa
                  </button>
                )}
              </div>

              {savedNote && !editingNote ? (
                <div className="p-4 rounded-xl bg-amber-50 border border-amber-100 text-sm text-slate-700 leading-relaxed whitespace-pre-wrap">
                  {savedNote}
                </div>
              ) : (
                <div className="space-y-3">
                  <textarea
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    rows={8}
                    placeholder={`Ghi lại điều bạn muốn nhớ từ phiên tư vấn với ${appt.expert}...\n\nVí dụ:\n• Cảm nhận sau phiên\n• Điều sẽ thực hành\n• Câu hỏi cho lần tư vấn tiếp theo`}
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-amber-400 resize-none leading-relaxed"
                  />
                  <div className="flex gap-2">
                    {editingNote && (
                      <button
                        onClick={() => setEditingNote(false)}
                        className="px-4 h-10 rounded-xl border border-slate-200 text-slate-600 text-sm hover:bg-slate-50"
                      >
                        Huỷ
                      </button>
                    )}
                    <button
                      onClick={saveNote}
                      disabled={!note.trim()}
                      className="flex-1 h-10 rounded-xl bg-amber-500 hover:bg-amber-600 disabled:bg-slate-200 disabled:text-slate-400 text-white text-sm flex items-center justify-center gap-2"
                      style={{ fontWeight: 600 }}
                    >
                      <Save className="w-4 h-4" /> Lưu ghi chú
                    </button>
                  </div>
                </div>
              )}

              {/* Prompt ideas */}
              {!savedNote && !editingNote && (
                <div className="rounded-xl border border-dashed border-slate-200 p-4 space-y-2">
                  <p className="text-xs text-slate-500" style={{ fontWeight: 600 }}>Gợi ý nội dung ghi chú:</p>
                  {[
                    "Tôi đã học được gì từ phiên này?",
                    "Tôi sẽ thực hành điều gì đầu tiên?",
                    "Câu hỏi tôi muốn hỏi lần tới",
                    "Cảm nhận của tôi về chuyên gia",
                  ].map((prompt) => (
                    <button
                      key={prompt}
                      onClick={() => setNote((prev) => prev + (prev ? "\n\n" : "") + prompt + "\n")}
                      className="flex items-center gap-2 text-xs text-slate-500 hover:text-slate-700 w-full text-left"
                    >
                      <ChevronRight className="w-3.5 h-3.5 text-slate-300" /> {prompt}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function TabBtn({ active, onClick, icon, label, count, hasContent }: {
  active: boolean; onClick: () => void; icon: React.ReactNode;
  label: string; count?: number; hasContent?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-1.5 px-3 py-3 text-sm border-b-2 transition-colors whitespace-nowrap ${
        active ? "border-teal-500 text-teal-700" : "border-transparent text-slate-500 hover:text-slate-700"
      }`}
      style={{ fontWeight: active ? 600 : 500 }}
    >
      {icon}{label}
      {count !== undefined && (
        <span className={`text-xs px-1.5 rounded-full ${active ? "bg-teal-100 text-teal-700" : "bg-slate-100 text-slate-500"}`}>{count}</span>
      )}
      {hasContent && !active && (
        <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
      )}
    </button>
  );
}

function Section({ icon, title, accent, children }: { icon: React.ReactNode; title: string; accent: string; children: React.ReactNode }) {
  const colors: Record<string, string> = {
    teal:   "text-teal-700",
    amber:  "text-amber-700",
    violet: "text-violet-700",
    emerald:"text-emerald-700",
  };
  return (
    <div className="space-y-3">
      <div className={`flex items-center gap-2 text-sm ${colors[accent] ?? "text-slate-700"}`} style={{ fontWeight: 600 }}>
        {icon}{title}
      </div>
      {children}
    </div>
  );
}

function DocRow({ doc }: { doc: { name: string; size: string; type: string } }) {
  const iconColor: Record<string, string> = { pdf: "text-rose-600 bg-rose-50", xlsx: "text-emerald-600 bg-emerald-50" };
  const color = iconColor[doc.type] ?? "text-slate-600 bg-slate-100";
  return (
    <div className="flex items-center gap-3 p-3.5 rounded-xl border border-slate-200 hover:border-teal-300 hover:bg-teal-50/30 transition-colors group">
      <div className={`w-10 h-10 rounded-xl ${color} flex items-center justify-center shrink-0`}>
        <FileText className="w-5 h-5" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm text-slate-800 truncate" style={{ fontWeight: 500 }}>{doc.name}</p>
        <p className="text-xs text-slate-400 mt-0.5">{doc.size} · {doc.type.toUpperCase()}</p>
      </div>
      <button className="flex items-center gap-1.5 text-xs text-slate-500 hover:text-teal-600 px-3 h-8 rounded-lg border border-slate-200 hover:border-teal-300 group-hover:bg-white transition-colors">
        <Download className="w-3.5 h-3.5" /> Tải về
      </button>
    </div>
  );
}
