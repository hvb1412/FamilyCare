You are a senior UX/UI designer and Figma AI assistant.

Task:
Modify ONLY the workflows, screens, components, and business logic related to the role “Clinic Manager” in the existing web-based family clinic chatbot system.

IMPORTANT CONSTRAINTS:

* DO NOT redesign the whole project.
* DO NOT change any other user roles.
* DO NOT modify existing flows, layouts, components, navigation, colors, typography, spacing, or interaction patterns that belong to other roles.
* DO NOT break the current design system.
* Preserve all existing UX/UI consistency of the project.
* Maintain the current Vietnamese language used in the web application.
* Reuse existing components, tables, cards, modals, buttons, form styles, charts, and navigation structures whenever possible.
* Any shared business flow that overlaps with other roles must remain visually and functionally consistent across the system.

Your responsibility is ONLY:

* Fix and improve the business workflows of the “Clinic Manager” role.
* Add missing manager features.
* Improve information architecture for management operations.
* Keep the interface aligned with the current product’s UX/UI.

ROLE TO MODIFY:
Người quản lý phòng khám (Clinic Manager)

BUSINESS GOALS:
The clinic manager operates and monitors the family clinic chatbot ecosystem, including:

* patient management
* doctor management
* chatbot monitoring
* appointment management
* service/payment management
* analytics and reports
* operational coordination

PROJECT CONTEXT:
This is a family clinic system where:

* Each family has its own doctor.
* The chatbot provides initial consultation only.
* The chatbot does NOT prescribe medicine.
* The chatbot helps users:

  * describe symptoms
  * receive initial guidance
  * determine whether hospital visits are necessary
  * contact doctors if needed
  * book appointments
* Free and paid services must be clearly separated.
* The system should NOT psychologically force users into paid services.
* The overall experience must feel trustworthy, supportive, modern, and professional.

CLINIC MANAGER BUSINESS MODULES TO FIX OR ADD:

1. Dashboard
   Add or improve:

* total patients
* total doctors
* chatbot activity
* appointments today
* pending appointments
* revenue overview
* recent activities
* notification center
* quick actions

Dashboard UX requirements:

* clean medical dashboard
* card-based layout
* information hierarchy
* clear visual status indicators
* responsive web layout
* consistent with existing dashboard design

2. Patient Management
   Add/improve:

* patient list
* family profiles
* search/filter
* medical history overview
* chatbot consultation history
* account status management

Required actions:

* view profile
* assign family doctor
* lock/unlock account
* view consultation logs

3. Doctor Management
   Add/improve:

* doctor list
* specialties
* schedules
* workload overview
* family assignment management

Required actions:

* add/edit doctor
* assign doctor to families
* manage schedules
* view appointment counts

4. Chatbot Monitoring
   This is a critical module.

Add/improve:

* chatbot conversation logs
* common symptom analytics
* chatbot escalation tracking
* failed conversation review
* chatbot performance monitoring

Required UX:

* readable conversation structure
* clear tagging/status
* easy moderation workflow
* analytics visualization

5. Appointment Management
   Add/improve:

* appointment calendar
* booking requests
* approval workflow
* cancellation management
* appointment status tracking

Statuses:

* Chờ xác nhận
* Đã xác nhận
* Đang khám
* Hoàn thành
* Đã hủy

6. Free vs Paid Service Management
   Very important.

Clearly separate:
FREE SERVICES:

* symptom checking
* initial chatbot consultation
* basic health guidance

PAID SERVICES:

* doctor appointments
* specialist consultation
* advanced medical services

UX requirements:

* transparent pricing
* no dark patterns
* no aggressive upselling
* users must clearly understand what is free and what is paid

7. Reports & Analytics
   Add/improve:

* chatbot usage analytics
* appointment analytics
* doctor performance
* patient activity
* conversion rates
* operational statistics

8. Notification Management
   Add/improve:

* appointment reminders
* doctor notifications
* system announcements
* emergency alerts

9. Feedback & Complaint Management
   Add/improve:

* patient feedback list
* satisfaction tracking
* complaint handling workflow

UX/UI REQUIREMENTS:

* Follow existing design system strictly.
* Preserve current navigation structure unless manager workflow requires small optimization.
* Use existing component styles before creating new ones.
* Keep visual consistency with current project.
* Maintain spacing, typography, colors, shadows, and interaction behaviors.
* Ensure tables, forms, filters, and dashboards are consistent with existing roles.
* Shared modules must remain synchronized with other roles.
* Avoid introducing a new visual style.

WEB PLATFORM REQUIREMENTS:

* Desktop-first responsive web design
* Modern healthcare SaaS style
* Minimal and professional
* Clean data-heavy management UI
* Easy scanning and fast navigation

DO NOT:

* redesign unrelated pages
* alter patient-side chatbot flow unless manager monitoring requires visibility
* change authentication flows
* modify other roles
* replace the existing design language
* create mobile app layouts
* create inconsistent components

OUTPUT REQUIREMENTS:

* Update only Clinic Manager related pages and workflows
* Keep all existing project structure intact
* Improve UX clarity and operational efficiency
* Preserve consistency across the entire product
