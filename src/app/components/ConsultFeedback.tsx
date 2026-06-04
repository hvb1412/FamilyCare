import { useMemo, useState } from "react";
import { Star, CheckCircle2, Send, MessageSquareHeart } from "lucide-react";
import type { ConsultAppt } from "../App";

type FeedbackEntry = {
  id: string;
  apptId: string;
  expert: string;
  field: string;
  rating: number;
  tags: string[];
  comment: string;
  date: string;
};

const TAGS = ["Đúng giờ", "Tận tâm", "Dễ hiểu", "Chuyên môn cao", "Lắng nghe", "Hữu ích", "Thân thiện"];

export function ConsultFeedback({ appts }: { appts: ConsultAppt[] }) {
  const completed = useMemo(() => appts.filter((a) => a.status === "completed"), [appts]);
  const [apptId, setApptId] = useState<string>(completed[0]?.id ?? "");
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [tags, setTags] = useState<string[]>([]);
  const [comment, setComment] = useState("");
  const [toast, setToast] = useState<string | null>(null);
  const [history, setHistory] = useState<FeedbackEntry[]>([
    {
      id: "F-001",
      apptId: "demo",
      expert: "ThS. Trần Bích Hà",
      field: "Tâm lý",
      rating: 5,
      tags: ["Tận tâm", "Dễ hiểu"],
      comment: "Chuyên gia rất kiên nhẫn lắng nghe và đưa ra lời khuyên thực tế.",
      date: "02/05/2026",
    },
  ]);

  const selectedAppt = completed.find((a) => a.id === apptId);
  const valid = !!selectedAppt && rating >= 1;

  const submit = () => {
    if (!valid || !selectedAppt) return;
    const entry: FeedbackEntry = {
      id: `F-${Math.random().toString(36).slice(2, 6).toUpperCase()}`,
      apptId: selectedAppt.id,
      expert: selectedAppt.expert,
      field: selectedAppt.field,
      rating,
      tags,
      comment: comment.trim(),
      date: new Date().toLocaleDateString("vi-VN"),
    };
    setHistory((prev) => [entry, ...prev]);
    setRating(0);
    setTags([]);
    setComment("");
    setToast("Cảm ơn bạn đã gửi đánh giá!");
    setTimeout(() => setToast(null), 2400);
  };

  const toggleTag = (t: string) => {
    setTags((prev) => (prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t]));
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-slate-900" style={{ fontSize: "28px", fontWeight: 700 }}>Đánh giá phiên tư vấn</h2>
        <p className="text-slate-500 mt-1">Chia sẻ trải nghiệm để chúng tôi nâng cao chất lượng dịch vụ.</p>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Form */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-5">
          <div>
            <div className="text-sm text-slate-700 mb-2" style={{ fontWeight: 600 }}>Chọn phiên đã hoàn thành</div>
            {completed.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-200 p-6 text-center text-sm text-slate-500">
                Bạn chưa có phiên tư vấn nào hoàn thành để đánh giá.
              </div>
            ) : (
              <select
                value={apptId}
                onChange={(e) => setApptId(e.target.value)}
                className="w-full px-3 h-11 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-emerald-400 bg-white"
              >
                {completed.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.title} — {a.expert} · {a.weekday}, {a.date}
                  </option>
                ))}
              </select>
            )}
          </div>

          <div>
            <div className="text-sm text-slate-700 mb-2" style={{ fontWeight: 600 }}>Mức độ hài lòng</div>
            <div className="flex items-center gap-1.5">
              {[1, 2, 3, 4, 5].map((n) => {
                const filled = (hover || rating) >= n;
                return (
                  <button
                    key={n}
                    onMouseEnter={() => setHover(n)}
                    onMouseLeave={() => setHover(0)}
                    onClick={() => setRating(n)}
                    className="p-1"
                  >
                    <Star className={`w-8 h-8 transition-colors ${filled ? "fill-amber-400 text-amber-400" : "text-slate-300"}`} />
                  </button>
                );
              })}
              {rating > 0 && <span className="ml-2 text-sm text-slate-600">{["Tệ", "Chưa hài lòng", "Bình thường", "Hài lòng", "Xuất sắc"][rating - 1]}</span>}
            </div>
          </div>

          <div>
            <div className="text-sm text-slate-700 mb-2" style={{ fontWeight: 600 }}>Tiêu chí (tuỳ chọn)</div>
            <div className="flex flex-wrap gap-2">
              {TAGS.map((t) => {
                const on = tags.includes(t);
                return (
                  <button
                    key={t}
                    onClick={() => toggleTag(t)}
                    className={`px-3 h-8 rounded-full text-sm border transition-colors ${
                      on ? "bg-emerald-600 text-white border-emerald-600" : "bg-white text-slate-600 border-slate-200 hover:border-emerald-300"
                    }`}
                  >
                    {t}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <div className="text-sm text-slate-700 mb-2" style={{ fontWeight: 600 }}>Nhận xét chi tiết</div>
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              rows={4}
              placeholder="Chia sẻ trải nghiệm của bạn với chuyên gia..."
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-emerald-400 resize-none"
            />
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-slate-100">
            <p className="text-xs text-slate-500">{!valid ? "Hãy chọn phiên và ít nhất 1 sao." : "Sẵn sàng gửi đánh giá."}</p>
            <button
              disabled={!valid}
              onClick={submit}
              className="px-5 h-10 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-200 disabled:text-slate-400 text-white text-sm inline-flex items-center gap-2"
              style={{ fontWeight: 600 }}
            >
              <Send className="w-4 h-4" /> Gửi đánh giá
            </button>
          </div>
        </div>

        {/* History */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center gap-2">
            <MessageSquareHeart className="w-4 h-4 text-emerald-600" />
            <h3 className="text-slate-900" style={{ fontSize: "16px", fontWeight: 600 }}>Đánh giá đã gửi</h3>
            <span className="text-xs text-slate-400">{history.length}</span>
          </div>
          {history.length === 0 ? (
            <div className="px-5 py-12 text-center text-sm text-slate-500">Bạn chưa gửi đánh giá nào.</div>
          ) : (
            <ul className="p-3 space-y-2 max-h-[560px] overflow-y-auto">
              {history.map((h) => (
                <li key={h.id} className="rounded-xl border border-slate-100 p-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="text-sm text-slate-900 truncate" style={{ fontWeight: 600 }}>{h.expert}</div>
                    <div className="text-xs text-slate-400 shrink-0">{h.date}</div>
                  </div>
                  <div className="text-xs text-slate-500 mt-0.5">{h.field}</div>
                  <div className="flex items-center gap-0.5 mt-1.5">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <Star key={n} className={`w-3.5 h-3.5 ${h.rating >= n ? "fill-amber-400 text-amber-400" : "text-slate-200"}`} />
                    ))}
                  </div>
                  {h.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-2">
                      {h.tags.map((t) => (
                        <span key={t} className="text-[10px] px-1.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-100">{t}</span>
                      ))}
                    </div>
                  )}
                  {h.comment && <p className="text-xs text-slate-600 mt-2 line-clamp-3">"{h.comment}"</p>}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {toast && (
        <div className="fixed bottom-6 right-6 bg-emerald-600 text-white px-4 py-3 rounded-xl shadow-lg flex items-center gap-2 animate-in slide-in-from-bottom-4">
          <CheckCircle2 className="w-5 h-5" /> <span className="text-sm" style={{ fontWeight: 500 }}>{toast}</span>
        </div>
      )}
    </div>
  );
}
