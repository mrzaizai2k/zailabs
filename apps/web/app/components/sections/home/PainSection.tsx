import { Card, CardGrid, CardTag, CardText, CardTitle } from "~/components/ui/Card";
import { Section } from "~/components/ui/Section";
import type { HomeContent } from "~/content/types";
import styles from "./PainSection.module.css";

export function PainSection({ t }: { t: HomeContent["pain"] }) {
  return (
    <Section head={t}>
      <CardGrid cols={3}>
        {t.cards.map((card) => (
          <Card key={card.quote}>
            <CardTag>{card.who}</CardTag>
            <CardTitle>{card.quote}</CardTitle>
            <CardText>{card.body}</CardText>
            <p className={styles.fix}>
              <b>{t.fixLabel}</b>
              {card.fix}
            </p>
          </Card>
        ))}
      </CardGrid>
    </Section>
  );
}
