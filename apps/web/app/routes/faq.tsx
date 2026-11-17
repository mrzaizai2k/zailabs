import { Section } from "~/components/ui/Section";
import { faq as vi } from "~/content/vi/faq";
import { pick, useLocale } from "~/i18n/locale";
import { localeFromPath } from "~/i18n/route-table";
import { buildMeta } from "~/seo/meta";
import type { Route } from "./+types/faq";
import styles from "./faq.module.css";

const content = { vi };

export const meta: Route.MetaFunction = ({ location }) => {
  const locale = localeFromPath(location.pathname);
  return buildMeta({ meta: pick(content, locale).meta, page: "faq", locale });
};

/** Native <details>: no JS needed, and every answer is in the prerendered HTML. */
export default function Faq() {
  const t = pick(content, useLocale());
  return (
    <Section head={t.head} as="h1">
      <div className={styles.faq}>
        {t.items.map((item, i) => (
          <details key={item.q} open={i === 0}>
            <summary>{item.q}</summary>
            <p>{item.a}</p>
          </details>
        ))}
      </div>
    </Section>
  );
}
