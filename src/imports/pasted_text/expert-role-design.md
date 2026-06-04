📋 TO-DO LIST THIẾT KẾ ROLE CHUYÊN GIA (Expert) — FamilyCare
🎯 PHẦN 0 · ĐỊNH HƯỚNG TỔNG THỂ
0.1 Xác định persona & nhu cầu
 Persona: CG. Lê Minh Hoàng / CG. Mai Hương — Chuyên gia Nội tổng quát, 16 năm kinh nghiệm, làm việc tại FamilyCare Hà Nội.
 Đối tượng phục vụ: hội chẩn từ xa cho bác sĩ tuyến dưới (BS. Nguyễn Việt Anh, BS. Phạm Thu Hà, BS. Trần Văn Khoa, BS. Đỗ Hải Yến…) thông qua hồ sơ AI tóm tắt.
 Bài toán cốt lõi: rút ngắn thời gian phản hồi hội chẩn, ưu tiên ca khẩn cấp, tận dụng AI để tóm tắt + gợi ý, vẫn giữ chuyên gia làm người duyệt cuối cùng.
0.2 Hệ design tokens dùng chung
 Màu chủ đạo role Expert: gradient from-cyan-500 to-emerald-500 (phân biệt với patient = sky, doctor = violet, clinic = emerald đơn).
 Avatar chuyên gia: hình tròn, gradient cyan→emerald, chữ viết tắt "MH" / "LH" trắng, fontWeight: 600.
 Tone màu trạng thái dùng nhất quán xuyên 8 màn:
waiting → amber-50/700 (chờ xử lý / sắp tới)
in-progress → sky-50/700 (đang xử lý / đang diễn ra) + chấm pulse
done → emerald-50/700 (hoàn tất)
cancelled → red-50/700 (đã huỷ)
 Tone màu mức ưu tiên: urgent red-100/700 · high amber-100/700 · normal slate-100/600.
 Card chuẩn: bg-white rounded-2xl border border-slate-200 shadow-sm.
 Spacing: container space-y-6, padding p-5/p-6, page heading 28px / fontWeight 700.
 Icon library: chỉ dùng lucide-react — Sparkles cho AI, Stethoscope cho hội chẩn, BookOpen cho webinar/tri thức, Users cho họp, AlertTriangle cho khẩn cấp.
0.3 Cấu trúc routing (8 view keys)
 expert-dashboard · expert-cases · expert-response · expert-knowledge · expert-history · expert-schedule · expert-notifications · expert-profile.
 Tất cả màn hình nhận prop go?: (k: string) => void để điều hướng chéo.
 Đảm bảo mỗi màn hình đều có deep-link đến màn liên quan (ví dụ: thông báo emergency → expert-cases; lịch consult → expert-cases; thông báo knowledge → expert-knowledge).
🏠 PHẦN 1 · MÀN HÌNH ExpertDashboard.tsx (Tổng quan)
1.1 Header
 Tiêu đề H2 "Tổng quan chuyên gia" + dòng phụ "Xin chào, Chuyên gia Lê Minh Hoàng — Bạn có {todoToday} hồ sơ cần xử lý hôm nay" (số động).
 Cụm nút phải:
 Nút chuông Bell 40×40 với chấm đỏ thông báo, mở dropdown 80 chiều rộng có header "Thông báo & ưu tiên · {n} mới".
 Dropdown liệt kê 4 thông báo (icon + tiêu đề + mô tả + thời gian) + footer "Xem tất cả" → expert-notifications.
 Click ngoài đóng dropdown (useEffect + useRef + listener mousedown).
 Nút avatar tròn gradient "MH" mở user-menu (Hồ sơ chuyên gia / Lịch làm việc / Cài đặt / Đăng xuất).
