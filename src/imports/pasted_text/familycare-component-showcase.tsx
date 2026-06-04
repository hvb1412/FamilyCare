Build a React + Tailwind CSS component showcase page for FamilyCare,
a Vietnamese healthcare web app.

Tech: React functional components, Tailwind CSS only (no extra libraries).
Primary color: sky-500 (#0ea5e9).
Role accent colors: Patient=sky, Doctor=violet, Clinic=emerald, Consult=amber.

Render 4 sections stacked vertically on a single scrollable page
with a sticky section nav at the top. Light gray page background (#f8fafc).

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
SECTION 1 — BUTTONS
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Show a grid of all button variants with labels underneath each one.

4 variants × 3 sizes = 12 buttons, plus 1 icon-only button:

Primary (bg-sky-500 text-white hover:bg-sky-600)
Secondary (bg-white border border-slate-200 text-slate-700 hover:bg-slate-50)
Ghost (bg-transparent text-sky-500 hover:bg-sky-50)
Danger (bg-white border border-red-200 text-red-600 hover:bg-red-50)

Sizes:
  sm → h-9 px-4 text-sm rounded-xl
  md → h-11 px-6 text-sm rounded-xl  ← default
  lg → h-12 px-7 text-base rounded-xl

Icon-only: w-10 h-10 rounded-xl bg-white border border-slate-200
  showing a bell icon (use an SVG inline bell icon)

All buttons: font-medium, transition-colors duration-150.
Label each button below it in 11px slate-400 text, e.g. "Primary / MD".

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
SECTION 2 — PAGE HEADERS
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Show 4 header variants stacked, each inside a white rounded-2xl border
border-slate-200 p-6 card so they're visually separated.

Variant A — Simple
  Title: "Hỗ trợ khẩn cấp" (text-2xl font-bold text-slate-900)
  Subtitle: "Bình tĩnh — chúng tôi sẽ giúp bạn từng bước" (text-sm text-slate-500 mt-1)

Variant B — With Back Button
  Back: "← Quay lại tư vấn" (text-sm text-slate-500 hover:text-sky-600 mb-2 inline-flex)
  Title: "Kết quả phân tích triệu chứng"
  Subtitle: "Dựa trên cuộc trò chuyện với AI"

Variant C — Dashboard (With Eyebrow + Right Action)
  Eyebrow: "BẢNG ĐIỀU KHIỂN · THỨ BA, 03/06"
    (text-xs font-semibold tracking-widest text-emerald-600 uppercase mb-1)
  Title: "Chào buổi chiều, Việt Anh 👋"
  Subtitle: "Đây là 4 việc cần bạn xử lý hôm nay."
  Right side: a bell icon button (icon-only style from Section 1) with a red dot badge

Variant D — Minimal
  Title only: "Đặt lịch khám" (text-2xl font-bold text-slate-900)
  No subtitle.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
SECTION 3 — CARDS
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Show 3 card types in a responsive grid (3 columns on desktop, 1 on mobile).

Content Card (bg-white rounded-2xl border border-slate-200 p-6)
  Title: "Hồ sơ bệnh nhân" (text-base font-semibold text-slate-800)
  Body: "Lê Quốc Bảo · BA-2026-0143" (text-sm text-slate-500 mt-1)
  Footer: a Ghost button "Xem chi tiết →"

Highlight Card — 4 color variants in a 2×2 sub-grid:
  sky-50 bg + sky-200 border: icon (calendar) + "Lịch hẹn hôm nay" + "6"
  emerald-50 + emerald-200: icon (check) + "Đã hoàn thành" + "4"
  amber-50 + amber-200: icon (clock) + "Đang chờ" + "2"
  rose-50 + rose-200: icon (alert) + "Cần xử lý" + "3"
  Each: rounded-2xl p-5, icon 20px in a 36px circle matching bg color

List Row — show 3 rows inside a white rounded-2xl border card:
  Each row: flex items-center gap-3 px-4 py-3 hover:bg-slate-50 rounded-xl cursor-pointer
  Left: 36px rounded-lg avatar placeholder (bg-slate-100)
  Middle: name (text-sm font-medium) + subtitle (text-xs text-slate-400)
  Right: a small status badge (rounded-full px-2 py-0.5 text-xs)
  Add a subtle divider between rows (border-b border-slate-100 last:border-0)

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
SECTION 4 — EMPTY STATES
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Show 5 empty state variants in a responsive grid (3 columns desktop / 1 mobile).
Each one inside a white rounded-2xl border border-slate-200 p-8 card.
Layout inside each: flex flex-col items-center text-center gap-3.

Structure per variant:
  - Icon: 48px SVG inside an 80×80px circle (bg-slate-50 rounded-full)
  - Title: text-base font-semibold text-slate-700
  - Body: text-sm text-slate-400 max-w-xs
  - CTA button (optional): use styles from Section 1

1. No notifications
   Icon: bell (slate-300) · Title: "Không có thông báo mới"
   Body: "Nhắc nhở và cập nhật sẽ hiện ở đây." · No CTA

2. No appointments
   Icon: calendar (sky-300, circle bg-sky-50) · Title: "Chưa có lịch khám nào"
   Body: "Hãy bắt đầu bằng cách hỏi AI về triệu chứng." · CTA Primary sm "Hỏi đáp với AI"

3. No medical history
   Icon: clipboard (slate-300) · Title: "Hồ sơ y tế trống"
   Body: "Lịch sử khám sẽ được lưu sau buổi khám đầu tiên." · CTA Secondary sm "Đặt lịch khám"

4. No messages
   Icon: chat bubble (slate-300) · Title: "Chưa có tin nhắn"
   Body: "Nhắn tin với bác sĩ sau khi đặt lịch thành công." · No CTA

5. No search results
   Icon: search (slate-300) · Title: "Không tìm thấy kết quả"
   Body: "Thử thay đổi từ khóa hoặc bỏ bộ lọc." · CTA Ghost sm "Xóa bộ lọc"

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
LAYOUT & STICKY NAV
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Sticky top nav bar (bg-white border-b border-slate-200 h-12 px-6):
  Left: "FamilyCare · Component Showcase" (text-sm font-semibold text-slate-700)
  Right: 4 anchor links → "Buttons" "Headers" "Cards" "Empty States"
    (text-sm text-slate-500 hover:text-sky-600, smooth scroll to each section)

Each section: py-12 px-6 max-w-5xl mx-auto
Section title above each group:
  text-xs font-semibold tracking-widest uppercase text-slate-400 mb-6
  e.g. "01 — BUTTONS"