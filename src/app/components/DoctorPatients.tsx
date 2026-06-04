import { useMemo, useState } from "react";
import {
  Search, FileText, CalendarPlus, MessageSquare, Sparkles, AlertTriangle,
  Home, Filter, Users, ChevronLeft, ChevronRight, Activity, Pill,
  X, Check, Send, Phone, Mail, Clock, CalendarDays,
} from "lucide-react";

type AIStatus =
  | { kind: "summary";  label: string }
  | { kind: "warning";  label: string }
  | { kind: "stable" };

export type Patient = {
  name: string;
  age: number;
  gender: "Nam" | "Nữ";
  mrn: string;
  last: string;
  note: string;
  family?: { id: string; label: string };
  chronic?: string[];
  ai: AIStatus;
};

export const patients: Patient[] = [
  { name: "Trần Thị Hoa",   age: 34, gender: "Nữ",  mrn: "BA-2026-0142", last: "05/05/2026", note: "Viêm họng cấp", family: { id: "F-TRAN-01", label: "Gia đình họ Trần" },
    ai: { kind: "summary", label: "Có tóm tắt mới" } },
  { name: "Lê Quốc Bảo",    age: 41, gender: "Nam", mrn: "BA-2026-0143", last: "05/05/2026", note: "Đau đầu mạn tính, mất ngủ kéo dài, cần theo dõi thần kinh", family: { id: "F-LE-02", label: "Gia đình họ Lê" }, chronic: ["Đau đầu mạn"],
    ai: { kind: "summary", label: "Có tóm tắt mới" } },
  { name: "Phạm Minh Tú",   age: 28, gender: "Nam", mrn: "BA-2026-0144", last: "05/05/2026", note: "Viêm dạ dày",
    ai: { kind: "warning", label: "Đau bụng dữ dội" } },
  { name: "Nguyễn Văn An",  age: 52, gender: "Nam", mrn: "BA-2026-0145", last: "05/05/2026", note: "Dị ứng da", chronic: ["Dị ứng"],
    ai: { kind: "summary", label: "Có tóm tắt mới" } },
  { name: "Đỗ Thu Hằng",    age: 60, gender: "Nữ",  mrn: "BA-2026-0141", last: "05/05/2026", note: "Tăng huyết áp", family: { id: "F-DO-03", label: "Gia đình họ Đỗ" }, chronic: ["Tăng huyết áp"],
    ai: { kind: "stable" } },
  { name: "Vũ Hoàng Long",  age: 36, gender: "Nam", mrn: "BA-2026-0140", last: "05/05/2026", note: "Khám định kỳ",
    ai: { kind: "stable" } },
  { name: "Mai Khánh Linh", age: 24, gender: "Nữ",  mrn: "BA-2026-0139", last: "02/05/2026", note: "Tư vấn dinh dưỡng",
    ai: { kind: "stable" } },
  { name: "Hoàng Anh Đức",  age: 58, gender: "Nam", mrn: "BA-2026-0138", last: "01/05/2026", note: "Tiểu đường type 2", chronic: ["Tiểu đường type 2"],
    ai: { kind: "warning", label: "Đường huyết cao" } },
  { name: "Bùi Thanh Mai",  age: 36, gender: "Nữ",  mrn: "BA-2026-0146", last: "05/05/2026", note: "Khám tổng quát (đã hủy)",
    ai: { kind: "stable" } },
  { name: "Lê Quốc Anh",    age: 12, gender: "Nam", mrn: "BA-2026-0150", last: "28/04/2026", note: "Viêm phế quản", family: { id: "F-LE-02", label: "Gia đình họ Lê" },
    ai: { kind: "summary", label: "Có tóm tắt mới" } },
  { name: "Lê Thị Mai",     age: 39, gender: "Nữ",  mrn: "BA-2026-0151", last: "20/04/2026", note: "Khám sức khỏe định kỳ", family: { id: "F-LE-02", label: "Gia đình họ Lê" },
    ai: { kind: "stable" } },
  { name: "Đỗ Quang Vinh",  age: 64, gender: "Nam", mrn: "BA-2026-0152", last: "18/04/2026", note: "Tái khám tim mạch", family: { id: "F-DO-03", label: "Gia đình họ Đỗ" }, chronic: ["Bệnh mạch vành"],
    ai: { kind: "warning", label: "Đau ngực tái phát" } },
];