1.2 Hero gradient banner
 Card bg-gradient-to-r from-cyan-500 via-sky-500 to-emerald-500 chữ trắng.
 Nội dung: "Bạn có {todoToday} ca hội chẩn, {urgent} ca khẩn cấp" + progress bar bg-white/25 thể hiện done/total, sub-text "Đã xử lý {done}/{total} ca".
 CTA bên phải: nút trắng "Xử lý ca tiếp theo: {next.patient}" + chip giờ + arrow → mở CaseConsultModal.
 Khi done === total → hiển thị "Đã xử lý tất cả ca hôm nay ✓".
1.3 4 Stat Cards (grid sm:grid-cols-2 lg:grid-cols-4)
 Card 1 — sky Clock "Hồ sơ đang chờ" + "Cập nhật realtime".
 Card 2 — emerald CheckCircle2 "Đã hoàn tất" + "Trong hôm nay".
 Card 3 — violet Sparkles "Tóm tắt AI cần duyệt" + "Chờ xác nhận".
 Card 4 — red emphasis (nền red-50/60, ring-1 ring-red-100, icon nền đỏ đậm) AlertTriangle "Ca khẩn cấp".
1.4 Bảng "Danh sách hồ sơ hội chẩn" (lg:col-span-2)
 Header card: tiêu đề + sub "Sắp xếp theo mức độ ưu tiên · {waiting} chờ · {inProgress} đang xử lý" + link "Xem tất cả →" → expert-cases.
 Sort logic: priorityRank {urgent:0, high:1, normal:2}, đẩy done xuống cuối, mờ opacity 60%.
 Cột: Thời gian / Bệnh nhân / BS phụ trách / Triệu chứng (AI) — max-w-xs truncate / Ưu tiên (chip) / Trạng thái (badge).
 Highlight hàng: urgent không done → bg-red-50/40 hover:bg-red-50/70.
 Hover row → hiện 2 nút action ở cột trạng thái: "Phản hồi" (sky) + icon FileText.
 Click row → mở CaseConsultModal.
1.5 Sidebar phải — "Lịch & hoạt động sắp tới"
 List 4 upcoming (case / webinar / meeting) với icon đổi màu theo loại (red/violet/sky).
 Mỗi item: thời gian + tiêu đề + nút "Xem chi tiết" → expert-schedule.
1.6 CaseConsultModal (chiếm max-w-5xl)
 Header: tên BN + PriorityChip + ID + BS + thời điểm gửi + nút X.
 Cột trái:
 Card violet "Tóm tắt AI": Triệu chứng chính / Tiền sử / Gợi ý ban đầu.
 3 nút: "Chấp nhận" (toggle emerald khi đã chấp nhận) / "Chỉnh sửa" (useTemplate) / "Thêm vào kết luận" (append c.aiSuggestion vào diagnosis).
 Card "Mẫu sẵn": 4 chip (Viêm hô hấp / Tăng huyết áp / GERD / Tiểu đường type 2).
 Cột phải: 3 textarea Field (Chẩn đoán sơ bộ / Đề xuất điều trị / Ghi chú cho bác sĩ) + link "Đính kèm guideline / PDF".
 Footer: "Lưu nháp" (icon Save) + "Gửi tư vấn" (gradient cyan-emerald, icon Send).
 Toast bottom-right bg-slate-900 khi submit.
📂 PHẦN 2 · MÀN HÌNH ExpertCases.tsx (Hồ sơ hội chẩn)
2.1 Header
 H2 "Hồ sơ hội chẩn" + sub "Toàn bộ hồ sơ được phân công, lọc theo chuyên khoa và mức độ ưu tiên".
2.2 4 MiniStat (clickable filter)
 "Tổng hồ sơ" (slate, Inbox) — reset filter.
 "Đang chờ" (amber, Clock) — toggle status=waiting.
 "Đang xử lý" (sky, Stethoscope) — toggle status=in-progress.
 "Khẩn cấp" (red, AlertTriangle) — toggle priority=urgent.
 Khi active: border-sky-400 ring-2 ring-sky-100.
2.3 Filter bar
 Search input (Search icon, placeholder "Tìm theo tên BN hoặc mã hồ sơ...").
 3 select: chuyên khoa (derive từ data) / mức ưu tiên / trạng thái.
