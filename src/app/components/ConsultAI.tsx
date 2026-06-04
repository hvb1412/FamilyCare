import { useState, useRef, useEffect } from "react";
import {
  Mic, Send, Bot, User, Info,
  Star, Clock, Calendar, ChevronRight,
  CheckCircle2, Zap, ClipboardList,
} from "lucide-react";
import { experts, formatVND } from "../data/consult";
import type { Expert } from "../data/consult";

/* ─── Types ─────────────────────────────────────────────────── */
type MsgKind = "text" | "recommendation" | "survey-done";

type Msg = {
  id: number;
  role: "bot" | "user";
  text: string;
  kind?: MsgKind;
  recommendedField?: string;
  chips?: string[];
  chipsAnswered?: boolean;
};

/* ─── Survey definitions ─────────────────────────────────────── */
type SurveyStep = { id: string; question: string; options: string[] };

const SURVEYS: Record<string, { trigger: string[]; steps: SurveyStep[]; field: string }> = {
  anxiety: {
    trigger: ["lo âu", "mất ngủ", "stress", "căng thẳng", "trầm cảm", "buồn", "cô đơn", "áp lực"],
    steps: [
      {
        id: "duration",
        question: "Tình trạng lo âu / căng thẳng này kéo dài bao lâu rồi?",
        options: ["Mới xuất hiện gần đây (< 2 tuần)", "1–3 tháng", "3–6 tháng", "Hơn 6 tháng"],
      },
      {
        id: "impact",
        question: "Mức độ ảnh hưởng đến cuộc sống hàng ngày của bạn?",
        options: ["Chỉ hơi khó chịu", "Ảnh hưởng giấc ngủ", "Khó tập trung làm việc", "Ảnh hưởng nặng nề toàn bộ"],
      },
      {
        id: "tried",
        question: "Bạn đã thử biện pháp nào chưa?",
        options: ["Chưa thử gì", "Tự thiền / hít thở", "Tập thể dục", "Đã gặp chuyên gia trước đây"],
      },
    ],
    field: "Tâm lý",
  },
  nutrition: {
    trigger: ["dinh dưỡng", "ăn uống", "giảm cân", "tăng cân", "thực đơn", "tiểu đường", "cholesterol", "béo phì"],
    steps: [
      {
        id: "goal",
        question: "Mục tiêu dinh dưỡng chính của bạn là gì?",
        options: ["Giảm cân an toàn", "Tăng cân / tăng cơ", "Kiểm soát bệnh mãn tính", "Ăn uống lành mạnh hơn"],
      },
      {
        id: "current",
        question: "Thói quen ăn uống hiện tại của bạn?",
        options: ["Ăn ngoài thường xuyên", "Ăn không đủ bữa", "Ăn quá nhiều tinh bột / ngọt", "Tương đối cân bằng"],
      },
      {
        id: "activity",
        question: "Mức độ vận động thể chất mỗi tuần?",
        options: ["Hầu như không vận động", "1–2 buổi / tuần", "3–4 buổi / tuần", "Vận động hàng ngày"],
      },
    ],
    field: "Dinh dưỡng",
  },
  child: {
    trigger: ["con", "bé", "trẻ", "nhi", "sơ sinh", "tiêm phòng", "vaccine", "phát triển"],
    steps: [
      {
        id: "age",
        question: "Bé nhà bạn đang ở độ tuổi nào?",
        options: ["0–6 tháng", "6–12 tháng", "1–3 tuổi", "3–6 tuổi", "Trên 6 tuổi"],
      },
      {
        id: "concern",
        question: "Bạn đang lo lắng về vấn đề gì của bé?",
        options: ["Ăn uống / tăng cân kém", "Ngủ không ngon", "Phát triển chậm", "Hay ốm / sức đề kháng yếu"],
      },
      {
        id: "urgency",
        question: "Mức độ cấp thiết hiện tại?",
        options: ["Theo dõi bình thường", "Lo lắng nhưng chưa gấp", "Cần tư vấn sớm trong tuần này"],
      },
    ],
    field: "Nhi khoa",
  },
  skin: {
    trigger: ["da", "mụn", "nám", "ngứa", "nổi mẩn", "phát ban", "viêm da", "skincare"],
    steps: [
      {
        id: "area",
        question: "Vùng da nào bị ảnh hưởng?",
        options: ["Mặt / cổ", "Lưng / ngực", "Tay / chân", "Toàn thân"],
      },
      {
        id: "symptom",
        question: "Triệu chứng chính hiện tại?",
        options: ["Mụn / đầu đen", "Nám / tàn nhang", "Ngứa / nổi mẩn", "Da khô / bong tróc", "Đỏ / sưng"],
      },
      {
        id: "duration",
        question: "Tình trạng xuất hiện từ khi nào?",
        options: ["Mới gần đây (< 1 tháng)", "1–3 tháng", "3–6 tháng", "Lâu năm"],
      },
    ],
    field: "Da liễu",
  },
  joint: {
    trigger: ["đau lưng", "đau khớp", "thoái hoá", "cơ xương", "vai gáy", "đau cổ", "tê tay", "khớp gối"],
    steps: [
      {
        id: "location",
        question: "Vị trí đau chủ yếu ở đâu?",
        options: ["Cổ / vai gáy", "Lưng trên", "Lưng dưới / thắt lưng", "Khớp gối", "Bàn tay / bàn chân"],
      },
      {
        id: "duration",
        question: "Cơn đau kéo dài bao lâu?",
        options: ["Mới xuất hiện (< 1 tuần)", "1–4 tuần", "1–6 tháng", "Mãn tính (> 6 tháng)"],
      },
      {
        id: "severity",
        question: "Mức độ đau và ảnh hưởng sinh hoạt?",
        options: ["Âm ỉ, chịu được", "Đau khi vận động mạnh", "Đau cả khi nghỉ ngơi", "Không thể làm việc bình thường"],
      },
    ],
    field: "Cơ xương khớp",
  },
};

