import { Card, CardGrid, CardMore, CardTag, CardText, CardTitle } from "~/components/ui/Card";
import { PlainSection, sectionStyles } from "~/components/ui/Section";
import type { HomeContent } from "~/content/types";
import { type Locale, pathFor } from "~/i18n/route-table";

/** Four link cards pointing to the inner pages. */
export function Teasers({ t, locale }: { t: HomeContent["teasers"]; locale: Locale }) {
  return (
    <PlainSection className={sectionStyles.teaser}>
      <CardGrid cols={4}>
        {t.map((card) => (
          <Card key={card.page} to={pathFor(card.page, locale)}>
            <CardTag>{card.tag}</CardTag>
            <CardTitle>{card.title}</CardTitle>
            <CardText>{card.body}</CardText>
            <CardMore>{card.more}</CardMore>
          </Card>
        ))}
      </CardGrid>
    </PlainSection>
  );
}