2.4 Bảng dữ liệu
 7 cột: Thời gian / Bệnh nhân (tên + tuổi/giới/ID) / BS phụ trách (tên + chuyên khoa) / Tóm tắt AI / Ưu tiên / Trạng thái / Hành động.
 Empty state: icon Sparkles + "Không có hồ sơ phù hợp với bộ lọc".
 Action buttons (conditional):
 Nhận (sky 600) khi waiting → đổi sang in-progress + toast "Đã nhận xử lý {patient}".
 Phản hồi (sky-50 border) → expert-response + toast.
 Hoàn tất (emerald-50 border) khi in-progress → toast "Đã hoàn tất".
 Nút mở Drawer (ChevronRight).
2.5 CaseDrawer (right-side, max-w-md)
 Sticky header: ID + thời điểm + tên BN + tuổi/giới/chuyên khoa + nút đóng.
 Body Section: PriorityChip + StatusBadge → Tóm tắt AI (violet) → BS phụ trách → Sinh hiệu (Activity, emerald) → Tiền sử (FileText).
 Sticky footer 3 nút: Nhận xử lý / Soạn phản hồi / Hoàn tất (conditional).
2.6 Toast bottom-center bg-slate-900 với Check emerald-300.
✉️ PHẦN 3 · MÀN HÌNH ExpertResponse.tsx (Tư vấn & phản hồi)
3.1 Header + nút "Soạn tư vấn mới" (gradient cyan-emerald, icon Plus).
3.2 Tabs (drafts | sent | templates)
 Mỗi tab kèm count chip; active = bg-sky-50 text-sky-700.
 Search input bên phải (filter realtime theo patient + preview).
3.3 List items theo tab
 Drafts (amber FileText): tên BN + ID + chip "Nháp" + preview truncate + thời gian cập nhật + 2 action hover ("Tiếp tục soạn" + Trash2).
 Sent (emerald CheckCircle2): tên BN + ID/BS + chip "Đã gửi"/"Đã xem" + preview + thời gian + nút "Xem" (icon Eye).
 Templates (violet Sparkles): tên mẫu + tag chip + body line-clamp-2 + nút "Dùng mẫu" (violet) → mở Editor preset.
 Empty state mỗi tab: icon FileText + label.
3.4 Editor Modal (max-w-3xl)
 Header: "Soạn tư vấn" + tên BN (editable input lớn 20px/600).
 Field "Nội dung phản hồi" — textarea 12 rows.
 Chip "Chèn nhanh từ mẫu" — click append \n\n{body} vào nội dung.
 Link "Đính kèm guideline / PDF".
 Footer: "Lưu nháp" + "Gửi tư vấn" (disabled khi body trống, gradient cyan-emerald).
 Save logic:
 Update existing draft theo id, hoặc tạo DR-XXX mới (padStart 3).
 Send: tạo RP-XXX, xoá draft tương ứng nếu có, chuyển tab → sent.
3.5 ViewSent Modal (max-w-2xl) — read-only view với whitespace-pre-line.
3.6 ConfirmDelete Modal — icon red Trash2 + cảnh báo "không thể hoàn tác" + 2 nút Huỷ/Xoá.
3.7 Toast bottom-center cho mọi action.
📚 PHẦN 4 · MÀN HÌNH ExpertKnowledge.tsx (Tri thức y khoa)
4.1 Header + nút "Tạo bài viết" (gradient).
4.2 Search input filter theo title + tags.
4.3 List articles
 Icon BookOpen — emerald khi published, amber khi draft.
 Title + 2 chip (status + chuyên khoa sky) + chip tags (slate-100 + icon Tag).
 Meta: lượt xem (Eye icon, toLocaleString) + thời điểm cập nhật.
 Actions: "Chỉnh sửa" (Edit3) + nút Trash2 (red-200 border) → mở ConfirmDelete.
