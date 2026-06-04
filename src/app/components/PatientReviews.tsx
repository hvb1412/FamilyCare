import { useState } from "react";
import {
  Star,
  ThumbsUp,
  Clock,
  Smile,
  Heart,
  TrendingUp,
  Stethoscope,
  Video,
  Building2,
  CheckCircle2,
  Send,
  X,
  AlertCircle,
  Calendar,
  User,
} from "lucide-react";
import { ImageWithFallback } from "./figma/ImageWithFallback";
import type { BookedAppt } from "../App";

/* ─── Types ─────────────────────────────────────────────────── */
type Review = {
  id: string;
  appointmentId: string;
  doctor: string;
  specialty: string;
  date: string;
  rating: number;
  tags: string[];
  comment: string;
  createdAt: string;
};

type PendingReview = {
  appointment: BookedAppt;
  canReview: boolean;
  reason?: string;
};

/* ─── Seed data ─────────────────────────────────────────────── */
const SUBMITTED_REVIEWS: Review[] = [
  {
    id: "r1",
    appointmentId: "past-1",
    doctor: "BS. Nguyễn Ngọc Anh",
    specialty: "Bác sĩ gia đình",
    date: "28/04/2026",
    rating: 5,
    tags: ["Nhiệt tình", "Giải thích rõ ràng", "Đúng giờ"],
    comment: "Bác sĩ rất tận tâm, giải thích kỹ càng về tình trạng sức khỏe và cách dùng thuốc. Rất hài lòng!",
    createdAt: "29/04/2026",
  },
  {
    id: "r2",
    appointmentId: "past-2",
    doctor: "BS. Lê Thu Hằng",
    specialty: "Nhi khoa",
    date: "10/04/2026",
    rating: 5,
    tags: ["Thân thiện với trẻ", "Kinh nghiệm", "Giải thích rõ ràng"],
    comment: "Bác sĩ rất giỏi với trẻ nhỏ, con tôi không hề sợ mà còn rất thoải mái. Khám và tư vấn rất kỹ.",
    createdAt: "11/04/2026",
  },
];

const REVIEW_TAGS = [
  { label: "Nhiệt tình", icon: Heart },
  { label: "Đúng giờ", icon: Clock },
  { label: "Giải thích rõ ràng", icon: TrendingUp },
  { label: "Kinh nghiệm", icon: Stethoscope },
  { label: "Thân thiện", icon: Smile },
  { label: "Chuyên môn cao", icon: Star },
  { label: "Thân thiện với trẻ", icon: Smile },
  { label: "Tận tâm", icon: Heart },
];

/* ─── Helper: check if appointment can be reviewed ─────────── */
function canReviewAppointment(apt: BookedAppt): { can: boolean; reason?: string } {
  // Parse date DD/MM/YYYY
  const [day, month, year] = apt.date.split("/").map(Number);
  const aptDate = new Date(year, month - 1, day);
  const today = new Date(2026, 4, 4); // May 4, 2026

  if (aptDate > today) {
    return { can: false, reason: "Chưa đến ngày khám" };
  }

  // Check if already reviewed
  const alreadyReviewed = SUBMITTED_REVIEWS.some((r) => r.appointmentId === apt.id);
  if (alreadyReviewed) {
    return { can: false, reason: "Đã đánh giá" };
  }

  return { can: true };
}

