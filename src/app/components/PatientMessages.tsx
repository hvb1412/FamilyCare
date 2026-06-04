import { useRef, useState, useEffect, useMemo } from "react";
import {
  Search, Send, Phone, Video,
  Check, CheckCheck, MessageSquare, ArrowLeft,
  Star, Stethoscope,
  X, Activity, Clock,
  Award, Users, GraduationCap, MapPin, Languages, ShieldCheck,
} from "lucide-react";

/* ─── Types ─── */
type ChatMsg = {
  id: string;
  from: "patient" | "doctor";
  text: string;
  time: string;
  ts: number;
  status?: "sent" | "delivered" | "read";
};

type Doctor = {
  id: string;
  name: string;
  title: string;
  specialty: string;
  hospital: string;
  avatar?: string;
  rating: number;
  online: boolean;
  nextAvail: string;
  experience: number;       // years
  patientsCount: number;    // total patients
  bio: string;
  education: string;
  languages: string[];
  tags: string[];           // specialty tags
};

type Conversation = {
  doctorId: string;
  unread: number;
  lastTs: number;
  messages: ChatMsg[];
};

/* ─── Seed data ─── */
const doctors: Doctor[] = [
  {
    id: "D01", name: "BS. Nguyễn Minh Tuấn", title: "BS.CKI", specialty: "Nội khoa tổng quát",
    hospital: "Phòng khám FamilyCare Q.1", rating: 4.9, online: true, nextAvail: "Hôm nay · 14:30",
    experience: 12, patientsCount: 3200,
    bio: "Bác sĩ chuyên khoa I với hơn 12 năm kinh nghiệm điều trị nội khoa tổng quát. Đặc biệt quan tâm đến quản lý bệnh mạn tính và chăm sóc sức khoẻ toàn diện cho gia đình.",
    education: "Đại học Y Dược TP.HCM · CKI Nội khoa",
    languages: ["Tiếng Việt", "English"],
    tags: ["Nội khoa", "Huyết áp", "Tiểu đường", "Sức khoẻ gia đình"],
  },
  {
    id: "D02", name: "ThS.BS. Trần Thị Lan", title: "ThS.BS", specialty: "Tim mạch",
    hospital: "Phòng khám FamilyCare Q.3", rating: 4.8, online: false, nextAvail: "Ngày mai · 09:00",
    experience: 9, patientsCount: 2150,
    bio: "Thạc sĩ Bác sĩ chuyên ngành Tim mạch. Có kinh nghiệm sâu về chẩn đoán và điều trị các bệnh lý tim mạch, điện tâm đồ, và siêu âm tim.",
    education: "Đại học Y Hà Nội · ThS. Tim mạch",
    languages: ["Tiếng Việt"],
    tags: ["Tim mạch", "Điện tâm đồ", "Siêu âm tim", "Rối loạn nhịp"],
  },
  {
    id: "D03", name: "BS.CKII. Lê Văn Hùng", title: "BS.CKII", specialty: "Tiêu hoá",
    hospital: "Phòng khám FamilyCare Q.7", rating: 4.7, online: false, nextAvail: "Thứ 5 · 10:00",
    experience: 15, patientsCount: 4100,
    bio: "Bác sĩ chuyên khoa II với hơn 15 năm kinh nghiệm tiêu hoá. Thành thạo nội soi dạ dày - đại tràng, chẩn đoán và điều trị các bệnh lý đường tiêu hoá phức tạp.",
    education: "Đại học Y Dược TP.HCM · CKII Tiêu hoá",
    languages: ["Tiếng Việt", "English"],
    tags: ["Tiêu hoá", "Nội soi", "Dạ dày", "Đại tràng", "Gan mật"],
  },
  {
    id: "D04", name: "BS. Phạm Thị Bích Ngọc", title: "BS", specialty: "Nhi khoa",
    hospital: "Phòng khám FamilyCare Q.Bình Thạnh", rating: 4.9, online: true, nextAvail: "Hôm nay · 16:00",
    experience: 7, patientsCount: 1850,
    bio: "Bác sĩ nhi khoa tận tâm với 7 năm kinh nghiệm. Chuyên điều trị các bệnh lý hô hấp, tiêu hoá và tư vấn dinh dưỡng cho trẻ em từ sơ sinh đến 15 tuổi.",
    education: "Đại học Y Dược TP.HCM · Nhi khoa",
    languages: ["Tiếng Việt"],
    tags: ["Nhi khoa", "Hô hấp trẻ em", "Dinh dưỡng", "Sơ sinh"],
  },
];

