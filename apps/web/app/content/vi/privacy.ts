import { site } from "~/config/site";
import type { PrivacyContent } from "../types";

// DRAFT — plain-language notice written for review by Bảo before launch.
// It reflects how the site works today: no forms, no cookies, cookieless analytics.
export const privacy: PrivacyContent = {
  meta: {
    title: "Chính sách bảo mật | ZaiLabs",
    description:
      "ZaiLabs thu thập những gì, dùng để làm gì, và anh chị liên hệ ra sao khi muốn xem hoặc xóa thông tin của mình.",
  },
  head: {
    num: "—",
    label: "Chính sách bảo mật",
    l1: "Thông tin của anh chị",
    l2: "[Zai giữ ra sao]",
  },
  updated: "Cập nhật: 11/2026",
  sections: [
    {
      title: "Trang web này thu thập gì",
      body: [
        "Trang web không có form đăng ký và không dùng cookie quảng cáo.",
        "Zai dùng công cụ thống kê không dùng cookie để đếm lượt xem trang (ví dụ: trang nào được xem nhiều). Số liệu này là số tổng, không gắn với từng người.",
      ],
    },
    {
      title: "Khi anh chị liên hệ Zai",
      body: [
        "Khi anh chị gọi, nhắn Zalo, Facebook hoặc gửi email, Zai nhận được tên, số điện thoại hoặc địa chỉ email và nội dung tin nhắn.",
        "Zai chỉ dùng thông tin này để trả lời, báo giá và làm web cho anh chị. Zai không bán hay chia sẻ thông tin này cho bên khác để quảng cáo.",
      ],
    },
    {
      title: "Lưu bao lâu, xóa thế nào",
      body: [
        "Thông tin liên hệ được giữ trong thời gian Zai làm việc với anh chị và một thời gian hợp lý sau đó để hỗ trợ.",
        `Muốn xem lại hoặc xóa thông tin của mình, anh chị nhắn Zai hoặc gửi email tới ${site.email}.`,
      ],
    },
  ],
};
