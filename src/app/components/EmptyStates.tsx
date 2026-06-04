import { ArrowRight } from "lucide-react";

/* ───────────────── SVG Illustrations (120×120) ───────────────── */

function CalendarPlusSvg() {
  return (
    <svg viewBox="0 0 120 120" width="120" height="120" fill="none" aria-hidden>
      <circle cx="60" cy="60" r="56" fill="#E0F2FE" />
      <rect x="32" y="34" width="56" height="52" rx="8" fill="#FFFFFF" stroke="#0EA5E9" strokeWidth="2" />
      <rect x="32" y="34" width="56" height="14" rx="8" fill="#0EA5E9" />
      <rect x="42" y="28" width="4" height="14" rx="2" fill="#0369A1" />
      <rect x="74" y="28" width="4" height="14" rx="2" fill="#0369A1" />
      <line x1="32" y1="58" x2="88" y2="58" stroke="#BAE6FD" strokeWidth="1.5" />
      <circle cx="60" cy="72" r="11" fill="#0EA5E9" />
      <line x1="60" y1="66" x2="60" y2="78" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" />
      <line x1="54" y1="72" x2="66" y2="72" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}

function BellSleepSvg() {
  return (
    <svg viewBox="0 0 120 120" width="120" height="120" fill="none" aria-hidden>
      <circle cx="60" cy="60" r="56" fill="#F1F5F9" />
      <path
        d="M44 70V58a16 16 0 0 1 32 0v12l4 6H40l4-6Z"
        fill="#FFFFFF"
        stroke="#64748B"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <path d="M54 80a6 6 0 0 0 12 0" stroke="#64748B" strokeWidth="2.5" strokeLinecap="round" fill="none" />
      <circle cx="60" cy="42" r="2.5" fill="#64748B" />
      <text x="82" y="48" fill="#94A3B8" fontSize="11" fontWeight="700">z</text>
      <text x="88" y="40" fill="#94A3B8" fontSize="9" fontWeight="700">z</text>
      <text x="92" y="32" fill="#CBD5E1" fontSize="7" fontWeight="700">z</text>
    </svg>
  );
}

function StethoscopeCheckSvg() {
  return (
    <svg viewBox="0 0 120 120" width="120" height="120" fill="none" aria-hidden>
      <circle cx="60" cy="60" r="56" fill="#EDE9FE" />
      <path
        d="M40 36v18a14 14 0 0 0 28 0V36"
        stroke="#7C3AED"
        strokeWidth="3"
        strokeLinecap="round"
        fill="none"
      />
      <line x1="40" y1="36" x2="34" y2="36" stroke="#7C3AED" strokeWidth="3" strokeLinecap="round" />
      <line x1="68" y1="36" x2="74" y2="36" stroke="#7C3AED" strokeWidth="3" strokeLinecap="round" />
      <path
        d="M54 72c0 8 6 14 14 14s14-6 14-14"
        stroke="#7C3AED"
        strokeWidth="3"
        strokeLinecap="round"
        fill="none"
      />
      <circle cx="82" cy="76" r="9" fill="#FFFFFF" stroke="#7C3AED" strokeWidth="3" />
      <circle cx="82" cy="76" r="3.5" fill="#7C3AED" />
      <circle cx="36" cy="80" r="11" fill="#10B981" />
      <path
        d="M30.5 80.5l4 4 7.5-8"
        stroke="#FFFFFF"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
    </svg>
  );
}

function ChatHeartSvg() {
  return (
    <svg viewBox="0 0 120 120" width="120" height="120" fill="none" aria-hidden>
      <circle cx="60" cy="60" r="56" fill="#E0F2FE" />
      <path
        d="M30 50a14 14 0 0 1 14-14h32a14 14 0 0 1 14 14v18a14 14 0 0 1-14 14H58l-12 10v-10h-2A14 14 0 0 1 30 68V50Z"
        fill="#FFFFFF"
        stroke="#0EA5E9"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <path
        d="M60 70s-10-5.5-10-13.5a5.5 5.5 0 0 1 10-3 5.5 5.5 0 0 1 10 3C70 64.5 60 70 60 70Z"
        fill="#0EA5E9"
      />
    </svg>
  );
}

function FileMedicalSvg() {
  return (
    <svg viewBox="0 0 120 120" width="120" height="120" fill="none" aria-hidden>
      <circle cx="60" cy="60" r="56" fill="#D1FAE5" />
      <path
        d="M40 32h26l14 14v40a4 4 0 0 1-4 4H40a4 4 0 0 1-4-4V36a4 4 0 0 1 4-4Z"
        fill="#FFFFFF"
        stroke="#10B981"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <path d="M66 32v14h14" stroke="#10B981" strokeWidth="2.5" strokeLinejoin="round" fill="none" />
      <rect x="54" y="58" width="8" height="24" rx="1.5" fill="#10B981" />
      <rect x="46" y="66" width="24" height="8" rx="1.5" fill="#10B981" />
    </svg>
  );
}

/* ───────────────── EmptyState component ───────────────── */

type EmptyStateProps = {
  illustration: React.ReactNode;
  heading: string;
  subtext: string;
  primary?: { label: string; tone: "sky" | "violet" | "emerald"; variant?: "filled" | "outlined"; onClick?: () => void };
  secondary?: { label: string; tone: "sky" | "violet" | "emerald"; onClick?: () => void };
};

const TONE = {
  sky: {
    filled: "bg-gradient-to-r from-cyan-500 to-sky-500 hover:from-cyan-600 hover:to-sky-600 text-white shadow-sm shadow-sky-500/30",
    outlined: "border border-sky-400 text-sky-600 hover:bg-sky-50",
    text: "text-sky-600 hover:text-sky-700",
  },
  violet: {
    filled: "bg-gradient-to-r from-violet-600 to-fuchsia-500 hover:from-violet-700 hover:to-fuchsia-600 text-white shadow-sm shadow-violet-500/30",
    outlined: "border border-violet-400 text-violet-600 hover:bg-violet-50",
    text: "text-violet-600 hover:text-violet-700",
  },
  emerald: {
    filled: "bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white shadow-sm shadow-emerald-500/30",
    outlined: "border border-emerald-400 text-emerald-600 hover:bg-emerald-50",
    text: "text-emerald-600 hover:text-emerald-700",
  },
} as const;

export function EmptyState({ illustration, heading, subtext, primary, secondary }: EmptyStateProps) {
  return (
    <div className="w-[320px] mx-auto flex flex-col items-center text-center py-3">
      <div className="mb-3 [&>svg]:w-24 [&>svg]:h-24">{illustration}</div>
      <h3 className="text-slate-800" style={{ fontSize: "16px", fontWeight: 600 }}>
        {heading}
      </h3>
      <p className="text-slate-500 mt-1.5" style={{ fontSize: "14px", lineHeight: 1.5 }}>
        {subtext}
      </p>
      {(primary || secondary) && (
        <div className="mt-4 flex flex-col items-center gap-1.5">
          {primary && (
            <button
              onClick={primary.onClick}
              className={`px-4 h-9 rounded-xl inline-flex items-center gap-1.5 transition-all ${
                TONE[primary.tone][primary.variant ?? "filled"]
              }`}
              style={{ fontWeight: 600, fontSize: "13px" }}
            >
              {primary.label} <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
          {secondary && (
            <button
              onClick={secondary.onClick}
              className={`text-xs ${TONE[secondary.tone].text}`}
              style={{ fontWeight: 500 }}
            >
              {secondary.label}
            </button>
          )}
        </div>
      )}
    </div>
  );
}

/* ───────────────── Showcase grid ───────────────── */

export function EmptyStatesShowcase() {
  const items: { label: string; node: React.ReactNode }[] = [
    {
      label: "1. Bệnh nhân — Chưa có lịch khám",
      node: (
        <EmptyState
          illustration={<CalendarPlusSvg />}
          heading="Chưa có lịch khám nào"
          subtext="Bắt đầu bằng cuộc tư vấn miễn phí với AI hoặc đặt lịch trực tiếp."
          primary={{ label: "Đặt lịch khám", tone: "sky" }}
          secondary={{ label: "Thử chatbot miễn phí →", tone: "sky" }}
        />
      ),
    },
    {
      label: "2. Thông báo — Trống",
      node: (
        <EmptyState
          illustration={<BellSleepSvg />}
          heading="Không có thông báo mới"
          subtext="Bạn đã xem hết rồi. Chúng tôi sẽ nhắc khi có lịch khám hoặc tin nhắn mới."
        />
      ),
    },
    {
      label: "3. Bác sĩ — Hàng đợi trống",
      node: (
        <EmptyState
          illustration={<StethoscopeCheckSvg />}
          heading="Không có bệnh nhân đang chờ"
          subtext="Ca khám hôm nay đã hoàn thành hoặc chưa có lịch mới."
          primary={{ label: "Xem lịch tuần tới", tone: "violet", variant: "outlined" }}
        />
      ),
    },
    {
      label: "4. Tin nhắn — Trống",
      node: (
        <EmptyState
          illustration={<ChatHeartSvg />}
          heading="Chưa có tin nhắn nào"
          subtext="Nhắn tin với bác sĩ gia đình của bạn hoặc hỏi AI bất kỳ lúc nào."
          primary={{ label: "Nhắn tin với bác sĩ", tone: "sky" }}
        />
      ),
    },
    {
      label: "5. Hồ sơ y tế — Bệnh nhân mới",
      node: (
        <EmptyState
          illustration={<FileMedicalSvg />}
          heading="Hồ sơ y tế đang trống"
          subtext="Hoàn thành buổi khám đầu tiên để bắt đầu lưu trữ lịch sử sức khỏe của bạn."
          primary={{ label: "Đặt lịch khám đầu tiên", tone: "emerald" }}
        />
      ),
    },
  ];

  return (
    <div className="min-h-screen bg-[#F5F7FA] p-6 lg:p-10">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <h2 className="text-slate-900" style={{ fontSize: "28px", fontWeight: 700 }}>
            Empty States
          </h2>
          <p className="text-slate-500 mt-1">
            Thư viện 5 trạng thái rỗng dùng chung cho FamilyCare — minh họa SVG hình học, thông điệp ấm áp, CTA rõ ngữ cảnh.
          </p>
        </div>
        <div className="grid sm:grid-cols-2 gap-5">
          {items.map((it) => (
            <div
              key={it.label}
              className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden"
            >
              <div className="px-4 py-2 border-b border-slate-100 bg-slate-50/60">
                <span className="text-[10px] text-slate-500 tracking-wider" style={{ fontWeight: 600, letterSpacing: "0.08em" }}>
                  {it.label.toUpperCase()}
                </span>
              </div>
              <div className="px-3 py-4 flex items-center justify-center min-h-[280px]">
                {it.node}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* Named exports for individual reuse */
export const EmptyNoAppointments = (props: { onBook?: () => void; onChatbot?: () => void }) => (
  <EmptyState
    illustration={<CalendarPlusSvg />}
    heading="Chưa có lịch khám nào"
    subtext="Bắt đầu bằng cuộc tư vấn miễn phí với AI hoặc đặt lịch trực tiếp."
    primary={{ label: "Đặt lịch khám", tone: "sky", onClick: props.onBook }}
    secondary={{ label: "Thử chatbot miễn phí →", tone: "sky", onClick: props.onChatbot }}
  />
);

export const EmptyNoNotifications = () => (
  <EmptyState
    illustration={<BellSleepSvg />}
    heading="Không có thông báo mới"
    subtext="Bạn đã xem hết rồi. Chúng tôi sẽ nhắc khi có lịch khám hoặc tin nhắn mới."
  />
);

export const EmptyNoQueue = (props: { onWeek?: () => void }) => (
  <EmptyState
    illustration={<StethoscopeCheckSvg />}
    heading="Không có bệnh nhân đang chờ"
    subtext="Ca khám hôm nay đã hoàn thành hoặc chưa có lịch mới."
    primary={{ label: "Xem lịch tuần tới", tone: "violet", variant: "outlined", onClick: props.onWeek }}
  />
);

export const EmptyNoMessages = (props: { onMessage?: () => void }) => (
  <EmptyState
    illustration={<ChatHeartSvg />}
    heading="Chưa có tin nhắn nào"
    subtext="Nhắn tin với bác sĩ gia đình của bạn hoặc hỏi AI bất kỳ lúc nào."
    primary={{ label: "Nhắn tin với bác sĩ", tone: "sky", onClick: props.onMessage }}
  />
);

export const EmptyNoRecords = (props: { onBook?: () => void }) => (
  <EmptyState
    illustration={<FileMedicalSvg />}
    heading="Hồ sơ y tế đang trống"
    subtext="Hoàn thành buổi khám đầu tiên để bắt đầu lưu trữ lịch sử sức khỏe của bạn."
    primary={{ label: "Đặt lịch khám đầu tiên", tone: "emerald", onClick: props.onBook }}
  />
);
