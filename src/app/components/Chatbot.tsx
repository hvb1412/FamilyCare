import { useState, useRef, useEffect } from "react";
import {
  Mic, Send, Sparkles, Bot, User, Check, Zap, ClipboardList, CalendarPlus,
} from "lucide-react";
import type { SymptomAnalysis, Severity } from "./Result";

/* ─── Types ─────────────────────────────────────────────────── */
type MsgKind = "text" | "recommendation" | "booking-success" | "survey-done";

type Msg = {
  id: number;
  role: "bot" | "user";
  text: string;
  kind?: MsgKind;
  recommendedSpecialty?: string;
  chips?: string[];         // quick-select options attached to this bot message
  chipsAnswered?: boolean;  // true once user selected a chip
  surveyStepId?: string;    // which survey step this message belongs to
};


/* ─── Survey definitions ─────────────────────────────────────── */
type SurveyStep = { id: string; question: string; options: string[] };

const SURVEYS: Record<string, { trigger: string[]; steps: SurveyStep[]; specialty: string }> = {
  headache: {
    trigger: ["đau đầu", "đầu đau", "nhức đầu", "nhức đầu", "migraine", "đau nửa đầu"],
    steps: [
      {
        id: "location",
        question: "Cơn đau xuất hiện ở **vị trí** nào trên đầu?",
        options: ["Nửa đầu (một bên)", "Toàn bộ đầu", "Sau đầu / gáy", "Vùng trán", "Vùng thái dương"],
      },
      {
        id: "duration",
        question: "Cơn đau đã **kéo dài** bao lâu rồi?",
        options: ["Dưới 1 giờ", "1–4 giờ", "4–24 giờ", "Vài ngày liền", "Hơn 1 tuần"],
      },
      {
        id: "severity",
        question: "Mức độ đau hiện tại như thế nào?",
        options: ["Âm ỉ, chịu được", "Đau vừa, khó tập trung", "Đau nhiều, ảnh hưởng sinh hoạt", "Đau dữ dội, không chịu được"],
      },
    ],
    specialty: "Thần kinh",
  },
  fever: {
    trigger: ["sốt", "sốt cao", "nóng người", "ớn lạnh"],
    steps: [
      {
        id: "temp",
        question: "Nhiệt độ cơ thể bạn đang ở mức nào?",
        options: ["37–37,9°C (sốt nhẹ)", "38–38,9°C (sốt vừa)", "39–39,9°C (sốt cao)", "Trên 40°C (sốt rất cao)"],
      },
      {
        id: "duration",
        question: "Bạn bị sốt được bao lâu rồi?",
        options: ["Mới bắt đầu hôm nay", "1–2 ngày", "3–5 ngày", "Hơn 5 ngày"],
      },
      {
        id: "symptoms",
        question: "Có triệu chứng nào kèm theo không?",
        options: ["Chỉ sốt đơn thuần", "Kèm ho / đau họng", "Kèm đau người / mệt mỏi", "Kèm phát ban / nổi mẩn"],
      },
    ],
    specialty: "Nội tổng quát",
  },
  stomach: {
    trigger: ["đau bụng", "bụng đau", "buồn nôn", "nôn", "tiêu chảy", "đầy bụng", "khó tiêu", "dạ dày"],
    steps: [
      {
        id: "location",
        question: "Đau ở **vùng** nào của bụng?",
        options: ["Vùng thượng vị (trên rốn)", "Quanh rốn", "Hạ vị (dưới rốn)", "Hông phải", "Hông trái"],
      },
      {
        id: "duration",
        question: "Cơn đau đã xuất hiện từ khi nào?",
        options: ["Mới đây (< 1 giờ)", "Vài giờ", "1–2 ngày", "Kéo dài nhiều ngày"],
      },
      {
        id: "severity",
        question: "Mức độ và tính chất đau như thế nào?",
        options: ["Âm ỉ liên tục", "Đau quặn từng cơn", "Đau tức khó chịu", "Đau dữ dội"],
      },
    ],
    specialty: "Tiêu hóa",
  },
  skin: {
    trigger: ["mụn", "ngứa", "nổi mẩn", "phát ban", "dị ứng da", "viêm da", "nám", "da"],
    steps: [
      {
        id: "area",
        question: "Vùng da nào bị ảnh hưởng?",
        options: ["Mặt / cổ", "Tay / chân", "Lưng / ngực", "Toàn thân", "Vùng kín"],
      },
      {
        id: "duration",
        question: "Tình trạng xuất hiện từ khi nào?",
        options: ["Mới hôm nay", "2–7 ngày trước", "1–4 tuần trước", "Hơn 1 tháng"],
      },
      {
        id: "symptom",
        question: "Triệu chứng hiện tại là gì?",
        options: ["Ngứa nhiều", "Đỏ / sưng", "Nổi mụn nước", "Bong tróc da", "Đau rát"],
      },
    ],
    specialty: "Da liễu",
  },
};

