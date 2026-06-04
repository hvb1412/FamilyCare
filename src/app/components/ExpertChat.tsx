import { useEffect, useRef, useState } from "react";
import {
  Search, Send, Paperclip, Smile, ArrowLeft, Video,
  MoreVertical, Check, CheckCheck, Phone, Star,
  Calendar, ChevronDown, Image, FileText,
} from "lucide-react";
import { experts, formatVND } from "../data/consult";

type Msg = {
  id: string;
  from: "user" | "expert";
  text: string;
  time: string;
  date: string;
  read: boolean;
  type?: "text" | "file" | "image";
  fileName?: string;
};

const TODAY = "03/06/2026";
const YESTERDAY = "02/06/2026";

const initialThreads: Record<string, Msg[]> = {
  "EX-01": [
    { id: "m1", from: "expert", text: "Chào bạn Việt Anh! Mình là ThS. Hà. Tuần này bạn ngủ thế nào rồi?", time: "08:30", date: YESTERDAY, read: true },
    { id: "m2", from: "user",   text: "Em ngủ được khoảng 5–6 tiếng, vẫn còn trằn trọc khi mới nằm xuống ạ.", time: "08:32", date: YESTERDAY, read: true },
    { id: "m3", from: "expert", text: "Tiến bộ hơn tuần trước rồi! Bạn thử bài thở 4-7-8 chưa? Mình gửi lại hướng dẫn nhé.", time: "08:34", date: YESTERDAY, read: true },
    { id: "m4", from: "expert", text: "Huong-dan-tho-4-7-8.pdf", time: "08:35", date: YESTERDAY, read: true, type: "file", fileName: "Huong-dan-tho-4-7-8.pdf" },
    { id: "m5", from: "user",   text: "Dạ em có thử rồi, cảm giác thư giãn hơn một chút. Nhưng đầu vẫn hay nghĩ linh tinh.", time: "20:10", date: YESTERDAY, read: true },
    { id: "m6", from: "expert", text: "Bình thường thôi — não cần thời gian học thói quen mới. Thử viết ra 3 điều bạn biết ơn trước khi ngủ, hiệu quả lắm đấy!", time: "20:15", date: YESTERDAY, read: true },
    { id: "m7", from: "user",   text: "Em sẽ thử! Hẹn gặp chuyên gia phiên tiếp theo nhé ạ.", time: "20:17", date: YESTERDAY, read: true },
    { id: "m8", from: "expert", text: "Hẹn gặp bạn Thứ Sáu tuần này nhé. Cứ có câu hỏi gì cứ nhắn mình ở đây 😊", time: "20:20", date: YESTERDAY, read: true },
  ],
  "EX-02": [
    { id: "m1", from: "expert", text: "Mình đã xem nhật ký ăn của bạn tuần qua. Tổng calo đang giảm đúng hướng, khoảng 1.650 kcal/ngày.", time: "09:00", date: YESTERDAY, read: true },
    { id: "m2", from: "user",   text: "Dạ em cố gắng theo thực đơn nhưng thỉnh thoảng bị bỏ bữa sáng.", time: "09:15", date: YESTERDAY, read: true },
    { id: "m3", from: "expert", text: "Bữa sáng quan trọng lắm bạn ơi! Nếu không có thời gian, ăn 1 quả chuối + 1 ly sữa hạt cũng đủ.", time: "09:18", date: YESTERDAY, read: true },
    { id: "m4", from: "user",   text: "Ok ạ, em sẽ chuẩn bị sẵn từ tối hôm trước.", time: "09:20", date: YESTERDAY, read: true },
  ],
  "EX-03": [
    { id: "m1", from: "expert", text: "Chào bạn, bé nhà mình mấy hôm nay có sốt lại không?", time: "10:20", date: TODAY, read: true },
    { id: "m2", from: "user",   text: "Dạ bé hết sốt rồi nhưng vẫn ho khan ạ, ho nhiều về đêm.", time: "10:25", date: TODAY, read: true },
    { id: "m3", from: "expert", text: "Bạn có thể cho bé uống mật ong pha nước ấm (nếu bé trên 1 tuổi) trước khi ngủ. Nếu ho trên 5 ngày thì cần khám thêm nhé.", time: "10:28", date: TODAY, read: true },
  ],
};