function detectSurvey(text: string): string | null {
  const lower = text.toLowerCase();
  for (const [key, def] of Object.entries(SURVEYS)) {
    if (def.trigger.some((kw) => lower.includes(kw))) return key;
  }
  return null;
}

function buildAdvice(surveyKey: string, answers: Record<string, string>): string {
  const field = SURVEYS[surveyKey]?.field ?? "";
  if (surveyKey === "anxiety") {
    const impact = answers["impact"] ?? "";
    const heavy = impact.includes("nặng nề");
    return heavy
      ? `Với mức độ ảnh hưởng nghiêm trọng như bạn mô tả, tôi khuyến nghị bạn sớm gặp chuyên gia Tâm lý để được đánh giá chuyên sâu. Đây không phải điều bạn cần tự xử lý một mình.`
      : `Dựa trên thông tin bạn cung cấp, bạn có thể được hỗ trợ hiệu quả qua tư vấn Tâm lý (${answers["duration"] ?? ""}). Chuyên gia sẽ giúp bạn xây dựng chiến lược quản lý cảm xúc phù hợp.`;
  }
  if (surveyKey === "nutrition") {
    return `Mục tiêu "${answers["goal"] ?? ""}" của bạn hoàn toàn khả thi với sự hỗ trợ đúng hướng. Chuyên gia Dinh dưỡng sẽ xây dựng thực đơn cá nhân hoá dựa trên thói quen và thể trạng của bạn.`;
  }
  if (surveyKey === "child") {
    return `Với bé ${answers["age"] ?? ""}, vấn đề "${answers["concern"] ?? ""}" cần được đánh giá bởi bác sĩ Nhi khoa. Can thiệp sớm sẽ giúp bé phát triển tốt hơn về lâu dài.`;
  }
  return `Dựa trên thông tin bạn chia sẻ, tôi gợi ý bạn đặt lịch tư vấn với chuyên gia ${field} để được hỗ trợ cá nhân hoá và hiệu quả nhất.`;
}

const QUICK_TOPICS = ["Lo âu / mất ngủ", "Giảm cân", "Nuôi con", "Chăm sóc da", "Đau lưng / khớp", "Stress công việc", "Tiểu đường", "Phụ sản"];

