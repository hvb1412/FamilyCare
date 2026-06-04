import type { BookedAppt } from "../App";
import { useState, useMemo } from "react";
import {
  FileText, Download, Filter, ChevronDown, ChevronUp,
  Stethoscope, Pill, FlaskConical, CalendarCheck, Clock,
  Video, Building2, MapPin, User, X, Calendar,
  ChevronLeft, ChevronRight, Search, Printer, Mail,
} from "lucide-react";

/* ─── Types ─────────────────────────────────────────────────── */
type HistoryRecord = {
  id: string;
  date: string;          // "DD/MM/YYYY"
  doctor: string;
  specialty: string;
  type: "Khám bệnh" | "Xét nghiệm" | "Tiêm phòng" | "Tái khám";
  diagnosis: string;
  status: "Đã khỏi" | "Đang điều trị" | "Theo dõi";
  note: string;
  prescriptions: { name: string; dose: string; duration: string }[];
  tests?: { name: string; result: string; normal: boolean }[];
};

type DateFilterMode = "month" | "range" | "day";

/* ─── Seed data (nhiều tháng để filter có ý nghĩa) ─────────── */
const HISTORY: HistoryRecord[] = [
  {
    id: "h1", date: "28/04/2026", doctor: "BS. Nguyễn Ngọc Anh", specialty: "Bác sĩ gia đình",
    type: "Khám bệnh", diagnosis: "Cảm cúm thông thường", status: "Đã khỏi",
    note: "Bệnh nhân hồi phục tốt sau 5 ngày điều trị. Không cần tái khám.",
    prescriptions: [
      { name: "Paracetamol 500mg", dose: "1 viên x 3 lần/ngày", duration: "5 ngày" },
      { name: "Vitamin C 500mg", dose: "1 viên x 1 lần/ngày", duration: "7 ngày" },
    ],
  },
  {
    id: "h2", date: "10/04/2026", doctor: "BS. Lê Thu Hằng", specialty: "Nhi khoa",
    type: "Tiêm phòng", diagnosis: "Tiêm vaccine cúm mùa (Vaxigrip)", status: "Đã khỏi",
    note: "Bảo Nam (9 tuổi) phản ứng tốt với vaccine. Không có phản ứng phụ.",
    prescriptions: [],
  },
  {
    id: "h3", date: "02/04/2026", doctor: "BS. Trần Minh Hải", specialty: "Nội tổng quát",
    type: "Khám bệnh", diagnosis: "Tăng huyết áp giai đoạn 1", status: "Đang điều trị",
    note: "Huyết áp đo được 145/90 mmHg. Điều chỉnh chế độ ăn, hạn chế muối.",
    prescriptions: [
      { name: "Amlodipine 5mg", dose: "1 viên/ngày buổi sáng", duration: "30 ngày" },
    ],
    tests: [
      { name: "Huyết áp", result: "145/90 mmHg", normal: false },
      { name: "Nhịp tim", result: "78 lần/phút", normal: true },
      { name: "Cholesterol toàn phần", result: "5.8 mmol/L", normal: false },
    ],
  },
  {
    id: "h4", date: "15/03/2026", doctor: "BS. Nguyễn Ngọc Anh", specialty: "Bác sĩ gia đình",
    type: "Xét nghiệm", diagnosis: "Xét nghiệm máu định kỳ", status: "Đã khỏi",
    note: "Kết quả tổng thể trong ngưỡng bình thường. Hẹn kiểm tra lại sau 6 tháng.",
    prescriptions: [],
    tests: [
      { name: "Đường huyết lúc đói", result: "5.2 mmol/L", normal: true },
      { name: "HbA1c", result: "5.4%", normal: true },
      { name: "Creatinine", result: "85 μmol/L", normal: true },
      { name: "SGPT (ALT)", result: "28 U/L", normal: true },
    ],
  },
  {
    id: "h5", date: "20/02/2026", doctor: "BS. Nguyễn Ngọc Anh", specialty: "Bác sĩ gia đình",
    type: "Tái khám", diagnosis: "Tái khám viêm dạ dày – Ổn định", status: "Theo dõi",
    note: "Triệu chứng đau dạ dày giảm rõ rệt. Tiếp tục thuốc thêm 1 tháng.",
    prescriptions: [
      { name: "Omeprazole 20mg", dose: "1 viên/ngày trước ăn sáng", duration: "30 ngày" },
      { name: "Phosphalugel", dose: "1 gói x 2 lần/ngày", duration: "15 ngày" },
    ],
  },
  {
    id: "h6", date: "05/02/2026", doctor: "BS. Lê Thu Hằng", specialty: "Nhi khoa",
    type: "Khám bệnh", diagnosis: "Viêm họng cấp – Con trai Bảo Nam", status: "Đã khỏi",
    note: "Viêm họng do vi khuẩn, điều trị kháng sinh 7 ngày, tiến triển tốt.",
    prescriptions: [
      { name: "Amoxicillin 250mg", dose: "1 viên x 2 lần/ngày", duration: "7 ngày" },
      { name: "Paracetamol 120mg syrup", dose: "5ml x 3 lần/ngày khi sốt", duration: "5 ngày" },
    ],
  },
  {
    id: "h7", date: "18/01/2026", doctor: "BS. Trần Minh Hải", specialty: "Nội tổng quát",
    type: "Tái khám", diagnosis: "Tái khám tăng huyết áp – Kiểm soát tốt", status: "Đang điều trị",
    note: "Huyết áp cải thiện đáng kể: 132/82 mmHg. Tiếp tục phác đồ hiện tại.",
    prescriptions: [
      { name: "Amlodipine 5mg", dose: "1 viên/ngày buổi sáng", duration: "30 ngày" },
    ],
    tests: [
      { name: "Huyết áp", result: "132/82 mmHg", normal: true },
      { name: "Nhịp tim", result: "72 lần/phút", normal: true },
    ],
  },
  {
    id: "h8", date: "22/12/2025", doctor: "BS. Phạm Đức Long", specialty: "Da liễu",
    type: "Khám bệnh", diagnosis: "Viêm da tiếp xúc", status: "Đã khỏi",
    note: "Phát ban do dị ứng mỹ phẩm. Ngừng sử dụng sản phẩm gây kích ứng.",
    prescriptions: [
      { name: "Hydrocortisone cream 1%", dose: "Bôi 2 lần/ngày vùng tổn thương", duration: "10 ngày" },
      { name: "Cetirizine 10mg", dose: "1 viên/ngày buổi tối", duration: "7 ngày" },
    ],
  },
  {
    id: "h9", date: "10/11/2025", doctor: "BS. Nguyễn Ngọc Anh", specialty: "Bác sĩ gia đình",
    type: "Xét nghiệm", diagnosis: "Kiểm tra sức khỏe tổng quát năm 2025", status: "Theo dõi",
    note: "Tổng trạng tốt. Cholesterol hơi cao, cần điều chỉnh chế độ ăn uống.",
    prescriptions: [],
    tests: [
      { name: "Đường huyết lúc đói", result: "5.4 mmol/L", normal: true },
      { name: "Cholesterol LDL", result: "3.8 mmol/L", normal: false },
      { name: "Cholesterol HDL", result: "1.2 mmol/L", normal: true },
      { name: "Triglyceride", result: "1.9 mmol/L", normal: true },
      { name: "SGOT (AST)", result: "32 U/L", normal: true },
    ],
  },
  {
    id: "h10", date: "05/09/2025", doctor: "BS. Lê Thu Hằng", specialty: "Nhi khoa",
    type: "Tiêm phòng", diagnosis: "Tiêm vaccine viêm gan B mũi 3 – Con trai Bảo Nam", status: "Đã khỏi",
    note: "Hoàn thành lịch tiêm viêm gan B. Không có phản ứng bất thường.",
    prescriptions: [],
  },
  {
    id: "h11", date: "14/07/2025", doctor: "BS. Trần Minh Hải", specialty: "Nội tổng quát",
    type: "Khám bệnh", diagnosis: "Viêm dạ dày – H. pylori dương tính", status: "Đang điều trị",
    note: "Nội soi phát hiện viêm dạ dày, test H. pylori dương tính. Điều trị phác đồ triple therapy.",
    prescriptions: [
      { name: "Omeprazole 20mg", dose: "1 viên x 2 lần/ngày", duration: "14 ngày" },
      { name: "Clarithromycin 500mg", dose: "1 viên x 2 lần/ngày", duration: "14 ngày" },
      { name: "Amoxicillin 1000mg", dose: "1 viên x 2 lần/ngày", duration: "14 ngày" },
    ],
    tests: [
      { name: "H. pylori rapid test", result: "Dương tính (+)", normal: false },
      { name: "pH dạ dày", result: "2.1", normal: false },
    ],
  },
  {
    id: "h12", date: "03/04/2025", doctor: "BS. Nguyễn Ngọc Anh", specialty: "Bác sĩ gia đình",
    type: "Tái khám", diagnosis: "Khám định kỳ – Sức khỏe ổn định", status: "Đã khỏi",
    note: "Không có vấn đề đáng lo ngại. Tư vấn dinh dưỡng và luyện tập.",
    prescriptions: [
      { name: "Vitamin D3 1000IU", dose: "1 viên/ngày", duration: "60 ngày" },
    ],
  },
];

