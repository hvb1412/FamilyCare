import { useMemo, useState } from "react";
import { Star, CheckCircle2, Send, MessageSquareHeart, Stethoscope, Calendar, Clock, Video, Building2, User, Check } from "lucide-react";
import type { BookedAppt } from "../App";

type FeedbackEntry = {
  id: string;
  apptId: string;
  doctor: string;
  specialty: string;
  rating: number;
  tags: string[];
  comment: string;
  date: string;
};

const TAGS = ["Đúng giờ", "Tận tâm", "Dễ hiểu", "Chuyên môn cao", "Lắng nghe", "Hữu ích", "Thân thiện", "Nhiệt tình"];

export function PatientFeedback({ appts }: { appts: BookedAppt[] }) {
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [tags, setTags] = useState<string[]>([]);
  const [comment, setComment] = useState("");
  const [toast, setToast] = useState<string | null>(null);
  const [history, setHistory] = useState<FeedbackEntry[]>([
    {
      id: "F-001",
      apptId: "demo",
      doctor: "BS. Nguyễn Ngọc Anh",
      specialty: "Bác sĩ gia đình",
      rating: 5,
      tags: ["Tận tâm", "Dễ hiểu", "Nhiệt tình"],
      comment: "Bác sĩ rất tận tâm, giải thích kỹ càng về tình trạng sức khỏe và cách dùng thuốc. Rất hài lòng!",
      date: "29/04/2026",
    },
  ]);

  // Filter past appointments that haven't been reviewed yet
  const unreviewed = useMemo(() => {
    const today = new Date(2026, 4, 4); // May 4, 2026
    const reviewedIds = new Set(history.map((h) => h.apptId));
    return appts.filter((a) => {
      const [day, month, year] = a.date.split("/").map(Number);
      const aptDate = new Date(year, month - 1, day);
      return aptDate <= today && !reviewedIds.has(a.id);
    });
  }, [appts, history]);

  const [apptId, setApptId] = useState<string>(unreviewed[0]?.id ?? "");

  // Auto-select first unreviewed appointment when current selection becomes invalid
  const selectedAppt = unreviewed.find((a) => a.id === apptId);
  if (!selectedAppt && unreviewed.length > 0 && apptId !== unreviewed[0]?.id) {
    setApptId(unreviewed[0].id);
  }

  const valid = !!selectedAppt && rating >= 1;

  const submit = () => {
    if (!valid || !selectedAppt) return;
    const entry: FeedbackEntry = {
      id: `F-${Math.random().toString(36).slice(2, 6).toUpperCase()}`,
      apptId: selectedAppt.id,
      doctor: selectedAppt.doctor,
      specialty: selectedAppt.specialty,
      rating,
      tags,
      comment: comment.trim(),
      date: new Date().toLocaleDateString("vi-VN"),
    };
    setHistory((prev) => [entry, ...prev]);
    setRating(0);
    setTags([]);
    setComment("");
    setApptId(unreviewed.filter(a => a.id !== selectedAppt.id)[0]?.id ?? "");
    setToast("Cảm ơn bạn đã gửi đánh giá!");
    setTimeout(() => setToast(null), 2400);
  };

  const toggleTag = (t: string) => {
    setTags((prev) => (prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t]));
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-slate-900" style={{ fontSize: "28px", fontWeight: 700 }}>
          Đánh giá & Phản hồi
        </h2>
        <p className="text-slate-500 mt-1">Chia sẻ trải nghiệm khám bệnh để nâng cao chất lượng dịch vụ.</p>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Form */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-5">
          <div>
            <div className="text-sm text-slate-700 mb-3" style={{ fontWeight: 600 }}>
              Chọn lịch khám chưa đánh giá *
            </div>
            {unreviewed.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-200 p-8 text-center">
                <Stethoscope className="w-12 h-12 mx-auto mb-3 text-slate-300" />
                <div className="text-sm text-slate-500">
                  {appts.length === 0
                    ? "Bạn chưa có lịch khám nào."
                    : "Bạn đã đánh giá tất cả lịch khám. Cảm ơn bạn!"}
                </div>
              </div>
            ) : (
              <div className="space-y-2">
                {unreviewed.map((a) => {
                  const isSelected = apptId === a.id;
                  const ModeIcon = a.mode === "online" ? Video : Building2;
                  return (
                    <button
                      key={a.id}
                      onClick={() => setApptId(a.id)}
                      className={`w-full text-left p-4 rounded-xl border-2 transition-all ${
                        isSelected
                          ? "border-sky-500 bg-sky-50 shadow-md"
                          : "border-slate-200 bg-white hover:border-sky-200 hover:bg-slate-50"
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                          isSelected ? "bg-sky-500" : "bg-gradient-to-br from-sky-100 to-emerald-100"
                        }`}>
                          {isSelected ? (
                            <Check className="w-5 h-5 text-white" />
                          ) : (
                            <Stethoscope className="w-5 h-5 text-sky-600" />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <div className={`text-sm truncate transition-colors ${
                                isSelected ? "text-sky-900" : "text-slate-900"
                              }`} style={{ fontWeight: 600 }}>
                                {a.doctor}
                              </div>
                              <div className={`text-xs mt-0.5 ${
                                isSelected ? "text-sky-700" : "text-slate-500"
                              }`}>
                                {a.specialty}
                              </div>
                            </div>
                            {a.price === 0 && (
                              <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 text-xs shrink-0" style={{ fontWeight: 600 }}>
                                Miễn phí
                              </span>
                            )}
                          </div>
                          <div className={`flex items-center gap-3 mt-2 text-xs flex-wrap ${
                            isSelected ? "text-sky-600" : "text-slate-500"
                          }`}>
                            <span className="flex items-center gap-1">
                              <Calendar className="w-3 h-3" /> {a.date}
                            </span>
                            <span className="flex items-center gap-1">
                              <Clock className="w-3 h-3" /> {a.time}
                            </span>
                            <span className="flex items-center gap-1">
                              <ModeIcon className="w-3 h-3" />
                              {a.mode === "online" ? "Online" : "Tại phòng khám"}
                            </span>
                            <span className="flex items-center gap-1">
                              <User className="w-3 h-3" /> {a.member}
                            </span>
                          </div>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <div>
            <div className="text-sm text-slate-700 mb-2" style={{ fontWeight: 600 }}>
              Mức độ hài lòng *
            </div>
            <div className="flex items-center gap-1.5">
              {[1, 2, 3, 4, 5].map((n) => {
                const filled = (hover || rating) >= n;
                return (
                  <button
                    key={n}
                    onMouseEnter={() => setHover(n)}
                    onMouseLeave={() => setHover(0)}
                    onClick={() => setRating(n)}
                    className="p-1 transition-transform hover:scale-110"
                  >
                    <Star
                      className={`w-8 h-8 transition-colors ${
                        filled ? "fill-amber-400 text-amber-400" : "text-slate-300"
                      }`}
                    />
                  </button>
                );
              })}
              {rating > 0 && (
                <span className="ml-2 text-sm text-slate-600" style={{ fontWeight: 500 }}>
                  {["Tệ", "Chưa hài lòng", "Bình thường", "Hài lòng", "Xuất sắc"][rating - 1]}
                </span>
              )}
            </div>
          </div>

          <div>
            <div className="text-sm text-slate-700 mb-2" style={{ fontWeight: 600 }}>
              Tiêu chí nổi bật (tuỳ chọn)
            </div>
            <div className="flex flex-wrap gap-2">
              {TAGS.map((t) => {
                const on = tags.includes(t);
                return (
                  <button
                    key={t}
                    onClick={() => toggleTag(t)}
                    className={`px-3 h-8 rounded-full text-sm border transition-all ${
                      on
                        ? "bg-sky-600 text-white border-sky-600 shadow-sm"
                        : "bg-white text-slate-600 border-slate-200 hover:border-sky-300 hover:bg-sky-50"
                    }`}
                  >
                    {t}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <div className="text-sm text-slate-700 mb-2" style={{ fontWeight: 600 }}>
              Nhận xét chi tiết (tuỳ chọn)
            </div>
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              rows={4}
              placeholder="Chia sẻ trải nghiệm của bạn về dịch vụ khám bệnh, thái độ bác sĩ, cơ sở vật chất..."
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-sky-400 focus:ring-2 focus:ring-sky-100 resize-none"
            />
            <div className="text-xs text-slate-400 mt-1">{comment.length}/500 ký tự</div>
          </div>

          <div className="p-3 rounded-xl bg-sky-50 border border-sky-100 text-xs text-sky-800 flex items-start gap-2">
            <MessageSquareHeart className="w-4 h-4 mt-0.5 shrink-0 text-sky-600" />
            <span>
              Phản hồi của bạn giúp chúng tôi cải thiện chất lượng dịch vụ và hỗ trợ các bệnh nhân khác đưa ra lựa
              chọn phù hợp.
            </span>
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-slate-100">
            <p className="text-xs text-slate-500">
              {!valid ? "Hãy chọn lịch khám và đánh giá ít nhất 1 sao." : "Sẵn sàng gửi đánh giá."}
            </p>
            <button
              disabled={!valid}
              onClick={submit}
              className="px-5 h-10 rounded-xl bg-sky-600 hover:bg-sky-700 disabled:bg-slate-200 disabled:text-slate-400 text-white text-sm inline-flex items-center gap-2 transition-colors"
              style={{ fontWeight: 600 }}
            >
              <Send className="w-4 h-4" /> Gửi đánh giá
            </button>
          </div>
        </div>

        {/* History */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center gap-2">
            <Stethoscope className="w-4 h-4 text-sky-600" />
            <h3 className="text-slate-900" style={{ fontSize: "16px", fontWeight: 600 }}>
              Đánh giá đã gửi
            </h3>
            <span className="px-2 py-0.5 rounded-full bg-sky-100 text-sky-700 text-xs ml-auto" style={{ fontWeight: 600 }}>
              {history.length}
            </span>
          </div>
          {history.length === 0 ? (
            <div className="px-5 py-12 text-center text-sm text-slate-500">
              <Star className="w-10 h-10 mx-auto mb-2 text-slate-300" />
              <div>Bạn chưa gửi đánh giá nào.</div>
            </div>
          ) : (
            <ul className="p-3 space-y-2 max-h-[560px] overflow-y-auto">
              {history.map((h) => (
                <li key={h.id} className="rounded-xl border border-slate-100 p-3 hover:bg-slate-50 transition-colors">
                  <div className="flex items-center justify-between gap-2">
                    <div className="text-sm text-slate-900 truncate" style={{ fontWeight: 600 }}>
                      {h.doctor}
                    </div>
                    <div className="text-xs text-slate-400 shrink-0">{h.date}</div>
                  </div>
                  <div className="text-xs text-slate-500 mt-0.5">{h.specialty}</div>
                  <div className="flex items-center gap-0.5 mt-1.5">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <Star
                        key={n}
                        className={`w-3.5 h-3.5 ${
                          h.rating >= n ? "fill-amber-400 text-amber-400" : "text-slate-200"
                        }`}
                      />
                    ))}
                  </div>
                  {h.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-2">
                      {h.tags.map((t) => (
                        <span
                          key={t}
                          className="text-[10px] px-1.5 py-0.5 rounded-full bg-sky-50 text-sky-700 border border-sky-100"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  )}
                  {h.comment && (
                    <p className="text-xs text-slate-600 mt-2 line-clamp-3 leading-relaxed">"{h.comment}"</p>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {toast && (
        <div className="fixed bottom-6 right-6 bg-sky-600 text-white px-4 py-3 rounded-xl shadow-lg flex items-center gap-2 animate-in slide-in-from-bottom-4 z-50">
          <CheckCircle2 className="w-5 h-5" />{" "}
          <span className="text-sm" style={{ fontWeight: 500 }}>
            {toast}
          </span>
        </div>
      )}
    </div>
  );
}
