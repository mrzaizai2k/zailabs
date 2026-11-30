import type { MetaDescriptor } from "react-router";
import { SITE_URL } from "~/config/site";
import {
  ACTIVE_LOCALES,
  DEFAULT_LOCALE,
  type Locale,
  PAGES,
  type PageKey,
} from "~/i18n/route-table";
import type { PageMeta } from "~/content/types";

const OG_LOCALE: Record<Locale, string> = { vi: "vi_VN", en: "en_US" };

export function absoluteUrl(path: string): string {
  return path === "/" ? `${SITE_URL}/` : `${SITE_URL}${path}`;
}

/**
 * Title, description, canonical, Open Graph and (when more than one locale is live)
 * hreflang alternates for a page.
 */
export function buildMeta({
  meta,
  page,
  locale,
  noindex = false,
}: {
  meta: PageMeta;
  /** Omit for pages without a canonical URL (404). */
  page?: PageKey;
  locale: Locale;
  noindex?: boolean;
}): MetaDescriptor[] {
  const tags: MetaDescriptor[] = [
    { title: meta.title },
    { name: "description", content: meta.description },
    { property: "og:type", content: "website" },
    { property: "og:site_name", content: "ZaiLabs" },
    { property: "og:title", content: meta.title },
    { property: "og:description", content: meta.description },
    { property: "og:locale", content: OG_LOCALE[locale] },
    // Link previews in Zalo/Facebook (made by scripts/make-og.mjs).
    { property: "og:image", content: `${SITE_URL}/og.png` },
    { property: "og:image:width", content: "1200" },
    { property: "og:image:height", content: "630" },
    { name: "twitter:card", content: "summary_large_image" },
  ];

  if (noindex) tags.push({ name: "robots", content: "noindex, follow" });

  if (page) {
    const url = absoluteUrl(PAGES[page][locale]);
    tags.push({ tagName: "link", rel: "canonical", href: url }, { property: "og:url", content: url });

    if (ACTIVE_LOCALES.length > 1) {
      for (const alt of ACTIVE_LOCALES) {
        tags.push({
          tagName: "link",
          rel: "alternate",
          hrefLang: alt,
          href: absoluteUrl(PAGES[page][alt]),
        });
        if (alt !== locale) tags.push({ property: "og:locale:alternate", content: OG_LOCALE[alt] });
      }
      tags.push({
        tagName: "link",
        rel: "alternate",
        hrefLang: "x-default",
        href: absoluteUrl(PAGES[page][DEFAULT_LOCALE]),
      });
    }
  }

  return tags;
}
