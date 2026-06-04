import { useState, useEffect } from "react";
import { Heart } from "lucide-react";
import { Sidebar, MobileNav, type ViewKey, type Role } from "./components/Sidebar";
import { Landing } from "./components/Landing";
import { Chatbot } from "./components/Chatbot";
import { Result, type SymptomAnalysis } from "./components/Result";
import { Booking } from "./components/Booking";
import { Dashboard } from "./components/Dashboard";
import { PatientDashboard } from "./components/PatientDashboard";
import { PatientSchedule } from "./components/PatientSchedule";
import { DiseaseInfo } from "./components/DiseaseInfo";
import { MedicalHistory } from "./components/MedicalHistory";
import { Notifications } from "./components/Notifications";
import { Family } from "./components/Family";
import { Emergency } from "./components/Emergency";
import { PatientMessages } from "./components/PatientMessages";
import { PatientReviews } from "./components/PatientReviews";
import { PatientFeedback } from "./components/PatientFeedback";
import { DoctorDashboard } from "./components/DoctorDashboard";
import { DoctorSchedule } from "./components/DoctorSchedule";
import { DoctorPatients } from "./components/DoctorPatients";
import { DoctorRecords } from "./components/DoctorRecords";
import { DoctorNotifications } from "./components/DoctorNotifications";
import { DoctorMessages } from "./components/DoctorMessages";
import { DoctorConsult } from "./components/DoctorConsult";
import { DoctorProfile } from "./components/DoctorProfile";
import { Intake } from "./components/Intake";
import { ConsultDashboard } from "./components/ConsultDashboard";
import { ConsultServices } from "./components/ConsultServices";
import { ConsultBooking } from "./components/ConsultBooking";
import { ConsultAppointments } from "./components/ConsultAppointments";
import { ExpertChat } from "./components/ExpertChat";
import { ConsultFeedback } from "./components/ConsultFeedback";
import { ConsultAI } from "./components/ConsultAI";
import { ConsultProfile } from "./components/ConsultProfile";
import { ConsultPayment } from "./components/ConsultPayment";
import { ClinicPatientsHub } from "./components/ClinicPatientsHub";
import { ClinicStaffHub } from "./components/ClinicStaffHub";
import { ClinicChatbotLogs } from "./components/ClinicChatbotLogs";
import { ClinicAppointments } from "./components/ClinicAppointments";
import { ClinicServices } from "./components/ClinicServices";
import { ClinicReports } from "./components/ClinicReports";
import { ClinicNotifications } from "./components/ClinicNotifications";
import { ClinicFeedback } from "./components/ClinicFeedback";
import { ClinicScheduleRequests } from "./components/ClinicScheduleRequests";
import { DoctorMySchedule } from "./components/DoctorMySchedule";
import { AuthModals } from "./components/AuthModals";
import { ComponentShowcase } from "./components/ComponentShowcase";
import { trackEvent } from "./lib/track";
import { installScrollChain } from "./lib/scrollChain";

export type ConsultAppt = {
  id: string;
  title: string;
  expert: string;
  field: string;
  mode: "online" | "offline";
  date: string;
  weekday: string;
  time: string;
  duration: number;
  price: number;
  reason?: string;
  status: "upcoming" | "completed" | "cancelled";
  cancelReason?: string;
};

export type BookedAppt = {
  id: string;
  doctor: string;
  specialty: string;
  date: string;
  time: string;
  mode: "online" | "offline";
  member: string;
  reason: string;
  address: string;
  price: number;
};

