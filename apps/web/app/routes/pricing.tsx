import { Card, CardGrid, CardTag, CardText, CardTitle } from "~/components/ui/Card";
import { Section } from "~/components/ui/Section";
import type { PricingContent } from "~/content/types";
import { pricing as vi } from "~/content/vi/pricing";
import { pick, useLocale } from "~/i18n/locale";
import { localeFromPath } from "~/i18n/route-table";
import { buildMeta } from "~/seo/meta";
import type { Route } from "./+types/pricing";
import styles from "./pricing.module.css";

const content = { vi };

export const meta: Route.MetaFunction = ({ location }) => {
  const locale = localeFromPath(location.pathname);
  return buildMeta({ meta: pick(content, locale).meta, page: "pricing", locale });
};

function Price({ price, per, placeholder }: { price: string | null; per?: string; placeholder: string }) {
  return (
    <p className={styles.amt}>
      {price ?? <span className={styles.pending}>{placeholder}</span>}
      {per && <small> {per}</small>}
    </p>
  );
}

function PriceCard({
  plan,
  per,
  placeholder,
  featured,
}: {
  plan: PricingContent["model"]["setup"];
  per?: string;
  placeholder: string;
  featured?: boolean;
}) {
  return (
    <Card featured={featured}>
      <CardTag>{plan.tag}</CardTag>
      <CardTitle>{plan.title}</CardTitle>
      <Price price={plan.price} per={per} placeholder={placeholder} />
      <ul className={styles.list}>
        {plan.items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </Card>
  );
}

export default function Pricing() {
  const t = pick(content, useLocale());
  const { model, steps, promise } = t;
  return (
    <>
      <Section head={model} as="h1">
        <div className={styles.model}>
          <PriceCard plan={model.setup} placeholder={model.pricePlaceholder} />
          <div className={styles.plus} aria-hidden="true">
            +
          </div>
          <PriceCard plan={model.care} per={model.care.per} placeholder={model.pricePlaceholder} featured />
        </div>
        <ul className={styles.terms}>
          {model.terms.map((term) => (
            <li key={term}>{term}</li>
          ))}
        </ul>
      </Section>

      <Section head={steps}>
        <CardGrid cols={4} className={styles.steps}>
          {steps.items.map((step) => (
            <Card key={step.title}>
              <CardTitle>{step.title}</CardTitle>
              <CardText>{step.body}</CardText>
            </Card>
          ))}
        </CardGrid>
      </Section>

      <Section head={promise}>
        <CardGrid cols={2}>
          <Card className={styles.yes}>
            <CardTag>{promise.yes.tag}</CardTag>
            <ul className={styles.promiseList}>
              {promise.yes.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </Card>
          <Card className={styles.no}>
            <CardTag>{promise.no.tag}</CardTag>
            <ul className={styles.promiseList}>
              {promise.no.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </Card>
        </CardGrid>
      </Section>
    </>
  );
}