/* ─── Style maps ────────────────────────────────────────────── */
const typeIcon: Record<string, React.ReactNode> = {
  "Khám bệnh": <Stethoscope className="w-4 h-4" />,
  "Xét nghiệm": <FlaskConical className="w-4 h-4" />,
  "Tiêm phòng": <Pill className="w-4 h-4" />,
  "Tái khám": <CalendarCheck className="w-4 h-4" />,
};
const typeColor: Record<string, string> = {
  "Khám bệnh": "bg-sky-50 text-sky-700",
  "Xét nghiệm": "bg-violet-50 text-violet-700",
  "Tiêm phòng": "bg-emerald-50 text-emerald-700",
  "Tái khám": "bg-orange-50 text-orange-700",
};
const statusColor: Record<string, string> = {
  "Đã khỏi": "bg-emerald-100 text-emerald-700",
  "Đang điều trị": "bg-sky-100 text-sky-700",
  "Theo dõi": "bg-orange-100 text-orange-700",
};

const MONTHS_VN = ["Th.1","Th.2","Th.3","Th.4","Th.5","Th.6","Th.7","Th.8","Th.9","Th.10","Th.11","Th.12"];

/* ─── Date helpers ───────────────────────────────────────────── */
function parseDMY(s: string): Date | null {
  const [d, m, y] = s.split("/").map(Number);
  if (!d || !m || !y) return null;
  return new Date(y, m - 1, d);
}
function toInputDate(s: string) {
  // "DD/MM/YYYY" → "YYYY-MM-DD"
  const [d, m, y] = s.split("/");
  return `${y}-${m}-${d}`;
}

