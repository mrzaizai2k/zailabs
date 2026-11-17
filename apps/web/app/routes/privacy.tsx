import { Section } from "~/components/ui/Section";
import { privacy as vi } from "~/content/vi/privacy";
import { pick, useLocale } from "~/i18n/locale";
import { localeFromPath } from "~/i18n/route-table";
import { buildMeta } from "~/seo/meta";
import type { Route } from "./+types/privacy";
import styles from "./privacy.module.css";

const content = { vi };

export const meta: Route.MetaFunction = ({ location }) => {
  const locale = localeFromPath(location.pathname);
  return buildMeta({ meta: pick(content, locale).meta, page: "privacy", locale });
};

export default function Privacy() {
  const t = pick(content, useLocale());
  return (
    <Section head={t.head} as="h1">
      <article className={styles.prose}>
        <p className={styles.updated}>{t.updated}</p>
        {t.sections.map((section) => (
          <section key={section.title}>
            <h2>{section.title}</h2>
            {section.body.map((para) => (
              <p key={para}>{para}</p>
            ))}
          </section>
        ))}
      </article>
    </Section>
  );
}
