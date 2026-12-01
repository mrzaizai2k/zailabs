/**
 * Business facts in one place (name, address, phone, links).
 * Used by the header CTA, contact section, floating buttons, footer and JSON-LD,
 * so NAP data stays identical everywhere (matters for local SEO).
 */

export const SITE_URL = (
  import.meta.env.VITE_SITE_URL ?? "https://zailabs.studio"
).replace(/\/+$/, "");

/**
 * URL of a customer site on its own subdomain, derived from SITE_URL so it follows the build:
 *   https://zailabs.studio                → https://sunny-homestay.zailabs.studio
 *   http://zailabs.localhost:8088     → http://sunny-homestay.zailabs.localhost:8088  (local stack)
 */
export function clientSiteUrl(slug: string): string {
  const url = new URL(SITE_URL);
  url.hostname = `${slug}.${url.hostname}`;
  return url.origin;
}

export const site = {
  name: "ZaiLabs",
  founder: "Mai Chí Bảo",
  city: "TP.HCM",
  foundingYear: 2026,
  phone: {
    display: "0327 620 475",
    tel: "tel:0327620475",
    e164: "+84327620475",
  },
  zalo: "https://zalo.me/0327620475",
  facebook: "https://www.facebook.com/profile.php?id=61596782062693",
  email: "zailabs.vn@gmail.com",
  links: {
    github: "https://github.com/mrzaizai2k",
    linkedin: "https://www.linkedin.com/in/baochiwork/",
    personal: "https://mrzaizai2k.com",
    beacons: "https://beacons.ai/zailabs",
  },
} as const;
