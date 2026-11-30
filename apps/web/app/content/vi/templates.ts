import type { TemplatesContent } from "../types";

export const templates: TemplatesContent = {
  meta: {
    title: "Web mẫu theo ngành: quán ăn, tóc & nail, spa | ZaiLabs",
    description:
      "Chọn mẫu web gần với tiệm của anh chị: quán ăn, tóc & nail, spa, cây cảnh. Zai thay ảnh, thay giá thành web của tiệm.",
  },
  head: {
    num: "01",
    label: "Web mẫu theo ngành",
    l1: "Chọn một mẫu,",
    l2: "Zai [thay ảnh, thay giá]",
    lead: "Không phải bắt đầu từ trang trắng. Anh chị chọn mẫu gần với tiệm mình, Zai đổi thành của tiệm.",
  },
  items: [
    { slug: "quan-an", name: "Quán ăn", body: "Thực đơn, giá, giờ mở cửa, đặt bàn qua Zalo." },
    { slug: "toc-nail", name: "Tóc & nail", body: "Bảng giá dịch vụ, hình mẫu, đặt lịch." },
    { slug: "spa", name: "Spa", body: "Gói liệu trình, hình không gian, bản đồ." },
    { slug: "cay-canh", name: "Cây cảnh", body: "Danh mục cây, giá, cách chăm, giao hàng." },
  ],
  note: "Ví dụ minh họa. Sẽ thay bằng ảnh chụp màn hình web mẫu thật.",
  demos: {
    label: "Web ZaiLabs đã làm",
    items: [
      {
        name: "Sunny Homestay Pleiku",
        kind: "Homestay · Web mẫu",
        body: "Phòng, khu vườn, bản đồ chỗ chơi quanh Pleiku, gọi và nhắn Zalo đặt phòng. Có tiếng Anh cho khách nước ngoài.",
        slug: "sunny-homestay",
        image: "/demos/sunny-homestay.webp",
        cta: "Xem web demo →",
      },
      {
        name: "mrzaizai2k.com",
        kind: "Portfolio",
        body: "Web portfolio cho kỹ sư AI: giới thiệu bản thân, dự án AI và machine learning, kinh nghiệm, liên hệ. Hợp cho freelancer và người tìm việc.",
        url: "https://mrzaizai2k.com",
        image: "/demos/mrzaizai2k.webp",
        cta: "Xem web →",
      },
    ],
  },
};
