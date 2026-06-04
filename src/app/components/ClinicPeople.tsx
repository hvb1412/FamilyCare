import { useState } from "react";
import { Users, Stethoscope, IdCard, CalendarCheck, ClipboardList } from "lucide-react";
import { ClinicPatients } from "./ClinicPatients";
import { ClinicDoctors } from "./ClinicDoctors";
import { ClinicDoctorSchedules } from "./ClinicDoctorSchedules";
import { ClinicScheduleRequests } from "./ClinicScheduleRequests";
import { SEED_DAY_OFF, SEED_VACATION, SEED_OVERTIME } from "../data/schedules";

type Tab = "patients" | "doctors";
type DoctorSubTab = "team" | "schedules" | "requests";

export function ClinicPeople({
  focus,
}: {
  focus?: "patients" | "doctors" | "doctor-schedules" | "doctor-requests";
} = {}) {
  const [tab, setTab] = useState<Tab>(
    focus === "patients" ? "patients" : focus ? "doctors" : "patients"
  );
  const [doctorSub, setDoctorSub] = useState<DoctorSubTab>(
    focus === "doctor-schedules" ? "schedules" : focus === "doctor-requests" ? "requests" : "team"
  );

  const pendingRequests =
    SEED_DAY_OFF.filter((r) => r.status === "pending").length +
    SEED_VACATION.filter((r) => r.status === "pending").length +
    SEED_OVERTIME.filter((r) => r.status === "pending").length;

  return (
    <div className="space-y-5">
      <div>
        <div
          className="text-xs text-emerald-600"
          style={{ fontWeight: 600, letterSpacing: "0.06em" }}
        >
          QUẢN LÝ PHÒNG KHÁM · NHÂN SỰ & BỆNH NHÂN
        </div>
        <h2 className="mt-1 text-slate-900" style={{ fontSize: "28px", fontWeight: 700 }}>
          Nhân sự & Bệnh nhân
        </h2>
        <p className="text-slate-500 mt-1">
          Theo dõi hồ sơ bệnh nhân và đội ngũ bác sĩ trong cùng một nơi.
        </p>
      </div>

      <div className="inline-flex p-1 rounded-xl bg-slate-100 text-sm">
        <TabButton active={tab === "patients"} onClick={() => setTab("patients")} icon={<Users className="w-4 h-4" />}>
          Bệnh nhân
        </TabButton>
        <TabButton active={tab === "doctors"} onClick={() => setTab("doctors")} icon={<Stethoscope className="w-4 h-4" />}>
          Bác sĩ
        </TabButton>
      </div>

      {tab === "patients" ? (
        <ClinicPatients />
      ) : (
        <div className="space-y-5">
          <div className="inline-flex p-1 rounded-xl bg-white border border-slate-200 text-sm">
            <SubTabButton active={doctorSub === "team"} onClick={() => setDoctorSub("team")} icon={<IdCard className="w-4 h-4" />}>
              Đội ngũ bác sĩ
            </SubTabButton>
            <SubTabButton active={doctorSub === "schedules"} onClick={() => setDoctorSub("schedules")} icon={<CalendarCheck className="w-4 h-4" />}>
              Lịch làm việc
            </SubTabButton>
            <SubTabButton
              active={doctorSub === "requests"}
              onClick={() => setDoctorSub("requests")}
              icon={<ClipboardList className="w-4 h-4" />}
              badge={pendingRequests}
            >
              Yêu cầu thay đổi lịch
            </SubTabButton>
          </div>
          {doctorSub === "team" && <ClinicDoctors />}
          {doctorSub === "schedules" && <ClinicDoctorSchedules />}
          {doctorSub === "requests" && <ClinicScheduleRequests />}
        </div>
      )}
    </div>
  );
}

function SubTabButton({
  active,
  onClick,
  icon,
  children,
  badge,
}: {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  children: React.ReactNode;
  badge?: number;
}) {
  return (
    <button
      onClick={onClick}
      className={`px-3 py-1.5 rounded-lg inline-flex items-center gap-1.5 ${
        active ? "bg-emerald-50 text-emerald-700" : "text-slate-600 hover:text-slate-800"
      }`}
      style={{ fontWeight: active ? 600 : 500 }}
    >
      {icon}
      {children}
      {badge != null && badge > 0 && (
        <span
          className={`text-[10px] px-1.5 py-0.5 rounded-full ${
            active ? "bg-amber-100 text-amber-700" : "bg-amber-50 text-amber-600"
          }`}
          style={{ fontWeight: 700 }}
        >
          {badge}
        </span>
      )}
    </button>
  );
}

function TabButton({
  active,
  onClick,
  icon,
  children,
}: {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className={`px-4 py-1.5 rounded-lg inline-flex items-center gap-2 ${
        active ? "bg-white text-emerald-700 shadow-sm" : "text-slate-600 hover:text-slate-800"
      }`}
      style={{ fontWeight: active ? 600 : 500 }}
    >
      {icon}
      {children}
    </button>
  );
}