function detectSurvey(text: string): string | null {
  const lower = text.toLowerCase();
  for (const [key, def] of Object.entries(SURVEYS)) {
    if (def.trigger.some((kw) => lower.includes(kw))) return key;
  }
  return null;
}

/* ─── Summary builder ────────────────────────────────────────── */
function buildSummaryAdvice(surveyKey: string, answers: Record<string, string>): string {
  if (surveyKey === "headache") {
    const severity = answers["severity"] ?? "";
    const dangerous = severity.includes("dữ dội") || severity.includes("không chịu được");
    if (dangerous)
      return `Với mức độ đau như bạn mô tả (${severity}), đặc biệt kèm vị trí ${answers["location"] ?? ""}, bạn nên được thăm khám bác sĩ Thần kinh sớm. Đây có thể là dấu hiệu của đau đầu do căng thẳng, migraine, hoặc cần loại trừ các nguyên nhân nguy hiểm hơn.`;
    return `Dựa trên thông tin bạn cung cấp (vị trí: ${answers["location"] ?? ""}, thời gian: ${answers["duration"] ?? ""}, mức độ: ${answers["severity"] ?? ""}), tôi gợi ý bạn gặp bác sĩ chuyên khoa Thần kinh để được đánh giá và điều trị phù hợp.`;
  }
  if (surveyKey === "fever") {
    return `Bạn đang sốt ${answers["temp"] ?? ""} kéo dài ${answers["duration"] ?? ""}${answers["symptoms"] !== "Chỉ sốt đơn thuần" ? `, kèm theo ${answers["symptoms"]}` : ""}. Tôi khuyến nghị bạn gặp bác sĩ Nội tổng quát để được thăm khám và xét nghiệm cần thiết.`;
  }
  if (surveyKey === "stomach") {
    return `Đau bụng ${answers["location"] ?? ""}, kéo dài ${answers["duration"] ?? ""}, tính chất ${answers["severity"] ?? ""}. Bác sĩ chuyên khoa Tiêu hóa sẽ giúp bạn chẩn đoán và điều trị đúng hướng.`;
  }
  return `Dựa trên thông tin bạn cung cấp, tôi gợi ý bạn nên gặp bác sĩ chuyên khoa để được thăm khám trực tiếp và đưa ra phác đồ điều trị phù hợp.`;
}

/* ─── Analysis builder ──────────────────────────────────────── */
function deriveSeverity(surveyKey: string, answers: Record<string, string>): Severity {
  if (surveyKey === "headache") {
    const s = answers["severity"] ?? "";
    if (s.includes("dữ dội")) return "severe";
    if (s.includes("nhiều")) return "moderate";
    return "mild";
  }
  if (surveyKey === "fever") {
    const t = answers["temp"] ?? "";
    if (t.includes("Trên 40")) return "severe";
    if (t.includes("39")) return "moderate";
    return "mild";
  }
  if (surveyKey === "stomach") {
    const s = answers["severity"] ?? "";
    if (s.includes("dữ dội")) return "severe";
    if (s.includes("quặn") || s.includes("tức")) return "moderate";
    return "mild";
  }
  if (surveyKey === "skin") {
    const s = answers["symptom"] ?? "";
    if (s.includes("mụn nước") || s.includes("Đau rát")) return "moderate";
    return "mild";
  }
  return "mild";
}

const SHORT_LABELS: Record<string, Record<string, string>> = {
  headache: { location: "Vị trí", duration: "Kéo dài", severity: "Mức độ" },
  fever:    { temp: "Nhiệt độ", duration: "Thời gian", symptoms: "Kèm theo" },
  stomach:  { location: "Vị trí", duration: "Kéo dài", severity: "Tính chất" },
  skin:     { area: "Vùng da", duration: "Xuất hiện", symptom: "Triệu chứng" },
};

function buildAnalysis(surveyKey: string, answers: Record<string, string>): SymptomAnalysis {
  const labels = SHORT_LABELS[surveyKey] ?? {};
  const symptoms = Object.entries(answers).map(([k, v]) => {
    const label = labels[k];
    return label ? `${label}: ${v}` : v;
  });
  return {
    symptoms,
    advice: buildSummaryAdvice(surveyKey, answers),
    specialty: SURVEYS[surveyKey]?.specialty,
    severity: deriveSeverity(surveyKey, answers),
    createdAt: new Date().toISOString(),
  };
}


