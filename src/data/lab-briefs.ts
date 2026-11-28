import type { SimulationDomainId } from "@/lib/physics-simulations";

export interface LabBrief {
  /** Mục tiêu quan sát/đo của bàn thí nghiệm tương ứng lĩnh vực. */
  objective: string;
  /** Dụng cụ thật tương ứng với mô hình đang mô phỏng. */
  apparatus: string[];
  /** Trình tự thao tác ngắn gọn trên dụng cụ và trên mô phỏng. */
  setup: string[];
  /** Hiện tượng quan sát được và cách giải thích bằng mô hình. */
  phenomenon: string;
}

/**
 * Tóm tắt thực hành cho từng bàn mô phỏng. Nội dung mô tả đúng dụng cụ và
 * trình tự đo của mô hình tương ứng, không phải dữ liệu trang trí.
 */
export const LAB_BRIEFS: Record<SimulationDomainId, LabBrief> = {
  "co-hoc": {
    phenomenon:
      "Khi tăng vận tốc đầu hoặc chọn góc ném gần 45°, tầm bay xa tăng; lực cản không khí làm quỹ đạo mất đối xứng và tầm xa ngắn hơn dự đoán lý tưởng vì một phần cơ năng chuyển thành nhiệt.",
    objective:
      "Khảo sát quỹ đạo và các đại lượng chuyển động (vận tốc, tầm bay, năng lượng) khi thay đổi vận tốc đầu, góc ném và lực cản.",
    apparatus: [
      "Bệ phóng lò xo có thước chia góc",
      "Cổng quang điện hoặc camera ghi hình tốc độ cao",
      "Thước dây và cọc mốc quỹ đạo",
      "Máy tính chạy mô hình chuyển động",
    ],
    setup: [
      "Cố định bệ phóng, đo góc ném bằng thước chia độ.",
      "Chọn vận tốc đầu và độ cao ban đầu, đặt lực cản bằng 0 cho trường hợp lý tưởng.",
      "Chạy mô phỏng, ghi tầm bay xa L, độ cao cực đại H và thời gian bay T.",
      "Lặp lại với các góc khác nhau rồi so sánh với công thức lý thuyết.",
    ],
  },
  "dao-dong-song": {
    phenomenon:
      "Chu kỳ tăng theo căn bậc hai của khối lượng và giảm khi độ cứng lò xo tăng, đúng với T = 2π√(m/k). Khi bật lực cản, biên độ giảm dần theo thời gian nhưng tần số gần như không đổi.",
    objective:
      "Đo chu kỳ, tần số và biên độ của dao động; quan sát sự tắt dần và mối liên hệ giữa các đại lượng đặc trưng của sóng.",
    apparatus: [
      "Con lắc lò xo trên giá đỡ",
      "Cảm biến lực và cảm biến vị trí",
      "Bộ quả nặng thay đổi khối lượng",
      "Đồng hồ đo thời gian hiện số",
    ],
    setup: [
      "Treo lò xo thẳng đứng, gắn quả nặng và xác định vị trí cân bằng.",
      "Kéo vật lệch khỏi cân bằng một đoạn nhỏ rồi thả.",
      "Đo thời gian của nhiều dao động toàn phần để tính chu kỳ.",
      "Thay đổi khối lượng và độ cứng, ghi lại chu kỳ đo được.",
    ],
  },
  "nhiet-hoc": {
    phenomenon:
      "Với nhiệt độ giữ nguyên, áp suất tăng khi thể tích giảm và tích p·V xấp xỉ không đổi. Khi tăng nhiệt độ trong bình kín, các phân tử va chạm mạnh hơn nên áp suất tăng.",
    objective:
      "Khảo sát quan hệ giữa áp suất, thể tích và nhiệt độ của một lượng khí xác định; kiểm chứng phương trình trạng thái.",
    apparatus: [
      "Xy-lanh khí có pít-tông và thang chia thể tích",
      "Áp kế và nhiệt kế điện tử",
      "Bình điều nhiệt hoặc nước đá/nước nóng",
      "Van khoá và ống nối kín",
    ],
    setup: [
      "Đặt xy-lanh vào bình điều nhiệt, chờ nhiệt độ ổn định.",
      "Ghi giá trị áp suất và thể tích ban đầu.",
      "Nén hoặc giãn khí từ từ, ghi lại cặp (p, V) ở mỗi bước.",
      "Kiểm tra tích p·V khi giữ nhiệt độ không đổi.",
    ],
  },
  "dien-tu": {
    phenomenon:
      "Cường độ dòng điện tăng khi điện trở mạch ngoài giảm theo I = E/(R + r). Công suất mạch ngoài đạt cực đại khi R bằng điện trở trong r, sau đó giảm dù dòng điện vẫn tăng.",
    objective:
      "Đo cường độ dòng điện và hiệu điện thế trên mạch kín; kiểm chứng định luật Ohm cho toàn mạch và sự phụ thuộc của công suất.",
    apparatus: [
      "Bộ nguồn một chiều có điện trở trong",
      "Đồng hồ vạn năng (ampe kế và vôn kế)",
      "Biến trở và các điện trở mẫu",
      "Dây nối và bảng cắm mạch",
    ],
    setup: [
      "Mắc nguồn, biến trở và ampe kế nối tiếp; vôn kế song song với mạch ngoài.",
      "Đặt biến trở ở giá trị lớn nhất rồi giảm dần từng bước.",
      "Ghi cặp giá trị (I, U) và tính công suất mạch ngoài.",
      "So sánh với hệ thức I = E/(R + r).",
    ],
  },
  "quang-hoc": {
    phenomenon:
      "Vật đặt ngoài tiêu cự cho ảnh thật ngược chiều trên màn; vật trong tiêu cự cho ảnh ảo cùng chiều, lớn hơn vật. Khi vật tiến gần tiêu điểm, ảnh thật ra xa và lớn dần.",
    objective:
      "Truy vết đường đi của tia sáng qua thấu kính; xác định tiêu cự và tính chất ảnh theo vị trí vật.",
    apparatus: [
      "Băng quang học có thấu kính hội tụ",
      "Nguồn sáng laser hoặc đèn khe",
      "Vật sáng hình mũi tên và màn hứng ảnh",
      "Thước đo khoảng cách vật – thấu kính – màn",
    ],
    setup: [
      "Đặt thấu kính giữa băng quang học, chiếu chùm tia song song để xác định tiêu điểm.",
      "Đặt vật ngoài tiêu cự, dịch màn tới khi ảnh rõ nét.",
      "Đo khoảng cách d, d' và chiều cao ảnh.",
      "Kiểm tra hệ thức 1/f = 1/d + 1/d' và độ phóng đại k = −d'/d.",
    ],
  },
};
