import { DemoCarousel } from "~/components/ui/DemoCarousel";
import { Section } from "~/components/ui/Section";
import { clientSiteUrl } from "~/config/site";
import type { DemoSite } from "~/content/types";
import { templates as vi } from "~/content/vi/templates";
import { pick, useLocale } from "~/i18n/locale";
import { localeFromPath } from "~/i18n/route-table";
import { buildMeta } from "~/seo/meta";
import type { Route } from "./+types/templates";
import styles from "./templates.module.css";

const content = { vi };

/** Customer sites live on <slug>.<this domain>; other demos link out by URL. */
function demoHref(d: DemoSite): string {
  return d.url ?? clientSiteUrl(d.slug);
}

export const meta: Route.MetaFunction = ({ location }) => {
  const locale = localeFromPath(location.pathname);
  return buildMeta({ meta: pick(content, locale).meta, page: "templates", locale });
};

export default function Templates() {
  const t = pick(content, useLocale());
  return (
    <Section head={t.head} as="h1">
      <p className={styles.demosLabel}>{t.demos.label}</p>
      <DemoCarousel items={t.demos.items} hrefFor={demoHref} />
    </Section>
  );
}