type FilterKey = "all" | "chronic" | "ai";
const PAGE_SIZE = 8;

export function DoctorPatients({ go }: { go?: (k: string) => void }) {
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<FilterKey>("all");
  const [page, setPage] = useState(1);
  const [viewing, setViewing] = useState<Patient | null>(null);
  const [booking, setBooking] = useState<Patient | null>(null);
  const [messaging, setMessaging] = useState<Patient | null>(null);
  const [toast, setToast] = useState<string>("");

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast((t) => (t === msg ? "" : t)), 2400);
  };

  const filtered = useMemo(() => {
    let arr = patients.filter((p) =>
      [p.name, p.mrn, p.note].some((s) => s.toLowerCase().includes(q.toLowerCase()))
    );
    if (filter === "chronic") arr = arr.filter((p) => p.chronic?.length);
    if (filter === "ai")      arr = arr.filter((p) => p.ai.kind === "summary" || p.ai.kind === "warning");
    return arr;
  }, [q, filter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageStart = (safePage - 1) * PAGE_SIZE;
  const paged = filtered.slice(pageStart, pageStart + PAGE_SIZE);

  const counts = {
    all: patients.length,
    chronic: patients.filter((p) => p.chronic?.length).length,
    ai: patients.filter((p) => p.ai.kind !== "stable").length,
    family: new Set(patients.filter((p) => p.family).map((p) => p.family!.id)).size,
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-end justify-between flex-wrap gap-4">
        <div>
          <h2 className="text-slate-900" style={{ fontSize: "28px", fontWeight: 700 }}>
            Danh sách bệnh nhân
          </h2>
          <p className="text-slate-500 mt-1">
            {patients.length} bệnh nhân đang theo dõi · {counts.family} gia đình
          </p>
        </div>
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            value={q}
            onChange={(e) => { setQ(e.target.value); setPage(1); }}
            placeholder="Tìm theo tên, mã BA, chẩn đoán..."
            className="pl-9 pr-3 h-10 rounded-xl border border-slate-200 text-sm w-80 focus:border-sky-400 focus:outline-none focus:ring-2 focus:ring-sky-100"
          />
        </div>
      </div>

      {/* Filter pills */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm px-4 py-3 flex items-center gap-2 flex-wrap">
        <Filter className="w-4 h-4 text-slate-400" />
        <span className="text-xs text-slate-500 mr-1" style={{ fontWeight: 500 }}>Lọc:</span>
        <FilterPill active={filter === "all"}     onClick={() => { setFilter("all"); setPage(1); }} label="Tất cả" count={counts.all} />
        <FilterPill active={filter === "chronic"} onClick={() => { setFilter("chronic"); setPage(1); }} label="Bệnh mạn tính" count={counts.chronic} icon={<Pill className="w-3 h-3" />} />
        <FilterPill active={filter === "ai"}      onClick={() => { setFilter("ai"); setPage(1); }} label="Có cập nhật AI" count={counts.ai} icon={<Sparkles className="w-3 h-3" />} tone="violet" />
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-50">
            <tr className="text-left text-slate-500 text-xs uppercase tracking-wider">
              <th className="px-6 py-3" style={{ fontWeight: 600 }}>Bệnh nhân</th>
              <th className="px-3 py-3" style={{ fontWeight: 600 }}>Mã BA</th>
              <th className="px-3 py-3" style={{ fontWeight: 600 }}>Trạng thái AI</th>
              <th className="px-3 py-3" style={{ fontWeight: 600 }}>Khám gần nhất</th>
              <th className="px-3 py-3" style={{ fontWeight: 600 }}>Chẩn đoán gần nhất</th>
              <th className="px-6 py-3" />
            </tr>
          </thead>
          <tbody>
            {paged.map((p) => <PatientRow key={p.mrn} p={p} onView={setViewing} onBook={setBooking} onMessage={setMessaging} />)}

            {filtered.length === 0 && (
              <tr>
                <td colSpan={6} className="px-6 py-12 text-center text-slate-500 text-sm">
                  Không tìm thấy bệnh nhân phù hợp với bộ lọc hiện tại
                </td>
              </tr>
            )}
          </tbody>
        </table>

        {/* Pagination */}
        {filtered.length > 0 && (
          <div className="border-t border-slate-100 px-6 py-3 flex items-center justify-between text-xs text-slate-500 flex-wrap gap-2">
            <div>
              Hiển thị <span className="text-slate-700" style={{ fontWeight: 500 }}>{pageStart + 1}–{Math.min(pageStart + PAGE_SIZE, filtered.length)}</span>{" "}
              trên tổng số <span className="text-slate-700" style={{ fontWeight: 500 }}>{filtered.length}</span> bệnh nhân
            </div>
            <div className="flex items-center gap-1">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={safePage === 1}
                className="w-8 h-8 rounded-lg border border-slate-200 hover:bg-slate-50 disabled:opacity-40 flex items-center justify-center text-slate-600"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
                <button
                  key={n}
                  onClick={() => setPage(n)}
                  className={`w-8 h-8 rounded-lg text-sm transition-colors ${
                    n === safePage
                      ? "bg-sky-600 text-white"
                      : "text-slate-600 hover:bg-slate-50 border border-slate-200"
                  }`}
                  style={{ fontWeight: n === safePage ? 600 : 500 }}
                >
                  {n}
                </button>
              ))}
              <button
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={safePage === totalPages}
                className="w-8 h-8 rounded-lg border border-slate-200 hover:bg-slate-50 disabled:opacity-40 flex items-center justify-center text-slate-600"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {viewing && (
        <PatientQuickView
          p={viewing}
          onClose={() => setViewing(null)}
          onBook={() => { setBooking(viewing); setViewing(null); }}
          onMessage={() => { setMessaging(viewing); setViewing(null); }}
        />
      )}
      {booking && (
        <BookingModal
          p={booking}
          onClose={() => setBooking(null)}
          onConfirm={(date, slot) => { showToast(`Đã đặt lịch cho ${booking.name} · ${date} ${slot}`); setBooking(null); }}
        />
      )}
      {messaging && (
        <MessageModal
          p={messaging}
          onClose={() => setMessaging(null)}
          onSend={() => {}}
        />
      )}

      {toast && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-xl bg-slate-900 text-white text-sm shadow-lg flex items-center gap-2">
          <Check className="w-4 h-4 text-emerald-300" /> {toast}
        </div>
      )}
    </div>
  );
}

