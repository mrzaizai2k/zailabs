import { Card, CardGrid, CardText, CardTitle } from "~/components/ui/Card";
import { Section } from "~/components/ui/Section";
import { clientSiteUrl } from "~/config/site";
import type { DemoSite, TemplatesContent } from "~/content/types";
import { templates as vi } from "~/content/vi/templates";
import { pick, useLocale } from "~/i18n/locale";
import { localeFromPath } from "~/i18n/route-table";
import { buildMeta } from "~/seo/meta";
import type { Route } from "./+types/templates";
import styles from "./templates.module.css";

const content = { vi };

/** Placeholder art until real demo screenshots exist (Phase 4). */
const SHOT_GRADIENT: Record<TemplatesContent["items"][number]["slug"], string> = {
  "quan-an": "linear-gradient(160deg,#a8582f,#3b2a1e)",
  "toc-nail": "linear-gradient(160deg,#d0577a,#5a1f33)",
  spa: "linear-gradient(160deg,#5f9c86,#1e3a33)",
  "cay-canh": "linear-gradient(160deg,#6fa63c,#23361a)",
};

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
      <CardGrid cols={4}>
        {t.items.map((item) => (
          <Card key={item.slug}>
            <div className={styles.shot} style={{ background: SHOT_GRADIENT[item.slug] }} aria-hidden="true">
              {item.name}
            </div>
            <CardTitle>{item.name}</CardTitle>
            <CardText>{item.body}</CardText>
          </Card>
        ))}
      </CardGrid>
      <p className={styles.demo}>{t.note}</p>

      <p className={styles.demosLabel}>{t.demos.label}</p>
      <CardGrid cols={2} className={styles.demosGrid}>
        {t.demos.items.map((d) => (
          <Card key={d.name} className={styles.demoCard}>
            <img className={styles.demoShot} src={d.image} alt="" width={1280} height={800} loading="lazy" decoding="async" />
            <span className={styles.kind}>{d.kind}</span>
            <CardTitle>{d.name}</CardTitle>
            <CardText>{d.body}</CardText>
            <a className={styles.demoLink} href={demoHref(d)} target="_blank" rel="noopener">
              {d.cta}
            </a>
          </Card>
        ))}
      </CardGrid>
    </Section>
  );
}
