import { useMemo, useRef, useState, useEffect } from "react";
import {
  Search, Send, Paperclip, Smile, Phone, Video, MoreVertical, Pin, PinOff,
  Check, CheckCheck, MessageSquare, Filter, Sparkles, AlertTriangle,
  FileText, CalendarPlus, ChevronRight, X, Home, Pill, Activity, Mail,
  Image as ImageIcon, ArrowLeft, PanelRightClose, PanelRightOpen,
  Stethoscope, Users,
} from "lucide-react";
import { patients, type Patient } from "./DoctorPatients";

type ChannelKind = "app" | "sms";
type ChatMsg = {
  id: string;
  from: "doctor" | "patient";
  text: string;
  time: string;        // display like "10:24" or "Hôm qua · 18:42"
  ts: number;          // sortable timestamp (mins from now-ish, smaller = older)
  channel: ChannelKind;
  status?: "sent" | "delivered" | "read";
};

type Conversation = {
  mrn: string;
  pinned: boolean;
  unread: number;
  online: boolean;
  lastTs: number;
  messages: ChatMsg[];
  channelDefault: ChannelKind;
  important?: boolean;   // urgent / flagged
  aiFlag?: string;       // AI summary highlight
};

const seedFor = (mrn: string, name: string): ChatMsg[] => {
  const initials = name.split(" ").slice(-2).map((s) => s[0]).join("");
  const variants: Record<string, ChatMsg[]> = {
    "BA-2026-0142": [
      { id: "1", from: "doctor",  text: "Chào chị Hoa, sau khi uống thuốc chị thấy đỡ chưa?", time: "Hôm qua · 16:20", ts: -1440, channel: "app", status: "read" },
      { id: "2", from: "patient", text: "Em đỡ ho nhiều rồi ạ, nhưng vẫn còn rát cổ vào sáng sớm.", time: "Hôm qua · 18:42", ts: -1300, channel: "app" },
      { id: "3", from: "doctor",  text: "Tốt rồi. Chị tiếp tục dùng thuốc đủ 3 ngày, súc họng nước muối ấm 2 lần/ngày nhé.", time: "Hôm qua · 19:05", ts: -1280, channel: "app", status: "read" },
      { id: "4", from: "patient", text: "Dạ vâng bác sĩ. Em cảm ơn ạ.", time: "10:08", ts: -7, channel: "app" },
    ],
    "BA-2026-0143": [
      { id: "1", from: "patient", text: "Bác sĩ ơi, đầu em vẫn đau nhức nhất là buổi tối ạ.", time: "09:42", ts: -33, channel: "app" },
      { id: "2", from: "patient", text: "Em đo huyết áp tại nhà 132/84.", time: "09:43", ts: -32, channel: "app" },
    ],
    "BA-2026-0144": [
      { id: "1", from: "doctor",  text: "Anh Tú đã uống thuốc giảm đau theo hướng dẫn chưa?", time: "Hôm qua · 14:10", ts: -1500, channel: "app", status: "read" },
      { id: "2", from: "patient", text: "Dạ rồi, nhưng vẫn còn đau âm ỉ vùng thượng vị, mỗi lần ăn xong khoảng 30 phút lại đau.", time: "08:55", ts: -80, channel: "app" },
    ],
    "BA-2026-0138": [
      { id: "1", from: "patient", text: "Bác sĩ ơi sáng nay em đo đường huyết 9.6 mmol/L, có cao quá không ạ?", time: "07:48", ts: -147, channel: "app" },
    ],
    "BA-2026-0152": [
      { id: "1", from: "doctor", text: "Chú Vinh, kết quả ECG đã có, lát em gọi tư vấn cho chú nhé.", time: "Hôm qua · 11:20", ts: -1700, channel: "app", status: "read" },
      { id: "2", from: "patient", text: "Cảm ơn bác sĩ.", time: "Hôm qua · 11:25", ts: -1695, channel: "app" },
    ],
    "BA-2026-0145": [
      { id: "1", from: "doctor",  text: "Anh An tránh hải sản trong 1 tuần, theo dõi nếu phát ban tăng thì vào viện ngay nhé.", time: "Th 2 · 09:00", ts: -2400, channel: "app", status: "read" },
    ],
    "BA-2026-0150": [
      { id: "1", from: "patient", text: "Bé nhà em đêm qua ho nhiều, sáng nay sốt 38.2°C.", time: "06:30", ts: -225, channel: "app" },
    ],
  };
  return variants[mrn] ?? [
    { id: "x", from: "doctor", text: `Chào ${name.split(" ").pop()}, sau lần khám gần nhất anh/chị thấy thế nào?`, time: "3 ngày trước", ts: -4320, channel: "app", status: "read" },
  ];
};

const buildConversations = (): Conversation[] => {
  return patients.map((p, i): Conversation => {
    const messages = seedFor(p.mrn, p.name);
    const last = messages[messages.length - 1];
    return {
      mrn: p.mrn,
      pinned: ["BA-2026-0142", "BA-2026-0144"].includes(p.mrn),
      unread:
        p.mrn === "BA-2026-0143" ? 2 :
        p.mrn === "BA-2026-0144" ? 1 :
        p.mrn === "BA-2026-0138" ? 1 :
        p.mrn === "BA-2026-0150" ? 1 : 0,
      online: i % 3 === 0,
      lastTs: last.ts,
      messages,
      channelDefault: "app",
      important: p.ai.kind === "warning",
      aiFlag: p.ai.kind !== "stable" ? p.ai.label : undefined,
    };
  });
};