/* ----------------------- Filter Pill ----------------------- */
function FilterPill({
  active, onClick, label, count, icon, tone = "sky",
}: {
  active: boolean;
  onClick: () => void;
  label: string;
  count: number;
  icon?: React.ReactNode;
  tone?: "sky" | "violet" | "emerald";
}) {
  const activeCls = {
    sky:     "bg-sky-600 text-white border-sky-600",
    violet:  "bg-violet-600 text-white border-violet-600",
    emerald: "bg-emerald-600 text-white border-emerald-600",
  }[tone];
  return (
    <button
      onClick={onClick}
      className={`inline-flex items-center gap-1.5 px-3 h-8 rounded-full border text-xs transition-colors ${
        active ? activeCls : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
      }`}
      style={{ fontWeight: 500 }}
    >
      {icon}
      {label}
      <span className={`px-1.5 rounded-full text-[10px] ${
        active ? "bg-white/25 text-white" : "bg-slate-100 text-slate-500"
      }`} style={{ fontWeight: 600 }}>
        {count}
      </span>
    </button>
  );
}

/* ----------------------- Family Group ----------------------- */
type RowActions = {
  onView: (p: Patient) => void;
  onBook: (p: Patient) => void;
  onMessage: (p: Patient) => void;
};

function FamilyGroup({ label, members, onView, onBook, onMessage }: { label: string; members: Patient[] } & RowActions) {
  return (
    <>
      <tr className="bg-emerald-50/40">
        <td colSpan={6} className="px-6 py-2">
          <div className="flex items-center gap-2 text-emerald-800 text-xs uppercase tracking-wider" style={{ fontWeight: 600 }}>
            <Home className="w-3.5 h-3.5" />
            {label}
            <span className="text-emerald-600/70 normal-case tracking-normal">· {members.length} thành viên</span>
          </div>
        </td>
      </tr>
      {members.map((p) => <PatientRow key={p.mrn} p={p} onView={onView} onBook={onBook} onMessage={onMessage} indented />)}
    </>
  );
}

