import type { ServicesContent } from "../types";

export const services: ServicesContent = {
  meta: {
    title: "Dịch vụ làm website cho tiệm nhỏ | ZaiLabs",
    description:
      "Website một trang cho tiệm, hồ sơ Google Maps, và tự động hóa đơn hàng khi tiệm cần. Nhẹ, mở nhanh trên điện thoại, đổi giá chỉ cần nhắn Zai.",
  },
  main: {
    num: "01",
    label: "Dịch vụ",
    l1: "Một trang web,",
    l2: "[đủ dùng] cho tiệm",
    lead: "Zai tập trung vào thứ tiệm nhỏ cần trước: được tìm thấy, và khách bấm một cái là liên hệ được.",
    featured: {
      pill: "Chủ lực",
      title: "Website một trang cho tiệm",
      body: "Giới thiệu, bảng giá, hình ảnh, bản đồ, giờ mở cửa, nút gọi và Zalo. Nhẹ, mở nhanh trên điện thoại. Cần đổi giá hay thêm hình thì nhắn Zai.",
    },
    maps: {
      icon: "📍",
      title: "Có mặt trên Google Maps",
      body: "Tạo hoặc chỉnh hồ sơ Google cho tiệm, nối với website. Khách tìm tên tiệm là ra địa chỉ, giờ mở cửa, số điện thoại.",
    },
  },
  automation: {
    num: "02",
    label: "Khi tiệm cần thêm",
    l1: "Muốn bớt việc nữa?",
    l2: "[Để máy làm]",
    lead: "Khi tiệm đã có web, Zai có thể cho đơn tự chạy và trả lời giúp mấy câu khách hay hỏi.",
    flow: ["Khách điền form trên web", "Đơn tự vào bảng tính", "Báo về điện thoại"],
    flowIcon: "📱",
    cards: [
      {
        icon: "⚙️",
        title: "Đơn tự ghi, cuối ngày có báo cáo",
        body: "Đỡ chép tay từ tin nhắn sang sổ. Cuối ngày biết bán được bao nhiêu.",
      },
      {
        icon: "💬",
        title: "Trả lời câu hỏi thường gặp",
        body: "Giá, giờ mở cửa, còn hàng không. Câu nào không chắc thì chuyển cho người thật.",
      },
    ],
  },
};
