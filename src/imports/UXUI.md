**Role:** You are an Expert UI/UX Designer specialized in Healthcare & Medical systems.

**Context & Task:** 
I have provided an image of a Patient/Manager Dashboard for a Family Clinic system ("FamilyCare"). I want you to act as my co-designer. Analyze the provided UI carefully and use it as a strict base template to design a completely new interface tailored for the **Doctor Role (Bác sĩ)** in the same system.

Please generate a detailed, structured UI/UX specification and design breakdown so that I can directly implement it in Figma.

### PART 1: ANALYZE & REUSE THE BASE TEMPLATE (CONSISTENCY)
Maintain the exact design system and layout structure from the provided image:
1. **Layout Structure:**
   - **Left Sidebar:** Fixed navigation with the clinic logo at top, menu items with left-aligned icons, active state highlighted with a light blue background and primary color text/icon. Keep the bottom section for "Đăng xuất" (Logout).
   - **Main Content Area:** Grey/off-white background `#F5F7FA` with a top header (Page Title + Greeting + Notification Bell).
2. **Design System & Styling:**
   - **Typography:** Clean sans-serif (e.g., Inter, Roboto). Dark grey/black for primary text, medium grey for secondary text.
   - **Color Palette:** 
     - Primary: Medical Teal/Cyan gradient (like the top banner in the image).
     - Secondary: Soft Blue, Emerald Green (for success/healthy states).
     - Background: White for cards, Light Grey for app background.
     - Alerts: Red/Orange for warnings or pending tasks.
   - **Components Style:** Cards with white backgrounds, rounded corners (approx. 12-16px), and very soft drop shadows. 
3. **Reusable Components Identified:**
   - Top Gradient Banner Card (Hero card).
   - 4-column Stat Cards (Icon + Number + Subtext).
   - Split layout grid (2/3 width for main lists/charts, 1/3 width for side widgets).

---

### PART 2: DOCTOR ROLE - NAVIGATION & ARCHITECTURE
Replace the sidebar menu items to fit the Doctor's workflow:
- 📊 Tổng quan (Dashboard) - *Active State*
- 📅 Lịch khám bệnh (Schedule/Calendar)
- 👥 Danh sách bệnh nhân (Patient List)
- 📝 Hồ sơ bệnh án & Kê đơn (Medical Records & Prescriptions)
- 🔔 Thông báo & Cảnh báo (Notifications)
- 👤 Hồ sơ cá nhân (Doctor Profile)

---

### PART 3: DOCTOR DASHBOARD DESIGN SPECIFICATION
Design the main "Tổng quan" (Dashboard) screen for the doctor. Optimize for quick scanning and fewer clicks.

**1. Header Area:**
- Title: "Tổng quan công việc"
- Subtitle: "Xin chào, Bác sĩ [Tên Bác Sĩ] - Chúc bạn một ngày làm việc hiệu quả!"
- Right side: Notification Bell (with red dot for unread) and Profile Avatar.

**2. Hero Banner (Reuse Top Gradient Card):**
- **Content:** "Lịch trình hôm nay: Bạn có [X] ca khám."
- **Action:** A white CTA button "Bắt đầu ca khám tiếp theo ->".
- **Visual:** A progress bar showing completed appointments vs. total appointments today.

**3. Stat Cards (4 columns):**
- Card 1 (Blue): Bệnh nhân đang chờ (Number) / Cập nhật realtime.
- Card 2 (Green): Đã khám xong (Number) / Trong ngày hôm nay.
- Card 3 (Purple): Tóm tắt AI cần duyệt (Number) / Kết quả thu thập từ Chatbot.
- Card 4 (Red): Yêu cầu khẩn cấp (Number) / Cần xử lý ngay.

**4. Main Content Grid (Split 2/3 Left and 1/3 Right):**

**Left Column (2/3): Danh sách bệnh nhân đang chờ (Queue)**
- Replace the line chart with a **Data Table / List View** of today's patients.
- **Columns/Info:** Thời gian, Tên bệnh nhân, Mã bệnh án, Triệu chứng sơ bộ (AI tóm tắt), Trạng thái (Đang chờ / Đang khám / Đã xong).
- **Interactions:** Hover effect on rows. Clicking a row opens a quick preview or navigates to the Patient's Medical Record. Status uses color-coded badges (Yellow = Đang chờ, Blue = Đang khám, Green = Đã xong).

**Right Column (1/3): Lịch trình sắp tới (Upcoming Schedule)**
- Keep the right widget format but change it to a Mini Calendar or Timeline view showing the next 3 appointments.
- Include patient name, time slot, and a quick "Xem hồ sơ" (View Record) link.

---

### PART 4: KEY COMPONENT DETAILS (For other screens)
Provide a brief UX description for these core Doctor components:

**1. Tóm tắt rà soát từ Chatbot (AI Summary Widget):**
- A card displayed inside the patient's record. It highlights key symptoms extracted by the AI Chatbot before the patient meets the doctor. 
- *UX Goal:* Save doctor's time. Include a "Chấp nhận" (Accept) or "Chỉnh sửa" (Edit) button to import these notes directly into the official diagnosis.

**2. Form Kê Đơn Thuốc (Prescription Form):**
- Clean layout with an autocomplete search bar for medicines.
- Input fields for: Tên thuốc, Liều lượng, Cách dùng, Số ngày.
- A section for "Ghi chú/Chẩn đoán của Bác sĩ".
- Buttons: "Lưu nháp", "Kê đơn & In".

---

### PART 5: UX/UI BEST PRACTICES APPLIED
Ensure the design adheres to the following:
- **Visual Hierarchy:** Most critical actions (Start next appointment, Emergency alerts) must stand out using primary or alert colors.
- **Workflow Optimization:** The doctor should be able to transition from the Dashboard -> Reading AI summary -> Writing diagnosis -> Prescribing medicine in a seamless, linear flow without navigating back and forth.
- **States:** Define empty states (e.g., "Không có bệnh nhân nào đang chờ") with friendly illustrations.

**Output:** Describe the UI layout, components, and styling rules clearly so I can build this immediately in Figma using the original image's visual language.