const seedMessages: Record<string, ChatMsg[]> = {
  D01: [
    { id: "1", from: "doctor", text: "Chào anh Việt Anh, dạo này sức khoẻ anh thế nào rồi ạ?", time: "Hôm qua · 09:00", ts: -1440, status: "read" },
    { id: "2", from: "patient", text: "Dạ thưa bác sĩ, em vẫn còn bị đau đầu nhẹ mỗi buổi sáng ạ.", time: "Hôm qua · 09:15", ts: -1425 },
    { id: "3", from: "doctor", text: "Anh đã uống đủ liều thuốc huyết áp chưa? Nhớ uống vào buổi sáng sau ăn nhé.", time: "Hôm qua · 09:20", ts: -1420, status: "read" },
    { id: "4", from: "patient", text: "Dạ em uống đủ rồi ạ. Hôm nay đo được 128/82.", time: "08:45", ts: -15 },
    { id: "5", from: "doctor", text: "Tốt lắm! Chỉ số ổn định rồi đấy anh. Tiếp tục theo dõi và ghi lại mỗi ngày nhé.", time: "09:02", ts: -3, status: "read" },
  ],
  D02: [
    { id: "1", from: "doctor", text: "Anh Việt Anh, kết quả điện tâm đồ của anh đã có. Chỉ số bình thường, không đáng lo ngại ạ.", time: "2 ngày trước · 15:00", ts: -2880, status: "read" },
    { id: "2", from: "patient", text: "Cảm ơn bác sĩ rất nhiều ạ! Em yên tâm hơn rồi.", time: "2 ngày trước · 15:30", ts: -2850 },
    { id: "3", from: "doctor", text: "Nếu còn cảm giác hồi hộp, khó thở thì nhớ báo em ngay nhé anh.", time: "2 ngày trước · 15:32", ts: -2848, status: "read" },
  ],
  D03: [
    { id: "1", from: "patient", text: "Thưa bác sĩ, em bị đau vùng thượng vị sau ăn khoảng 30 phút, đã 3 hôm nay rồi ạ.", time: "Hôm qua · 20:00", ts: -1000 },
    { id: "2", from: "doctor", text: "Anh dùng thuốc tôi kê hết chưa? Triệu chứng có giảm không?", time: "Hôm qua · 20:45", ts: -975, status: "read" },
    { id: "3", from: "patient", text: "Dạ uống rồi nhưng vẫn còn đau ạ.", time: "Hôm qua · 21:00", ts: -960 },
  ],
  D04: [
    { id: "1", from: "doctor", text: "Anh Việt Anh, bé nhà anh hôm nay sốt hạ chưa ạ?", time: "06:30", ts: -225, status: "read" },
  ],
};

const initials = (name: string) =>
  name.replace(/^(BS|ThS|CKII?|\.)+\s*/i, "")
      .split(" ")
      .slice(-2)
      .map((s) => s[0])
      .join("")
      .toUpperCase();

const quickReplies = [
  "Dạ, em cảm ơn bác sĩ ạ!",
  "Em vẫn còn triệu chứng bác sĩ ơi.",
  "Cho em hỏi đơn thuốc tiếp theo ạ?",
  "Em muốn đặt lịch tái khám ạ.",
];

