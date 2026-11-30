import { Card, CardGrid, CardTag, CardText, CardTitle } from "~/components/ui/Card";
import { Section } from "~/components/ui/Section";
import { site } from "~/config/site";
import type { PricingContent, PricingPlan } from "~/content/types";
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

function PlanCard({ plan, labels }: { plan: PricingPlan; labels: PricingContent["model"]["labels"] }) {
  return (
    <Card featured={plan.id === "pro"} className={styles.plan}>
      <div className={styles.planHead}>
        <CardTitle>{plan.name}</CardTitle>
        {plan.badge && <span className={styles.badge}>{plan.badge}</span>}
      </div>
      <p className={styles.forWho}>{plan.forWho}</p>
      <p className={styles.amt}>{plan.setup}</p>
      <p className={styles.amtLabel}>{labels.setup}</p>
      {plan.setupNote && <p className={styles.note}>{plan.setupNote}</p>}
      <p className={styles.monthly}>
        + <strong>{plan.monthly}</strong>
        {labels.monthly}
        <span>
          {labels.yearly} {plan.yearly}
        </span>
      </p>
      <dl className={styles.facts}>
        <div>
          <dt>{labels.address}</dt>
          <dd>{plan.address}</dd>
        </div>
        <div>
          <dt>{labels.delivery}</dt>
          <dd>{plan.delivery}</dd>
        </div>
      </dl>
      <ul className={styles.list}>
        {plan.includes.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
      <a className={styles.cta} href={site.zalo}>
        {labels.cta} →
      </a>
    </Card>
  );
}

function Cell({ value }: { value: string | boolean }) {
  if (value === true) return <span className={styles.yesMark}>✓</span>;
  if (value === false) return <span className={styles.noMark}>–</span>;
  return <>{value}</>;
}

export default function Pricing() {
  const t = pick(content, useLocale());
  const { model, steps, promise } = t;
  return (
    <>
      <Section head={model} as="h1">
        <div className={styles.plans}>
          {model.plans.map((plan) => (
            <PlanCard key={plan.id} plan={plan} labels={model.labels} />
          ))}
        </div>

        <h2 className={styles.subhead}>{model.compare.title}</h2>
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th scope="col">{model.compare.head}</th>
                {model.plans.map((plan) => (
                  <th key={plan.id} scope="col" className={plan.id === "pro" ? styles.hot : undefined}>
                    {plan.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {model.compare.rows.map((row) => (
                <tr key={row.label}>
                  <th scope="row">{row.label}</th>
                  {row.values.map((v, i) => (
                    <td key={model.plans[i].id} className={model.plans[i].id === "pro" ? styles.hot : undefined}>
                      <Cell value={v} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <h2 className={styles.subhead}>{model.conditionsTitle}</h2>
        <ul className={styles.conditions}>
          {model.conditions.map((c) => (
            <li key={c}>{c}</li>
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
