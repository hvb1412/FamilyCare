TO-DO LIST: XÂY DỰNG CHẾ ĐỘ TƯ VẤN — VERSION 36
Scope: 6 màn hình thuộc role consult + tích hợp vào shell chung (Sidebar, App router, Footer badge).

1. KIẾN TRÚC & ROUTING
[V36-001] Mở rộng Role và ViewKey
 Thêm role "consult" bên cạnh "patient" và "clinic" trong Sidebar.tsx.
 Bổ sung các ViewKey mới: consult-dashboard, consult-services, consult-booking, consult-appointments, expert-chat, consult-feedback.
 DoD: Type ViewKey export đúng, không lỗi TS.
[V36-002] Đăng ký route trong App.tsx
 Import 6 component mới.
 Thêm 6 nhánh view === "..." trong khối render.
 Khởi tạo state consultAppts (ConsultAppt[]) với 1 record mẫu.
 Viết handler handleConsultBook (prepend) và handleConsultCancel (đổi status → cancelled).
 DoD: Chuyển role sang "consult" load đúng ConsultDashboard mặc định.
[V36-003] Footer badge theo role
 Hiển thị badge "Chế độ tư vấn" màu emerald khi role === "consult".
 DoD: Badge đổi màu/text khi switch role.
2. SIDEBAR — NHÓM MENU TƯ VẤN
[V36-004] Group menu cho role consult
 Hiển thị các mục: Tổng quan, Dịch vụ tư vấn, Đặt lịch, Lịch tư vấn, Chat chuyên gia, Đánh giá.
 Icon riêng cho mỗi mục (lucide-react).
 Hành vi: Click → onChange(viewKey), item active highlight border-left.
 Responsive: Mobile dùng MobileNav (drawer/bottom nav).
 DoD: Toàn bộ 6 mục điều hướng đúng.
3. CONSULT DASHBOARD (ConsultDashboard.tsx)
[V36-005] Header chào mừng
 UI: Tiêu đề "Tổng quan tư vấn" 28px/700, subtitle mô tả ngắn.
 DoD: Render đúng typography theme.
[V36-006] Hàng StatCard (4 thẻ)
 Số phiên đã tư vấn / Sắp tới / Chuyên gia yêu thích / Điểm hài lòng TB.
 UI: Card bo góc 2xl, icon tròn, delta nhỏ.
 Responsive: Grid sm:grid-cols-2 lg:grid-cols-4.
 DoD: Hover nhẹ, không vỡ ở mobile.
[V36-007] Quick actions
 Nút điều hướng nhanh: "Đặt lịch tư vấn", "Xem dịch vụ", "Chat chuyên gia".
 Hành vi: Click → go("consult-booking" | "consult-services" | "expert-chat").
 DoD: Tất cả CTA hoạt động.
[V36-008] Section "Phiên sắp tới" + "Gợi ý chuyên gia"
 List preview các phiên upcoming, link "Xem tất cả" → consult-appointments.
 Card chuyên gia gợi ý (avatar, lĩnh vực, rating).
 Empty state: Khi không có phiên upcoming, hiển thị CTA đặt lịch.
 DoD: Empty + filled state đều render đúng.
4. CONSULT SERVICES (ConsultServices.tsx)
[V36-009] Catalogue dịch vụ tư vấn
 UI: Header + ô tìm kiếm + filter chip theo lĩnh vực (Tâm lý, Dinh dưỡng, Nhi, Phụ sản…).
 Logic: Filter realtime theo searchTerm + selectedField.
 DoD: Filter combine đúng, không reset state khi gõ.
[V36-010] Service Card
 Hiển thị: tên dịch vụ, chuyên gia phụ trách, giá, thời lượng, mode (online/offline), rating, badge lĩnh vực.
 Hành vi: Click → mở ServiceDetailModal.
 DoD: Grid responsive 1/2/3 cột.
[V36-011] ServiceDetailModal
 Modal full-info: mô tả, nội dung phiên, đánh giá mẫu, nút "Đặt lịch ngay".
 Hành vi: Click "Đặt lịch" → mở flow nội bộ chọn ngày/giờ/mode → submit.
 Animation: Fade + scale-in.
 DoD: ESC + click backdrop đóng modal.
[V36-012] BookingSuccessModal
 Hiển thị xác nhận sau khi đặt lịch thành công (icon check, thông tin tóm tắt).
 CTA: "Xem lịch của tôi" → consult-appointments.
 DoD: Sau success, list consultAppts được cập nhật ở App state.
5. CONSULT BOOKING (ConsultBooking.tsx)
[V36-013] Form đặt lịch tư vấn riêng
 Section 1 — Chọn lĩnh vực & chuyên gia: Grid card chuyên gia, click chọn.
 Section 2 — Mode (online/offline): ModeCard chọn 1 trong 2.
 Section 3 — Chọn ngày: nextDays(14) sinh 14 ngày tới (chip ngày + thứ).
 Section 4 — Chọn giờ: Grid slot giờ.
 Section 5 — Lý do tư vấn: Textarea.
 DoD: Validate đủ field trước khi cho submit.
[V36-014] Submit + Success state
 Khi submit: gọi onBook(appt) với id random, status upcoming.
 Hiển thị màn xác nhận thành công + CTA quay về dashboard / xem lịch.
 DoD: Đặt xong xuất hiện trong ConsultAppointments.
