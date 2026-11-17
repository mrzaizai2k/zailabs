import { Section, useCardHeadingLevel } from "~/components/ui/Section";
import type { AboutContent } from "~/content/types";
import { about as vi } from "~/content/vi/about";
import { useReveal } from "~/hooks/useInView";
import { pick, useLocale } from "~/i18n/locale";
import { localeFromPath } from "~/i18n/route-table";
import { buildMeta } from "~/seo/meta";
import { cx } from "~/utils/cx";
import type { Route } from "./+types/about";
import styles from "./about.module.css";

const content = { vi };

export const meta: Route.MetaFunction = ({ location }) => {
  const locale = localeFromPath(location.pathname);
  return buildMeta({ meta: pick(content, locale).meta, page: "about", locale });
};

function Founder({ t }: { t: AboutContent["founder"] }) {
  const reveal = useReveal<HTMLDivElement>();
  const Heading = useCardHeadingLevel() === 2 ? "h2" : "h3";
  return (
    <div className={cx("rv", styles.founder)} {...reveal}>
      <div className={styles.avatar} aria-hidden="true">
        <span>
          z<i>ai</i>
        </span>
      </div>
      <div>
        <Heading className={styles.name}>{t.name}</Heading>
        <p className={styles.bio}>{t.bio}</p>
        <ul className={styles.links}>
          {t.links.map((link) => (
            <li key={link.href}>
              <a href={link.href} rel="me noopener">
                {link.label}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export default function About() {
  const t = pick(content, useLocale());
  return (
    <Section head={t.head} as="h1">
      <Founder t={t.founder} />
    </Section>
  );
}