/* ═══════════════════════════════════════════════════════════════
   Main Component
═══════════════════════════════════════════════════════════════ */
export function PatientReviews({ appointments }: { appointments: BookedAppt[] }) {
  const [activeTab, setActiveTab] = useState<"pending" | "submitted">("pending");
  const [reviewingAppt, setReviewingAppt] = useState<BookedAppt | null>(null);

  const pendingReviews: PendingReview[] = appointments
    .map((apt) => {
      const check = canReviewAppointment(apt);
      return { appointment: apt, canReview: check.can, reason: check.reason };
    })
    .filter((p) => p.canReview || p.reason === "Đã đánh giá")
    .sort((a, b) => {
      // Can review first
      if (a.canReview && !b.canReview) return -1;
      if (!a.canReview && b.canReview) return 1;
      return 0;
    });

  const canReviewCount = pendingReviews.filter((p) => p.canReview).length;

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div>
        <h2 className="text-slate-900" style={{ fontSize: "28px", fontWeight: 700 }}>
          Đánh giá bác sĩ
        </h2>
        <p className="text-slate-500 mt-1">
          Chia sẻ trải nghiệm của bạn giúp cộng đồng tìm được bác sĩ phù hợp
        </p>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-slate-200">
        <button
          onClick={() => setActiveTab("pending")}
          className={`px-4 py-2.5 text-sm border-b-2 transition-colors ${
            activeTab === "pending"
              ? "border-sky-500 text-sky-700"
              : "border-transparent text-slate-500 hover:text-slate-700"
          }`}
          style={{ fontWeight: activeTab === "pending" ? 600 : 400 }}
        >
          Chờ đánh giá
          {canReviewCount > 0 && (
            <span className="ml-2 px-2 py-0.5 rounded-full bg-sky-100 text-sky-700 text-xs" style={{ fontWeight: 600 }}>
              {canReviewCount}
            </span>
          )}
        </button>
        <button
          onClick={() => setActiveTab("submitted")}
          className={`px-4 py-2.5 text-sm border-b-2 transition-colors ${
            activeTab === "submitted"
              ? "border-sky-500 text-sky-700"
              : "border-transparent text-slate-500 hover:text-slate-700"
          }`}
          style={{ fontWeight: activeTab === "submitted" ? 600 : 400 }}
        >
          Đã đánh giá ({SUBMITTED_REVIEWS.length})
        </button>
      </div>

      {/* Content */}
      {activeTab === "pending" ? (
        <PendingReviewsTab reviews={pendingReviews} onReview={setReviewingAppt} />
      ) : (
        <SubmittedReviewsTab reviews={SUBMITTED_REVIEWS} />
      )}

      {/* Review modal */}
      {reviewingAppt && (
        <ReviewModal
          appointment={reviewingAppt}
          onClose={() => setReviewingAppt(null)}
          onSubmit={(review) => {
            console.log("Submitted review:", review);
            SUBMITTED_REVIEWS.unshift(review);
            setReviewingAppt(null);
            setActiveTab("submitted");
          }}
        />
      )}
    </div>
  );
}

/* ─── Pending Reviews Tab ─────────────────────────────────────── */
function PendingReviewsTab({
  reviews,
  onReview,
}: {
  reviews: PendingReview[];
  onReview: (apt: BookedAppt) => void;
}) {
  const canReview = reviews.filter((r) => r.canReview);
  const alreadyReviewed = reviews.filter((r) => !r.canReview);

  return (
    <div className="space-y-5">
      {canReview.length === 0 && alreadyReviewed.length === 0 && (
        <div className="py-16 text-center">
          <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center mx-auto mb-3">
            <Star className="w-8 h-8 text-slate-300" />
          </div>
          <div className="text-slate-400 text-sm">Chưa có lịch khám nào để đánh giá</div>
        </div>
      )}

      {canReview.length > 0 && (
        <div className="space-y-3">
          <div className="text-sm text-slate-600" style={{ fontWeight: 600 }}>
            Có thể đánh giá ngay ({canReview.length})
          </div>
          {canReview.map((pr) => (
            <PendingReviewCard key={pr.appointment.id} review={pr} onReview={() => onReview(pr.appointment)} />
          ))}
        </div>
      )}

      {alreadyReviewed.length > 0 && (
        <div className="space-y-3">
          <div className="text-sm text-slate-600" style={{ fontWeight: 600 }}>
            Đã đánh giá
          </div>
          {alreadyReviewed.map((pr) => (
            <PendingReviewCard key={pr.appointment.id} review={pr} onReview={() => {}} />
          ))}
        </div>
      )}
    </div>
  );
}