/* ═══════════════════════════════════════════════════════════════
   Main Component
═══════════════════════════════════════════════════════════════ */
export function ConsultAI({ go, onBookExpert }: {
  go?: (k: string) => void;
  onBookExpert?: (expertId: string) => void;
}) {
  const [messages, setMessages] = useState<Msg[]>([
    {
      id: 1, role: "bot", kind: "text",
      text: "Xin chào Nguyễn Việt Anh! Tôi là trợ lý AI của FamilyCare. Hãy mô tả vấn đề bạn đang gặp phải — tôi sẽ hỏi thêm một vài câu rồi gợi ý chuyên gia tư vấn phù hợp nhất cho bạn.",
    },
  ]);
  const [input, setInput]     = useState("");
  const [typing, setTyping]   = useState(false);

  const [activeSurvey, setActiveSurvey] = useState<string | null>(null);
  const [surveyStep, setSurveyStep]     = useState(0);
  const [surveyAnswers, setSurveyAnswers] = useState<Record<string, string>>({});

  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, typing]);

  const markChipsAnswered = (msgs: Msg[]): Msg[] =>
    msgs.map((m, idx) => {
      if (m.chips && !m.chipsAnswered && idx === msgs.findLastIndex((x) => x.chips && !x.chipsAnswered)) {
        return { ...m, chipsAnswered: true };
      }
      return m;
    });

  const send = (text: string) => {
    if (!text.trim() || typing) return;

    const userMsg: Msg = { id: Date.now(), role: "user", kind: "text", text };
    setMessages((prev) => [...markChipsAnswered(prev), userMsg]);
    setInput("");
    setTyping(true);

    setTimeout(() => {
      const newBotMsgs: Msg[] = [];

      if (activeSurvey !== null) {
        const survey = SURVEYS[activeSurvey];
        const currentStep = survey.steps[surveyStep];
        const newAnswers = { ...surveyAnswers, [currentStep.id]: text };
        setSurveyAnswers(newAnswers);
        const nextStep = surveyStep + 1;

        if (nextStep < survey.steps.length) {
          setSurveyStep(nextStep);
          const next = survey.steps[nextStep];
          newBotMsgs.push({
            id: Date.now() + 1, role: "bot", kind: "text",
            text: next.question,
            chips: next.options,
          });
        } else {
          const advice = buildAdvice(activeSurvey, newAnswers);
          setActiveSurvey(null);
          setSurveyStep(0);
          setSurveyAnswers({});
          newBotMsgs.push({
            id: Date.now() + 1, role: "bot", kind: "survey-done",
            text: "Cảm ơn bạn đã hoàn thành! Dưới đây là đánh giá sơ bộ và gợi ý chuyên gia:",
          });
          newBotMsgs.push({
            id: Date.now() + 2, role: "bot", kind: "recommendation",
            text: advice,
            recommendedField: survey.field,
          });
        }
      } else {
        const surveyKey = detectSurvey(text);
        if (surveyKey) {
          const survey = SURVEYS[surveyKey];
          setActiveSurvey(surveyKey);
          setSurveyStep(0);
          setSurveyAnswers({});
          newBotMsgs.push({
            id: Date.now() + 1, role: "bot", kind: "text",
            text: `Tôi hiểu bạn đang có vướng mắc về vấn đề này. Để gợi ý chuyên gia phù hợp nhất, tôi cần hỏi thêm vài câu ngắn nhé.`,
          });
          newBotMsgs.push({
            id: Date.now() + 2, role: "bot", kind: "text",
            text: survey.steps[0].question,
            chips: survey.steps[0].options,
          });
        } else {
          newBotMsgs.push({
            id: Date.now() + 1, role: "bot", kind: "text",
            text: "Cảm ơn bạn đã chia sẻ. Bạn có thể mô tả rõ hơn không? Ví dụ: lo âu, dinh dưỡng, chăm sóc da, đau lưng, vấn đề của con trẻ…",
          });
        }
      }

      setMessages((prev) => [...prev, ...newBotMsgs]);
      setTyping(false);
    }, 800);
  };

  const surveyProgress = activeSurvey !== null
    ? { current: surveyStep + 1, total: SURVEYS[activeSurvey].steps.length }
    : null;

  const activeChipsMsg = [...messages].reverse().find((m) => m.chips && !m.chipsAnswered);
  const activeChips = activeChipsMsg?.chips ?? null;

  return (
    <div className="h-[calc(100vh-140px)]">
      {/* ── Chat panel ── */}
      <div className="flex flex-col bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm h-full">
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-100 flex items-center gap-3 bg-gradient-to-r from-amber-50/60 to-orange-50/40">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center text-white shadow-sm">
            <Bot className="w-5 h-5" />
          </div>
          <div className="flex-1">
            <div className="text-slate-800" style={{ fontWeight: 600 }}>AI Tư vấn sức khoẻ</div>
            <div className="text-xs text-emerald-600 flex items-center gap-1">
              <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" /> Đang trực tuyến
            </div>
          </div>

          {surveyProgress ? (
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-amber-100 border border-amber-200">
              <ClipboardList className="w-3.5 h-3.5 text-amber-600" />
              <span className="text-xs text-amber-700" style={{ fontWeight: 600 }}>
                Khảo sát {surveyProgress.current}/{surveyProgress.total}
              </span>
              <div className="flex gap-1">
                {Array.from({ length: surveyProgress.total }).map((_, i) => (
                  <span key={i} className={`w-1.5 h-1.5 rounded-full transition-colors ${i < surveyProgress.current ? "bg-amber-500" : "bg-amber-200"}`} />
                ))}
              </div>
            </div>
          ) : (
            <span className="px-2.5 py-1 rounded-full bg-amber-50 text-amber-700 text-xs border border-amber-100" style={{ fontWeight: 500 }}>
              Tư vấn AI miễn phí
            </span>
          )}
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4 bg-slate-50/40">
          {messages.map((m) => {
            if (m.kind === "recommendation") {
              return (
                <RecommendCard
                  key={m.id}
                  msg={m}
                  onBookExpert={(expertId) => onBookExpert ? onBookExpert(expertId) : go?.("consult-booking")}
                  onBrowseAll={() => go?.("consult-booking")}
                />
              );
            }
            if (m.kind === "survey-done") {
              return (
                <div key={m.id} className="flex gap-2.5">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center shrink-0">
                    <Bot className="w-4 h-4 text-white" />
                  </div>
                  <div className="max-w-[78%] bg-amber-50 border border-amber-200 px-4 py-2.5 rounded-2xl rounded-tl-sm flex items-center gap-2 text-sm text-amber-800" style={{ fontWeight: 500 }}>
                    <CheckCircle2 className="w-4 h-4 text-amber-600 shrink-0" />
                    {m.text}
                  </div>
                </div>
              );
            }
            return (
              <div key={m.id}>
                <Bubble role={m.role} text={m.text} />
              </div>
            );
          })}

          {typing && (
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center">
                <Bot className="w-4 h-4 text-white" />
              </div>
              <div className="bg-white border border-slate-100 px-4 py-2.5 rounded-2xl rounded-tl-sm flex gap-1 items-center">
                <Dot /><Dot delay={150} /><Dot delay={300} />
              </div>
            </div>
          )}
          <div ref={endRef} />
        </div>

        {/* Input area */}
        <div className="p-4 border-t border-slate-100 space-y-3 bg-white">
          {!activeSurvey && (
            <div className="flex flex-wrap gap-2">
              {QUICK_TOPICS.map((q) => (
                <button
                  key={q}
                  onClick={() => send(q)}
                  disabled={typing}
                  className="px-3 py-1.5 rounded-full bg-amber-50 text-amber-700 text-xs hover:bg-amber-100 border border-amber-100 transition-colors disabled:opacity-40"
                  style={{ fontWeight: 500 }}
                >
                  {q}
                </button>
              ))}
            </div>
          )}
          {activeSurvey && activeChips && (
            <div className="flex flex-wrap gap-2">
              {activeChips.map((chip) => (
                <button
                  key={chip}
                  onClick={() => send(chip)}
                  disabled={typing}
                  className="px-3.5 py-2 rounded-full text-sm border bg-white text-amber-700 border-amber-300 hover:bg-amber-50 hover:border-amber-500 hover:shadow-sm active:scale-95 transition-all disabled:opacity-40"
                  style={{ fontWeight: 500 }}
                >
                  {chip}
                </button>
              ))}
            </div>
          )}
          <div className="flex items-center gap-2 bg-slate-50 rounded-xl px-3 py-2 border border-slate-200 focus-within:border-amber-300 focus-within:bg-white transition-colors">
            <button className="w-8 h-8 rounded-lg hover:bg-slate-200 flex items-center justify-center text-slate-400 transition-colors">
              <Mic className="w-4 h-4" />
            </button>
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && send(input)}
              placeholder={activeSurvey ? "Hoặc gõ câu trả lời của bạn…" : "Mô tả vấn đề bạn cần tư vấn..."}
              className="flex-1 bg-transparent outline-none text-slate-800 placeholder:text-slate-400 text-sm px-2"
            />
            <button
              onClick={() => send(input)}
              disabled={!input.trim() || typing}
              className="w-9 h-9 rounded-lg bg-amber-500 hover:bg-amber-600 disabled:bg-slate-200 text-white flex items-center justify-center transition-colors"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

    </div>
  );
}