4.4 Editor Modal (max-w-4xl)
 Input title lớn (20px/600).
 Grid 2 cột: select chuyên khoa (9 lựa chọn: Nội tổng quát, Tim mạch, Nội tiết, Tiêu hóa, Hô hấp, Thần kinh, Sản, Nhi, Dị ứng) + tag input (chip removable + Enter để thêm).
 Toolbar formatting (Bold/Italic/Heading2/List/Link — chỉ UI, không cần wire).
 Textarea 14 rows hỗ trợ markdown.
 Footer: "Lưu nháp" + "Xuất bản" (gradient cyan-emerald, BookOpen icon).
4.5 ConfirmDelete Modal — icon red AlertTriangle + tên bài + nút "Xoá bài viết".
📜 PHẦN 5 · MÀN HÌNH ExpertHistory.tsx (Lịch sử tư vấn)
5.1 Header + nút "Xuất hồ sơ PDF" (Download).
5.2 3 thống kê (grid sm:grid-cols-3)
 "Tổng ca đã tư vấn" (slate-white card).
 "Đánh giá trung bình {x}/5" (amber-50 card) — tính từ rating.
 "Đang theo dõi" (orange-50 card) — đếm status="Theo dõi".
5.3 Filter chips (5 loại)
 "Tất cả · Hội chẩn · Tư vấn AI · Webinar · Tin nhắn".
 Active: bg-sky-500 text-white.
5.4 Timeline cards
 Cột timeline: chấm tròn sky-400 ring sky-50 + đường nối dọc.
 Card header (click toggle expand): chip loại (typeColor map) + chip status (statusColor map) + ID + tiêu đề conclusion + meta (date · BN · tuổi · BS · chuyên khoa) + 5 sao rating (fill-amber-400).
 Card expanded:
 Box violet "Tóm tắt từ Chatbot AI" (nếu có aiSummary).
 Phần "Kết luận & ghi chú chuyên gia" (FileText).
 Phần "Đề xuất / Phác đồ" — list cam (orange-50/100) với Pill icon, name/detail/duration.
 Phần "Tài liệu đính kèm" — chip với BookOpen (guideline amber) hoặc FileText (pdf sky).
 Footer: đánh giá lại + 2 nút "Xem hồ sơ đầy đủ" / "Tải PDF".
5.5 Mock data: 6 records (RP-114, RP-113, RP-110, WB-021, MS-208, RP-094) đa dạng đủ 4 loại consult.
📅 PHẦN 6 · MÀN HÌNH ExpertSchedule.tsx (Lịch làm việc & chia sẻ)
6.1 Header
 Tiêu đề + sub "Tuần 19/2026 · CG. Mai Hương · {done} hoàn thành · {inProgress} đang diễn ra · {waiting} sắp tới" (3 màu emerald/sky/amber).
 Cụm nav phải: ChevronLeft / "Hôm nay" / ChevronRight + toggle view (Danh sách / Dòng thời gian).
6.2 DateCarousel (7 ngày)
 T2→CN, ngày 4→10, mark today cho ngày 5.
 Active ngày: gradient cyan-emerald, shadow emerald.
 Hover: bg-sky-50 hoặc bg-slate-50 tuỳ today/khác.
6.3 ListView
 Header card "Hôm nay · Thứ Ba 05/05/2026" (CalendarClock sky-600).
 Chia morning (<12h) và afternoon (≥12h), giữa là BreakRow (amber dashed) 12:00–13:00 "Nghỉ trưa".
 NowIndicator (chấm đỏ ping + line + chip "09:15 · Hiện tại") hiển thị sau item kết thúc trước NOW_MIN.
 EventCard:
 Thanh trái 1px màu theo status (statusTone).
 Cột giờ 20w: start lớn + duration phút.
 Icon vuông 9x9 đổi theo kind (consult red / webinar violet / meeting sky).
 StatusBadge + title (line-through nếu cancelled) + chip kind.
 Subtitle "Cùng {with}" hoặc note.
 Tags (Hội chẩn liên khoa violet / Khẩn cấp red / AI đã tóm tắt emerald / Online sky) + MapPin room + Users attendees.
 Hover hiện 3 nút: Bắt đầu / Chi tiết / Đổi lịch.