function PendingReviewCard({ review, onReview }: { review: PendingReview; onReview: () => void }) {
  const { appointment, canReview, reason } = review;
  const ModeIcon = appointment.mode === "online" ? Video : Building2;

  return (
    <div className="p-5 rounded-2xl bg-white border border-slate-200 hover:shadow-md transition-shadow">
      <div className="flex items-start gap-4">
        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-sky-100 to-emerald-100 flex items-center justify-center shrink-0">
          <Stethoscope className="w-6 h-6 text-sky-600" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-3 flex-wrap">
            <div>
              <div className="text-slate-900" style={{ fontWeight: 600 }}>
                {appointment.doctor}
              </div>
              <div className="text-sm text-slate-500 mt-0.5">{appointment.specialty}</div>
            </div>
            {canReview ? (
              <button
                onClick={onReview}
                className="px-4 py-2 rounded-xl bg-sky-500 hover:bg-sky-600 text-white text-sm flex items-center gap-1.5 transition-colors"
                style={{ fontWeight: 600 }}
              >
                <Star className="w-4 h-4" /> Đánh giá
              </button>
            ) : (
              <span className="px-3 py-1.5 rounded-full bg-emerald-100 text-emerald-700 text-xs flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" /> {reason}
              </span>
            )}
          </div>

          <div className="flex items-center gap-3 mt-3 text-sm text-slate-500 flex-wrap">
            <span className="flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5" /> {appointment.date}
            </span>
            <span className="flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5" /> {appointment.time}
            </span>
            <span className="flex items-center gap-1.5">
              <ModeIcon className="w-3.5 h-3.5" />
              {appointment.mode === "online" ? "Online" : "Tại phòng khám"}
            </span>
            <span className="flex items-center gap-1.5">
              <User className="w-3.5 h-3.5" /> {appointment.member}
            </span>
          </div>

          <div className="mt-2 text-xs text-slate-400">Lý do: {appointment.reason}</div>
        </div>
      </div>
    </div>
  );
}

