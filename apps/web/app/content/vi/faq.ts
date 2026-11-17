import type { FaqContent } from "../types";

export const faq: FaqContent = {
  meta: {
    title: "Hỏi đáp về làm web cho tiệm | ZaiLabs",
    description:
      "Web có phải của tôi không? Không rành máy tính có dùng được không? Bao lâu thì có web? Những câu anh chị hay hỏi, Zai trả lời thẳng.",
  },
  head: {
    num: "01",
    label: "Hỏi đáp",
    l1: "Anh chị",
    l2: "[hay hỏi]",
  },
  items: [
    {
      q: "Web có phải của tôi không?",
      a: "Tên miền và nội dung đứng tên anh chị. Muốn lấy dữ liệu ra lúc nào cũng được.",
    },
    {
      q: "Tôi không rành máy tính, có dùng được không?",
      a: "Được. Anh chị gửi hình và bảng giá, Zai làm. Sau này cần đổi gì thì nhắn Zai.",
    },
    {
      q: "Đã có Facebook rồi, cần web làm gì?",
      a: "Khách tìm trên Google thường không ra Page. Page cũng có thể bị khóa. Web là chỗ thông tin của tiệm luôn nằm yên một chỗ, Facebook vẫn dùng song song.",
    },
    {
      q: "Bao lâu thì có web?",
      a: "Zai báo thời gian cụ thể trong bảng báo giá, sau khi nhận đủ hình và bảng giá của tiệm.",
    },
    {
      q: "Ngưng giữa chừng có bị phạt không?",
      a: "Không. Không ràng buộc dài hạn.",
    },
    {
      q: "Có xuất hóa đơn không?",
      a: "Hiện chưa. ZaiLabs sẽ xuất được khi đăng ký kinh doanh.",
    },
  ],
};