const initials = (name: string) => name.split(" ").slice(-2).map((s) => s[0]).join("").toUpperCase();

const quickReplies = [
  "Nhắc lịch tái khám tuần tới",
  "Yêu cầu cập nhật chỉ số tự đo tại nhà",
  "Tôi sẽ gọi lại trong ít phút nữa",
  "Cảm ơn anh/chị, hẹn gặp lại",
];

type FilterTab = "all" | "unread" | "pinned" | "important";

/* ----------------------- Expert messaging ----------------------- */
type Expert = { id: string; name: string; specialty: string; org: string };
const experts: Expert[] = [
  { id: "EX-01", name: "BS. Mai Hương",      specialty: "Nội tổng quát", org: "BV Bạch Mai" },
  { id: "EX-02", name: "BS. Lê Minh Hoàng",  specialty: "Tim mạch",      org: "Viện Tim TP.HCM" },
  { id: "EX-03", name: "BS. Trần Thu Phương", specialty: "Nội tiết",      org: "BV Đại học Y Hà Nội" },
];

type ExpertConv = {
  id: string;
  pinned: boolean;
  unread: number;
  online: boolean;
  lastTs: number;
  messages: ChatMsg[];
};

const expertSeed: Record<string, ChatMsg[]> = {
  "EX-01": [
    { id: "1", from: "doctor",  text: "Chào anh/chị, em muốn hội chẩn ca BN nữ 60t, THA + ĐTĐ, HbA1c 9.2%.", time: "Hôm qua · 15:10", ts: -1450, channel: "app", status: "read" },
    { id: "2", from: "patient", text: "Em gửi giúp anh tóm tắt hồ sơ và XN gần nhất nhé, mai 9h chị xem.", time: "Hôm qua · 15:42", ts: -1420, channel: "app" },
    { id: "3", from: "doctor",  text: "Vâng em đã đính kèm trong hồ sơ ca RP-128.", time: "08:20", ts: -120, channel: "app", status: "read" },
  ],
  "EX-02": [
    { id: "1", from: "patient", text: "Ca BN ECG có ST chênh nhẹ V2-V3, anh chuyển em xem nhé.", time: "07:55", ts: -85, channel: "app" },
  ],
  "EX-03": [
    { id: "1", from: "doctor",  text: "Chào anh/chị, phác đồ điều chỉnh insulin cho BN cao tuổi như đính kèm có ổn không ạ?", time: "Th 2 · 10:30", ts: -2600, channel: "app", status: "read" },
    { id: "2", from: "patient", text: "Ổn, lưu ý theo dõi hạ đường huyết về đêm.", time: "Th 2 · 11:00", ts: -2580, channel: "app" },
  ],
};

const buildExpertConvs = (): ExpertConv[] => experts.map((e, i) => {
  const messages = expertSeed[e.id] ?? [];
  const last = messages[messages.length - 1];
  return {
    id: e.id,
    pinned: e.id === "EX-01",
    unread: e.id === "EX-02" ? 1 : 0,
    online: i !== 1,
    lastTs: last?.ts ?? 0,
    messages,
  };
});