const QUICK_SYMPTOMS = ["Sốt cao","Đau đầu","Ho nhiều","Đau bụng","Dị ứng da","Khó thở","Đau ngực","Chóng mặt"];

/* ═══════════════════════════════════════════════════════════════
   Main Component
═══════════════════════════════════════════════════════════════ */
export function Chatbot({ onAnalyze, goResult, guest, onBookAttempt, onBookSpecialty }: { onAnalyze?: (a: SymptomAnalysis) => void; goResult?: () => void; guest?: boolean; onBookAttempt?: () => void; onBookSpecialty?: (specialty: string) => void } = {}) {
  const [messages, setMessages] = useState<Msg[]>([
    {
      id: 1, role: "bot", kind: "text",
      text: "Xin chào Nguyễn Việt Anh! Tôi là trợ lý AI của FamilyCare. Bạn đang cảm thấy không khỏe ở đâu, hoặc muốn tư vấn về triệu chứng gì?",
    },
  ]);
  const [input, setInput]       = useState("");
  const [typing, setTyping]     = useState(false);
  const [toast, setToast]       = useState<string | null>(null);

  /* survey state */
  const [activeSurvey, setActiveSurvey] = useState<string | null>(null);
  const [surveyStep, setSurveyStep]     = useState(0);
  const [surveyAnswers, setSurveyAnswers] = useState<Record<string, string>>({});

  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, typing]);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(t => t === msg ? null : t), 3000);
  };

  /* Mark the last chip-bearing message as answered */
  const markChipsAnswered = (msgs: Msg[]): Msg[] =>
    msgs.map((m, idx) => {
      if (m.chips && !m.chipsAnswered && idx === msgs.findLastIndex(x => x.chips && !x.chipsAnswered)) {
        return { ...m, chipsAnswered: true };
      }
      return m;
    });

  const send = (text: string) => {
    if (!text.trim() || typing) return;

    const userMsg: Msg = { id: Date.now(), role: "user", kind: "text", text };

    setMessages(prev => {
      const updated = markChipsAnswered(prev);
      return [...updated, userMsg];
    });
    setInput("");
    setTyping(true);

    setTimeout(() => {
      const newBotMsgs: Msg[] = [];

      /* ── Inside a survey ── */
      if (activeSurvey !== null) {
        const survey = SURVEYS[activeSurvey];
        const currentStep = survey.steps[surveyStep];
        const newAnswers = { ...surveyAnswers, [currentStep.id]: text };
        setSurveyAnswers(newAnswers);

        const nextStep = surveyStep + 1;

        if (nextStep < survey.steps.length) {
          /* Advance to next survey step */
          setSurveyStep(nextStep);
          const next = survey.steps[nextStep];
          newBotMsgs.push({
            id: Date.now() + 1,
            role: "bot",
            kind: "text",
            text: next.question.replace(/\*\*/g, ""),
            chips: next.options,
            surveyStepId: next.id,
          });
        } else {
          /* Survey complete → show summary + recommendation */
          const advice = buildSummaryAdvice(activeSurvey, newAnswers);
          const analysis = buildAnalysis(activeSurvey, newAnswers);
          onAnalyze?.(analysis);
          setActiveSurvey(null);
          setSurveyStep(0);
          setSurveyAnswers({});

          newBotMsgs.push({
            id: Date.now() + 1,
            role: "bot",
            kind: "survey-done",
            text: "✅ Cảm ơn bạn đã hoàn thành khảo sát! Đây là đánh giá sơ bộ:",
          });
          newBotMsgs.push({
            id: Date.now() + 2,
            role: "bot",
            kind: "recommendation",
            text: advice,
            recommendedSpecialty: survey.specialty,
          });
        }
      } else {
        /* ── Free text — detect symptom ── */
        const surveyKey = detectSurvey(text);
        if (surveyKey) {
          const survey = SURVEYS[surveyKey];
          setActiveSurvey(surveyKey);
          setSurveyStep(0);
          setSurveyAnswers({});

          newBotMsgs.push({
            id: Date.now() + 1,
            role: "bot",
            kind: "text",
            text: `Tôi hiểu bạn đang ${text.toLowerCase().includes("đau đầu") ? "bị đau đầu" : text.toLowerCase().includes("sốt") ? "bị sốt" : "có triệu chứng này"}. Để tư vấn chính xác hơn, tôi cần hỏi thêm một vài câu nhé.`,
          });
          newBotMsgs.push({
            id: Date.now() + 2,
            role: "bot",
            kind: "text",
            text: survey.steps[0].question.replace(/\*\*/g, ""),
            chips: survey.steps[0].options,
            surveyStepId: survey.steps[0].id,
          });
        } else {
          newBotMsgs.push({
            id: Date.now() + 1,
            role: "bot",
            kind: "text",
            text: "Cảm ơn bạn đã chia sẻ. Bạn có thể mô tả rõ hơn về triệu chứng đang gặp phải không? Ví dụ: đau đầu, sốt, đau bụng, các vấn đề về da…",
          });
        }
      }

      setMessages(prev => [...prev, ...newBotMsgs]);
      setTyping(false);
    }, 800);
  };

  const handleChipClick = (chip: string) => {
    send(chip);
  };


  /* Progress indicator for active survey */
  const surveyProgress = activeSurvey !== null
    ? { current: surveyStep + 1, total: SURVEYS[activeSurvey].steps.length }
    : null;

  /* Active chips = options from the latest unanswered chip-bearing bot message */
  const activeChipsMsg = [...messages].reverse().find(m => m.chips && !m.chipsAnswered);
  const activeChips = activeChipsMsg?.chips ?? null;

  return (
    <div className="flex h-[calc(100vh-140px)]">
      {/* ── Chat panel ── */}
      <div className="flex flex-col bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm w-full max-w-4xl mx-auto">
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-100 flex items-center gap-3 bg-gradient-to-r from-sky-50/60 to-emerald-50/40">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-sky-400 to-emerald-400 flex items-center justify-center text-white shadow-sm">
            <Bot className="w-5 h-5" />
          </div>
          <div className="flex-1">
            <div className="text-slate-800" style={{ fontWeight: 600 }}>BS. AI Minh Châu</div>
            <div className="text-xs text-emerald-600 flex items-center gap-1">
              <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" /> Đang trực tuyến
            </div>
          </div>

          {/* Survey progress badge */}
          {surveyProgress ? (
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-sky-100 border border-sky-200">
              <ClipboardList className="w-3.5 h-3.5 text-sky-600" />
              <span className="text-xs text-sky-700" style={{ fontWeight: 600 }}>
                Khảo sát {surveyProgress.current}/{surveyProgress.total}
              </span>
              {/* dots */}
              <div className="flex gap-1">
                {Array.from({ length: surveyProgress.total }).map((_, i) => (
                  <span
                    key={i}
                    className={`w-1.5 h-1.5 rounded-full transition-colors ${
                      i < surveyProgress.current ? "bg-sky-500" : "bg-sky-200"
                    }`}
                  />
                ))}
              </div>
            </div>
          ) : (
            <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs border border-emerald-100" style={{ fontWeight: 500 }}>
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
                  onViewResult={goResult}
                  onBookSpecialty={onBookSpecialty}
                />
              );
            }
            if (m.kind === "booking-success") {
              return <BookingSuccessBubble key={m.id} text={m.text} />;
            }
            return (
              <div key={m.id}>
                <Bubble role={m.role} text={m.text} />
              </div>
            );
          })}

          {typing && (
            <div className="flex items-center gap-2.5 text-slate-400 text-sm">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-sky-400 to-emerald-400 flex items-center justify-center">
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
          {/* Quick symptom chips (only when no survey active) */}
          {!activeSurvey && (
            <div className="flex flex-wrap gap-2">
              {QUICK_SYMPTOMS.map(q => (
                <button
                  key={q}
                  onClick={() => send(q)}
                  disabled={typing}
                  className="px-3 py-1.5 rounded-full bg-sky-50 text-sky-700 text-xs hover:bg-sky-100 border border-sky-100 transition-colors disabled:opacity-40"
                  style={{ fontWeight: 500 }}
                >
                  {q}
                </button>
              ))}
            </div>
          )}

          {/* Active survey suggestion chips — fixed above input */}
          {activeSurvey && activeChips && (
            <div className="flex flex-wrap gap-2">
              {activeChips.map((chip) => (
                <button
                  key={chip}
                  onClick={() => handleChipClick(chip)}
                  disabled={typing}
                  className="px-3.5 py-2 rounded-full text-sm border bg-white text-sky-700 border-sky-300 hover:bg-sky-50 hover:border-sky-500 hover:shadow-sm active:scale-95 transition-all disabled:opacity-40"
                  style={{ fontWeight: 500 }}
                >
                  {chip}
                </button>
              ))}
            </div>
          )}

          <div className="flex items-center gap-2 bg-slate-50 rounded-xl px-3 py-2 border border-slate-200 focus-within:border-sky-300 focus-within:bg-white transition-colors">
            <button className="w-8 h-8 rounded-lg hover:bg-slate-200 flex items-center justify-center text-slate-400 transition-colors">
              <Mic className="w-4 h-4" />
            </button>
            <input
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === "Enter" && send(input)}
              placeholder={activeSurvey ? "Hoặc gõ câu trả lời của bạn…" : "Mô tả triệu chứng của bạn..."}
              className="flex-1 bg-transparent outline-none text-slate-800 placeholder:text-slate-400 text-sm px-2"
            />
            <button
              onClick={() => send(input)}
              disabled={!input.trim() || typing}
              className="w-9 h-9 rounded-lg bg-sky-500 hover:bg-sky-600 disabled:bg-slate-200 text-white flex items-center justify-center transition-colors"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {toast && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-xl bg-slate-900 text-white text-sm shadow-lg flex items-center gap-2 pointer-events-none">
          <Check className="w-4 h-4 text-emerald-400" /> {toast}
        </div>
      )}
    </div>
  );
}