export default function App() {
  const [role, setRole] = useState<Role>("patient");
  const [view, setView] = useState<ViewKey>("landing");
  const [authModal, setAuthModal] = useState<"login" | "register" | null>(null);

  useEffect(() => installScrollChain(), []);

  const [hash, setHash] = useState(typeof window !== "undefined" ? window.location.hash : "");
  useEffect(() => {
    const onHash = () => setHash(window.location.hash);
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);
  if (hash.startsWith("#showcase")) return <ComponentShowcase />;

  const navigate = (k: ViewKey) => {
    if (k === "auth-login") {
      setAuthModal("login");
      return;
    }
    if (k === "auth-register") {
      setAuthModal("register");
      return;
    }
    setView(k);
  };

  const handleAuth = (newRole: Role, home: ViewKey) => {
    setRole(newRole);
    setView(home);
    setAuthModal(null);
    trackEvent("auth.success", { role: newRole, mode: authModal ?? "login" });
  };

  const handleLogout = () => {
    trackEvent("auth.logout", { role });
    setView("landing");
  };
  const [recordsMrn, setRecordsMrn] = useState<string | undefined>(undefined);
  const [analysis, setAnalysis] = useState<SymptomAnalysis | undefined>(undefined);

  const openRecordsForMrn = (mrn: string) => {
    setRecordsMrn(mrn);
    setView("doctor-records");
    trackEvent("doctor.records.open", { mrn });
  };
  const [bookingPresetSpecialty, setBookingPresetSpecialty] = useState<string | undefined>(undefined);
  const handleBookSpecialtyFromAI = (specialty: string) => {
    setBookingPresetSpecialty(specialty);
    setView("booking");
  };
  const [bookedAppts, setBookedAppts] = useState<BookedAppt[]>([
    // Lịch đã hoàn thành (quá khứ) - để demo đánh giá
    {
      id: "past-1",
      doctor: "BS. Nguyễn Ngọc Anh",
      specialty: "Bác sĩ gia đình",
      date: "28/04/2026",
      time: "09:00",
      mode: "online",
      member: "Bản thân",
      reason: "Khám tổng quát",
      address: "Tầng 2, 12 Nguyễn Trãi, Q.1, TP.HCM",
      price: 0,
    },
    {
      id: "past-2",
      doctor: "BS. Lê Thu Hằng",
      specialty: "Nhi khoa",
      date: "20/04/2026",
      time: "14:30",
      mode: "offline",
      member: "Con trai (Bảo Nam)",
      reason: "Tiêm phòng",
      address: "Tầng 2, 12 Nguyễn Trãi, Q.1, TP.HCM",
      price: 300000,
    },
    {
      id: "past-3",
      doctor: "BS. Trần Minh Hải",
      specialty: "Nội tổng quát",
      date: "15/04/2026",
      time: "10:00",
      mode: "offline",
      member: "Bố",
      reason: "Tái khám tăng huyết áp",
      address: "Tầng 3, 12 Nguyễn Trãi, Q.1, TP.HCM",
      price: 250000,
    },
  ]);
  const [consultAppts, setConsultAppts] = useState<ConsultAppt[]>([
    {
      id: "C-0001",
      title: "Tư vấn tâm lý cá nhân",
      expert: "ThS. Trần Bích Hà",
      field: "Tâm lý",
      mode: "online",
      date: "15/06/2026",
      weekday: "Thứ Hai",
      time: "19:30",
      duration: 60,
      price: 350000,
      status: "upcoming",
      reason: "Lo âu, mất ngủ kéo dài 2 tuần",
    },
    {
      id: "C-0002",
      title: "Tư vấn tâm lý cá nhân",
      expert: "ThS. Trần Bích Hà",
      field: "Tâm lý",
      mode: "online",
      date: "08/05/2026",
      weekday: "Thứ Sáu",
      time: "19:00",
      duration: 60,
      price: 350000,
      status: "completed",
      reason: "Lo âu, mất ngủ kéo dài 2 tuần",
    },
    {
      id: "C-0003",
      title: "Tư vấn dinh dưỡng giảm cân",
      expert: "BS. Phạm Khánh Linh",
      field: "Dinh dưỡng",
      mode: "online",
      date: "20/04/2026",
      weekday: "Thứ Hai",
      time: "10:00",
      duration: 45,
      price: 300000,
      status: "completed",
      reason: "Muốn giảm 7kg, ăn uống không điều độ",
    },
    {
      id: "C-0004",
      title: "Tư vấn nuôi con khoa học",
      expert: "BS. Nguyễn Quốc Tuấn",
      field: "Nhi khoa",
      mode: "online",
      date: "05/04/2026",
      weekday: "Chủ nhật",
      time: "14:00",
      duration: 45,
      price: 280000,
      status: "completed",
      reason: "Bé 18 tháng hay thức đêm, cần tư vấn dinh dưỡng",
    },
  ]);

  const handleBook = (appt: BookedAppt) => {
    setBookedAppts((prev) => [appt, ...prev]);
    trackEvent("appt.book", { doctor: appt.doctor });
  };
  const [pendingConsultAppt, setPendingConsultAppt] = useState<ConsultAppt | null>(null);

  const handleConsultBook = (appt: ConsultAppt) => {
    setConsultAppts((prev) => [appt, ...prev]);
    trackEvent("consult.book", { expert: appt.expert });
  };

  const handleConsultProceedToPayment = (appt: ConsultAppt) => {
    setPendingConsultAppt(appt);
    setView("consult-payment");
  };

  const [consultPreset, setConsultPreset] = useState<{ expertId: string } | null>(null);

  const handleBookExpertFromAI = (expertId: string) => {
    setConsultPreset({ expertId });
    setView("consult-booking");
  };
  const handleConsultCancel = (id: string, reason?: string) => {
    setConsultAppts((prev) => prev.map((a) => (a.id === id ? { ...a, status: "cancelled", cancelReason: reason } : a)));
    trackEvent("consult.cancel", { id });
  };

  const authOverlay = (
    <AuthModals
      mode={authModal}
      onClose={() => setAuthModal(null)}
      onSwitch={(next) => setAuthModal(next)}
      onAuth={handleAuth}
    />
  );

  if (view === "chatbot-guest") {
    return (
      <>
        <div className="min-h-screen bg-[#F5F7FA] text-slate-900 flex flex-col">
          <header className="sticky top-0 z-30 bg-white/80 backdrop-blur border-b border-slate-100">
            <div className="max-w-6xl mx-auto px-6 lg:px-10 h-16 flex items-center justify-between">
              <button onClick={() => setView("landing")} className="flex items-center gap-2 text-slate-700 hover:text-slate-900">
                <span className="w-8 h-8 rounded-xl bg-gradient-to-br from-sky-400 to-emerald-400 text-white flex items-center justify-center">
                  <Heart className="w-4 h-4" />
                </span>
                <span style={{ fontWeight: 700 }}>FamilyCare</span>
              </button>
              <div className="flex items-center gap-3">
                <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs" style={{ fontWeight: 500 }}>
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" /> Tư vấn AI miễn phí · Khách
                </span>
                <button onClick={() => setAuthModal("login")} className="px-4 h-9 rounded-xl text-slate-700 hover:bg-slate-100 text-sm" style={{ fontWeight: 500 }}>
                  Đăng nhập
                </button>
                <button onClick={() => setAuthModal("register")} className="px-4 h-9 rounded-xl bg-sky-500 hover:bg-sky-600 text-white text-sm" style={{ fontWeight: 600 }}>
                  Đăng ký để đặt lịch
                </button>
              </div>
            </div>
          </header>
          <div className="flex-1 max-w-6xl w-full mx-auto px-6 lg:px-10 py-6">
            <div className="mb-4 p-3 rounded-xl bg-amber-50 border border-amber-100 text-amber-800 text-sm flex items-start gap-2">
              <span>💡</span>
              <span>
                Bạn đang dùng <strong>chế độ khách</strong> — chỉ được tư vấn AI miễn phí. Để đặt lịch khám với bác sĩ, vui lòng{" "}
                <button onClick={() => setAuthModal("login")} className="text-sky-600 underline" style={{ fontWeight: 600 }}>đăng nhập</button> hoặc{" "}
                <button onClick={() => setAuthModal("register")} className="text-sky-600 underline" style={{ fontWeight: 600 }}>đăng ký</button>.
              </span>
            </div>
            <Chatbot
              guest
              onAnalyze={setAnalysis}
              goResult={() => setAuthModal("login")}
              onBookAttempt={() => setAuthModal("login")}
            />
          </div>
        </div>
        {authOverlay}
      </>
    );
  }

  if (view === "landing") {
    return (
      <>
        <div className="min-h-screen bg-[#F5F7FA] text-slate-900">
          <header className="sticky top-0 z-30 bg-white/80 backdrop-blur border-b border-slate-100">
            <div className="max-w-6xl mx-auto px-6 lg:px-10 h-16 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-8 h-8 rounded-xl bg-gradient-to-br from-sky-400 to-emerald-400 text-white flex items-center justify-center">
                  <Heart className="w-4 h-4" />
                </span>
                <span className="text-slate-900" style={{ fontWeight: 700 }}>FamilyCare</span>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={() => setAuthModal("login")} className="px-4 h-9 rounded-xl text-slate-700 hover:bg-slate-100 text-sm" style={{ fontWeight: 500 }}>
                  Đăng nhập
                </button>
                <button onClick={() => setAuthModal("register")} className="px-4 h-9 rounded-xl bg-sky-500 hover:bg-sky-600 text-white text-sm" style={{ fontWeight: 600 }}>
                  Đăng ký
                </button>
              </div>
            </div>
          </header>
          <main className="max-w-6xl mx-auto px-6 lg:px-10 py-10">
            <Landing go={navigate} />
          </main>
          <footer className="px-6 lg:px-10 py-5 border-t border-slate-200 text-sm text-slate-500 text-center">
            © 2026 FamilyCare · Phòng khám gia đình Việt Nam
          </footer>
        </div>
        {authOverlay}
      </>
    );
  }

  return (
    <>
    <div className="min-h-screen bg-slate-50 text-slate-900 flex">
      <div className="sticky top-0 h-screen shrink-0 hidden lg:block">
        <Sidebar current={view} onChange={setView} role={role} onLogout={handleLogout} />
      </div>
      <main className="flex-1 min-w-0 flex flex-col">
        <MobileNav current={view} onChange={setView} role={role} onLogout={handleLogout} />
        <div className={`flex-1 ${view === "doctor-messages" || view === "patient-messages" || view === "expert-chat" ? "p-3 lg:p-4" : "p-6 lg:p-10"}`}>
          {view === "landing"         && <Landing go={setView} />}
          {view === "chatbot"         && <Chatbot onAnalyze={setAnalysis} goResult={() => setView("result")} onBookSpecialty={handleBookSpecialtyFromAI} />}
          {view === "result"          && <Result go={setView} analysis={analysis} />}
          {view === "booking"         && <PatientSchedule go={setView} onBook={handleBook} presetSpecialty={bookingPresetSpecialty} onPresetConsumed={() => setBookingPresetSpecialty(undefined)} />}
          {view === "family"          && <Family />}
          {view === "emergency"       && <Emergency />}

          {view === "dashboard"             && <Dashboard go={setView as (k: string) => void} />}
          {view === "intake"                && <Intake />}
          {view === "clinic-patients"       && <ClinicPatientsHub />}
          {view === "clinic-doctors"        && <ClinicStaffHub />}
          {view === "clinic-chatbot-logs"   && <ClinicChatbotLogs />}
          {view === "clinic-appointments"   && <ClinicAppointments />}
          {view === "clinic-services"       && <ClinicServices />}
          {view === "clinic-reports"        && <ClinicReports />}
          {view === "clinic-notifications"  && <ClinicNotifications />}
          {view === "clinic-feedback"       && <ClinicFeedback />}
          {view === "clinic-doctor-schedules" && <ClinicStaffHub />}
          {view === "clinic-schedule-requests" && <ClinicStaffHub />}

          {view === "patient-dashboard" && <PatientDashboard go={setView} />}
          {view === "disease-info"      && <DiseaseInfo go={setView} />}
          {view === "medical-history"   && <MedicalHistory />}
          {view === "notifications"     && <Notifications go={setView} />}
          {view === "patient-messages"  && <PatientMessages go={setView} />}
          {view === "patient-reviews"   && <PatientReviews appointments={bookedAppts} />}
          {view === "patient-feedback"  && <PatientFeedback appts={bookedAppts} />}

          {view === "doctor-dashboard"     && <DoctorDashboard go={setView as (k: string) => void} onOpenRecords={openRecordsForMrn} />}
          {view === "doctor-schedule"      && <DoctorSchedule go={setView as (k: string) => void} />}
          {view === "doctor-my-schedule"   && <DoctorMySchedule />}
          {view === "doctor-patients"      && <DoctorPatients go={setView as (k: string) => void} />}
          {view === "doctor-records"       && <DoctorRecords initialMrn={recordsMrn} />}
          {view === "doctor-notifications" && <DoctorNotifications go={setView as (k: string) => void} />}
          {view === "doctor-messages"      && <DoctorMessages go={setView as (k: string) => void} />}
          {view === "doctor-consult"       && <DoctorConsult go={setView as (k: string) => void} />}
          {view === "doctor-profile"       && <DoctorProfile />}

          {view === "consult-dashboard"    && <ConsultDashboard go={setView} appts={consultAppts} />}
          {view === "consult-services"     && (() => { setView("consult-booking"); return null; })()}
          {view === "consult-booking"      && <ConsultBooking go={setView} onBook={handleConsultBook} onPay={handleConsultProceedToPayment} preset={consultPreset} onPresetConsumed={() => setConsultPreset(null)} />}
          {view === "consult-payment"     && pendingConsultAppt && <ConsultPayment appt={pendingConsultAppt} go={setView} onBook={handleConsultBook} />}
          {view === "consult-appointments" && <ConsultAppointments go={setView} appts={consultAppts} onCancel={handleConsultCancel} />}
          {view === "expert-chat"          && <ExpertChat />}
          {view === "consult-feedback"     && <ConsultFeedback appts={consultAppts} />}
          {view === "consult-ai"           && <ConsultAI go={setView} onBookExpert={handleBookExpertFromAI} />}
          {view === "consult-profile"      && <ConsultProfile appts={consultAppts} go={setView} />}
        </div>

        {view !== "doctor-messages" && view !== "patient-messages" && view !== "expert-chat" && (
          <footer className="px-6 lg:px-10 py-5 border-t border-slate-200 text-sm text-slate-500 flex flex-wrap items-center justify-between gap-2">
            <span>© 2026 FamilyCare · Phòng khám gia đình Việt Nam</span>
            <span className="flex items-center gap-3">
              <span className={`px-2 py-1 rounded-full text-xs ${
                role === "patient" ? "bg-sky-50 text-sky-600"
                  : role === "doctor" ? "bg-violet-50 text-violet-600"
                  : role === "consult" ? "bg-amber-50 text-amber-700"
                  : "bg-emerald-50 text-emerald-600"
              }`}>
                {role === "patient" ? "Chế độ bệnh nhân"
                  : role === "doctor" ? "Chế độ bác sĩ"
                  : role === "consult" ? "Chế độ tư vấn"
                  : "Chế độ quản lý"}
              </span>
              <span className="hidden sm:inline">Tư vấn AI miễn phí · Dịch vụ y tế trả phí minh bạch</span>
            </span>
          </footer>
        )}
      </main>
    </div>
    {authOverlay}
    </>
  );
}
