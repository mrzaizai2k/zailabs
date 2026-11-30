import type { HomeContent } from "../types";

export const home: HomeContent = {
  meta: {
    title: "ZaiLabs – Website cho tiệm nhỏ, làm nhanh, giá nhỏ",
    description:
      "ZaiLabs làm web một trang cho tiệm và hộ kinh doanh: bảng giá, hình, bản đồ, nút gọi và Zalo. Từ 499.000đ, xem bản nháp miễn phí trước.",
  },
  hero: {
    brand: "ZAILABS",
    eyebrow: "Website · Tự động hóa · AI",
    l1: "Website cho tiệm nhỏ,",
    l2: "làm [nhanh, giá nhỏ]",
    lead: "ZaiLabs làm web một trang cho tiệm và hộ kinh doanh: có bảng giá, hình, bản đồ, nút gọi và Zalo. Khách tìm là thấy, anh chị bớt gửi bảng giá qua tin nhắn.",
    ctaPrimary: "Nhắn ZaiLabs qua Zalo",
    ctaSecondary: "Xem web mẫu",
    chips: ["Từ 499.000đ", "Xem bản nháp miễn phí", "Không ràng buộc dài hạn"],
    search: {
      query: "cơm tấm gần đây",
      url: "comtamcoba.vn",
      title: "Cơm Tấm Cô Ba – Thực đơn & giá",
      snippet: "Mở 6:00 – 21:00. Sườn bì chả 45.000đ. Gọi đặt trước hoặc nhắn Zalo…",
      note: "Ví dụ minh họa",
    },
    phone: {
      tag: "Web mẫu",
      name: "Cơm Tấm Cô Ba",
      sub: "Mở 6:00 – 21:00 · Bình Thạnh",
      items: [
        { name: "Sườn bì chả", price: "45.000đ" },
        { name: "Sườn ốp la", price: "40.000đ" },
        { name: "Cơm tấm đặc biệt", price: "55.000đ" },
        { name: "Canh khổ qua", price: "15.000đ" },
      ],
      map: "📍 Xem bản đồ",
      call: "Gọi ngay",
      zalo: "Zalo",
    },
    checklist: {
      title: "Một trang web của tiệm có",
      items: [
        "Bảng giá luôn mới",
        "Hình món, hình tiệm",
        "Bản đồ, giờ mở cửa",
        "Nút gọi và Zalo",
        "Xem tốt trên điện thoại",
      ],
    },
  },
  pain: {
    num: "01",
    label: "Chuyện Zai gặp",
    l1: "Khách tìm tiệm,",
    l2: "Google [không thấy]",
    lead: "Tiệm ngon, đẹp, khách quen đông. Chỉ là người mới không biết đường tìm tới.",
    fixLabel: "Zai làm",
    cards: [
      {
        who: "KHÁCH NÓI",
        quote: "“Em tìm trên Google mà không thấy tiệm chị.”",
        body: "Mở tiệm mấy năm, nhưng gõ tên lên mạng thì chỉ ra tiệm khác.",
        fix: "web một trang + hồ sơ Google Maps",
      },
      {
        who: "CHỦ TIỆM NÓI",
        quote: "“Ngày nào cũng gửi bảng giá cả chục lần.”",
        body: "Cùng một tấm hình, gửi qua Zalo, Messenger, rồi lại gửi tiếp.",
        fix: "bảng giá nằm trên web, gửi một đường link",
      },
      {
        who: "CHỦ TIỆM NÓI",
        quote: "“Page bị khóa, coi như mất khách.”",
        body: "Mọi thông tin nằm hết trên Facebook. Page có chuyện là mất luôn.",
        fix: "web của riêng tiệm, không ai khóa được",
      },
    ],
  },
  teasers: [
    {
      page: "services",
      tag: "DỊCH VỤ",
      title: "Zai làm gì cho tiệm",
      body: "Web một trang, Google Maps, và khi cần thì cho máy làm bớt việc.",
      more: "Xem dịch vụ →",
    },
    {
      page: "templates",
      tag: "WEB MẪU",
      title: "Mẫu theo ngành",
      body: "Quán ăn, tóc & nail, spa, cây cảnh. Chọn mẫu, Zai thay ảnh, thay giá.",
      more: "Xem web mẫu →",
    },
    {
      page: "pricing",
      tag: "BẢNG GIÁ",
      title: "Bốn gói, giá ghi rõ",
      body: "Từ 499.000đ + 50.000đ/tháng. Xem bản nháp trước, ưng mới cọc.",
      more: "Xem bảng giá →",
    },
    {
      page: "faq",
      tag: "HỎI ĐÁP",
      title: "Anh chị hay hỏi",
      body: "Web có phải của tôi không? Có Facebook rồi cần web làm gì? Bao lâu có web?",
      more: "Xem hỏi đáp →",
    },
  ],
};