/* ─── Expert card ────────────────────────────────────────────── */
function ExpertCard({ expert, onBook }: { expert: Expert; onBook: () => void }) {
  return (
    <div className="px-4 py-3.5 hover:bg-slate-50/60 transition-colors">
      <div className="flex items-start gap-3">
        <div className="relative shrink-0">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-amber-400 to-amber-600 text-white flex items-center justify-center text-xs" style={{ fontWeight: 700 }}>
            {expert.name.split(" ").slice(-2).map((s) => s[0]).join("")}
          </div>
          {expert.online && (
            <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-500 border-2 border-white" />
          )}
        </div>
        <div className="flex-1 min-w-0">
          <div className="text-slate-900 text-sm truncate" style={{ fontWeight: 600 }}>{expert.name}</div>
          <div className="text-xs text-slate-500 truncate mt-0.5">{expert.title}</div>
          <div className="flex items-center gap-2 mt-1 flex-wrap">
            <div className="flex items-center gap-0.5">
              <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
              <span className="text-xs text-slate-700" style={{ fontWeight: 500 }}>{expert.rating}</span>
              <span className="text-[10px] text-slate-400 ml-0.5">({expert.reviews})</span>
            </div>
            <span className="text-slate-300 text-xs">·</span>
            <div className="flex items-center gap-1 text-[10px] text-amber-600" style={{ fontWeight: 500 }}>
              <Clock className="w-3 h-3" /> {expert.yearsExp} năm KN
            </div>
          </div>
        </div>
      </div>
      <div className="mt-2.5 flex items-center justify-between gap-2">
        <div>
          <span className="text-amber-700 text-sm" style={{ fontWeight: 700 }}>
            {formatVND(expert.pricePerSession)}
          </span>
          <span className="text-slate-400 text-[10px] ml-1">/phiên</span>
        </div>
        <button
          onClick={onBook}
          className="px-3 h-7 rounded-lg bg-amber-500 hover:bg-amber-600 text-white text-xs flex items-center gap-1.5 transition-colors"
          style={{ fontWeight: 600 }}
        >
          <Calendar className="w-3.5 h-3.5" /> Đặt lịch
        </button>
      </div>
    </div>
  );
}