const AUTO_REPLIES: Record<string, string[]> = {
  "EX-01": [
    "Bạn cứ nhắn mình, mình sẽ trả lời sớm nhất có thể nhé!",
    "Đây là ghi chú quan trọng, bạn thực hành đều đặn sẽ thấy kết quả trong 2–3 tuần.",
    "Mình hiểu, điều đó hoàn toàn bình thường. Cứ từ từ, không cần vội.",
  ],
  "EX-02": [
    "Cảm ơn bạn đã chia sẻ! Mình sẽ điều chỉnh thực đơn phù hợp hơn cho tuần tới.",
    "Nhớ uống đủ 2 lít nước mỗi ngày nhé, giúp giảm cảm giác thèm ăn vặt.",
    "Tiến bộ tốt lắm! Cứ giữ vậy là đúng hướng rồi.",
  ],
  "EX-03": [
    "Cảm ơn bạn đã cập nhật tình trạng của bé. Nếu có gì bất thường hãy nhắn ngay cho mình.",
    "Bé còn nhỏ sức đề kháng đang phát triển nên hay ốm vặt là bình thường. Đừng lo quá nhé!",
    "Mình sẽ xem qua nhật ký triệu chứng và phản hồi bạn sớm.",
  ],
};

const QUICK_REPLIES = [
  "Cảm ơn chuyên gia!",
  "Em hiểu rồi ạ",
  "Khi nào phiên tư vấn tiếp theo ạ?",
  "Em sẽ thực hành theo hướng dẫn",
];

