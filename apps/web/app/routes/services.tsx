import { Card, CardGrid, CardIcon, CardPill, CardText, CardTitle } from "~/components/ui/Card";
import { Section } from "~/components/ui/Section";
import { useReveal } from "~/hooks/useInView";
import { services as vi } from "~/content/vi/services";
import { pick, useLocale } from "~/i18n/locale";
import { localeFromPath } from "~/i18n/route-table";
import { buildMeta } from "~/seo/meta";
import { cx } from "~/utils/cx";
import type { Route } from "./+types/services";
import styles from "./services.module.css";

const content = { vi };

export const meta: Route.MetaFunction = ({ location }) => {
  const locale = localeFromPath(location.pathname);
  return buildMeta({ meta: pick(content, locale).meta, page: "services", locale });
};

export default function Services() {
  const t = pick(content, useLocale());
  const flowReveal = useReveal<HTMLOListElement>();
  const lastStep = t.automation.flow.length - 1;

  return (
    <>
      <Section head={t.main} as="h1">
        <CardGrid cols={2}>
          <Card featured>
            <CardPill>{t.main.featured.pill}</CardPill>
            <CardTitle>{t.main.featured.title}</CardTitle>
            <CardText>{t.main.featured.body}</CardText>
          </Card>
          <Card>
            <CardIcon>{t.main.maps.icon}</CardIcon>
            <CardTitle>{t.main.maps.title}</CardTitle>
            <CardText>{t.main.maps.body}</CardText>
          </Card>
        </CardGrid>
      </Section>

      <Section head={t.automation}>
        <ol className={cx("rv", styles.flow)} {...flowReveal}>
          {t.automation.flow.map((step, i) => (
            <li key={step}>
              <span className={styles.step}>
                {i === lastStep && <span aria-hidden="true">{t.automation.flowIcon} </span>}
                {step}
              </span>
              {i < lastStep && (
                <b className={styles.arrow} aria-hidden="true">
                  →
                </b>
              )}
            </li>
          ))}
        </ol>
        <CardGrid cols={2} className={styles.narrow}>
          {t.automation.cards.map((card) => (
            <Card key={card.title}>
              <CardIcon>{card.icon}</CardIcon>
              <CardTitle>{card.title}</CardTitle>
              <CardText>{card.body}</CardText>
            </Card>
          ))}
        </CardGrid>
      </Section>
    </>
  );
}