/* ─── Submitted Reviews Tab ────────────────────────────────────── */
function SubmittedReviewsTab({ reviews }: { reviews: Review[] }) {
  if (reviews.length === 0) {
    return (
      <div className="py-16 text-center">
        <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center mx-auto mb-3">
          <Star className="w-8 h-8 text-slate-300" />
        </div>
        <div className="text-slate-400 text-sm">Chưa có đánh giá nào</div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {reviews.map((review) => (
        <SubmittedReviewCard key={review.id} review={review} />
      ))}
    </div>
  );
}

function SubmittedReviewCard({ review }: { review: Review }) {
  return (
    <div className="p-5 rounded-2xl bg-white border border-slate-200">
      <div className="flex items-start gap-4">
        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-100 to-orange-100 flex items-center justify-center shrink-0">
          <Star className="w-6 h-6 text-amber-600 fill-amber-600" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="text-slate-900" style={{ fontWeight: 600 }}>
                {review.doctor}
              </div>
              <div className="text-sm text-slate-500">{review.specialty}</div>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star
                  key={i}
                  className={`w-4 h-4 ${
                    i < review.rating ? "text-amber-400 fill-amber-400" : "text-slate-200 fill-slate-200"
                  }`}
                />
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2 mt-2 text-xs text-slate-400">
            <Calendar className="w-3 h-3" /> Khám ngày {review.date}
            <span>·</span>
            Đánh giá {review.createdAt}
          </div>

          {review.tags.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-3">
              {review.tags.map((tag) => (
                <span
                  key={tag}
                  className="px-2.5 py-1 rounded-full bg-sky-50 text-sky-700 text-xs border border-sky-100"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}

          {review.comment && (
            <div className="mt-3 p-3 rounded-xl bg-slate-50 text-sm text-slate-700 leading-relaxed">
              "{review.comment}"
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ─── Review Modal ──────────────────────────────────────────────── */
function ReviewModal({
  appointment,
  onClose,
  onSubmit,
}: {
  appointment: BookedAppt;
  onClose: () => void;
  onSubmit: (review: Review) => void;
}) {
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [comment, setComment] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (rating === 0) return;

    const review: Review = {
      id: `r-${Date.now()}`,
      appointmentId: appointment.id,
      doctor: appointment.doctor,
      specialty: appointment.specialty,
      date: appointment.date,
      rating,
      tags: selectedTags,
      comment,
      createdAt: new Date().toLocaleDateString("vi-VN"),
    };

    onSubmit(review);
  };

  const toggleTag = (tag: string) => {
    setSelectedTags((prev) => (prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]));
  };

  const canSubmit = rating > 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="absolute inset-0 bg-black/25 backdrop-blur-sm" />
      <div
        className="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-slate-100">
          <div>
            <h3 className="text-slate-900" style={{ fontWeight: 700, fontSize: "18px" }}>
              Đánh giá bác sĩ
            </h3>
            <p className="text-sm text-slate-500 mt-0.5">{appointment.doctor}</p>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg hover:bg-slate-100 flex items-center justify-center text-slate-400"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <form onSubmit={handleSubmit} className="p-5 space-y-5">
          {/* Appointment info */}
          <div className="p-3 rounded-xl bg-sky-50 border border-sky-100 text-sm text-sky-800">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5" /> {appointment.date}
              </span>
              <span>·</span>
              <span className="flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" /> {appointment.time}
              </span>
              <span>·</span>
              <span>{appointment.specialty}</span>
            </div>
          </div>

          {/* Rating stars */}
          <div className="text-center space-y-2">
            <div className="text-sm text-slate-600" style={{ fontWeight: 600 }}>
              Bạn đánh giá như thế nào? *
            </div>
            <div className="flex items-center justify-center gap-2">
              {Array.from({ length: 5 }).map((_, i) => {
                const starValue = i + 1;
                const filled = (hoverRating || rating) >= starValue;
                return (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setRating(starValue)}
                    onMouseEnter={() => setHoverRating(starValue)}
                    onMouseLeave={() => setHoverRating(0)}
                    className="transition-transform hover:scale-110"
                  >
                    <Star
                      className={`w-10 h-10 transition-colors ${
                        filled ? "text-amber-400 fill-amber-400" : "text-slate-200 fill-slate-200"
                      }`}
                    />
                  </button>
                );
              })}
            </div>
            {rating > 0 && (
              <div className="text-sm text-amber-600" style={{ fontWeight: 600 }}>
                {rating === 5
                  ? "Xuất sắc!"
                  : rating === 4
                  ? "Rất tốt"
                  : rating === 3
                  ? "Tốt"
                  : rating === 2
                  ? "Tạm được"
                  : "Cần cải thiện"}
              </div>
            )}
          </div>

          {/* Tags */}
          {rating > 0 && (
            <div className="space-y-2">
              <div className="text-sm text-slate-600" style={{ fontWeight: 600 }}>
                Điểm nổi bật (tuỳ chọn)
              </div>
              <div className="flex flex-wrap gap-2">
                {REVIEW_TAGS.map((tag) => {
                  const Icon = tag.icon;
                  const selected = selectedTags.includes(tag.label);
                  return (
                    <button
                      key={tag.label}
                      type="button"
                      onClick={() => toggleTag(tag.label)}
                      className={`px-3 py-1.5 rounded-full text-sm border transition-all flex items-center gap-1.5 ${
                        selected
                          ? "bg-sky-500 text-white border-sky-500"
                          : "bg-white text-slate-600 border-slate-200 hover:border-sky-300"
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      {tag.label}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Comment */}
          {rating > 0 && (
            <div className="space-y-2">
              <div className="text-sm text-slate-600" style={{ fontWeight: 600 }}>
                Chia sẻ chi tiết (tuỳ chọn)
              </div>
              <textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                rows={4}
                placeholder="Chia sẻ trải nghiệm của bạn để giúp cộng đồng..."
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 outline-none focus:border-sky-400 focus:ring-2 focus:ring-sky-100 text-sm resize-none"
              />
              <div className="text-xs text-slate-400">{comment.length}/500 ký tự</div>
            </div>
          )}

          {/* Alert */}
          <div className="p-3 rounded-xl bg-amber-50 border border-amber-100 text-xs text-amber-800 flex items-start gap-2">
            <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
            <span>
              Đánh giá của bạn sẽ được công khai và giúp bệnh nhân khác tìm được bác sĩ phù hợp. Vui lòng đánh giá
              khách quan.
            </span>
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 text-sm"
              style={{ fontWeight: 600 }}
            >
              Huỷ
            </button>
            <button
              type="submit"
              disabled={!canSubmit}
              className="flex-1 py-2.5 rounded-xl bg-sky-500 hover:bg-sky-600 disabled:bg-slate-200 disabled:text-slate-400 text-white text-sm flex items-center justify-center gap-1.5 transition-colors"
              style={{ fontWeight: 600 }}
            >
              <Send className="w-4 h-4" />
              Gửi đánh giá
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