/* ----------------------- Patient Row ----------------------- */
function PatientRow({ p, onView, onBook, onMessage, indented }: { p: Patient; indented?: boolean } & RowActions) {
  const initials = p.name.split(" ").slice(-2).map((s) => s[0]).join("").toUpperCase();

  return (
    <tr
      onClick={() => onView(p)}
      className="group border-t border-slate-100 hover:bg-sky-50/40 cursor-pointer transition-colors"
    >
      <td className={`px-6 py-3 ${indented ? "pl-10" : ""}`}>
        <div className="flex items-start gap-3 min-w-0">
          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-sky-400 to-emerald-400 text-white flex items-center justify-center text-xs shrink-0" style={{ fontWeight: 600 }}>
            {initials}
          </div>
          <div className="min-w-0">
            <div className="text-slate-900 truncate" style={{ fontWeight: 500 }}>{p.name}</div>
            <div className="text-xs text-slate-500">{p.age} tuổi · {p.gender}</div>
          </div>
        </div>
      </td>

      <td className="px-3 py-3 text-slate-500 text-xs font-mono">{p.mrn}</td>

      <td className="px-3 py-3"><AIStatusBadge ai={p.ai} chronic={p.chronic} /></td>

      <td className="px-3 py-3 text-slate-700">{p.last}</td>

      <td className="px-3 py-3 text-slate-700 max-w-[220px]">
        <div className="truncate" title={p.note}>{p.note}</div>
      </td>

      <td className="px-6 py-3">
        <div className="flex items-center justify-end gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
          <ActionBtn label="Xem hồ sơ" icon={<FileText className="w-3.5 h-3.5" />} onClick={(e) => { e.stopPropagation(); onView(p); }} />
          <ActionBtn label="Đặt lịch" icon={<CalendarPlus className="w-3.5 h-3.5" />} onClick={(e) => { e.stopPropagation(); onBook(p); }} />
          <ActionBtn label="Nhắn tin" icon={<MessageSquare className="w-3.5 h-3.5" />} onClick={(e) => { e.stopPropagation(); onMessage(p); }} />
        </div>
      </td>
    </tr>
  );
}

function ActionBtn({ label, icon, onClick }: { label: string; icon: React.ReactNode; onClick: (e: React.MouseEvent) => void }) {
  return (
    <button
      onClick={onClick}
      title={label}
      className="px-2.5 h-8 rounded-lg border border-slate-200 bg-white hover:bg-sky-50 hover:border-sky-300 hover:text-sky-700 text-slate-600 text-xs flex items-center gap-1 transition-colors"
      style={{ fontWeight: 500 }}
    >
      {icon}
      <span className="hidden xl:inline">{label}</span>
    </button>
  );
}

