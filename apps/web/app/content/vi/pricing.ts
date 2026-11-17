import type { PricingContent } from "../types";

export const pricing: PricingContent = {
  meta: {
    title: "Bảng giá làm web cho tiệm nhỏ | ZaiLabs",
    description:
      "Trả một lần để có web, một khoản nhỏ mỗi tháng để web luôn chạy, luôn đúng giá. Chạy thử 1–2 tuần, không ràng buộc dài hạn.",
  },
  model: {
    num: "01",
    label: "Mô hình & giá",
    l1: "Làm một lần,",
    l2: "[chăm mỗi tháng]",
    lead: "Trả một lần để có web. Sau đó một khoản nhỏ mỗi tháng để web luôn chạy, luôn đúng giá, luôn có người lo.",
    pricePlaceholder: "[giá – Bảo chốt]",
    setup: {
      tag: "PHÍ LÀM WEB · MỘT LẦN",
      title: "Làm web cho tiệm",
      price: null, // TODO(Bảo): set before launch
      items: [
        "Web một trang theo mẫu ngành",
        "Đưa bảng giá, hình, bản đồ lên",
        "Nút gọi, Zalo",
        "Hồ sơ Google Maps",
      ],
    },
    care: {
      tag: "PHÍ CHĂM SÓC · HẰNG THÁNG",
      title: "Zai lo cho web",
      price: null, // TODO(Bảo): set before launch
      per: "/tháng",
      items: [
        "Máy chủ, bảo trì",
        "Đổi giá, thêm hình khi anh chị nhắn",
        "Kiểm tra web chạy ổn",
        "Báo cáo hằng tháng",
      ],
    },
    terms: [
      "Chạy thử 1–2 tuần",
      "Trả năm tặng 2 tháng",
      "Không ràng buộc dài hạn",
      "Tên miền đứng tên anh chị",
    ],
  },
  steps: {
    num: "02",
    label: "Quy trình",
    l1: "4 bước,",
    l2: "[không vòng vo]",
    lead: "Anh chị không cần biết gì về công nghệ. Chỉ cần gửi hình và bảng giá của tiệm.",
    items: [
      { title: "Nói chuyện 30 phút", body: "Qua Zalo hoặc gọi. Zai hỏi tiệm bán gì, khách hay hỏi gì." },
      { title: "Báo giá trong 24 giờ", body: "Ghi rõ làm gì, không làm gì, bao lâu, bao nhiêu tiền." },
      { title: "Chạy thử 1–2 tuần", body: "Anh chị xem, góp ý. Zai sửa tới khi ưng." },
      { title: "Chạy thật", body: "Zai chăm web hằng tháng. Cần đổi gì cứ nhắn." },
    ],
  },
  promise: {
    num: "03",
    label: "Nói thẳng",
    l1: "Nói trước",
    l2: "[điều Zai không hứa]",
    lead: "Zai thích nói rõ từ đầu, để anh chị biết mình đang trả tiền cho cái gì.",
    yes: {
      tag: "ZAI HỨA",
      items: [
        "Giá ghi rõ trước khi làm",
        "Cho chạy thử trước khi trả tiền tháng",
        "Dừng lúc nào cũng được",
        "Một người lo từ đầu đến cuối",
      ],
    },
    no: {
      tag: "ZAI KHÔNG HỨA",
      items: [
        "Lên top Google",
        "Tăng bao nhiêu % khách",
        "Chạy quảng cáo thay anh chị",
        "Web làm xong là tự ra đơn",
      ],
    },
  },
};