export function ExpertChat() {
  const [activeId, setActiveId] = useState("EX-01");
  const [threads, setThreads] = useState<Record<string, Msg[]>>(initialThreads);
  const [draft, setDraft] = useState("");
  const [q, setQ] = useState("");
  const [showList, setShowList] = useState(true);
  const [typing, setTyping] = useState(false);
  const [showQuickReplies, setShowQuickReplies] = useState(true);
  const [showEmojiPanel, setShowEmojiPanel] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const active = experts.find((e) => e.id === activeId)!;
  const msgs = threads[activeId] ?? [];

  const filtered = experts.filter(
    (e) => !q || e.name.toLowerCase().includes(q.toLowerCase()) || e.field.toLowerCase().includes(q.toLowerCase())
  );

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [msgs, typing, activeId]);

  // Mark messages as read when switching
  useEffect(() => {
    setThreads((prev) => ({
      ...prev,
      [activeId]: (prev[activeId] ?? []).map((m) => ({ ...m, read: true })),
    }));
    setShowQuickReplies(true);
    setShowEmojiPanel(false);
  }, [activeId]);

  const now = () => {
    const d = new Date();
    return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
  };

  const send = (text?: string) => {
    const t = (text ?? draft).trim();
    if (!t || typing) return;
    const msg: Msg = { id: `m-${Date.now()}`, from: "user", text: t, time: now(), date: TODAY, read: false };
    setThreads((prev) => ({ ...prev, [activeId]: [...(prev[activeId] ?? []), msg] }));
    setDraft("");
    setShowQuickReplies(false);
    setShowEmojiPanel(false);

    // Simulate expert typing + auto-reply
    setTyping(true);
    const delay = 1000 + Math.random() * 1500;
    setTimeout(() => {
      const replies = AUTO_REPLIES[activeId] ?? ["Mình hiểu rồi, để mình xem lại và phản hồi bạn sớm nhé."];
      const reply = replies[Math.floor(Math.random() * replies.length)];
      const replyMsg: Msg = {
        id: `m-${Date.now() + 1}`,
        from: "expert",
        text: reply,
        time: now(),
        date: TODAY,
        read: true,
      };
      setThreads((prev) => ({ ...prev, [activeId]: [...(prev[activeId] ?? []), replyMsg] }));
      setTyping(false);
      // Mark user messages as read after reply
      setThreads((prev) => ({
        ...prev,
        [activeId]: (prev[activeId] ?? []).map((m) => ({ ...m, read: true })),
      }));
    }, delay);
  };

  const onKey = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      send();
    }
  };

  const EMOJIS = ["😊", "👍", "🙏", "❤️", "😅", "🤔", "👏", "💪", "✅", "🌟", "😢", "😮"];

  // Group messages by date
  const grouped: { date: string; msgs: Msg[] }[] = [];
  for (const m of msgs) {
    const last = grouped[grouped.length - 1];
    if (last && last.date === m.date) last.msgs.push(m);
    else grouped.push({ date: m.date, msgs: [m] });
  }

  const unreadCount = (id: string) =>
    (threads[id] ?? []).filter((m) => m.from === "expert" && !m.read).length;

  return (
    <div className="flex flex-col gap-3 overflow-hidden" style={{ height: "calc(100vh - 32px)" }}>
      <div className="flex items-end justify-between shrink-0">
        <div>
          <h2 className="text-slate-900" style={{ fontSize: "26px", fontWeight: 700 }}>Chat với chuyên gia</h2>
          <p className="text-slate-500 text-sm mt-0.5">Hỏi đáp trực tiếp trước và sau phiên tư vấn.</p>
        </div>
      </div>

      <div className="flex-1 min-h-0 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden grid lg:grid-cols-[300px_minmax(0,1fr)]">

        {/* ── Expert list ── */}
        <aside className={`border-r border-slate-100 flex flex-col ${showList ? "flex" : "hidden lg:flex"}`}>
          <div className="p-3 border-b border-slate-100">
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Tìm chuyên gia..."
                className="w-full pl-9 pr-3 h-9 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-emerald-400"
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto divide-y divide-slate-50">
            {filtered.map((e) => {
              const last = (threads[e.id] ?? []).slice(-1)[0];
              const isActive = e.id === activeId;
              const unread = unreadCount(e.id);
              return (
                <button
                  key={e.id}
                  onClick={() => { setActiveId(e.id); setShowList(false); }}
                  className={`w-full text-left p-3 flex items-start gap-3 hover:bg-slate-50/80 transition-colors ${isActive ? "bg-emerald-50/50 border-l-2 border-l-emerald-500" : "border-l-2 border-l-transparent"}`}
                >
                  <div className="relative shrink-0">
                    <div className="w-11 h-11 rounded-full bg-gradient-to-br from-sky-400 to-emerald-400 text-white flex items-center justify-center text-xs" style={{ fontWeight: 700 }}>
                      {e.name.split(" ").slice(-2).map((p) => p[0]).join("")}
                    </div>
                    {e.online && <span className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-emerald-500 border-2 border-white" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-sm text-slate-900 truncate" style={{ fontWeight: 600 }}>{e.name}</span>
                      <div className="flex items-center gap-1 shrink-0">
                        {last && <span className="text-[10px] text-slate-400">{last.time}</span>}
                        {unread > 0 && (
                          <span className="w-4 h-4 rounded-full bg-emerald-500 text-white text-[9px] flex items-center justify-center" style={{ fontWeight: 700 }}>{unread}</span>
                        )}
                      </div>
                    </div>
                    <div className="text-[11px] text-slate-400 mt-0.5">{e.field}</div>
                    {last && (
                      <div className={`text-xs truncate mt-0.5 ${last.from === "expert" && !last.read ? "text-emerald-700" : "text-slate-500"}`}
                        style={{ fontWeight: last.from === "expert" && !last.read ? 600 : 400 }}>
                        {last.type === "file" ? "📎 " + last.fileName : last.from === "user" ? "Bạn: " + last.text : last.text}
                      </div>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </aside>

        {/* ── Chat panel ── */}
        <section className={`flex-col min-h-0 ${showList ? "hidden lg:flex" : "flex"}`}>

          {/* Header */}
          <div className="px-4 py-3 border-b border-slate-100 flex items-center gap-3 bg-white shrink-0">
            <button onClick={() => setShowList(true)} className="lg:hidden w-9 h-9 rounded-lg hover:bg-slate-100 flex items-center justify-center">
              <ArrowLeft className="w-4 h-4 text-slate-600" />
            </button>
            <div className="relative shrink-0">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-sky-400 to-emerald-400 text-white flex items-center justify-center text-xs" style={{ fontWeight: 700 }}>
                {active.name.split(" ").slice(-2).map((p) => p[0]).join("")}
              </div>
              {active.online && <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-500 border-2 border-white" />}
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-slate-900 truncate" style={{ fontWeight: 600 }}>{active.name}</div>
              <div className={`text-xs flex items-center gap-1.5 ${active.online ? "text-emerald-600" : "text-slate-400"}`}>
                {active.online
                  ? <><span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />Đang trực tuyến</>
                  : "Offline"}
                <span className="text-slate-300">·</span>
                <span className="text-slate-500">{active.field}</span>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <div className="hidden sm:flex items-center gap-1 mr-2 text-xs text-slate-500 bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5">
                <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                <span style={{ fontWeight: 600 }}>{active.rating}</span>
                <span className="text-slate-400 ml-1">{formatVND(active.pricePerSession)}/phiên</span>
              </div>
              <button className="w-9 h-9 rounded-lg hover:bg-slate-100 flex items-center justify-center text-slate-500">
                <Phone className="w-4 h-4" />
              </button>
              <button className="w-9 h-9 rounded-lg hover:bg-slate-100 flex items-center justify-center text-slate-500">
                <Video className="w-4 h-4" />
              </button>
              <button className="w-9 h-9 rounded-lg hover:bg-slate-100 flex items-center justify-center text-slate-500">
                <MoreVertical className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4 bg-slate-50/30">
            {grouped.map(({ date, msgs: dayMsgs }) => (
              <div key={date} className="space-y-3">
                {/* Date separator */}
                <div className="flex items-center gap-3">
                  <div className="flex-1 h-px bg-slate-200" />
                  <span className="text-[10px] text-slate-400 px-2 py-0.5 rounded-full bg-white border border-slate-200" style={{ fontWeight: 500 }}>
                    {date === TODAY ? "Hôm nay" : date === YESTERDAY ? "Hôm qua" : date}
                  </span>
                  <div className="flex-1 h-px bg-slate-200" />
                </div>
                {dayMsgs.map((m) => (
                  <Bubble key={m.id} m={m} expert={active} />
                ))}
              </div>
            ))}

            {/* Typing indicator */}
            {typing && (
              <div className="flex items-end gap-2">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-sky-400 to-emerald-400 text-white flex items-center justify-center text-[10px] shrink-0" style={{ fontWeight: 700 }}>
                  {active.name.split(" ").slice(-1)[0][0]}
                </div>
                <div className="bg-white border border-slate-200 rounded-2xl rounded-bl-sm px-4 py-3 flex gap-1 items-center">
                  <Dot /><Dot delay={150} /><Dot delay={300} />
                </div>
              </div>
            )}

            <div ref={endRef} />
          </div>

          {/* Quick replies */}
          {showQuickReplies && (
            <div className="px-4 py-2 flex gap-2 overflow-x-auto border-t border-slate-100 bg-white shrink-0">
              {QUICK_REPLIES.map((r) => (
                <button
                  key={r}
                  onClick={() => send(r)}
                  className="shrink-0 px-3 h-8 rounded-full border border-emerald-200 text-emerald-700 bg-emerald-50 hover:bg-emerald-100 text-xs whitespace-nowrap transition-colors"
                  style={{ fontWeight: 500 }}
                >
                  {r}
                </button>
              ))}
              <button
                onClick={() => setShowQuickReplies(false)}
                className="shrink-0 w-8 h-8 rounded-full border border-slate-200 text-slate-400 hover:bg-slate-100 flex items-center justify-center"
              >
                <ChevronDown className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {/* Emoji panel */}
          {showEmojiPanel && (
            <div className="px-4 py-2 bg-white border-t border-slate-100 shrink-0">
              <div className="flex flex-wrap gap-2">
                {EMOJIS.map((em) => (
                  <button
                    key={em}
                    onClick={() => setDraft((d) => d + em)}
                    className="w-9 h-9 rounded-lg hover:bg-slate-100 flex items-center justify-center text-lg"
                  >
                    {em}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Input */}
          <div className="border-t border-slate-100 p-3 flex items-end gap-2 bg-white shrink-0">
            <div className="flex gap-1">
              <button className="w-9 h-9 rounded-lg hover:bg-slate-100 flex items-center justify-center text-slate-500">
                <Paperclip className="w-4 h-4" />
              </button>
              <button className="w-9 h-9 rounded-lg hover:bg-slate-100 flex items-center justify-center text-slate-500">
                <Image className="w-4 h-4" />
              </button>
              <button
                onClick={() => setShowEmojiPanel((v) => !v)}
                className={`w-9 h-9 rounded-lg flex items-center justify-center transition-colors ${showEmojiPanel ? "bg-amber-100 text-amber-600" : "hover:bg-slate-100 text-slate-500"}`}
              >
                <Smile className="w-4 h-4" />
              </button>
            </div>
            <textarea
              ref={textareaRef}
              value={draft}
              onChange={(e) => {
                setDraft(e.target.value);
                e.target.style.height = "auto";
                e.target.style.height = Math.min(e.target.scrollHeight, 128) + "px";
              }}
              onKeyDown={onKey}
              rows={1}
              placeholder="Nhắn tin với chuyên gia... (Enter để gửi)"
              className="flex-1 px-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-emerald-400 resize-none bg-slate-50 focus:bg-white transition-colors"
              style={{ maxHeight: 128, minHeight: 40 }}
            />
            <button
              onClick={() => send()}
              disabled={!draft.trim() || typing}
              className="h-10 w-10 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-200 disabled:text-slate-400 text-white flex items-center justify-center transition-colors shrink-0"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}

function Bubble({ m, expert }: { m: Msg; expert: { name: string } }) {
  const isUser = m.from === "user";
  return (
    <div className={`flex items-end gap-2 ${isUser ? "flex-row-reverse" : ""}`}>
      {!isUser && (
        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-sky-400 to-emerald-400 text-white flex items-center justify-center text-[10px] shrink-0" style={{ fontWeight: 700 }}>
          {expert.name.split(" ").slice(-1)[0][0]}
        </div>
      )}
      <div className={`max-w-[72%] space-y-0.5 ${isUser ? "items-end" : "items-start"} flex flex-col`}>
        {m.type === "file" ? (
          <div className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-2xl border text-sm ${
            isUser ? "bg-emerald-600 text-white border-emerald-600 rounded-br-sm" : "bg-white text-slate-700 border-slate-200 rounded-bl-sm"
          }`}>
            <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${isUser ? "bg-white/20" : "bg-rose-50"}`}>
              <FileText className={`w-4 h-4 ${isUser ? "text-white" : "text-rose-600"}`} />
            </div>
            <div className="min-w-0">
              <div className="truncate" style={{ fontWeight: 500 }}>{m.fileName}</div>
              <div className={`text-xs ${isUser ? "text-emerald-100" : "text-slate-400"}`}>PDF · Nhấn để tải</div>
            </div>
          </div>
        ) : (
          <div className={`px-3.5 py-2.5 rounded-2xl text-sm leading-relaxed ${
            isUser ? "bg-emerald-600 text-white rounded-br-sm" : "bg-white text-slate-700 border border-slate-200 rounded-bl-sm"
          }`}>
            {m.text}
          </div>
        )}
        <div className={`text-[10px] flex items-center gap-1 px-1 ${isUser ? "text-slate-400 flex-row-reverse" : "text-slate-400"}`}>
          <span>{m.time}</span>
          {isUser && (m.read
            ? <CheckCheck className="w-3 h-3 text-emerald-500" />
            : <Check className="w-3 h-3 text-slate-400" />
          )}
        </div>
      </div>
    </div>
  );
}

function Dot({ delay = 0 }: { delay?: number }) {
  return (
    <span
      className="w-2 h-2 rounded-full bg-slate-400 animate-bounce"
      style={{ animationDelay: `${delay}ms` }}
    />
  );
}