/* ----------------------- AI Status Badge ----------------------- */
function AIStatusBadge({ ai, chronic }: { ai: AIStatus; chronic?: string[] }) {
  return (
    <div className="flex flex-col gap-1 items-start">
      {ai.kind === "warning" && (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-red-50 text-red-700 border border-red-200 text-[11px]" style={{ fontWeight: 500 }}>
          <AlertTriangle className="w-3 h-3" /> {ai.label}
        </span>
      )}
      {ai.kind === "summary" && (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-violet-50 text-violet-700 border border-violet-200 text-[11px]" style={{ fontWeight: 500 }}>
          <Sparkles className="w-3 h-3" /> {ai.label}
        </span>
      )}
      {ai.kind === "stable" && (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-slate-50 text-slate-500 border border-slate-200 text-[11px]" style={{ fontWeight: 500 }}>
          <Activity className="w-3 h-3" /> Ổn định
        </span>
      )}
      {chronic?.map((c) => (
        <span key={c} className="inline-flex items-center px-1.5 py-0.5 rounded-md bg-amber-50 text-amber-700 border border-amber-200 text-[10px]" style={{ fontWeight: 500 }}>
          {c}
        </span>
      ))}
    </div>
  );
}

/* ----------------------- Patient Quick View Drawer ----------------------- */
export function PatientQuickView({
  p, onClose, onBook, onMessage,
}: {
  p: Patient;
  onClose: () => void;
  onBook: () => void;
  onMessage: () => void;
}) {
  const initials = p.name.split(" ").slice(-2).map((s) => s[0]).join("").toUpperCase();

  return (
    <div className="fixed inset-0 z-40 flex justify-end">
      <div className="absolute inset-0 bg-slate-900/30" onClick={onClose} />
      <aside className="relative w-full max-w-md bg-white shadow-2xl h-full overflow-y-auto animate-in slide-in-from-right">
        <div className="sticky top-0 bg-white border-b border-slate-100 px-5 py-4 flex items-start justify-between gap-3 z-10">
          <div className="flex items-start gap-3 min-w-0">
            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-sky-400 to-emerald-400 text-white flex items-center justify-center text-sm shrink-0" style={{ fontWeight: 600 }}>
              {initials}
            </div>
            <div className="min-w-0">
              <div className="text-slate-900 truncate" style={{ fontSize: "18px", fontWeight: 700 }}>{p.name}</div>
              <div className="text-xs text-slate-500">{p.age} tuổi · {p.gender} · {p.mrn}</div>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 flex items-center justify-center shrink-0"
            aria-label="Đóng"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="px-5 py-4 space-y-4">
          <div className="flex flex-wrap gap-2">
            <AIStatusBadge ai={p.ai} chronic={p.chronic} />
          </div>

          <Section title="Chẩn đoán gần nhất" icon={<FileText className="w-4 h-4 text-sky-600" />}>
            <p className="text-sm text-slate-700">{p.note}</p>
          </Section>

          <Section title="Khám gần nhất" icon={<Clock className="w-4 h-4 text-slate-500" />}>
            <p className="text-sm text-slate-700">{p.last}</p>
          </Section>

          {p.chronic?.length ? (
            <Section title="Bệnh mạn tính / Tiền sử" icon={<Pill className="w-4 h-4 text-amber-600" />}>
              <div className="flex flex-wrap gap-1.5">
                {p.chronic.map((c) => (
                  <span key={c} className="px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200 text-xs" style={{ fontWeight: 500 }}>{c}</span>
                ))}
              </div>
            </Section>
          ) : null}

          <Section title="Liên hệ" icon={<Phone className="w-4 h-4 text-slate-500" />}>
            <div className="text-sm text-slate-700 space-y-1">
              <div className="flex items-center gap-2"><Phone className="w-3 h-3 text-slate-400" /> 0912 345 678</div>
              <div className="flex items-center gap-2"><Mail className="w-3 h-3 text-slate-400" /> {p.name.split(" ").slice(-1)[0].toLowerCase()}@familycare.vn</div>
            </div>
          </Section>
        </div>

        <div className="sticky bottom-0 bg-white border-t border-slate-100 px-5 py-3 flex items-center gap-2">
          <button
            onClick={onBook}
            className="flex-1 px-3 h-10 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm flex items-center justify-center gap-1.5"
            style={{ fontWeight: 600 }}
          >
            <CalendarPlus className="w-4 h-4" /> Đặt lịch
          </button>
          <button
            onClick={onMessage}
            className="flex-1 px-3 h-10 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-sm flex items-center justify-center gap-1.5"
            style={{ fontWeight: 500 }}
          >
            <MessageSquare className="w-4 h-4" /> Nhắn tin
          </button>
        </div>
      </aside>
    </div>
  );
}

