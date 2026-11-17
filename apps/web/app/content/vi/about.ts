import { site } from "~/config/site";
import type { AboutContent } from "../types";

export const about: AboutContent = {
  meta: {
    title: "Về Zai – người làm web cho tiệm nhỏ | ZaiLabs",
    description:
      "Mai Chí Bảo, kỹ sư AI, cựu sinh viên Bách Khoa TP.HCM. Anh chị nói chuyện trực tiếp với người làm ra web, sửa nhanh, không qua nhiều tầng.",
  },
  head: {
    num: "01",
    label: "Ai làm web cho anh chị",
    l1: "Một người",
    l2: "[lo từ đầu đến cuối]",
  },
  founder: {
    name: "Mai Chí Bảo · người đứng sau Zai",
    bio: "Kỹ sư AI (Senior AI Engineer), cựu sinh viên Khoa Khoa học và Kỹ thuật Máy tính, Đại học Bách Khoa TP.HCM. Anh chị nói chuyện trực tiếp với người làm ra web, sửa nhanh, không qua nhiều tầng.",
    links: [
      { label: "GitHub", href: site.links.github },
      { label: "LinkedIn", href: site.links.linkedin },
      { label: "mrzaizai2k.com", href: site.links.personal },
    ],
  },
};