/* ─── AI Recommendation card ─────────────────────────────────── */
function RecommendCard({ msg, onBookSpecialty }: { msg: Msg; onViewResult?: () => void; onBookSpecialty?: (specialty: string) => void }) {
  return (
    <div className="flex gap-2.5">
      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-sky-400 to-emerald-400 flex items-center justify-center shrink-0">
        <Bot className="w-4 h-4 text-white" />
      </div>
      <div className="flex-1 max-w-[85%]">
        <div className="bg-gradient-to-br from-sky-50 to-emerald-50 border border-sky-200 rounded-2xl rounded-tl-sm p-3.5 space-y-3">
          <div className="flex items-center gap-2 text-sky-700 text-sm" style={{ fontWeight: 600 }}>
            <Zap className="w-3.5 h-3.5" />
            Gợi ý chuyên khoa: {msg.recommendedSpecialty}
          </div>
          <p className="text-[13px] text-slate-700 leading-relaxed px-3 py-2.5 bg-white rounded-xl border border-sky-100">
            {msg.text}
          </p>
          {onBookSpecialty && msg.recommendedSpecialty && (
            <button onClick={() => onBookSpecialty(msg.recommendedSpecialty!)}
              className="w-full h-10 rounded-xl bg-gradient-to-r from-sky-500 to-emerald-500 hover:from-sky-600 hover:to-emerald-600 text-white text-sm flex items-center justify-center gap-1.5 transition-colors shadow-sm"
              style={{ fontWeight: 600 }}>
              <CalendarPlus className="w-4 h-4" /> Đặt lịch khám chuyên khoa này
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

/* ─── Booking success bubble ─────────────────────────────────── */
function BookingSuccessBubble({ text }: { text: string }) {
  return (
    <div className="flex gap-2.5">
      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-sky-400 to-emerald-400 flex items-center justify-center shrink-0">
        <Bot className="w-4 h-4 text-white" />
      </div>
      <div className="max-w-[85%] bg-emerald-50 border border-emerald-200 px-4 py-3 rounded-2xl rounded-tl-sm space-y-1">
        <div className="flex items-center gap-1.5 text-emerald-700 text-sm" style={{ fontWeight: 600 }}>
          <CheckCircle2 className="w-4 h-4" /> Đặt lịch thành công!
        </div>
        <p className="text-emerald-800/80 text-[13px] leading-relaxed">{text}</p>
      </div>
    </div>
  );
}

/* ─── Chat Bubble ────────────────────────────────────────────── */
function Bubble({ role, text }: { role: "bot" | "user"; text: string }) {
  const isBot = role === "bot";
  return (
    <div className={`flex gap-2.5 ${isBot ? "" : "flex-row-reverse"}`}>
      <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
        isBot ? "bg-gradient-to-br from-sky-400 to-emerald-400 text-white" : "bg-slate-200 text-slate-600"
      }`}>
        {isBot ? <Bot className="w-4 h-4" /> : <User className="w-4 h-4" />}
      </div>
      <div className={`max-w-[78%] px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${
        isBot
          ? "bg-white border border-slate-100 text-slate-800 rounded-tl-sm"
          : "bg-sky-500 text-white rounded-tr-sm"
      }`}>
        {text}
      </div>
    </div>
  );
}

function Dot({ delay = 0 }: { delay?: number }) {
  return (
    <span className="w-1.5 h-1.5 rounded-full bg-slate-400 animate-bounce" style={{ animationDelay: `${delay}ms` }} />
  );
}

