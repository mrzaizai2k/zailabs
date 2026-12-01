/**
 * Single source of truth for every public URL on zailabs.studio.
 * Drives: route generation (routes.ts), nav, language switcher,
 * canonical/hreflang tags and the sitemap.
 *
 * Imported by routes.ts at build time, so keep it free of React / Vite-only APIs.
 */

export const LOCALES = ["vi", "en"] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE = "vi" satisfies Locale;

/** Locales that are actually built and linked. Phase 2 adds "en". */
export const ACTIVE_LOCALES: readonly Locale[] = ["vi"];

export const PAGES = {
  home: { vi: "/", en: "/en" },
  services: { vi: "/dich-vu", en: "/en/services" },
  templates: { vi: "/web-mau", en: "/en/templates" },
  pricing: { vi: "/bang-gia", en: "/en/pricing" },
  about: { vi: "/ve-zai", en: "/en/about" },
  faq: { vi: "/hoi-dap", en: "/en/faq" },
  privacy: { vi: "/chinh-sach-bao-mat", en: "/en/privacy" },
} as const satisfies Record<string, Record<Locale, string>>;

export type PageKey = keyof typeof PAGES;
export const PAGE_KEYS = Object.keys(PAGES) as PageKey[];

/** Pages shown in the header navigation, in order. */
export const NAV_PAGES: readonly PageKey[] = [
  "home",
  "services",
  "templates",
  "pricing",
  "about",
  "faq",
];

export function pathFor(key: PageKey, locale: Locale): string {
  return PAGES[key][locale];
}

export function localeFromPath(pathname: string): Locale {
  return pathname === "/en" || pathname.startsWith("/en/") ? "en" : "vi";
}

export function pageKeyFromPath(pathname: string): PageKey | undefined {
  const clean = pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;
  return PAGE_KEYS.find((key) =>
    LOCALES.some((locale) => PAGES[key][locale] === clean),
  );
}

/** Every prerendered page path, for the sitemap and tests. */
export function allPagePaths(): string[] {
  return ACTIVE_LOCALES.flatMap((locale) =>
    PAGE_KEYS.map((key) => PAGES[key][locale]),
  );
}
