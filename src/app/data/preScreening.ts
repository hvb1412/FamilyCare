// Shared pre-screening session store.
// Connects: Patient Chatbot (collects symptoms/history) → Reception Intake (vitals)
// → Doctor Records (AI Summary surfaces this data).

export type ChatTurn = { role: "bot" | "user"; text: string; time: string };

export type Vitals = {
  bp?: string;          // "118/76 mmHg"
  hr?: string;          // "82 bpm"
  spo2?: string;        // "98%"
  temp?: string;        // "37.8°C"
  weight?: string;      // "54 kg"
  takenAt?: string;     // "08:20"
  takenBy?: string;     // "ĐD. Lê Thị Mai"
};

export type PreScreening = {
  mrn: string;
  patient: string;
  age: number;
  gender: "Nam" | "Nữ";
  appointmentTime: string;     // "08:30"
  chatStartedAt: string;       // "07:55"
  chatEndedAt: string;         // "08:08"
  symptoms: string[];          // AI-extracted bullets
  history: string;
  suggestion: string;
  advice: string;
  primaryDx: string;           // AI's tentative dx with ICD-10 in parens
  vitals: Vitals;              // filled by reception/nurse
  transcript: ChatTurn[];      // raw chat for traceability
};

export const preScreenings: Record<string, PreScreening> = {
  "BA-2026-0142": {
    mrn: "BA-2026-0142",
    patient: "Trần Thị Hoa",
    age: 34,
    gender: "Nữ",
    appointmentTime: "08:30",
    chatStartedAt: "07:55",
    chatEndedAt: "08:08",
    symptoms: [
      "Sốt nhẹ 37.8°C kéo dài 2 ngày",
      "Ho khan, đau rát họng khi nuốt",
      "Mệt mỏi, ăn uống kém",
    ],
    history: "Không có tiền sử bệnh mạn tính. Dị ứng: chưa ghi nhận.",
    suggestion: "Khả năng cao: viêm họng cấp do virus. Đề nghị khám lâm sàng để xác nhận.",
    advice: "Nghỉ ngơi, uống nhiều nước ấm, tránh đồ lạnh. Tái khám nếu sốt > 39°C hoặc kéo dài > 5 ngày.",
    primaryDx: "Viêm họng cấp do virus (J02.9)",
    vitals: {
      bp: "118/76 mmHg",
      hr: "82 bpm",
      spo2: "98%",
      temp: "37.8°C",
      weight: "54 kg",
      takenAt: "08:20",
      takenBy: "ĐD. Lê Thị Mai",
    },
    transcript: [
      { role: "bot",  time: "07:55", text: "Xin chào chị Hoa! Tôi là trợ lý AI của FamilyCare. Hôm nay chị thấy không khỏe ở đâu vậy?" },
      { role: "user", time: "07:56", text: "Tôi bị sốt và đau họng 2 ngày nay rồi" },
      { role: "bot",  time: "07:56", text: "Chị có đo nhiệt độ không? Sốt khoảng bao nhiêu độ ạ?" },
      { role: "user", time: "07:57", text: "Khoảng 37.8 độ, không cao lắm nhưng dai dẳng" },
      { role: "bot",  time: "07:57", text: "Chị bị ho khan hay có đờm? Khi nuốt có đau không?" },
      { role: "user", time: "07:58", text: "Ho khan thôi, nuốt thì rát họng" },
      { role: "bot",  time: "07:59", text: "Chị có tiền sử viêm họng mạn, dị ứng thuốc, hay bệnh nền nào không?" },
      { role: "user", time: "08:00", text: "Không, tôi khoẻ bình thường" },
      { role: "bot",  time: "08:01", text: "Ngoài sốt và đau họng, chị có triệu chứng nào khác không (mệt, đau cơ, chán ăn, khó thở)?" },
      { role: "user", time: "08:02", text: "Mệt, ăn không ngon. Không khó thở" },
      { role: "bot",  time: "08:03", text: "Cảm ơn chị. Tôi đã ghi nhận thông tin và sẽ chuyển cho bác sĩ xem trước. Mời chị đến quầy lễ tân đo sinh hiệu trước khi vào phòng khám." },
    ],
  },
};

export function getPreScreening(mrn: string): PreScreening | undefined {
  return preScreenings[mrn];
}

export function updateVitals(mrn: string, vitals: Vitals) {
  if (preScreenings[mrn]) {
    preScreenings[mrn].vitals = { ...preScreenings[mrn].vitals, ...vitals };
  }
}