6. CONSULT APPOINTMENTS (ConsultAppointments.tsx)
[V36-015] Type ConsultAppt
 Định nghĩa: id, title, expert, field, mode, date, weekday, time, duration, price, status (upcoming|completed|cancelled).
 DoD: Export type, dùng chung từ App.
[V36-016] Header thống kê
 StatPill: Tổng phiên / Sắp tới / Đã hoàn thành / Đã huỷ.
 DoD: Số liệu tự tính từ appts.
[V36-017] Tabs theo trạng thái
 3 tab: Sắp tới · Đã hoàn thành · Đã huỷ.
 Logic: Filter appts theo tab active.
 Empty state: Mỗi tab có illustration + CTA tương ứng (đặt lịch / xem dịch vụ).
 DoD: Switch tab mượt, đếm số đúng.
[V36-018] ApptCard
 Hiển thị: ngày lớn (badge), tiêu đề phiên, chuyên gia, mode, giờ, thời lượng, giá.
 Action theo status:
upcoming → "Vào phòng", "Huỷ".
completed → "Xem lại" (mở ReplayModal), "Đánh giá".
cancelled → disabled, ghi chú lý do.
 DoD: Action đúng theo trạng thái, huỷ gọi onCancel(id).
[V36-019] ReplayModal
 Hiển thị bản ghi tóm tắt phiên: nội dung trao đổi, ghi chú chuyên gia, file đính kèm, đơn thuốc/khuyến nghị.
 DoD: Đóng được, scroll mượt nội dung dài.
7. EXPERT CHAT (ExpertChat.tsx)
[V36-020] Layout 2 cột
 Cột trái: Danh sách chuyên gia (avatar, tên, lĩnh vực, online dot, last message).
 Cột phải: Khung chat (header chuyên gia, message list, input box).
 Responsive: Mobile chỉ hiện 1 cột, có nút back về list.
 DoD: Switch chuyên gia load đúng đoạn chat.
[V36-021] Message bubble
 Phân biệt user / expert (màu, vị trí trái/phải).
 Hiển thị timestamp, status đã đọc.
 DoD: Gửi tin mới hiện ngay (optimistic).
[V36-022] Input composer
 Textarea + nút Send + icon đính kèm/emoji.
 Enter để gửi, Shift+Enter xuống dòng.
 DoD: Disable send khi rỗng.
8. CONSULT FEEDBACK (ConsultFeedback.tsx)
[V36-023] Form đánh giá phiên tư vấn
 UI: Chọn phiên đã hoàn thành → rating 5 sao → tag tiêu chí (Đúng giờ, Tận tâm, Dễ hiểu…) → textarea nhận xét.
 Hành vi: Submit → toast cảm ơn, reset form.
 DoD: Validate phải chọn rating ≥ 1 sao.
[V36-024] Lịch sử đánh giá đã gửi
 List feedback đã submit (rating, ngày, chuyên gia, trích đoạn).
 Empty state: "Bạn chưa gửi đánh giá nào".
 DoD: Hiển thị đúng theo thứ tự mới nhất.
9. STATE & DATA FLOW
[V36-025] State tập trung tại App
 consultAppts lưu ở App.tsx, truyền props xuống các màn cần.
 handleConsultBook (prepend) và handleConsultCancel (update status) giữ ở App.
 DoD: Đặt lịch ở ConsultServices hoặc ConsultBooking đều phản ánh ở ConsultAppointments.
[V36-026] Mock data
 1 record ConsultAppt mẫu khởi tạo (Tâm lý — ThS. Trần Bích Hà).
 Mock chuyên gia, dịch vụ, message demo trong từng component.
 DoD: Demo đầy đủ 3 trạng thái appointment.
10. UI/UX & STYLE
[V36-027] Hệ màu chế độ tư vấn
 Tone chủ đạo emerald/teal (phân biệt với patient sky, clinic slate).
 DoD: Áp dụng nhất quán cho badge, CTA, accent.
[V36-028] Typography & spacing
 Title 28px/700, subtitle slate-500, card padding 6, radius 2xl.
 DoD: Đồng bộ với phần còn lại của app.
[V36-029] Empty / Loading / Error states
 Mỗi list đều có empty state có ý nghĩa.
 DoD: Không có list trống "trắng tinh".
11. RESPONSIVE
[V36-030] Breakpoint check
 Dashboard: grid 1/2/4.
 Services: grid 1/2/3.
 Appointments: card xếp dọc trên mobile.
 ExpertChat: chuyển 1 cột < lg.
 DoD: Test ở 375 / 768 / 1280 không vỡ layout.
12. INTEGRATION & QA
[V36-031] Smoke test toàn role consult
 Switch role → consult → load đúng dashboard.
 Đi qua đủ 6 màn không lỗi runtime.
 Đặt lịch (cả 2 đường: Services & Booking) → xuất hiện ở Appointments.
 Huỷ phiên → status đổi sang cancelled.
 DoD: Console không warning/error.
[V36-032] Final polish v36
 Đồng bộ icon, khoảng cách, màu badge.
 Kiểm tra mọi CTA go(...) điều hướng đúng ViewKey.
 DoD: Sẵn sàng release Version 36.
Tổng kết: 32 task chia 12 nhóm, bao phủ trọn vẹn Chế độ tư vấn từ routing → 6 màn hình → state → responsive → QA. Có thể paste trực tiếp vào Jira/Notion làm epic "V36 — Consultation Mode".