// Auto-replies từ bác sĩ khi bệnh nhân chọn câu hỏi nhanh
const doctorAutoReplies: Record<string, string> = {
  "Dạ, em cảm ơn bác sĩ ạ!": "Không có gì anh ạ! Nếu có bất kỳ triệu chứng nào bất thường, anh nhớ báo em ngay nhé.",
  "Em vẫn còn triệu chứng bác sĩ ơi.": "Anh mô tả rõ hơn cho em được không? Triệu chứng như thế nào, khi nào xuất hiện và mức độ ra sao ạ?",
  "Cho em hỏi đơn thuốc tiếp theo ạ?": "Dạ được ạ! Hiện tại tình trạng của anh đã cải thiện chưa? Em sẽ điều chỉnh đơn thuốc phù hợp cho anh.",
  "Em muốn đặt lịch tái khám ạ.": "Dạ được ạ! Anh có thể đặt lịch trực tiếp trên app hoặc em sẽ hỗ trợ anh đặt lịch luôn. Anh muốn tái khám khi nào ạ?",
};

function groupByDay(msgs: ChatMsg[]) {
  const groups: { label: string; items: ChatMsg[] }[] = [];
  msgs.forEach((m) => {
    const label = m.time.includes("·") ? m.time.split(" · ")[0] : "Hôm nay";
    const last = groups[groups.length - 1];
    if (last?.label === label) last.items.push(m);
    else groups.push({ label, items: [m] });
  });
  return groups;
}