export function DoctorMessages({ go }: { go?: (k: string) => void }) {
  const [category, setCategory] = useState<"patient" | "expert">("patient");
  const [conversations, setConversations] = useState<Conversation[]>(() => buildConversations());
  const [activeMrn, setActiveMrn] = useState<string | null>(null);
  const [expertConvs, setExpertConvs] = useState<ExpertConv[]>(() => buildExpertConvs());
  const [activeExpertId, setActiveExpertId] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [tab, setTab] = useState<FilterTab>("all");
  const [text, setText] = useState("");
  const [showInfo, setShowInfo] = useState(false);
  const [mobileShowList, setMobileShowList] = useState(true);
  const scrollRef = useRef<HTMLDivElement>(null);
  const expertMap = useMemo(() => Object.fromEntries(experts.map((e) => [e.id, e])), []);
  const activeExpert = expertConvs.find((c) => c.id === activeExpertId) ?? null;
  const activeExpertInfo = activeExpert ? expertMap[activeExpert.id] : null;

  const filteredExperts = useMemo(() => {
    let arr = expertConvs;
    if (query.trim()) {
      const q = query.toLowerCase();
      arr = arr.filter((c) => {
        const e = expertMap[c.id];
        const last = c.messages[c.messages.length - 1]?.text ?? "";
        return [e?.name, e?.specialty, e?.org, last].some((s) => s?.toLowerCase().includes(q));
      });
    }
    if (tab === "unread") arr = arr.filter((c) => c.unread > 0);
    if (tab === "pinned") arr = arr.filter((c) => c.pinned);
    return [...arr].sort((a, b) => {
      if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
      return b.lastTs - a.lastTs;
    });
  }, [expertConvs, query, tab, expertMap]);

  useEffect(() => {
    if (category !== "expert") return;
    if (!activeExpertId) return;
    setExpertConvs((arr) => arr.map((c) => (c.id === activeExpertId && c.unread ? { ...c, unread: 0 } : c)));
  }, [activeExpertId, category]);

  useEffect(() => {
    if (category === "expert" && scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [activeExpertId, activeExpert?.messages.length, category]);

  const sendExpert = () => {
    if (!text.trim() || !activeExpert) return;
    const now = new Date();
    const time = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
    const msg: ChatMsg = {
      id: crypto.randomUUID(),
      from: "doctor",
      text: text.trim(),
      time,
      ts: 0,
      channel: "app",
      status: "sent",
    };
    setExpertConvs((arr) => arr.map((c) => (c.id === activeExpert.id ? { ...c, messages: [...c.messages, msg], lastTs: 0 } : c)));
    setText("");
  };

  const expertCounts = {
    all: expertConvs.length,
    unread: expertConvs.reduce((n, c) => n + (c.unread > 0 ? 1 : 0), 0),
    pinned: expertConvs.filter((c) => c.pinned).length,
  };

  const patientMap = useMemo(() => Object.fromEntries(patients.map((p) => [p.mrn, p])), []);

  const filtered = useMemo(() => {
    let arr = conversations;
    if (query.trim()) {
      const q = query.toLowerCase();
      arr = arr.filter((c) => {
        const p = patientMap[c.mrn];
        const last = c.messages[c.messages.length - 1]?.text ?? "";
        return [p?.name, p?.mrn, p?.note, last].some((s) => s?.toLowerCase().includes(q));
      });
    }
    if (tab === "unread")    arr = arr.filter((c) => c.unread > 0);
    if (tab === "pinned")    arr = arr.filter((c) => c.pinned);
    if (tab === "important") arr = arr.filter((c) => c.important);

    return [...arr].sort((a, b) => {
      if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
      return b.lastTs - a.lastTs;
    });
  }, [conversations, query, tab, patientMap]);

  const active = conversations.find((c) => c.mrn === activeMrn) ?? null;
  const activePatient = active ? patientMap[active.mrn] : null;

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [activeMrn, active?.messages.length]);

  // Mark read when opening a conversation
  useEffect(() => {
    if (!activeMrn) return;
    setConversations((arr) => arr.map((c) => (c.mrn === activeMrn && c.unread ? { ...c, unread: 0 } : c)));
  }, [activeMrn]);

  const togglePin = (mrn: string) => {
    setConversations((arr) => arr.map((c) => (c.mrn === mrn ? { ...c, pinned: !c.pinned } : c)));
  };

  const send = () => {
    if (!text.trim() || !active) return;
    const now = new Date();
    const time = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
    const msg: ChatMsg = {
      id: crypto.randomUUID(),
      from: "doctor",
      text: text.trim(),
      time,
      ts: 0,
      channel: active.channelDefault,
      status: "sent",
    };
    setConversations((arr) => arr.map((c) => (c.mrn === active.mrn ? { ...c, messages: [...c.messages, msg], lastTs: 0 } : c)));
    setText("");
  };

  const counts = {
    all: conversations.length,
    unread: conversations.reduce((n, c) => n + (c.unread > 0 ? 1 : 0), 0),
    pinned: conversations.filter((c) => c.pinned).length,
    important: conversations.filter((c) => c.important).length,
  };

  return (
    <div className="flex flex-col gap-3 overflow-hidden" style={{ height: "calc(100vh - 32px)" }}>
      {/* Page header — compact single row */}
      <div className="flex items-end justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-slate-900" style={{ fontSize: "28px", fontWeight: 700 }}>
            {category === "patient" ? "Nhắn tin với bệnh nhân" : "Nhắn tin với đồng nghiệp"}
          </h2>
          <p className="text-slate-500 mt-1">
            {category === "patient" ? (
              <>
                {counts.all} hội thoại · <span className="text-sky-600">{counts.unread}</span> chưa đọc · <span className="text-red-600">{counts.important}</span> ưu tiên
              </>
            ) : (
              <>
                {expertCounts.all} hội thoại · <span className="text-sky-600">{expertCounts.unread}</span> chưa đọc · <span className="text-amber-600">{expertCounts.pinned}</span> đã ghim
              </>
            )}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="inline-flex p-1 rounded-xl bg-slate-100 border border-slate-200">
            <button
              onClick={() => { setCategory("patient"); setMobileShowList(true); }}
              className={`inline-flex items-center gap-1.5 px-3 h-8 rounded-lg text-sm transition-colors ${category === "patient" ? "bg-white shadow-sm text-sky-700" : "text-slate-600 hover:text-slate-800"}`}
              style={{ fontWeight: 600 }}
            >
              <Users className="w-4 h-4" /> Bệnh nhân
            </button>
            <button
              onClick={() => { setCategory("expert"); setMobileShowList(true); setShowInfo(false); }}
              className={`inline-flex items-center gap-1.5 px-3 h-8 rounded-lg text-sm transition-colors ${category === "expert" ? "bg-white shadow-sm text-violet-700" : "text-slate-600 hover:text-slate-800"}`}
              style={{ fontWeight: 600 }}
            >
              <Stethoscope className="w-4 h-4" /> Đồng nghiệp
            </button>
          </div>
          {category === "patient" && (
            <button
              onClick={() => setShowInfo((v) => !v)}
              className="hidden lg:inline-flex items-center gap-1.5 px-3 h-9 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-sm text-slate-700"
              style={{ fontWeight: 500 }}
            >
              {showInfo ? <PanelRightClose className="w-4 h-4" /> : <PanelRightOpen className="w-4 h-4" />}
              {showInfo ? "Ẩn thông tin BN" : "Hiện thông tin BN"}
            </button>
          )}
        </div>
      </div>

      {/* Chat shell — patient */}
      {category === "patient" && (
      <div
        className={`flex-1 min-h-0 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden grid grid-cols-1 ${
          showInfo ? "lg:grid-cols-[380px_minmax(0,1fr)_320px]" : "lg:grid-cols-[400px_minmax(0,1fr)]"
        }`}
      >
        {/* LEFT — conversation list */}
        <aside className={`border-r border-slate-100 flex flex-col min-h-0 ${mobileShowList ? "" : "hidden"} lg:flex`}>
          <div className="px-4 py-3 border-b border-slate-100">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Tìm tên, mã BA, chẩn đoán..."
                className="w-full pl-9 pr-3 h-10 rounded-xl border border-slate-200 text-sm focus:border-sky-400 focus:outline-none focus:ring-2 focus:ring-sky-100"
              />
            </div>
            <div className="mt-3 flex items-center gap-1.5 overflow-x-auto scrollbar-soft">
              <TabPill label="Tất cả" count={counts.all} active={tab === "all"} onClick={() => setTab("all")} />
              <TabPill label="Chưa đọc" count={counts.unread} active={tab === "unread"} onClick={() => setTab("unread")} />
              <TabPill label="Đã ghim" count={counts.pinned} active={tab === "pinned"} onClick={() => setTab("pinned")} icon={<Pin className="w-3 h-3" />} />
              <TabPill label="Ưu tiên" count={counts.important} active={tab === "important"} onClick={() => setTab("important")} tone="red" icon={<AlertTriangle className="w-3 h-3" />} />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto scrollbar-soft">
            {filtered.length === 0 && (
              <div className="px-4 py-12 text-center text-sm text-slate-400">
                <Filter className="w-5 h-5 mx-auto mb-2 text-slate-300" />
                Không có hội thoại phù hợp
              </div>
            )}
            <ul>
              {filtered.map((c) => {
                const p = patientMap[c.mrn];
                if (!p) return null;
                const last = c.messages[c.messages.length - 1];
                const isActive = c.mrn === activeMrn;
                return (
                  <li key={c.mrn}>
                    <button
                      onClick={() => { setActiveMrn(c.mrn); setMobileShowList(false); }}
                      className={`w-full text-left px-3 py-3 flex items-start gap-3 border-b border-slate-50 transition-colors ${
                        isActive ? "bg-sky-50/60" : "hover:bg-slate-50"
                      }`}
                    >
                      <div className="relative shrink-0">
                        <div className={`w-11 h-11 rounded-full bg-gradient-to-br from-sky-400 to-emerald-400 text-white flex items-center justify-center text-xs ${isActive ? "ring-2 ring-sky-300" : ""}`} style={{ fontWeight: 600 }}>
                          {initials(p.name)}
                        </div>
                        {c.online && (
                          <span className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-emerald-500 border-2 border-white" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-1.5 min-w-0">
                            {c.pinned && <Pin className="w-3 h-3 text-amber-500 shrink-0" />}
                            <span className="text-sm text-slate-900 truncate" style={{ fontWeight: c.unread ? 600 : 500 }}>
                              {p.name}
                            </span>
                          </div>
                          <span className={`text-[11px] shrink-0 ${c.unread ? "text-sky-600" : "text-slate-400"}`} style={{ fontWeight: c.unread ? 600 : 400 }}>
                            {last.time.split(" · ").pop()}
                          </span>
                        </div>
                        <div className="flex items-center justify-between gap-2 mt-0.5">
                          <div className={`text-xs truncate ${c.unread ? "text-slate-700" : "text-slate-500"}`}>
                            {last.from === "doctor" ? "Bạn: " : ""}{last.text}
                          </div>
                          {c.unread > 0 && (
                            <span className="shrink-0 min-w-[18px] h-[18px] px-1 rounded-full bg-sky-600 text-white text-[10px] flex items-center justify-center" style={{ fontWeight: 700 }}>
                              {c.unread}
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-1 mt-1 flex-wrap">
                          {c.important && (
                            <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md bg-red-50 text-red-700 border border-red-200 text-[10px]" style={{ fontWeight: 500 }}>
                              <AlertTriangle className="w-2.5 h-2.5" /> Ưu tiên
                            </span>
                          )}
                          {c.aiFlag && !c.important && (
                            <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md bg-violet-50 text-violet-700 border border-violet-200 text-[10px]" style={{ fontWeight: 500 }}>
                              <Sparkles className="w-2.5 h-2.5" /> AI
                            </span>
                          )}
                        </div>
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        </aside>

        {/* CENTER — chat */}
        <section className={`flex flex-col min-h-0 ${mobileShowList ? "hidden" : ""} lg:flex`}>
          {!active || !activePatient ? (
            <EmptyChat />
          ) : (
            <>
              {/* Chat header */}
              <header className="border-b border-slate-100 px-4 py-3 flex items-center gap-3">
                <button
                  onClick={() => setMobileShowList(true)}
                  className="lg:hidden w-9 h-9 rounded-lg hover:bg-slate-100 text-slate-600 flex items-center justify-center"
                  aria-label="Quay lại danh sách"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
                <div className="relative">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-sky-400 to-emerald-400 text-white flex items-center justify-center text-xs" style={{ fontWeight: 600 }}>
                    {initials(activePatient.name)}
                  </div>
                  {active.online && <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-500 border-2 border-white" />}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-slate-900 truncate" style={{ fontWeight: 600 }}>{activePatient.name}</div>
                  <div className="text-xs text-slate-500 flex items-center gap-2">
                    <span>{activePatient.age} tuổi · {activePatient.gender} · {activePatient.mrn}</span>
                    {active.online && <span className="text-emerald-600 flex items-center gap-1"><span className="w-1.5 h-1.5 bg-emerald-500 rounded-full" /> Đang online</span>}
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <IconBtn title="Gọi điện"><Phone className="w-4 h-4" /></IconBtn>
                  <IconBtn title="Gọi video"><Video className="w-4 h-4" /></IconBtn>
                  <IconBtn title={active.pinned ? "Bỏ ghim" : "Ghim hội thoại"} onClick={() => togglePin(active.mrn)}>
                    {active.pinned ? <PinOff className="w-4 h-4 text-amber-500" /> : <Pin className="w-4 h-4" />}
                  </IconBtn>
                  <IconBtn title="Mở hồ sơ" onClick={() => go?.("doctor-records")}><FileText className="w-4 h-4" /></IconBtn>
                  <IconBtn title="Khác"><MoreVertical className="w-4 h-4" /></IconBtn>
                </div>
              </header>

              {/* AI / important banner */}
              {(active.important || active.aiFlag) && (
                <div className={`px-4 py-2 border-b border-slate-100 text-xs flex items-center gap-2 ${active.important ? "bg-red-50 text-red-700" : "bg-violet-50 text-violet-700"}`}>
                  {active.important ? <AlertTriangle className="w-3.5 h-3.5" /> : <Sparkles className="w-3.5 h-3.5" />}
                  <span style={{ fontWeight: 500 }}>{active.important ? "Bệnh nhân ưu tiên · " : "Tóm tắt AI · "}</span>
                  <span className="truncate">{active.aiFlag ?? activePatient.note}</span>
                </div>
              )}

              {/* Thread */}
              <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-4 space-y-3 bg-slate-50/40">
                {groupByDay(active.messages).map((g) => (
                  <div key={g.label} className="space-y-3">
                    <div className="flex justify-center">
                      <span className="px-2.5 py-0.5 rounded-full bg-white border border-slate-200 text-[11px] text-slate-500">{g.label}</span>
                    </div>
                    {g.items.map((m) => <Bubble key={m.id} m={m} />)}
                  </div>
                ))}
              </div>

              {/* Quick replies */}
              <div className="px-3 py-2 border-t border-slate-100 flex gap-2 overflow-x-auto scrollbar-soft">
                {quickReplies.map((q) => (
                  <button
                    key={q}
                    onClick={() => setText(q)}
                    className="shrink-0 px-2.5 h-7 rounded-full border border-slate-200 hover:bg-sky-50 hover:border-sky-300 hover:text-sky-700 text-slate-600 text-xs whitespace-nowrap"
                    style={{ fontWeight: 500 }}
                  >
                    {q}
                  </button>
                ))}
              </div>

              {/* Composer */}
              <div className="p-3 border-t border-slate-100 flex items-end gap-2">
                <IconBtn title="Đính kèm"><Paperclip className="w-4 h-4" /></IconBtn>
                <IconBtn title="Hình ảnh"><ImageIcon className="w-4 h-4" /></IconBtn>
                <textarea
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } }}
                  rows={1}
                  placeholder={`Nhắn cho ${activePatient.name}... (Enter để gửi, Shift+Enter xuống dòng)`}
                  className="flex-1 px-3 py-2 rounded-xl border border-slate-200 text-sm focus:border-sky-400 focus:outline-none focus:ring-2 focus:ring-sky-100 resize-none max-h-32"
                />
                <IconBtn title="Biểu cảm"><Smile className="w-4 h-4" /></IconBtn>
                <button
                  onClick={send}
                  disabled={!text.trim()}
                  className="w-10 h-10 rounded-xl bg-sky-600 hover:bg-sky-700 disabled:bg-slate-200 disabled:text-slate-400 text-white flex items-center justify-center shrink-0"
                  aria-label="Gửi"
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>
            </>
          )}
        </section>

        {/* RIGHT — patient info */}
        {showInfo && (
          <aside className="hidden lg:flex flex-col border-l border-slate-100 min-h-0 bg-white">
            <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
              <div className="text-xs uppercase tracking-wider text-slate-500" style={{ fontWeight: 600 }}>Thông tin bệnh nhân</div>
              <button onClick={() => setShowInfo(false)} className="w-7 h-7 rounded-lg hover:bg-slate-100 text-slate-400 flex items-center justify-center" aria-label="Ẩn">
                <X className="w-4 h-4" />
              </button>
            </div>
            {!activePatient ? (
              <div className="flex-1 flex items-center justify-center text-center text-sm text-slate-400 px-4">
                Chọn một hội thoại để xem thông tin bệnh nhân
              </div>
            ) : (
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              <div className="text-center pt-2">
                <div className="w-16 h-16 mx-auto rounded-full bg-gradient-to-br from-sky-400 to-emerald-400 text-white flex items-center justify-center" style={{ fontWeight: 700, fontSize: "20px" }}>
                  {initials(activePatient.name)}
                </div>
                <div className="mt-2 text-slate-900" style={{ fontWeight: 600 }}>{activePatient.name}</div>
                <div className="text-xs text-slate-500">{activePatient.age} tuổi · {activePatient.gender}</div>
                <div className="text-xs text-slate-400 font-mono mt-0.5">{activePatient.mrn}</div>
              </div>

              <InfoSection title="Chẩn đoán gần nhất" icon={<FileText className="w-3.5 h-3.5 text-sky-600" />}>
                <p className="text-sm text-slate-700">{activePatient.note}</p>
                <p className="text-xs text-slate-400 mt-1">Khám gần nhất: {activePatient.last}</p>
              </InfoSection>

              {activePatient.chronic?.length ? (
                <InfoSection title="Bệnh mạn tính" icon={<Pill className="w-3.5 h-3.5 text-amber-600" />}>
                  <div className="flex flex-wrap gap-1.5">
                    {activePatient.chronic.map((c) => (
                      <span key={c} className="px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200 text-xs" style={{ fontWeight: 500 }}>{c}</span>
                    ))}
                  </div>
                </InfoSection>
              ) : null}

              <InfoSection title="Trạng thái AI" icon={<Activity className="w-3.5 h-3.5 text-violet-600" />}>
                <p className="text-sm text-slate-700">
                  {activePatient.ai.kind === "warning" && "⚠ " + activePatient.ai.label}
                  {activePatient.ai.kind === "summary" && "✨ " + activePatient.ai.label}
                  {activePatient.ai.kind === "stable" && "Ổn định, không có cảnh báo"}
                </p>
              </InfoSection>

              <InfoSection title="Liên hệ" icon={<Phone className="w-3.5 h-3.5 text-slate-500" />}>
                <div className="text-sm text-slate-700 space-y-1">
                  <div className="flex items-center gap-2"><Phone className="w-3 h-3 text-slate-400" /> 0912 345 678</div>
                  <div className="flex items-center gap-2"><Mail className="w-3 h-3 text-slate-400" /> {activePatient.name.split(" ").slice(-1)[0].toLowerCase()}@familycare.vn</div>
                </div>
              </InfoSection>
            </div>
            )}

            {activePatient && (
              <div className="border-t border-slate-100 p-3 grid grid-cols-2 gap-2">
                <button
                  onClick={() => go?.("doctor-records")}
                  className="px-3 h-10 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm flex items-center justify-center gap-1.5"
                  style={{ fontWeight: 600 }}
                >
                  <FileText className="w-4 h-4" /> Hồ sơ
                </button>
                <button
                  onClick={() => go?.("doctor-schedule")}
                  className="px-3 h-10 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-sm flex items-center justify-center gap-1.5"
                  style={{ fontWeight: 500 }}
                >
                  <CalendarPlus className="w-4 h-4" /> Đặt lịch
                </button>
              </div>
            )}
          </aside>
        )}
      </div>
      )}

      {/* Chat shell — expert */}
      {category === "expert" && (
        <div className="flex-1 min-h-0 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden grid grid-cols-1 lg:grid-cols-[400px_minmax(0,1fr)]">
          {/* LEFT — expert list */}
          <aside className={`border-r border-slate-100 flex flex-col min-h-0 ${mobileShowList ? "" : "hidden"} lg:flex`}>
            <div className="px-4 py-3 border-b border-slate-100">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Tìm đồng nghiệp, chuyên khoa..."
                  className="w-full pl-9 pr-3 h-10 rounded-xl border border-slate-200 text-sm focus:border-violet-400 focus:outline-none focus:ring-2 focus:ring-violet-100"
                />
              </div>
              <div className="mt-3 flex items-center gap-1.5 overflow-x-auto scrollbar-soft">
                <TabPill label="Tất cả" count={expertCounts.all} active={tab === "all"} onClick={() => setTab("all")} />
                <TabPill label="Chưa đọc" count={expertCounts.unread} active={tab === "unread"} onClick={() => setTab("unread")} />
                <TabPill label="Đã ghim" count={expertCounts.pinned} active={tab === "pinned"} onClick={() => setTab("pinned")} icon={<Pin className="w-3 h-3" />} />
              </div>
            </div>

            <div className="flex-1 overflow-y-auto scrollbar-soft">
              {filteredExperts.length === 0 && (
                <div className="px-4 py-12 text-center text-sm text-slate-400">
                  <Filter className="w-5 h-5 mx-auto mb-2 text-slate-300" />
                  Không có hội thoại phù hợp
                </div>
              )}
              <ul>
                {filteredExperts.map((c) => {
                  const e = expertMap[c.id];
                  if (!e) return null;
                  const last = c.messages[c.messages.length - 1];
                  const isActive = c.id === activeExpertId;
                  return (
                    <li key={c.id}>
                      <button
                        onClick={() => { setActiveExpertId(c.id); setMobileShowList(false); }}
                        className={`w-full text-left px-3 py-3 flex items-start gap-3 border-b border-slate-50 transition-colors ${isActive ? "bg-violet-50/60" : "hover:bg-slate-50"}`}
                      >
                        <div className="relative shrink-0">
                          <div className={`w-11 h-11 rounded-full bg-gradient-to-br from-violet-500 to-emerald-500 text-white flex items-center justify-center text-xs ${isActive ? "ring-2 ring-violet-300" : ""}`} style={{ fontWeight: 600 }}>
                            {initials(e.name.replace(/^CG\.\s*/, ""))}
                          </div>
                          {c.online && <span className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-emerald-500 border-2 border-white" />}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-1.5 min-w-0">
                              {c.pinned && <Pin className="w-3 h-3 text-amber-500 shrink-0" />}
                              <span className="text-sm text-slate-900 truncate" style={{ fontWeight: c.unread ? 600 : 500 }}>{e.name}</span>
                            </div>
                            <span className={`text-[11px] shrink-0 ${c.unread ? "text-violet-700" : "text-slate-400"}`} style={{ fontWeight: c.unread ? 600 : 400 }}>
                              {last?.time.split(" · ").pop()}
                            </span>
                          </div>
                          <div className="flex items-center justify-between gap-2 mt-0.5">
                            <div className={`text-xs truncate ${c.unread ? "text-slate-700" : "text-slate-500"}`}>
                              {last ? (last.from === "doctor" ? "Bạn: " : "") + last.text : "Bắt đầu hội thoại"}
                            </div>
                            {c.unread > 0 && (
                              <span className="shrink-0 min-w-[18px] h-[18px] px-1 rounded-full bg-violet-600 text-white text-[10px] flex items-center justify-center" style={{ fontWeight: 700 }}>
                                {c.unread}
                              </span>
                            )}
                          </div>
                          <div className="mt-1">
                            <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md bg-violet-50 text-violet-700 border border-violet-200 text-[10px]" style={{ fontWeight: 500 }}>
                              <Stethoscope className="w-2.5 h-2.5" /> {e.specialty}
                            </span>
                          </div>
                        </div>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          </aside>

          {/* CENTER — expert chat */}
          <section className={`flex flex-col min-h-0 ${mobileShowList ? "hidden" : ""} lg:flex`}>
            {!activeExpert || !activeExpertInfo ? (
              <EmptyChat />
            ) : (
              <>
                <header className="border-b border-slate-100 px-4 py-3 flex items-center gap-3">
                  <button
                    onClick={() => setMobileShowList(true)}
                    className="lg:hidden w-9 h-9 rounded-lg hover:bg-slate-100 text-slate-600 flex items-center justify-center"
                    aria-label="Quay lại danh sách"
                  >
                    <ArrowLeft className="w-4 h-4" />
                  </button>
                  <div className="relative">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-violet-500 to-emerald-500 text-white flex items-center justify-center text-xs" style={{ fontWeight: 600 }}>
                      {initials(activeExpertInfo.name.replace(/^CG\.\s*/, ""))}
                    </div>
                    {activeExpert.online && <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-500 border-2 border-white" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-slate-900 truncate" style={{ fontWeight: 600 }}>{activeExpertInfo.name}</div>
                    <div className="text-xs text-slate-500 flex items-center gap-2">
                      <span>{activeExpertInfo.specialty} · {activeExpertInfo.org}</span>
                      {activeExpert.online && <span className="text-emerald-600 flex items-center gap-1"><span className="w-1.5 h-1.5 bg-emerald-500 rounded-full" /> Đang online</span>}
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    <IconBtn title="Gọi điện"><Phone className="w-4 h-4" /></IconBtn>
                    <IconBtn title="Gọi video"><Video className="w-4 h-4" /></IconBtn>
                    <IconBtn title="Khác"><MoreVertical className="w-4 h-4" /></IconBtn>
                  </div>
                </header>

                <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-4 space-y-3 bg-slate-50/40">
                  {groupByDay(activeExpert.messages).map((g) => (
                    <div key={g.label} className="space-y-3">
                      <div className="flex justify-center">
                        <span className="px-2.5 py-0.5 rounded-full bg-white border border-slate-200 text-[11px] text-slate-500">{g.label}</span>
                      </div>
                      {g.items.map((m) => <Bubble key={m.id} m={m} />)}
                    </div>
                  ))}
                </div>

                <div className="px-3 py-2 border-t border-slate-100 flex gap-2 overflow-x-auto scrollbar-soft">
                  {["Cảm ơn anh/chị đã hỗ trợ", "Em gửi kèm hồ sơ ca này", "Mong anh/chị tư vấn phác đồ phù hợp"].map((q) => (
                    <button
                      key={q}
                      onClick={() => setText(q)}
                      className="shrink-0 px-2.5 h-7 rounded-full border border-slate-200 hover:bg-violet-50 hover:border-violet-300 hover:text-violet-700 text-slate-600 text-xs whitespace-nowrap"
                      style={{ fontWeight: 500 }}
                    >
                      {q}
                    </button>
                  ))}
                </div>

                <div className="p-3 border-t border-slate-100 flex items-end gap-2">
                  <IconBtn title="Đính kèm"><Paperclip className="w-4 h-4" /></IconBtn>
                  <IconBtn title="Hình ảnh"><ImageIcon className="w-4 h-4" /></IconBtn>
                  <textarea
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendExpert(); } }}
                    rows={1}
                    placeholder={`Nhắn cho ${activeExpertInfo.name}... (Enter để gửi, Shift+Enter xuống dòng)`}
                    className="flex-1 px-3 py-2 rounded-xl border border-slate-200 text-sm focus:border-violet-400 focus:outline-none focus:ring-2 focus:ring-violet-100 resize-none max-h-32"
                  />
                  <IconBtn title="Biểu cảm"><Smile className="w-4 h-4" /></IconBtn>
                  <button
                    onClick={sendExpert}
                    disabled={!text.trim()}
                    className="w-10 h-10 rounded-xl bg-gradient-to-r from-violet-500 to-emerald-500 hover:shadow-md disabled:bg-slate-200 disabled:from-slate-200 disabled:to-slate-200 disabled:text-slate-400 text-white flex items-center justify-center shrink-0"
                    aria-label="Gửi"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </div>
              </>
            )}
          </section>
        </div>
      )}
    </div>
  );
}

/* ----------------------- Sub-components ----------------------- */

function TabPill({ label, count, active, onClick, icon, tone = "sky" }: {
  label: string; count: number; active: boolean; onClick: () => void; icon?: React.ReactNode; tone?: "sky" | "red";
}) {
  const activeCls = tone === "red" ? "bg-red-600 text-white border-red-600" : "bg-sky-600 text-white border-sky-600";
  return (
    <button
      onClick={onClick}
      className={`shrink-0 inline-flex items-center gap-1 px-2.5 h-7 rounded-full border text-xs transition-colors ${
        active ? activeCls : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
      }`}
      style={{ fontWeight: 500 }}
    >
      {icon}
      {label}
      <span className={`ml-0.5 px-1 rounded-full text-[10px] ${active ? "bg-white/25 text-white" : "bg-slate-100 text-slate-500"}`} style={{ fontWeight: 600 }}>
        {count}
      </span>
    </button>
  );
}

function IconBtn({ children, title, onClick }: { children: React.ReactNode; title?: string; onClick?: () => void }) {
  return (
    <button
      onClick={onClick}
      title={title}
      aria-label={title}
      className="w-9 h-9 rounded-lg hover:bg-slate-100 text-slate-600 flex items-center justify-center"
    >
      {children}
    </button>
  );
}

function InfoSection({ title, icon, children }: { title: string; icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-slate-100 bg-slate-50/40 p-3">
      <div className="flex items-center gap-1.5 mb-1.5">
        {icon}
        <div className="text-[11px] uppercase tracking-wider text-slate-600" style={{ fontWeight: 600 }}>{title}</div>
      </div>
      {children}
    </div>
  );
}

function Bubble({ m }: { m: ChatMsg }) {
  const mine = m.from === "doctor";
  return (
    <div className={`flex ${mine ? "justify-end" : "justify-start"}`}>
      <div className={`max-w-[78%] flex flex-col ${mine ? "items-end" : "items-start"}`}>
        <div
          className={`px-3 py-2 rounded-2xl text-sm whitespace-pre-wrap break-words ${
            mine ? "bg-sky-600 text-white rounded-tr-sm" : "bg-white border border-slate-200 text-slate-800 rounded-tl-sm"
          }`}
        >
          {m.text}
        </div>
        <div className="text-[10px] text-slate-400 mt-1 px-1 flex items-center gap-1">
          <span>{m.time.split(" · ").pop()}</span>
          {mine && (
            <>
              <span>·</span>
              <span className="uppercase tracking-wider">{m.channel}</span>
              {m.status === "read" ? <CheckCheck className="w-3 h-3 text-emerald-500" /> : <Check className="w-3 h-3" />}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function EmptyChat() {
  return (
    <div className="flex-1 flex flex-col items-center justify-center text-center px-6">
      <div className="w-16 h-16 rounded-2xl bg-sky-50 text-sky-600 flex items-center justify-center mb-3">
        <MessageSquare className="w-7 h-7" />
      </div>
      <div className="text-slate-900" style={{ fontWeight: 600 }}>Chọn một hội thoại để bắt đầu</div>
      <div className="text-sm text-slate-500 mt-1 max-w-sm">
        Tìm bệnh nhân bằng tên, mã BA hoặc chẩn đoán ở thanh tìm kiếm bên trái.
      </div>
    </div>
  );
}

function groupByDay(msgs: ChatMsg[]) {
  // ts < -1440: older, group by day labels we already attached. Simplify: group by the prefix before "·" if exists.
  const groups: { label: string; items: ChatMsg[] }[] = [];
  for (const m of msgs) {
    const label = m.time.includes("·") ? m.time.split(" · ")[0] : "Hôm nay";
    const last = groups[groups.length - 1];
    if (last && last.label === label) last.items.push(m);
    else groups.push({ label, items: [m] });
  }
  return groups;
}

export default DoctorMessages;