/* ═══════════════════════════════════════════════════════════════
   Main Component
═══════════════════════════════════════════════════════════════ */
export function MedicalHistory() {
  const [typeFilter, setTypeFilter] = useState("Tất cả");
  const [viewingFullRecord, setViewingFullRecord] = useState<HistoryRecord | null>(null);

  /* ── Date filter state ── */
  const [dateMode, setDateMode]     = useState<DateFilterMode>("month");
  const [filterYear, setFilterYear] = useState<number | null>(null);
  const [filterMonth, setFilterMonth] = useState<number | null>(null); // 1-based
  const [filterDay, setFilterDay]   = useState<string>(""); // "YYYY-MM-DD"
  const [filterFrom, setFilterFrom] = useState<string>("");
  const [filterTo, setFilterTo]     = useState<string>("");

  /* derive year list from data */
  const years = useMemo(() => {
    const ys = Array.from(new Set(HISTORY.map(h => h.date.split("/")[2]))).map(Number).sort((a,b) => b - a);
    return ys;
  }, []);

  /* ── Filter logic ── */
  const filtered = useMemo(() => {
    let list = typeFilter === "Tất cả" ? HISTORY : HISTORY.filter(h => h.type === typeFilter);

    if (dateMode === "month") {
      if (filterYear !== null) {
        list = list.filter(h => {
          const d = parseDMY(h.date);
          if (!d) return false;
          if (filterMonth !== null) return d.getFullYear() === filterYear && d.getMonth() + 1 === filterMonth;
          return d.getFullYear() === filterYear;
        });
      }
    } else if (dateMode === "day") {
      if (filterDay) {
        const [fy, fm, fd] = filterDay.split("-").map(Number);
        list = list.filter(h => {
          const d = parseDMY(h.date);
          if (!d) return false;
          return d.getFullYear() === fy && d.getMonth() + 1 === fm && d.getDate() === fd;
        });
      }
    } else if (dateMode === "range") {
      if (filterFrom || filterTo) {
        const from = filterFrom ? new Date(filterFrom) : null;
        const to   = filterTo   ? new Date(filterTo)   : null;
        list = list.filter(h => {
          const d = parseDMY(h.date);
          if (!d) return false;
          if (from && d < from) return false;
          if (to   && d > to)   return false;
          return true;
        });
      }
    }

    return list.sort((a, b) => {
      const da = parseDMY(a.date)?.getTime() ?? 0;
      const db = parseDMY(b.date)?.getTime() ?? 0;
      return db - da;
    });
  }, [typeFilter, dateMode, filterYear, filterMonth, filterDay, filterFrom, filterTo]);

  /* ── Check if any date filter is active ── */
  const hasDateFilter = (dateMode === "month" && filterYear !== null) ||
    (dateMode === "day" && !!filterDay) ||
    (dateMode === "range" && (!!filterFrom || !!filterTo));

  const clearDateFilter = () => {
    setFilterYear(null); setFilterMonth(null);
    setFilterDay(""); setFilterFrom(""); setFilterTo("");
  };

  /* ── Active filter label ── */
  const dateFilterLabel = useMemo(() => {
    if (!hasDateFilter) return null;
    if (dateMode === "month") {
      if (filterMonth !== null && filterYear !== null) return `Tháng ${filterMonth}/${filterYear}`;
      if (filterYear !== null) return `Năm ${filterYear}`;
    }
    if (dateMode === "day" && filterDay) {
      const [y,m,d] = filterDay.split("-");
      return `Ngày ${d}/${m}/${y}`;
    }
    if (dateMode === "range") {
      const fmt = (s: string) => { const [y,m,d] = s.split("-"); return `${d}/${m}/${y}`; };
      if (filterFrom && filterTo) return `${fmt(filterFrom)} → ${fmt(filterTo)}`;
      if (filterFrom) return `Từ ${fmt(filterFrom)}`;
      if (filterTo)   return `Đến ${fmt(filterTo)}`;
    }
    return null;
  }, [hasDateFilter, dateMode, filterMonth, filterYear, filterDay, filterFrom, filterTo]);

  const stats = useMemo(() => ({
    total: filtered.length,
    treating: filtered.filter(h => h.status === "Đang điều trị").length,
    monitoring: filtered.filter(h => h.status === "Theo dõi").length,
  }), [filtered]);

  return (
    <>
    <div className="space-y-6">
      {/* ── Header ── */}
      <div className="flex items-start justify-between flex-wrap gap-4">
        <div>
          <h2 className="text-slate-900" style={{ fontSize: "28px", fontWeight: 700 }}>Lịch sử khám bệnh</h2>
          <p className="text-slate-500 mt-1">Toàn bộ hồ sơ y tế và kết quả khám của bạn</p>
        </div>
        <button className="flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 text-sm">
          <Download className="w-4 h-4" /> Xuất hồ sơ PDF
        </button>
      </div>

      {/* ── Stats (reactive to filter) ── */}
      <div className="grid sm:grid-cols-3 gap-4">
        <div className="p-5 rounded-2xl bg-white border border-slate-200">
          <div className="text-slate-500 text-sm">Tổng lượt khám</div>
          <div className="text-slate-900 mt-1" style={{ fontSize: "28px", fontWeight: 700 }}>{stats.total}</div>
          <div className="text-xs text-slate-400 mt-1">{dateFilterLabel ?? "Tất cả thời gian"}</div>
        </div>
        <div className="p-5 rounded-2xl bg-sky-50 border border-sky-100">
          <div className="text-sky-600 text-sm">Đang điều trị</div>
          <div className="text-sky-700 mt-1" style={{ fontSize: "28px", fontWeight: 700 }}>{stats.treating}</div>
          <div className="text-xs text-sky-500 mt-1">Cần uống thuốc đều đặn</div>
        </div>
        <div className="p-5 rounded-2xl bg-orange-50 border border-orange-100">
          <div className="text-orange-600 text-sm">Đang theo dõi</div>
          <div className="text-orange-700 mt-1" style={{ fontSize: "28px", fontWeight: 700 }}>{stats.monitoring}</div>
          <div className="text-xs text-orange-500 mt-1">Cần tái khám định kỳ</div>
        </div>
      </div>

      {/* ══════════════════════════════════════════════════════════
          DATE FILTER PANEL
      ════════════════════════════════════════════════════════════ */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        {/* Panel header */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-100 bg-slate-50/60">
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-sky-600" />
            <span className="text-slate-700 text-sm" style={{ fontWeight: 600 }}>Lọc theo thời gian</span>
            {hasDateFilter && (
              <span className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-sky-100 text-sky-700 text-xs" style={{ fontWeight: 600 }}>
                {dateFilterLabel}
              </span>
            )}
          </div>
          <div className="flex items-center gap-2">
            {hasDateFilter && (
              <button onClick={clearDateFilter}
                className="flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs text-red-600 hover:bg-red-50 border border-red-100 transition-colors"
                style={{ fontWeight: 500 }}>
                <X className="w-3.5 h-3.5" /> Xóa bộ lọc
              </button>
            )}
            {/* Mode toggle */}
            <div className="inline-flex rounded-lg border border-slate-200 bg-white overflow-hidden">
              {([
                { id: "month" as DateFilterMode, label: "Tháng/Năm" },
                { id: "range" as DateFilterMode, label: "Khoảng ngày" },
                { id: "day"   as DateFilterMode, label: "Ngày cụ thể" },
              ]).map(m => (
                <button key={m.id} onClick={() => setDateMode(m.id)}
                  className={`px-3 h-8 text-xs transition-colors ${dateMode === m.id ? "bg-sky-600 text-white" : "text-slate-600 hover:bg-slate-50"}`}
                  style={{ fontWeight: 500 }}>
                  {m.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* ── Mode: Tháng / Năm ── */}
        {dateMode === "month" && (
          <div className="px-5 py-4 space-y-4">
            {/* Year row */}
            <div className="flex items-center gap-3 flex-wrap">
              <span className="text-xs text-slate-500 w-10 shrink-0" style={{ fontWeight: 600 }}>Năm</span>
              <div className="flex gap-2 flex-wrap">
                {years.map(y => (
                  <button key={y} onClick={() => { setFilterYear(filterYear === y ? null : y); setFilterMonth(null); }}
                    className={`px-4 h-8 rounded-lg text-sm border transition-all ${
                      filterYear === y
                        ? "bg-sky-600 text-white border-sky-600 shadow-sm"
                        : "bg-white border-slate-200 text-slate-700 hover:border-sky-300 hover:text-sky-700"
                    }`}
                    style={{ fontWeight: filterYear === y ? 700 : 400 }}>
                    {y}
                  </button>
                ))}
                {filterYear !== null && (
                  <button onClick={() => { setFilterYear(null); setFilterMonth(null); }}
                    className="px-3 h-8 rounded-lg text-xs border border-slate-200 text-slate-400 hover:bg-slate-50 flex items-center gap-1">
                    <X className="w-3 h-3" /> Tất cả
                  </button>
                )}
              </div>
            </div>

            {/* Month grid (only when year selected) */}
            {filterYear !== null && (
              <div className="flex items-start gap-3 flex-wrap">
                <span className="text-xs text-slate-500 w-10 shrink-0 pt-1.5" style={{ fontWeight: 600 }}>Tháng</span>
                <div className="flex gap-2 flex-wrap">
                  {MONTHS_VN.map((label, idx) => {
                    const m = idx + 1;
                    const hasData = HISTORY.some(h => {
                      const d = parseDMY(h.date);
                      return d && d.getFullYear() === filterYear && d.getMonth() + 1 === m;
                    });
                    return (
                      <button key={m}
                        onClick={() => setFilterMonth(filterMonth === m ? null : m)}
                        disabled={!hasData}
                        className={`relative px-3 h-8 rounded-lg text-xs border transition-all ${
                          filterMonth === m
                            ? "bg-sky-500 text-white border-sky-500 shadow-sm"
                            : hasData
                            ? "bg-white border-slate-200 text-slate-700 hover:border-sky-300 hover:text-sky-700"
                            : "bg-slate-50 border-slate-100 text-slate-300 cursor-not-allowed"
                        }`}
                        style={{ fontWeight: filterMonth === m ? 700 : 400 }}>
                        {label}
                        {hasData && filterMonth !== m && (
                          <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-sky-400" />
                        )}
                      </button>
                    );
                  })}
                  {filterMonth !== null && (
                    <button onClick={() => setFilterMonth(null)}
                      className="px-3 h-8 rounded-lg text-xs border border-slate-200 text-slate-400 hover:bg-slate-50 flex items-center gap-1">
                      <X className="w-3 h-3" /> Tất cả tháng
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* ── Mode: Khoảng ngày ── */}
        {dateMode === "range" && (
          <div className="px-5 py-4">
            <div className="flex items-center gap-3 flex-wrap">
              <div className="flex items-center gap-2">
                <label className="text-xs text-slate-500 whitespace-nowrap" style={{ fontWeight: 600 }}>Từ ngày</label>
                <div className="relative">
                  <input type="date" value={filterFrom}
                    onChange={e => setFilterFrom(e.target.value)}
                    max={filterTo || undefined}
                    className="pl-3 pr-9 py-2 rounded-xl border border-slate-200 text-sm text-slate-700 outline-none focus:border-sky-400 focus:ring-2 focus:ring-sky-100 bg-white cursor-pointer"
                  />
                  {filterFrom && (
                    <button onClick={() => setFilterFrom("")}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-300 hover:text-slate-500">
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

              <ChevronRight className="w-4 h-4 text-slate-300 shrink-0" />

              <div className="flex items-center gap-2">
                <label className="text-xs text-slate-500 whitespace-nowrap" style={{ fontWeight: 600 }}>Đến ngày</label>
                <div className="relative">
                  <input type="date" value={filterTo}
                    onChange={e => setFilterTo(e.target.value)}
                    min={filterFrom || undefined}
                    className="pl-3 pr-9 py-2 rounded-xl border border-slate-200 text-sm text-slate-700 outline-none focus:border-sky-400 focus:ring-2 focus:ring-sky-100 bg-white cursor-pointer"
                  />
                  {filterTo && (
                    <button onClick={() => setFilterTo("")}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-300 hover:text-slate-500">
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

              {/* Quick presets */}
              <div className="flex gap-1.5 flex-wrap ml-2">
                {[
                  { label: "3 tháng gần đây", from: "2026-02-12", to: "2026-05-12" },
                  { label: "6 tháng gần đây", from: "2025-11-12", to: "2026-05-12" },
                  { label: "Cả năm 2026",     from: "2026-01-01", to: "2026-12-31" },
                  { label: "Cả năm 2025",     from: "2025-01-01", to: "2025-12-31" },
                ].map(p => (
                  <button key={p.label}
                    onClick={() => { setFilterFrom(p.from); setFilterTo(p.to); }}
                    className={`px-2.5 h-7 rounded-lg text-xs border transition-colors ${
                      filterFrom === p.from && filterTo === p.to
                        ? "bg-sky-100 border-sky-300 text-sky-700"
                        : "bg-white border-slate-200 text-slate-600 hover:border-sky-200 hover:text-sky-600"
                    }`}>
                    {p.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ── Mode: Ngày cụ thể ── */}
        {dateMode === "day" && (
          <div className="px-5 py-4">
            <div className="flex items-center gap-3 flex-wrap">
              <label className="text-xs text-slate-500" style={{ fontWeight: 600 }}>Chọn ngày</label>
              <div className="relative">
                <input type="date" value={filterDay}
                  onChange={e => setFilterDay(e.target.value)}
                  className="pl-3 pr-9 py-2 rounded-xl border border-slate-200 text-sm text-slate-700 outline-none focus:border-sky-400 focus:ring-2 focus:ring-sky-100 bg-white cursor-pointer"
                />
                {filterDay && (
                  <button onClick={() => setFilterDay("")}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-300 hover:text-slate-500">
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
              {filterDay && (
                <span className="text-xs text-slate-500">
                  {filtered.length === 0
                    ? "Không có lượt khám nào ngày này"
                    : `Tìm thấy ${filtered.length} lượt khám`}
                </span>
              )}
            </div>
          </div>
        )}
      </div>

      {/* ── Type filter chips ── */}
      <div className="flex items-center gap-2 flex-wrap">
        <Filter className="w-4 h-4 text-slate-400 shrink-0" />
        {["Tất cả", "Khám bệnh", "Xét nghiệm", "Tiêm phòng", "Tái khám"].map(f => (
          <button key={f} onClick={() => setTypeFilter(f)}
            className={`px-3 py-1.5 rounded-full text-sm transition-colors ${
              typeFilter === f ? "bg-sky-500 text-white" : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-50"
            }`}>
            {f}
          </button>
        ))}
        {/* Result count */}
        <span className="ml-auto text-sm text-slate-400">
          {filtered.length} / {HISTORY.length} lượt khám
        </span>
      </div>

      {/* ── Timeline ── */}
      {filtered.length === 0 ? (
        <div className="text-center py-16 text-slate-400 space-y-3">
          <Search className="w-10 h-10 mx-auto opacity-30" />
          <div className="text-sm">Không tìm thấy lượt khám nào phù hợp</div>
          <button onClick={() => { clearDateFilter(); setTypeFilter("Tất cả"); }}
            className="text-xs text-sky-600 hover:underline">
            Xóa tất cả bộ lọc
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((record, idx) => {
            return (
              <div key={record.id} className="flex gap-4">
                {/* Timeline line */}
                <div className="flex flex-col items-center pt-5 shrink-0">
                  <div className="w-3 h-3 rounded-full bg-sky-400 ring-4 ring-sky-50 shrink-0" />
                  {idx < filtered.length - 1 && <div className="flex-1 w-px bg-slate-200 mt-2" />}
                </div>

                {/* Card */}
                <div className="flex-1 mb-3 min-w-0">
                  <button
                    onClick={() => setViewingFullRecord(record)}
                    className="w-full text-left p-5 rounded-2xl border bg-white border-slate-200 hover:shadow-md hover:border-sky-300 transition-all group">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs ${typeColor[record.type]}`}>
                            {typeIcon[record.type]}{record.type}
                          </span>
                          <span className={`px-2.5 py-1 rounded-full text-xs ${statusColor[record.status]}`}>
                            {record.status}
                          </span>
                        </div>
                        <div className="text-slate-900 mt-2 group-hover:text-sky-700 transition-colors" style={{ fontWeight: 600 }}>{record.diagnosis}</div>
                        <div className="text-sm text-slate-500 mt-0.5">
                          {record.date} · {record.doctor} · {record.specialty}
                        </div>
                      </div>
                      <FileText className="w-5 h-5 text-slate-300 group-hover:text-sky-500 shrink-0 mt-1 transition-colors" />
                    </div>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>

    {/* ── Full Record Modal ── */}
    {viewingFullRecord && (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4 overflow-y-auto">
        <div className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full my-8 max-h-[90vh] overflow-y-auto">
          {/* Modal header */}
          <div className="sticky top-0 bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between z-10 rounded-t-2xl">
            <div>
              <h3 className="text-slate-900" style={{ fontSize: "20px", fontWeight: 700 }}>Hồ sơ khám bệnh</h3>
              <p className="text-sm text-slate-500 mt-0.5">Mã hồ sơ: {viewingFullRecord.id.toUpperCase()}</p>
            </div>
            <button
              onClick={() => setViewingFullRecord(null)}
              className="w-9 h-9 rounded-xl hover:bg-slate-100 flex items-center justify-center text-slate-400 hover:text-slate-600 transition-colors">
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Modal content */}
          <div className="p-6 space-y-6">
            {/* Patient info */}
            <div className="p-5 rounded-2xl bg-gradient-to-br from-sky-50 to-emerald-50 border border-sky-100 space-y-3">
              <div className="flex items-center gap-2 text-slate-800 mb-2" style={{ fontWeight: 700 }}>
                <User className="w-4 h-4 text-slate-500" />
                Thông tin bệnh nhân
              </div>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <div className="text-slate-500 text-xs">Họ và tên</div>
                  <div className="text-slate-900 mt-0.5" style={{ fontWeight: 600 }}>Nguyễn Việt Anh</div>
                </div>
                <div>
                  <div className="text-slate-500 text-xs">Ngày khám</div>
                  <div className="text-slate-900 mt-0.5" style={{ fontWeight: 600 }}>{viewingFullRecord.date}</div>
                </div>
                <div>
                  <div className="text-slate-500 text-xs">Bác sĩ điều trị</div>
                  <div className="text-slate-900 mt-0.5" style={{ fontWeight: 600 }}>{viewingFullRecord.doctor}</div>
                </div>
                <div>
                  <div className="text-slate-500 text-xs">Chuyên khoa</div>
                  <div className="text-slate-900 mt-0.5" style={{ fontWeight: 600 }}>{viewingFullRecord.specialty}</div>
                </div>
              </div>
            </div>

            {/* Diagnosis info */}
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-slate-800" style={{ fontWeight: 700 }}>
                <Stethoscope className="w-4 h-4 text-slate-500" />
                Chẩn đoán và điều trị
              </div>
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-100">
                <div className="flex items-center gap-2 flex-wrap mb-3">
                  <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs ${typeColor[viewingFullRecord.type]}`}>
                    {typeIcon[viewingFullRecord.type]}{viewingFullRecord.type}
                  </span>
                  <span className={`px-2.5 py-1 rounded-full text-xs ${statusColor[viewingFullRecord.status]}`}>
                    {viewingFullRecord.status}
                  </span>
                </div>
                <div className="text-slate-700 mb-2" style={{ fontWeight: 600 }}>{viewingFullRecord.diagnosis}</div>
                <p className="text-sm text-slate-600 leading-relaxed">{viewingFullRecord.note}</p>
              </div>
            </div>

            {/* Test results */}
            {viewingFullRecord.tests && viewingFullRecord.tests.length > 0 && (
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-slate-800" style={{ fontWeight: 700 }}>
                  <FlaskConical className="w-4 h-4 text-slate-500" />
                  Kết quả xét nghiệm
                </div>
                <div className="border border-slate-200 rounded-xl overflow-hidden">
                  <table className="w-full text-sm">
                    <thead className="bg-slate-50">
                      <tr className="text-left text-slate-600">
                        <th className="py-3 px-4" style={{ fontWeight: 600 }}>Chỉ số xét nghiệm</th>
                        <th className="py-3 px-4" style={{ fontWeight: 600 }}>Kết quả</th>
                        <th className="py-3 px-4 text-center" style={{ fontWeight: 600 }}>Đánh giá</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white">
                      {viewingFullRecord.tests.map((t, i) => (
                        <tr key={i} className="border-t border-slate-100">
                          <td className="py-3 px-4 text-slate-700">{t.name}</td>
                          <td className="py-3 px-4 text-slate-900" style={{ fontWeight: 600 }}>{t.result}</td>
                          <td className="py-3 px-4 text-center">
                            <span className={`inline-block px-2.5 py-1 rounded-full text-xs ${t.normal ? "bg-emerald-100 text-emerald-700" : "bg-rose-100 text-rose-700"}`} style={{ fontWeight: 600 }}>
                              {t.normal ? "✓ Bình thường" : "⚠ Cần theo dõi"}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Prescriptions */}
            {viewingFullRecord.prescriptions.length > 0 && (
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-slate-800" style={{ fontWeight: 700 }}>
                  <Pill className="w-4 h-4 text-slate-500" />
                  Đơn thuốc ({viewingFullRecord.prescriptions.length} loại)
                </div>
                <div className="space-y-2">
                  {viewingFullRecord.prescriptions.map((p, i) => (
                    <div key={i} className="p-4 rounded-xl bg-orange-50 border border-orange-100 flex items-start gap-3">
                      <div className="w-8 h-8 rounded-lg bg-orange-100 flex items-center justify-center shrink-0 mt-0.5">
                        <Pill className="w-4 h-4 text-orange-600" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-slate-900 mb-1" style={{ fontWeight: 600 }}>{p.name}</div>
                        <div className="text-sm text-slate-600 flex items-center gap-3 flex-wrap">
                          <span className="flex items-center gap-1">
                            <span className="text-xs text-slate-400">Liều dùng:</span>
                            {p.dose}
                          </span>
                          <span className="flex items-center gap-1">
                            <span className="text-xs text-slate-400">Thời gian:</span>
                            <span className="text-orange-700" style={{ fontWeight: 600 }}>{p.duration}</span>
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="p-3 rounded-xl bg-amber-50 border border-amber-100 flex gap-2 text-xs text-amber-800">
                  <span>⚠</span>
                  <span>Sử dụng thuốc theo đúng chỉ định của bác sĩ. Không tự ý thay đổi liều lượng hoặc ngừng thuốc.</span>
                </div>
              </div>
            )}

            {/* Medical advice */}
            <div className="p-4 rounded-xl border-2 border-dashed border-sky-200 bg-sky-50/30">
              <div className="flex items-center gap-2 text-sky-800 mb-2" style={{ fontWeight: 600 }}>
                <FileText className="w-4 h-4" />
                Lưu ý từ bác sĩ
              </div>
              <ul className="text-sm text-sky-700 space-y-1 list-disc list-inside">
                <li>Tuân thủ đúng phác đồ điều trị và thời gian tái khám</li>
                <li>Liên hệ ngay với bác sĩ nếu có biểu hiện bất thường</li>
                {viewingFullRecord.status === "Đang điều trị" && (
                  <li>Theo dõi diễn biến sức khỏe hàng ngày và ghi chép lại</li>
                )}
              </ul>
            </div>
          </div>

          {/* Modal footer */}
          <div className="sticky bottom-0 bg-slate-50 border-t border-slate-200 px-6 py-4 flex items-center gap-3 rounded-b-2xl">
            <button className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 transition-colors" style={{ fontWeight: 600 }}>
              <Printer className="w-4 h-4" />
              In hồ sơ
            </button>
            <button className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 transition-colors" style={{ fontWeight: 600 }}>
              <Download className="w-4 h-4" />
              Tải PDF
            </button>
            <button className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-sky-500 text-white hover:bg-sky-600 transition-colors" style={{ fontWeight: 600 }}>
              <Mail className="w-4 h-4" />
              Gửi email
            </button>
          </div>
        </div>
      </div>
    )}
    </>
  );
}