6.4 TimelineView
 PX_PER_MIN = 2.2, DAY_START 7:30, DAY_END 17:00.
 Cột giờ trái 14w (08→17).
 Vùng phải: đường ngang dashed mỗi giờ + block "Nghỉ trưa" amber dashed + NowIndicator absolute chạy theo NOW_MIN.
 Mỗi event block: bar trái + giờ + icon + title truncate; nếu h<56 thì compact (chấm tròn nhỏ phải).
6.5 EvtQuickView (right drawer max-w-md)
 Sticky header: icon kind + giờ + title + room.
 Sections: Cùng tham gia / Bệnh nhân / Tóm tắt AI (violet) / Ghi chú / Người tham gia / Phòng.
 Footer: "Tham gia / Bắt đầu" (Video) / "Mở liên quan" (deep-link tới expert-cases hoặc expert-knowledge tuỳ kind) / "Đổi lịch".
6.6 RescheduleModal (max-w-lg)
 4 nút chọn ngày (Hôm nay / Mai / T5 / T6).
 Grid 12 slot giờ.
 Textarea "Lý do đổi lịch (tuỳ chọn)".
 Apply → recalculate end = start + duration cũ → toast "Đã đổi lịch sang {dateLabel} · {start}".
6.7 Logic state transition
 handleStart: ca được bấm → in-progress; ca đang in-progress khác → tự auto chuyển done. Sau đó nếu kind=consult → điều hướng expert-cases.
🔔 PHẦN 7 · MÀN HÌNH ExpertNotifications.tsx
7.1 Header + nút "Đánh dấu đã đọc tất cả" (disabled khi count.unread=0).
7.2 4 Tabs (border-bottom style)
 Tất cả · Chưa đọc · Khẩn cấp · AI duyệt — kèm count chip.
7.3 Card types
 EmergencyCard (gradient red→rose, bar đỏ 1.5w trái, badge "Khẩn cấp" uppercase, AlertTriangle nền red-500):
 2 CTA: "Xem hồ sơ ca khẩn" (red-600) + "Hội chẩn video ngay" (white border red-300) — nút thứ 2 mở VideoCallModal.
 StandardCard (4 tone tuỳ type):
 ai violet · Sparkles · "Duyệt tóm tắt"
 appointment sky · CalendarCheck · "Xem lịch"
 message emerald · MessageSquare · "Mở hội thoại"
 knowledge amber · BookOpen · "Xem bài viết"
 SystemCard (slate, compact) + nút X dismiss.
 Chấm chưa đọc (đỏ với emergency, sky với standard).
 Hover hiện nút X "Ẩn thông báo".
7.4 Logic
 Mark read khi click action; deep-link tới màn tương ứng (emergency/ai → cases · appointment → schedule · message → response · knowledge → knowledge).
 dismiss xoá khỏi list + toast.
 Empty state: Bell xám + "Không có thông báo nào trong mục này".
7.5 VideoCallModal
 Khung slate-900, header "Hội chẩn khẩn cấp" + chip "Đang kết nối" pulse.
 Aspect-video preview + thumbnail "Bạn" 24×16.
 3 nút điều khiển: Mic toggle / Cam toggle / "Kết thúc" (red, PhoneOff).
👤 PHẦN 8 · MÀN HÌNH ExpertProfile.tsx
8.1 Header + nút "Chỉnh sửa hồ sơ" (Pencil).
8.2 Identity card
 Avatar 20×20 gradient + nút Camera đổi ảnh (góc dưới phải).
 Tên + chip "Đã xác minh" (emerald, Check icon).
 Chức danh + năm kinh nghiệm.
 Meta: Mail / Phone / Map (FamilyCare Hà Nội).
8.3 Tab navigation (4 tabs border-bottom)
 info Thông tin chuyên môn (User)
 schedule Lịch tư vấn (CalendarDays)
 system Hệ thống & AI (Settings2)
 security Bảo mật (Shield)