function Section({ title, icon, children }: { title: string; icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-slate-100 bg-slate-50/40 p-3">
      <div className="flex items-center gap-2 mb-1.5">
        {icon}
        <div className="text-xs uppercase tracking-wider text-slate-600" style={{ fontWeight: 600 }}>{title}</div>
      </div>
      {children}
    </div>
  );
}

/* ----------------------- Booking Modal ----------------------- */
const bookDays = [
  { label: "Mai 06/05",  value: "06/05/2026" },
  { label: "T5 07/05",   value: "07/05/2026" },
  { label: "T6 08/05",   value: "08/05/2026" },
  { label: "T2 11/05",   value: "11/05/2026" },
];
const bookSlots = ["08:00", "08:30", "09:00", "09:30", "10:00", "10:30", "13:30", "14:00", "14:30", "15:00", "15:30", "16:00"];

export function BookingModal({
  p, onClose, onConfirm,
}: {
  p: Patient;
  onClose: () => void;
  onConfirm: (date: string, slot: string) => void;
}) {
  const [date, setDate] = useState(bookDays[0].value);
  const [slot, setSlot] = useState("09:00");
  const [reason, setReason] = useState(p.note);

  const dateLabel = bookDays.find((d) => d.value === date)?.label ?? date;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4" onClick={onClose}>
      <div className="w-full max-w-lg rounded-2xl bg-white shadow-2xl overflow-hidden" onClick={(e) => e.stopPropagation()}>
        <div className="px-5 py-4 border-b border-slate-100 flex items-start justify-between gap-3">
          <div>
            <div className="text-xs text-slate-500 flex items-center gap-1"><CalendarDays className="w-3 h-3" /> Đặt lịch khám mới</div>
            <div className="text-slate-900" style={{ fontSize: "18px", fontWeight: 700 }}>{p.name}</div>
            <div className="text-xs text-slate-500 mt-0.5">{p.age} tuổi · {p.gender} · {p.mrn}</div>
          </div>
          <button onClick={onClose} className="w-8 h-8 rounded-lg text-slate-400 hover:bg-slate-100 flex items-center justify-center" aria-label="Đóng">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <div>
            <label className="text-xs text-slate-500 uppercase tracking-wider" style={{ fontWeight: 600 }}>Chọn ngày</label>
            <div className="mt-2 grid grid-cols-4 gap-2">
              {bookDays.map((d) => (
                <button
                  key={d.value}
                  onClick={() => setDate(d.value)}
                  className={`px-2 py-2 rounded-lg border text-xs transition-colors ${
                    date === d.value ? "border-sky-500 bg-sky-50 text-sky-700" : "border-slate-200 text-slate-600 hover:bg-slate-50"
                  }`}
                  style={{ fontWeight: date === d.value ? 600 : 500 }}
                >
                  {d.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-xs text-slate-500 uppercase tracking-wider" style={{ fontWeight: 600 }}>Khung giờ</label>
            <div className="mt-2 grid grid-cols-4 gap-2">
              {bookSlots.map((s) => (
                <button
                  key={s}
                  onClick={() => setSlot(s)}
                  className={`px-2 py-2 rounded-lg border text-sm transition-colors ${
                    slot === s ? "border-sky-500 bg-sky-50 text-sky-700" : "border-slate-200 text-slate-600 hover:bg-slate-50"
                  }`}
                  style={{ fontWeight: slot === s ? 600 : 500 }}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-xs text-slate-500 uppercase tracking-wider" style={{ fontWeight: 600 }}>Lý do khám</label>
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              rows={2}
              className="mt-2 w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:border-sky-400 focus:outline-none focus:ring-2 focus:ring-sky-100 resize-none"
            />
          </div>
        </div>

        <div className="px-5 py-3 bg-slate-50/60 border-t border-slate-100 flex items-center justify-end gap-2">
          <button onClick={onClose} className="px-4 h-10 rounded-xl border border-slate-200 hover:bg-white text-slate-700 text-sm" style={{ fontWeight: 500 }}>
            Hủy
          </button>
          <button
            onClick={() => onConfirm(dateLabel, slot)}
            className="px-4 h-10 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm flex items-center gap-1.5"
            style={{ fontWeight: 600 }}
          >
            <Check className="w-4 h-4" /> Xác nhận đặt lịch
          </button>
        </div>
      </div>
    </div>
  );
}

/* ----------------------- Message Thread Drawer ----------------------- */
const msgTemplates = [
  "Nhắc lịch tái khám tuần tới",
  "Yêu cầu cập nhật chỉ số tự đo tại nhà",
  "Hỏi tình trạng sau khi dùng thuốc",
];

type ChatMsg = { id: string; from: "doctor" | "patient"; text: string; time: string; channel: "app" | "sms"; read?: boolean };

const seedThreads: Record<string, ChatMsg[]> = {
  default: [
    { id: "m1", from: "doctor",  text: "Chào anh/chị, bác sĩ Việt Anh đây. Sau lần khám gần nhất anh/chị thấy thế nào?", time: "Hôm qua · 16:20", channel: "app", read: true },
    { id: "m2", from: "patient", text: "Dạ em vẫn còn ho nhẹ buổi sáng nhưng đã đỡ nhiều rồi ạ.", time: "Hôm qua · 18:42", channel: "app", read: true },
    { id: "m3", from: "doctor",  text: "Tốt rồi. Anh/chị tiếp tục dùng thuốc đủ 3 ngày như đơn nhé. Có gì bất thường nhắn lại tôi.", time: "Hôm qua · 19:05", channel: "app", read: true },
  ],
};

export function MessageModal({
  p, onClose, onSend,
}: {
  p: Patient;
  onClose: () => void;
  onSend: () => void;
}) {
  const [channel, setChannel] = useState<"app" | "sms">("app");
  const [text, setText] = useState("");
  const [thread, setThread] = useState<ChatMsg[]>(seedThreads[p.mrn] ?? seedThreads.default);

  const send = () => {
    if (!text.trim()) return;
    const now = new Date();
    const time = `Hôm nay · ${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
    setThread((t) => [...t, { id: crypto.randomUUID(), from: "doctor", text: text.trim(), time, channel }]);
    setText("");
    onSend();
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end" onClick={onClose}>
      <div className="absolute inset-0 bg-slate-900/40" />
      <aside
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-md bg-white shadow-2xl h-full flex flex-col animate-in slide-in-from-right"
      >
        {/* Header */}
        <div className="border-b border-slate-100 px-5 py-3 flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-sky-400 to-emerald-400 text-white flex items-center justify-center text-xs shrink-0" style={{ fontWeight: 600 }}>
            {p.name.split(" ").slice(-2).map((s) => s[0]).join("").toUpperCase()}
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-slate-900 truncate" style={{ fontWeight: 600 }}>{p.name}</div>
            <div className="text-xs text-emerald-600 flex items-center gap-1">
              <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full" /> Đang online · App FamilyCare
            </div>
          </div>
          <button onClick={onClose} className="w-8 h-8 rounded-lg text-slate-400 hover:bg-slate-100 flex items-center justify-center" aria-label="Đóng">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Channel + flow note */}
        <div className="px-5 py-3 border-b border-slate-100 bg-slate-50/40 space-y-2">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-[11px] text-slate-500 uppercase tracking-wider" style={{ fontWeight: 600 }}>Kênh gửi:</span>
            {(["app", "sms"] as const).map((c) => (
              <button
                key={c}
                onClick={() => setChannel(c)}
                className={`px-2.5 h-7 rounded-full border text-xs flex items-center gap-1 transition-colors ${
                  channel === c ? "bg-sky-600 text-white border-sky-600" : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
                }`}
                style={{ fontWeight: 500 }}
              >
                {c === "app" ? <><MessageSquare className="w-3 h-3" /> App FamilyCare</> : <><Phone className="w-3 h-3" /> SMS</>}
              </button>
            ))}
          </div>
          <div className="text-[11px] text-slate-500 leading-relaxed">
            {channel === "app"
              ? <>Gửi qua thông báo trong App FamilyCare → bệnh nhân thấy ở mục <span className="text-slate-700" style={{ fontWeight: 500 }}>Nhắc nhở &amp; Thông báo</span>. Có xác nhận đã đọc.</>
              : <>Gửi SMS tới <span className="text-slate-700" style={{ fontWeight: 500 }}>0912 345 678</span>. Tính phí theo nhà mạng, không có xác nhận đã đọc.</>}
          </div>
        </div>

        {/* Thread */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50/30">
          {thread.map((m) => (
            <Bubble key={m.id} m={m} />
          ))}
        </div>

        {/* Templates */}
        <div className="px-4 py-2 border-t border-slate-100 flex gap-2 overflow-x-auto">
          {msgTemplates.map((t) => (
            <button
              key={t}
              onClick={() => setText(t)}
              className="shrink-0 px-2.5 h-7 rounded-full border border-slate-200 hover:bg-sky-50 hover:border-sky-300 hover:text-sky-700 text-slate-600 text-xs whitespace-nowrap"
              style={{ fontWeight: 500 }}
            >
              {t}
            </button>
          ))}
        </div>

        {/* Composer */}
        <div className="p-3 border-t border-slate-100 flex items-end gap-2">
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); }
            }}
            rows={2}
            placeholder={`Nhắn cho ${p.name}... (Enter để gửi)`}
            className="flex-1 px-3 py-2 rounded-xl border border-slate-200 text-sm focus:border-sky-400 focus:outline-none focus:ring-2 focus:ring-sky-100 resize-none"
          />
          <button
            onClick={send}
            disabled={!text.trim()}
            className="w-10 h-10 rounded-xl bg-sky-600 hover:bg-sky-700 disabled:bg-slate-200 disabled:text-slate-400 text-white flex items-center justify-center shrink-0"
            aria-label="Gửi"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </aside>
    </div>
  );
}

function Bubble({ m }: { m: ChatMsg }) {
  const mine = m.from === "doctor";
  return (
    <div className={`flex ${mine ? "justify-end" : "justify-start"}`}>
      <div className={`max-w-[78%] ${mine ? "items-end" : "items-start"} flex flex-col`}>
        <div
          className={`px-3 py-2 rounded-2xl text-sm ${
            mine
              ? "bg-sky-600 text-white rounded-tr-sm"
              : "bg-white border border-slate-200 text-slate-800 rounded-tl-sm"
          }`}
        >
          {m.text}
        </div>
        <div className="text-[10px] text-slate-400 mt-1 px-1 flex items-center gap-1">
          <span>{m.time}</span>
          {mine && (
            <>
              <span>·</span>
              <span className="uppercase tracking-wider">{m.channel}</span>
              {m.read && <Check className="w-3 h-3 text-emerald-500" />}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