/* ─── Recommendation card ────────────────────────────────────── */
function RecommendCard({ msg, onBookExpert, onBrowseAll }: {
  msg: Msg;
  onBookExpert: (expertId: string) => void;
  onBrowseAll: () => void;
}) {
  const matched = experts.filter((e) => e.field === msg.recommendedField).slice(0, 3);
  return (
    <div className="flex gap-2.5">
      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center shrink-0">
        <Bot className="w-4 h-4 text-white" />
      </div>
      <div className="flex-1 max-w-[88%] space-y-2">
        <div className="bg-white border border-slate-100 px-4 py-2.5 rounded-2xl rounded-tl-sm text-slate-800 text-sm leading-relaxed">
          {msg.text}
        </div>
        <div className="bg-gradient-to-br from-amber-50 to-orange-50 border border-amber-200 rounded-2xl rounded-tl-sm p-3 space-y-2.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-amber-700 text-sm" style={{ fontWeight: 600 }}>
              <Zap className="w-3.5 h-3.5" />
              Chuyên gia {msg.recommendedField}
            </div>
            <span className="text-[10px] text-amber-600/80" style={{ fontWeight: 500 }}>
              {matched.length} gợi ý phù hợp
            </span>
          </div>

          <div className="space-y-1.5">
            {matched.map((e, i) => (
              <button
                key={e.id}
                onClick={() => onBookExpert(e.id)}
                className="w-full group flex items-center gap-3 bg-white hover:bg-amber-50/60 rounded-xl p-2.5 border border-amber-100 hover:border-amber-300 hover:shadow-sm transition-all text-left"
              >
                <div className="relative shrink-0">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-amber-400 to-amber-600 text-white flex items-center justify-center text-xs" style={{ fontWeight: 700 }}>
                    {e.name.split(" ").slice(-2).map((s) => s[0]).join("")}
                  </div>
                  {e.online && (
                    <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-500 border-2 border-white" />
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5">
                    <div className="text-slate-900 text-xs truncate" style={{ fontWeight: 600 }}>{e.name}</div>
                    {i === 0 && (
                      <span className="px-1.5 py-0.5 rounded-md bg-amber-500 text-white text-[9px] shrink-0" style={{ fontWeight: 600 }}>
                        TOP
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2 mt-0.5 text-[10px] text-slate-500">
                    <span className="flex items-center gap-0.5">
                      <Star className="w-2.5 h-2.5 fill-amber-400 text-amber-400" />
                      <span className="text-slate-700" style={{ fontWeight: 600 }}>{e.rating}</span>
                    </span>
                    <span className="text-slate-300">·</span>
                    <span>{e.yearsExp} năm KN</span>
                  </div>
                </div>

                <div className="flex flex-col items-end shrink-0">
                  <span className="text-amber-700 text-xs" style={{ fontWeight: 700 }}>
                    {formatVND(e.pricePerSession)}
                  </span>
                  <span className="text-amber-600 text-[10px] flex items-center gap-0.5 group-hover:gap-1 transition-all" style={{ fontWeight: 600 }}>
                    Đặt lịch <ChevronRight className="w-3 h-3" />
                  </span>
                </div>
              </button>
            ))}
          </div>

          <button
            onClick={onBrowseAll}
            className="w-full h-8 rounded-xl text-amber-700 text-xs hover:bg-white/60 transition-colors"
            style={{ fontWeight: 500 }}
          >
            Xem tất cả chuyên gia {msg.recommendedField} →
          </button>
        </div>
      </div>
    </div>
  );
}

/* ─── Chat bubble ────────────────────────────────────────────── */
function Bubble({ role, text }: { role: "bot" | "user"; text: string }) {
  const isBot = role === "bot";
  return (
    <div className={`flex gap-2.5 ${isBot ? "" : "flex-row-reverse"}`}>
      <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
        isBot
          ? "bg-gradient-to-br from-amber-400 to-amber-600 text-white"
          : "bg-slate-200 text-slate-600"
      }`}>
        {isBot ? <Bot className="w-4 h-4" /> : <User className="w-4 h-4" />}
      </div>
      <div className={`max-w-[78%] px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${
        isBot
          ? "bg-white border border-slate-100 text-slate-800 rounded-tl-sm"
          : "bg-amber-500 text-white rounded-tr-sm"
      }`}>
        {text}
      </div>
    </div>
  );
}

function Dot({ delay = 0 }: { delay?: number }) {
  return (
    <span
      className="w-1.5 h-1.5 rounded-full bg-slate-400 animate-bounce"
      style={{ animationDelay: `${delay}ms` }}
    />
  );
}
