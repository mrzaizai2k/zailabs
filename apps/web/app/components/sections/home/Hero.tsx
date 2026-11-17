import { Button } from "~/components/ui/Button";
import { Eyebrow, Lead, SectionTitle } from "~/components/ui/Section";
import { site } from "~/config/site";
import type { HomeContent } from "~/content/types";
import { useReveal } from "~/hooks/useInView";
import { cx } from "~/utils/cx";
import styles from "./Hero.module.css";

/**
 * The headline and lead are never hidden or delayed: the h1 is the LCP element.
 * Only the illustrations below it reveal on scroll.
 */
export function Hero({ t, templatesPath }: { t: HomeContent["hero"]; templatesPath: string }) {
  return (
    <section className={styles.hero}>
      <div className="wrap">
        <Eyebrow num={t.brand}>{t.eyebrow}</Eyebrow>
        <SectionTitle as="h1" size="hero" l1={t.l1} l2={t.l2} />
        <Lead>{t.lead}</Lead>
        <div className={styles.cta}>
          <Button href={site.zalo} variant="dark">
            {t.ctaPrimary}
          </Button>
          <Button to={templatesPath} variant="line">
            {t.ctaSecondary}
          </Button>
        </div>
        <ul className={styles.chips}>
          {t.chips.map((chip) => (
            <li key={chip}>{chip}</li>
          ))}
        </ul>

        <div className={styles.stage}>
          <SearchMock t={t.search} />
          <PhoneMock t={t.phone} />
          <Checklist t={t.checklist} />
        </div>
      </div>
    </section>
  );
}

function SearchMock({ t }: { t: HomeContent["hero"]["search"] }) {
  const reveal = useReveal<HTMLDivElement>();
  return (
    <div className="rv" {...reveal}>
      <div aria-hidden="true">
        <div className={styles.gsearch}>
          🔍 <span>{t.query}</span>
        </div>
        <div className={styles.result}>
          <small>{t.url}</small>
          <b>{t.title}</b>
          <p>{t.snippet}</p>
        </div>
      </div>
      <p className={styles.demo}>{t.note}</p>
    </div>
  );
}

function PhoneMock({ t }: { t: HomeContent["hero"]["phone"] }) {
  const reveal = useReveal<HTMLDivElement>();
  return (
    <div className={cx("rv", styles.phone)} style={{ "--rv-delay": "120ms" } as React.CSSProperties} aria-hidden="true" {...reveal}>
      <div className={styles.phTop}>
        <small>{t.tag}</small>
        <b>{t.name}</b>
        <small>{t.sub}</small>
      </div>
      {t.items.map((item) => (
        <div key={item.name} className={styles.row}>
          <span>{item.name}</span>
          <b>{item.price}</b>
        </div>
      ))}
      <div className={styles.row}>
        <span>{t.map}</span>
        <span>›</span>
      </div>
      <div className={styles.bar}>
        <span>{t.call}</span>
        <span>{t.zalo}</span>
      </div>
    </div>
  );
}

function Checklist({ t }: { t: HomeContent["hero"]["checklist"] }) {
  const reveal = useReveal<HTMLDivElement>();
  return (
    <div className={cx("rv", styles.noteBox)} style={{ "--rv-delay": "240ms" } as React.CSSProperties} {...reveal}>
      <p className={styles.noteTitle}>{t.title}</p>
      <ul>
        {t.items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </div>
  );
}
