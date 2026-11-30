import { site } from "~/config/site";
import type { AboutContent } from "../types";

export const about: AboutContent = {
  meta: {
    title: "Về ZaiLabs – đội làm web, AI và tự động hóa | ZaiLabs",
    description:
      "ZaiLabs là đội kỹ sư hơn 5 năm làm phần mềm, AI và tự động hóa cho nhiều ngành. Anh chị nói chuyện trực tiếp với người làm ra web, sửa nhanh.",
  },
  head: {
    num: "01",
    label: "Ai làm web cho anh chị",
    l1: "Một đội nhỏ,",
    l2: "[làm thật kỹ]",
  },
  team: {
    title: "Đội ZaiLabs",
    body: [
      "ZaiLabs là đội kỹ sư có hơn 5 năm làm phần mềm, AI và tự động hóa cho nhiều ngành. Giờ tụi mình dùng kinh nghiệm đó để làm web cho tiệm nhỏ và hộ kinh doanh.",
      "Anh chị nói chuyện thẳng với người làm ra web, không qua sale hay nhiều tầng trung gian. Cần đổi giá, thêm hình thì nhắn là có người sửa.",
    ],
    facts: [
      { value: "5+ năm", label: "làm phần mềm, AI, tự động hóa" },
      { value: "Trong ngày", label: "trả lời tin nhắn" },
      { value: "24–48 giờ", label: "sửa nội dung nhỏ" },
    ],
    linksLabel: "Dự án của đội",
    links: [
      { label: "GitHub", href: site.links.github },
      { label: "LinkedIn", href: site.links.linkedin },
      { label: "mrzaizai2k.com", href: site.links.personal },
    ],
  },
  values: [
    {
      icon: "👀",
      title: "Xem bản nháp trước",
      body: "Anh chị thấy web của tiệm mình trước, ưng mới cọc. Không ưng thì thôi, không mất gì.",
    },
    {
      icon: "🏷️",
      title: "Giá ghi rõ",
      body: "Bốn gói, giá công khai trên web. Làm gì, không làm gì đều ghi trước khi bắt đầu.",
    },
    {
      icon: "🤝",
      title: "Chăm web lâu dài",
      body: "Web chạy rồi vẫn có người lo: đổi giá, thêm món, bật thông báo khi page gặp chuyện.",
    },
  ],
};
