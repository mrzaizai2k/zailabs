/**
 * Content shapes shared by every locale. content/vi/* and (Phase 2) content/en/*
 * are typed against these, so a missing translation key fails `npm run typecheck`.
 *
 * In headline strings (`l1`, `l2`), wrap the part that gets the lime highlighter
 * in [square brackets], e.g. "làm [nhanh, giá nhỏ]".
 */
import type { SectionHead } from "~/components/ui/Section";
import type { PageKey } from "~/i18n/route-table";

export type { SectionHead };

export type PageMeta = {
  /** ≤ 60 characters */
  title: string;
  /** ≤ 155 characters */
  description: string;
};

export type IconCard = { icon: string; title: string; body: string };

export type CommonContent = {
  skipLink: string;
  navLabel: string;
  logoLabel: string;
  nav: Record<PageKey, string>;
  headerCta: string;
  contact: SectionHead & {
    lead: string;
    rows: { call: string; zalo: string; facebook: string; facebookValue: string; email: string };
  };
  footer: { place: string; privacy: string };
  floating: { zalo: string; zaloLabel: string; callLabel: string };
  notFound: { meta: PageMeta; head: SectionHead; back: string };
};

export type HomeContent = {
  meta: PageMeta;
  hero: {
    brand: string;
    eyebrow: string;
    l1: string;
    l2: string;
    lead: string;
    ctaPrimary: string;
    ctaSecondary: string;
    chips: string[];
    search: { query: string; url: string; title: string; snippet: string; note: string };
    phone: {
      tag: string;
      name: string;
      sub: string;
      items: { name: string; price: string }[];
      map: string;
      call: string;
      zalo: string;
    };
    checklist: { title: string; items: string[] };
  };
  pain: SectionHead & {
    fixLabel: string;
    cards: { who: string; quote: string; body: string; fix: string }[];
  };
  teasers: { page: PageKey; tag: string; title: string; body: string; more: string }[];
};

export type ServicesContent = {
  meta: PageMeta;
  main: SectionHead & {
    featured: { pill: string; title: string; body: string };
    maps: IconCard;
  };
  automation: SectionHead & { flow: string[]; flowIcon: string; cards: IconCard[] };
};

export type TemplatesContent = {
  meta: PageMeta;
  head: SectionHead;
  items: { slug: "quan-an" | "toc-nail" | "spa" | "cay-canh"; name: string; body: string }[];
  note: string;
  /** Websites built for real customers, each live on its own <slug>.zailabs.vn subdomain. */
  demos: {
    label: string;
    items: {
      name: string;
      kind: string;
      body: string;
      /** Subdomain of the customer site: "sunny-homestay" → sunny-homestay.<this site's domain>. */
      slug: string;
      /** Preview image under public/, 640×400. */
      image: string;
      cta: string;
    }[];
  };
};

export type PricingContent = {
  meta: PageMeta;
  model: SectionHead & {
    /** Shown while a price is null — must be replaced before launch. */
    pricePlaceholder: string;
    setup: { tag: string; title: string; price: string | null; items: string[] };
    care: { tag: string; title: string; price: string | null; per: string; items: string[] };
    terms: string[];
  };
  steps: SectionHead & { items: { title: string; body: string }[] };
  promise: SectionHead & {
    yes: { tag: string; items: string[] };
    no: { tag: string; items: string[] };
  };
};

export type AboutContent = {
  meta: PageMeta;
  head: SectionHead;
  founder: { name: string; bio: string; links: { label: string; href: string }[] };
};

export type FaqContent = {
  meta: PageMeta;
  head: SectionHead;
  items: { q: string; a: string }[];
};

export type PrivacyContent = {
  meta: PageMeta;
  head: SectionHead;
  updated: string;
  sections: { title: string; body: string[] }[];
};