8.4 Tab info — 5 EditableSection (mỗi section có nút Pencil sửa)
 Học vấn & bằng cấp (GraduationCap, sky) — list 4 dòng (Tiến sĩ / CK II / Fellowship / CCHN).
 Kinh nghiệm (Stethoscope, sky) — 3 mốc thời gian.
 Lĩnh vực tư vấn (Sparkles, violet) — 6 chip sky (Nội tổng quát, Tim mạch, Tăng huyết áp, Tiểu đường type 2, Bệnh mạn tính, Lão khoa).
 Thành tích & chứng chỉ (Award, emerald) — 5 chip emerald.
 Bài viết & nghiên cứu (BookOpen, violet) — 3 con số (23 bài / 18 webinar / 5 nghiên cứu).
8.5 Tab schedule
 Khung giờ nhận hội chẩn: 7 dòng ngày với Toggle on/off + 2 TimeInput from-to + badge "Đang nhận"/"Nghỉ".
 Mặc định: T2-T6 bật (T4 đến 12:00), T7+CN tắt.
 Card "Nghỉ trưa" (amber) — 2 TimeInput 12:00–13:30.
 Card "Tối đa ca / ngày" (violet) — number input default 8.
 Nghỉ phép & hội nghị: list time-off + nút "Thêm" (dashed border):
 Default: 15/05–17/05/2026 "Hội nghị Tim mạch toàn quốc".
 Grid 12 cột: from / to / reason + Trash2.
8.6 Tab system
 AI section (gradient violet-50→white):
 ToggleRow "Hiển thị tóm tắt AI cho mỗi hồ sơ".
 ToggleRow "AI gợi ý chẩn đoán & phác đồ" (lưu ý "Chuyên gia vẫn duyệt cuối cùng").
 ToggleRow "Tự động phân ca hội chẩn theo lĩnh vực tư vấn".
 Slider "Ngưỡng tin cậy tối thiểu" 50→95%, step 5, accent violet, disabled khi tắt aiSummary, hiển thị giá trị hiện tại.
 Thông báo:
 SMS khẩn cấp (red icon).
 Email tổng hợp cuối ngày 18:00 (sky Mail).
 Push notification (amber Bell).
 Ngôn ngữ: toggle vi/en (segmented button).
8.7 Tab security
 Đổi mật khẩu: 3 PwField (current/new/confirm) + validate (≥8 ký tự, khớp confirm) + button enabled khi valid.
 2FA: ToggleRow "Đang bật xác thực 2 lớp" mô tả OTP qua SMS.
 Phiên đăng nhập: 2 SessionRow (Chrome macOS "Đang dùng" emerald / Safari iPad "5 giờ trước" + nút Đăng xuất red).
8.8 Toast cho mọi save action.
🔗 PHẦN 9 · KIỂM TRA TÍCH HỢP & ĐIỀU HƯỚNG CHÉO
 Dashboard → Cases (link "Xem tất cả"), Schedule (link upcoming), Response (nút phản hồi hover), Notifications (dropdown footer), Profile (avatar menu).
 Cases → Response (action Phản hồi / drawer "Soạn phản hồi").
 Schedule → Cases (Bắt đầu consult) / Knowledge (Mở liên quan với webinar).
 Notifications → 5 deep-link tương ứng + VideoCallModal cho emergency.
 Profile → các tab self-contained, không điều hướng ra ngoài.
🧪 PHẦN 10 · KIỂM THỬ UI/UX
 Responsive: tất cả grid có sm: / lg: breakpoint, modal max-w-* + p-4 padding ngoài.
 Click ngoài đóng dropdown/modal (overlay onClick + stopPropagation trên content).
 Toast tự tắt sau 2200–2400ms, position fixed bottom-6 (left-1/2 hoặc right-6).
 Empty state cho mọi list (Cases / Drafts / Sent / Templates / Notifications / Time-off).
 Hover affordance: row highlight + action buttons fade-in (opacity-0 group-hover:opacity-100).
 Trạng thái done/cancelled: opacity 60 + line-through.
 Mọi nút icon-only đều có aria-label + title.