/* ─── Main component ─── */
export function PatientMessages({ go }: { go?: (k: string) => void }) {
  const [conversations, setConversations] = useState<Conversation[]>(() =>
    doctors.map((d, i) => ({
      doctorId: d.id,
      unread: d.id === "D01" ? 0 : d.id === "D03" ? 1 : 0,
      lastTs: seedMessages[d.id]?.at(-1)?.ts ?? -9999,
      messages: seedMessages[d.id] ?? [],
    }))
  );
  const [activeDoctorId, setActiveDoctorId] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [text, setText] = useState("");
  const [showInfo, setShowInfo] = useState(false);
  const [mobileShowList, setMobileShowList] = useState(true);
  const scrollRef = useRef<HTMLDivElement>(null);

  const doctorMap = useMemo(() => Object.fromEntries(doctors.map((d) => [d.id, d])), []);

  const filtered = useMemo(() => {
    let arr = conversations;
    if (query.trim()) {
      const q = query.toLowerCase();
      arr = arr.filter((c) => {
        const d = doctorMap[c.doctorId];
        const last = c.messages.at(-1)?.text ?? "";
        return [d?.name, d?.specialty, last].some((s) => s?.toLowerCase().includes(q));
      });
    }
    return [...arr].sort((a, b) => b.lastTs - a.lastTs);
  }, [conversations, query, doctorMap]);

  const activeConv = conversations.find((c) => c.doctorId === activeDoctorId) ?? null;
  const activeDoctor = activeDoctorId ? doctorMap[activeDoctorId] : null;

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [activeDoctorId, activeConv?.messages.length]);

  useEffect(() => {
    if (!activeDoctorId) return;
    setConversations((prev) =>
      prev.map((c) => (c.doctorId === activeDoctorId && c.unread ? { ...c, unread: 0 } : c))
    );
  }, [activeDoctorId]);

  const send = (messageText?: string) => {
    const finalText = messageText ?? text.trim();
    if (!finalText || !activeConv) return;
    const now = new Date();
    const time = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
    const msg: ChatMsg = {
      id: crypto.randomUUID(),
      from: "patient",
      text: finalText,
      time,
      ts: 0,
      status: "sent",
    };

    setConversations((prev) =>
      prev.map((c) =>
        c.doctorId === activeDoctorId ? { ...c, messages: [...c.messages, msg], lastTs: 0 } : c
      )
    );
    setText("");

    // Auto-reply từ bác sĩ nếu có trong dictionary
    const autoReply = doctorAutoReplies[finalText];
    if (autoReply) {
      setTimeout(() => {
        const replyTime = new Date(now.getTime() + 2000); // 2 giây sau
        const replyTimeStr = `${String(replyTime.getHours()).padStart(2, "0")}:${String(replyTime.getMinutes()).padStart(2, "0")}`;
        const doctorMsg: ChatMsg = {
          id: crypto.randomUUID(),
          from: "doctor",
          text: autoReply,
          time: replyTimeStr,
          ts: 0,
          status: "read",
        };
        setConversations((prev) =>
          prev.map((c) =>
            c.doctorId === activeDoctorId ? { ...c, messages: [...c.messages, doctorMsg], lastTs: 0 } : c
          )
        );
      }, 2000);
    }
  };

  const totalUnread = conversations.reduce((n, c) => n + c.unread, 0);

  return (
    <div className="flex flex-col gap-3 overflow-hidden" style={{ height: "calc(100vh - 32px)" }}>
      {/* Header */}
      <div className="flex items-end justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-slate-900" style={{ fontSize: "28px", fontWeight: 700 }}>
            Nhắn tin với bác sĩ
          </h2>
          <p className="text-slate-500 mt-1">
            {doctors.length} bác sĩ · {" "}
            <span className="text-sky-600">{totalUnread}</span> tin chưa đọc
          </p>
        </div>
      </div>

      {/* Chat shell */}
      <div
        className={`flex-1 min-h-0 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden grid grid-cols-1 ${
          showInfo ? "lg:grid-cols-[300px_minmax(0,1fr)_280px]" : "lg:grid-cols-[300px_minmax(0,1fr)]"
        }`}
      >
        {/* ── LEFT: Doctor list ── */}
        <aside className={`border-r border-slate-100 flex flex-col min-h-0 ${mobileShowList ? "" : "hidden"} lg:flex`}>
          <div className="px-4 py-3 border-b border-slate-100">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Tìm bác sĩ, chuyên khoa..."
                className="w-full pl-9 pr-3 h-10 rounded-xl border border-slate-200 text-sm focus:border-sky-400 focus:outline-none focus:ring-2 focus:ring-sky-100"
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto scrollbar-soft">
            {filtered.length === 0 && (
              <div className="px-4 py-12 text-center text-sm text-slate-400">
                <MessageSquare className="w-5 h-5 mx-auto mb-2 text-slate-300" />
                Không tìm thấy bác sĩ
              </div>
            )}
            <ul>
              {filtered.map((c) => {
                const d = doctorMap[c.doctorId];
                if (!d) return null;
                const last = c.messages.at(-1);
                const isActive = c.doctorId === activeDoctorId;
                return (
                  <li key={c.doctorId}>
                    <div className={`px-3 py-3 flex items-start gap-3 border-b border-slate-50 transition-colors ${
                      isActive ? "bg-sky-50/70" : "hover:bg-slate-50"
                    }`}>
                      {/* Avatar — click to open info panel */}
                      <button
                        title="Xem thông tin bác sĩ"
                        onClick={() => {
                          setActiveDoctorId(c.doctorId);
                          setMobileShowList(false);
                          setShowInfo(true);
                        }}
                        className="relative shrink-0 group"
                      >
                        <div
                          className={`w-11 h-11 rounded-full bg-gradient-to-br from-violet-400 to-sky-400 text-white flex items-center justify-center text-xs transition-all ${
                            isActive ? "ring-2 ring-sky-300" : ""
                          } group-hover:ring-2 group-hover:ring-violet-300 group-hover:scale-105`}
                          style={{ fontWeight: 600 }}
                        >
                          {initials(d.name)}
                        </div>
                        {d.online && (
                          <span className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-emerald-500 border-2 border-white" />
                        )}
                      </button>

                      {/* Row content — click to open conversation */}
                      <button
                        onClick={() => { setActiveDoctorId(c.doctorId); setMobileShowList(false); }}
                        className="flex-1 min-w-0 text-left"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm text-slate-900 truncate" style={{ fontWeight: c.unread ? 600 : 500 }}>
                            {d.name}
                          </span>
                          <span className={`text-[11px] shrink-0 ${c.unread ? "text-sky-600" : "text-slate-400"}`} style={{ fontWeight: c.unread ? 600 : 400 }}>
                            {last?.time.split(" · ").pop()}
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-400 mt-0.5 truncate">{d.specialty}</div>
                        <div className="flex items-center justify-between gap-2 mt-0.5">
                          <div className={`text-xs truncate ${c.unread ? "text-slate-700" : "text-slate-500"}`}>
                            {last ? (last.from === "patient" ? "Bạn: " : "") + last.text : "Bắt đầu nhắn tin"}
                          </div>
                          {c.unread > 0 && (
                            <span className="shrink-0 min-w-[18px] h-[18px] px-1 rounded-full bg-sky-600 text-white text-[10px] flex items-center justify-center" style={{ fontWeight: 700 }}>
                              {c.unread}
                            </span>
                          )}
                        </div>
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        </aside>

        {/* ── CENTER: Chat ── */}
        <section className={`flex flex-col min-h-0 ${mobileShowList ? "hidden" : ""} lg:flex`}>
          {!activeConv || !activeDoctor ? (
            <EmptyChat />
          ) : (
            <>
              {/* Chat header */}
              <header className="border-b border-slate-100 px-4 py-3 flex items-center gap-3">
                <button
                  onClick={() => setMobileShowList(true)}
                  className="lg:hidden w-9 h-9 rounded-lg hover:bg-slate-100 text-slate-600 flex items-center justify-center"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setShowInfo((v) => !v)}
                  title="Xem thông tin bác sĩ"
                  className="relative group shrink-0"
                >
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-violet-400 to-sky-400 text-white flex items-center justify-center text-xs transition-all group-hover:ring-2 group-hover:ring-violet-300 group-hover:scale-105" style={{ fontWeight: 600 }}>
                    {initials(activeDoctor.name)}
                  </div>
                  {activeDoctor.online && (
                    <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-500 border-2 border-white" />
                  )}
                </button>
                <div className="flex-1 min-w-0">
                  <div className="text-slate-900 truncate" style={{ fontWeight: 600 }}>{activeDoctor.name}</div>
                  <div className="text-xs text-slate-500 flex items-center gap-2">
                    <span>{activeDoctor.specialty} · {activeDoctor.hospital}</span>
                    {activeDoctor.online
                      ? <span className="text-emerald-600 flex items-center gap-1"><span className="w-1.5 h-1.5 bg-emerald-500 rounded-full" /> Đang online</span>
                      : <span className="text-slate-400">Ngoại tuyến</span>
                    }
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <IconBtn title="Gọi điện"><Phone className="w-4 h-4" /></IconBtn>
                  <IconBtn title="Gọi video"><Video className="w-4 h-4" /></IconBtn>
                </div>
              </header>

              {/* Thread */}
              <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-4 space-y-3 bg-slate-50/40">
                {groupByDay(activeConv.messages).map((g) => (
                  <div key={g.label} className="space-y-3">
                    <div className="flex justify-center">
                      <span className="px-2.5 py-0.5 rounded-full bg-white border border-slate-200 text-[11px] text-slate-500">
                        {g.label}
                      </span>
                    </div>
                    {g.items.map((m) => (
                      <Bubble key={m.id} m={m} doctorName={activeDoctor.name} onAvatarClick={() => setShowInfo(true)} />
                    ))}
                  </div>
                ))}
              </div>

              {/* Quick replies */}
              <div className="px-3 py-2 border-t border-slate-100 flex gap-2 overflow-x-auto scrollbar-soft">
                {quickReplies.map((q) => (
                  <button
                    key={q}
                    onClick={() => send(q)}
                    className="shrink-0 px-2.5 h-7 rounded-full border border-slate-200 hover:bg-sky-50 hover:border-sky-300 hover:text-sky-700 text-slate-600 text-xs whitespace-nowrap transition-colors"
                    style={{ fontWeight: 500 }}
                  >
                    {q}
                  </button>
                ))}
              </div>

              {/* Composer */}
              <div className="p-3 border-t border-slate-100 flex items-end gap-2">
                <textarea
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } }}
                  rows={1}
                  placeholder={`Nhắn cho ${activeDoctor.name.split(" ").slice(-2).join(" ")}... (Enter để gửi)`}
                  className="flex-1 px-3 py-2 rounded-xl border border-slate-200 text-sm focus:border-sky-400 focus:outline-none focus:ring-2 focus:ring-sky-100 resize-none max-h-32"
                />
                <button
                  onClick={send}
                  disabled={!text.trim()}
                  className="w-10 h-10 rounded-xl bg-sky-600 hover:bg-sky-700 disabled:bg-slate-200 disabled:text-slate-400 text-white flex items-center justify-center shrink-0 transition-colors"
                  aria-label="Gửi"
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>
            </>
          )}
        </section>

        {/* ── RIGHT: Doctor info panel ── */}
        {showInfo && (
          <aside className="hidden lg:flex flex-col border-l border-slate-100 min-h-0 bg-white">
            {/* Panel header */}
            <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between shrink-0">
              <div className="text-xs uppercase tracking-wider text-slate-500" style={{ fontWeight: 600 }}>
                Thông tin bác sĩ
              </div>
              <button
                onClick={() => setShowInfo(false)}
                className="w-7 h-7 rounded-lg hover:bg-slate-100 text-slate-400 flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {!activeDoctor ? (
              <div className="flex-1 flex flex-col items-center justify-center text-center px-6 gap-3">
                <div className="w-12 h-12 rounded-xl bg-slate-50 text-slate-300 flex items-center justify-center">
                  <Stethoscope className="w-6 h-6" />
                </div>
                <p className="text-sm text-slate-400">Chọn một cuộc trò chuyện để xem thông tin bác sĩ</p>
              </div>
            ) : (
              <>
                <div className="flex-1 overflow-y-auto min-h-0">
                  {/* ── Profile header with gradient bg ── */}
                  <div className="relative px-4 pt-5 pb-4 bg-gradient-to-b from-violet-50 to-sky-50/30 border-b border-slate-100">
                    {/* Online badge */}
                    <div className="absolute top-3 right-3">
                      <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] ${
                        activeDoctor.online
                          ? "bg-emerald-100 text-emerald-700 border border-emerald-200"
                          : "bg-slate-100 text-slate-500 border border-slate-200"
                      }`} style={{ fontWeight: 600 }}>
                        <span className={`w-1.5 h-1.5 rounded-full ${activeDoctor.online ? "bg-emerald-500" : "bg-slate-400"}`} />
                        {activeDoctor.online ? "Online" : "Offline"}
                      </span>
                    </div>

                    {/* Avatar */}
                    <div className="flex flex-col items-center text-center">
                      <div className="relative">
                        <div
                          className="w-16 h-16 rounded-full bg-gradient-to-br from-violet-500 to-sky-500 text-white flex items-center justify-center shadow-md"
                          style={{ fontWeight: 700, fontSize: "20px" }}
                        >
                          {initials(activeDoctor.name)}
                        </div>
                        <div className="absolute -bottom-0.5 -right-0.5 w-6 h-6 rounded-full bg-white flex items-center justify-center shadow-sm border border-slate-100">
                          <ShieldCheck className="w-3.5 h-3.5 text-violet-500" />
                        </div>
                      </div>

                      <div className="mt-2.5 text-slate-900" style={{ fontWeight: 700 }}>{activeDoctor.name}</div>
                      <div className="text-xs text-violet-600 mt-0.5" style={{ fontWeight: 500 }}>
                        {activeDoctor.title} · {activeDoctor.specialty}
                      </div>

                      {/* Stars */}
                      <div className="flex items-center gap-1 mt-2">
                        {[1,2,3,4,5].map((s) => (
                          <Star
                            key={s}
                            className={`w-3 h-3 ${s <= Math.round(activeDoctor.rating) ? "text-amber-400 fill-amber-400" : "text-slate-200 fill-slate-200"}`}
                          />
                        ))}
                        <span className="text-xs text-amber-600 ml-0.5" style={{ fontWeight: 700 }}>{activeDoctor.rating}</span>
                      </div>
                    </div>

                    {/* Stats row */}
                    <div className="grid grid-cols-3 gap-2 mt-4">
                      <div className="rounded-xl bg-white border border-slate-100 p-2.5 text-center shadow-sm">
                        <div className="text-sky-700" style={{ fontWeight: 700, fontSize: "16px" }}>{activeDoctor.experience}+</div>
                        <div className="text-[9px] text-slate-500 mt-0.5 leading-tight" style={{ fontWeight: 500 }}>Năm KN</div>
                      </div>
                      <div className="rounded-xl bg-white border border-slate-100 p-2.5 text-center shadow-sm">
                        <div className="text-violet-700" style={{ fontWeight: 700, fontSize: "16px" }}>
                          {activeDoctor.patientsCount >= 1000 ? `${(activeDoctor.patientsCount / 1000).toFixed(1)}K` : activeDoctor.patientsCount}
                        </div>
                        <div className="text-[9px] text-slate-500 mt-0.5 leading-tight" style={{ fontWeight: 500 }}>Bệnh nhân</div>
                      </div>
                      <div className="rounded-xl bg-white border border-slate-100 p-2.5 text-center shadow-sm">
                        <div className="text-emerald-700" style={{ fontWeight: 700, fontSize: "16px" }}>
                          {activeConv?.messages.filter((m) => m.from === "doctor").length ?? 0}
                        </div>
                        <div className="text-[9px] text-slate-500 mt-0.5 leading-tight" style={{ fontWeight: 500 }}>Tin nhắn</div>
                      </div>
                    </div>
                  </div>

                  {/* ── Detail sections ── */}
                  <div className="p-4 space-y-3">
                    {/* Bio */}
                    <div className="rounded-xl border border-slate-100 bg-slate-50/50 p-3">
                      <div className="flex items-center gap-1.5 mb-2">
                        <Activity className="w-3.5 h-3.5 text-sky-500" />
                        <span className="text-[11px] uppercase tracking-wider text-slate-500" style={{ fontWeight: 600 }}>Giới thiệu</span>
                      </div>
                      <p className="text-xs text-slate-600 leading-relaxed">{activeDoctor.bio}</p>
                    </div>

                    {/* Specialty tags */}
                    <div className="rounded-xl border border-slate-100 bg-slate-50/50 p-3">
                      <div className="flex items-center gap-1.5 mb-2">
                        <Stethoscope className="w-3.5 h-3.5 text-violet-500" />
                        <span className="text-[11px] uppercase tracking-wider text-slate-500" style={{ fontWeight: 600 }}>Chuyên môn</span>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {activeDoctor.tags.map((tag) => (
                          <span
                            key={tag}
                            className="px-2 py-0.5 rounded-lg bg-violet-50 border border-violet-100 text-violet-700 text-[11px]"
                            style={{ fontWeight: 500 }}
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Education */}
                    <div className="rounded-xl border border-slate-100 bg-slate-50/50 p-3">
                      <div className="flex items-center gap-1.5 mb-2">
                        <GraduationCap className="w-3.5 h-3.5 text-emerald-500" />
                        <span className="text-[11px] uppercase tracking-wider text-slate-500" style={{ fontWeight: 600 }}>Học vấn</span>
                      </div>
                      <p className="text-xs text-slate-600">{activeDoctor.education}</p>
                    </div>

                    {/* Hospital & schedule */}
                    <div className="rounded-xl border border-slate-100 bg-slate-50/50 p-3 space-y-2">
                      <div className="flex items-center gap-1.5 mb-1">
                        <MapPin className="w-3.5 h-3.5 text-amber-500" />
                        <span className="text-[11px] uppercase tracking-wider text-slate-500" style={{ fontWeight: 600 }}>Nơi làm việc</span>
                      </div>
                      <p className="text-xs text-slate-700" style={{ fontWeight: 500 }}>{activeDoctor.hospital}</p>

                      <div className="flex items-center gap-2 pt-1 border-t border-slate-100">
                        <Clock className="w-3.5 h-3.5 text-sky-500 shrink-0" />
                        <div>
                          <div className="text-[10px] text-slate-400" style={{ fontWeight: 500 }}>Lịch khám tiếp</div>
                          <div className="text-xs text-sky-700 mt-0.5" style={{ fontWeight: 600 }}>{activeDoctor.nextAvail}</div>
                        </div>
                      </div>
                    </div>

                    {/* Languages */}
                    <div className="rounded-xl border border-slate-100 bg-slate-50/50 p-3">
                      <div className="flex items-center gap-1.5 mb-2">
                        <Languages className="w-3.5 h-3.5 text-sky-500" />
                        <span className="text-[11px] uppercase tracking-wider text-slate-500" style={{ fontWeight: 600 }}>Ngôn ngữ</span>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {activeDoctor.languages.map((lang) => (
                          <span
                            key={lang}
                            className="px-2 py-0.5 rounded-lg bg-sky-50 border border-sky-100 text-sky-700 text-[11px]"
                            style={{ fontWeight: 500 }}
                          >
                            {lang}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Awards badge */}
                    <div className="rounded-xl border border-amber-100 bg-amber-50/60 p-3 flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-amber-100 text-amber-600 flex items-center justify-center shrink-0">
                        <Award className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="text-xs text-amber-700" style={{ fontWeight: 600 }}>Bác sĩ được tin tưởng</div>
                        <div className="text-[10px] text-amber-600/80 mt-0.5">Xác minh bởi FamilyCare</div>
                      </div>
                    </div>
                  </div>
                </div>

              </>
            )}
          </aside>
        )}
      </div>
    </div>
  );
}

/* ─── Sub-components ─── */
function IconBtn({ children, title, onClick }: { children: React.ReactNode; title?: string; onClick?: () => void }) {
  return (
    <button
      onClick={onClick}
      title={title}
      aria-label={title}
      className="w-9 h-9 rounded-lg hover:bg-slate-100 text-slate-600 flex items-center justify-center transition-colors"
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

function Bubble({ m, doctorName, onAvatarClick }: { m: ChatMsg; doctorName: string; onAvatarClick?: () => void }) {
  const mine = m.from === "patient";
  return (
    <div className={`flex items-end gap-2 ${mine ? "justify-end" : "justify-start"}`}>
      {/* Doctor avatar */}
      {!mine && (
        <button
          onClick={onAvatarClick}
          title="Xem thông tin bác sĩ"
          className="w-7 h-7 rounded-full bg-gradient-to-br from-violet-400 to-sky-400 text-white flex items-center justify-center text-[9px] shrink-0 mb-1 hover:ring-2 hover:ring-violet-300 hover:scale-110 transition-all"
          style={{ fontWeight: 700 }}
        >
          {initials(doctorName)}
        </button>
      )}
      <div className={`max-w-[75%] flex flex-col ${mine ? "items-end" : "items-start"}`}>
        <div
          className={`px-3 py-2 rounded-2xl text-sm whitespace-pre-wrap break-words ${
            mine
              ? "bg-sky-600 text-white rounded-br-sm shadow-sm"
              : "bg-white border border-slate-200 text-slate-800 rounded-bl-sm shadow-sm"
          }`}
        >
          {m.text}
        </div>
        <div className="text-[10px] text-slate-400 mt-1 px-1 flex items-center gap-1">
          <span>{m.time.split(" · ").pop()}</span>
          {mine && (
            <>
              <span>·</span>
              {m.status === "read"
                ? <CheckCheck className="w-3 h-3 text-emerald-500" />
                : <Check className="w-3 h-3" />
              }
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
      <div className="w-16 h-16 rounded-2xl bg-sky-50 text-sky-500 flex items-center justify-center mb-3">
        <MessageSquare className="w-7 h-7" />
      </div>
      <div className="text-slate-900 mb-1" style={{ fontWeight: 600 }}>Chọn bác sĩ để nhắn tin</div>
      <p className="text-sm text-slate-400 max-w-xs">Bạn có thể hỏi bác sĩ về đơn thuốc, kết quả xét nghiệm hoặc đặt lịch tái khám.</p>
    </div>
  );
}
