export type Expert = {
  id: string;
  name: string;
  field: string;
  title: string;
  rating: number;
  reviews: number;
  yearsExp: number;
  bio: string;
  online: boolean;
  pricePerSession: number;
};

export type Service = {
  id: string;
  name: string;
  field: string;
  expertId: string;
  duration: number;
  price: number;
  mode: "online" | "offline" | "both";
  rating: number;
  reviews: number;
  description: string;
  outcomes: string[];
};

export const fields = ["Tâm lý", "Dinh dưỡng", "Nhi khoa", "Phụ sản", "Da liễu", "Cơ xương khớp"];

export const experts: Expert[] = [
  { id: "EX-01", name: "ThS. Trần Bích Hà",   field: "Tâm lý",       title: "Thạc sĩ Tâm lý lâm sàng", rating: 4.9, reviews: 218, yearsExp: 8,  bio: "Chuyên tư vấn rối loạn lo âu, trầm cảm nhẹ và stress công việc.",          online: true,  pricePerSession: 350000 },
  { id: "EX-02", name: "BS. Phạm Khánh Linh", field: "Dinh dưỡng",   title: "Bác sĩ Dinh dưỡng lâm sàng", rating: 4.8, reviews: 162, yearsExp: 10, bio: "Xây dựng thực đơn cá nhân hoá cho người tiểu đường và giảm cân khoa học.", online: true,  pricePerSession: 300000 },
  { id: "EX-03", name: "BS. Nguyễn Quốc Tuấn", field: "Nhi khoa",     title: "Bác sĩ chuyên khoa Nhi II",  rating: 4.9, reviews: 305, yearsExp: 14, bio: "Tư vấn dinh dưỡng, miễn dịch và phát triển trẻ 0–6 tuổi.",                online: true,  pricePerSession: 280000 },
  { id: "EX-04", name: "BS. Lê Thanh Vân",    field: "Phụ sản",      title: "Bác sĩ Sản phụ khoa",       rating: 4.7, reviews: 141, yearsExp: 12, bio: "Theo dõi thai kỳ, tư vấn tiền sản và sức khoẻ phụ nữ.",                    online: false, pricePerSession: 400000 },
  { id: "EX-05", name: "BS. Đỗ Minh Quân",    field: "Da liễu",      title: "Bác sĩ Da liễu",            rating: 4.6, reviews: 98,  yearsExp: 7,  bio: "Tư vấn mụn trứng cá, nám, viêm da cơ địa và chăm sóc da chuyên sâu.",       online: true,  pricePerSession: 320000 },
  { id: "EX-06", name: "BS. Hoàng Quang Minh", field: "Cơ xương khớp", title: "Bác sĩ Cơ xương khớp",   rating: 4.8, reviews: 124, yearsExp: 11, bio: "Tư vấn đau lưng, thoái hoá khớp, phục hồi sau chấn thương.",                online: false, pricePerSession: 380000 },
];

export const services: Service[] = [
  { id: "SV-01", name: "Tư vấn tâm lý cá nhân",        field: "Tâm lý",       expertId: "EX-01", duration: 60, price: 350000, mode: "online",  rating: 4.9, reviews: 142, description: "Phiên tư vấn 1-1 với chuyên gia tâm lý, hỗ trợ giải toả căng thẳng, lo âu và xây dựng kế hoạch chăm sóc tinh thần.", outcomes: ["Hiểu rõ trạng thái cảm xúc hiện tại", "Bộ công cụ thực hành tại nhà", "Khuyến nghị bước tiếp theo"] },
  { id: "SV-02", name: "Tư vấn dinh dưỡng giảm cân",   field: "Dinh dưỡng",   expertId: "EX-02", duration: 45, price: 300000, mode: "online",  rating: 4.8, reviews: 98,  description: "Phân tích chỉ số cơ thể và khẩu phần hiện tại, xây dựng thực đơn cá nhân hoá theo mục tiêu cân nặng.",            outcomes: ["Bảng kế hoạch ăn 7 ngày", "Hướng dẫn tập luyện cơ bản", "Theo dõi tiến độ hằng tuần"] },
  { id: "SV-03", name: "Tư vấn nuôi con khoa học",     field: "Nhi khoa",     expertId: "EX-03", duration: 45, price: 280000, mode: "online",  rating: 4.9, reviews: 205, description: "Cha mẹ trao đổi cùng bác sĩ Nhi về dinh dưỡng, giấc ngủ, mốc phát triển và xử lý các vấn đề thường gặp ở trẻ.",   outcomes: ["Lịch dinh dưỡng phù hợp", "Hướng dẫn xử lý sốt/ho", "Lịch tiêm chủng cập nhật"] },
  { id: "SV-04", name: "Tư vấn tiền sản",              field: "Phụ sản",      expertId: "EX-04", duration: 60, price: 400000, mode: "offline", rating: 4.7, reviews: 76,  description: "Tư vấn cho mẹ bầu trước và trong thai kỳ về dinh dưỡng, mốc khám và chuẩn bị tinh thần.",                       outcomes: ["Lộ trình theo dõi thai", "Danh sách xét nghiệm cần làm", "Hỏi đáp 30 phút"] },
  { id: "SV-05", name: "Tư vấn chăm sóc da chuyên sâu", field: "Da liễu",     expertId: "EX-05", duration: 30, price: 320000, mode: "online",  rating: 4.6, reviews: 64,  description: "Phân tích tình trạng da, đề xuất quy trình skincare và sản phẩm phù hợp cho từng loại da.",                       outcomes: ["Quy trình AM/PM", "Danh sách sản phẩm gợi ý", "Lịch tái tư vấn 4 tuần"] },
  { id: "SV-06", name: "Tư vấn đau lưng - thoái hoá",  field: "Cơ xương khớp", expertId: "EX-06", duration: 45, price: 380000, mode: "offline", rating: 4.8, reviews: 51, description: "Đánh giá tư thế, mức độ đau và xây dựng bài tập phục hồi cá nhân hoá.",                                          outcomes: ["Bài tập kéo giãn 15 phút", "Tư thế ngồi/ngủ đúng", "Lịch tái khám 2 tuần"] },
  { id: "SV-07", name: "Tư vấn quản lý stress",         field: "Tâm lý",      expertId: "EX-01", duration: 45, price: 280000, mode: "online",  rating: 4.8, reviews: 87,  description: "Học các kỹ thuật thư giãn, hơi thở và quản lý cảm xúc trong công việc - cuộc sống.",                              outcomes: ["3 kỹ thuật hơi thở", "Mẫu nhật ký cảm xúc", "Kế hoạch 30 ngày"] },
  { id: "SV-08", name: "Tư vấn dinh dưỡng tiểu đường", field: "Dinh dưỡng",   expertId: "EX-02", duration: 60, price: 380000, mode: "online",  rating: 4.9, reviews: 53,  description: "Lên kế hoạch ăn uống cho người tiểu đường type 2, kiểm soát đường huyết bằng dinh dưỡng.",                       outcomes: ["Thực đơn 14 ngày low-GI", "Hướng dẫn đo đường huyết", "Theo dõi 1 tháng"] },
];

export const formatVND = (n: number) => n.toLocaleString("vi-VN") + "đ";
