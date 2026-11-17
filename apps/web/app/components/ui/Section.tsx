import { createContext, Fragment, type ReactNode, useContext } from "react";
import { useInView } from "~/hooks/useInView";
import { cx } from "~/utils/cx";
import styles from "./Section.module.css";

export type Tone = "light" | "dark";
type HeadingTag = "h1" | "h2";

/**
 * Heading level for card titles inside a section: one below the section title,
 * so pages keep a strict h1 → h2 → h3 order (Lighthouse/axe "heading-order").
 */
const CardHeadingLevel = createContext<2 | 3>(3);
export const useCardHeadingLevel = () => useContext(CardHeadingLevel);

/** `.eyebrow`: "01 ─── Label" */
export function Eyebrow({
  num,
  children,
  tone = "light",
}: {
  num: string;
  children: ReactNode;
  tone?: Tone;
}) {
  return (
    <p className={cx(styles.eyebrow, tone === "dark" && styles.eyebrowDark)}>
      <span className={styles.eyebrowNum}>{num}</span>
      <span className={styles.eyebrowRule} aria-hidden="true" />
      {children}
    </p>
  );
}

/** Renders "plain [highlighted] plain" with the lime highlighter stroke on the bracketed part. */
export function Marked({ text }: { text: string }) {
  const parts = text.split(/\[([^\]]+)\]/);
  return (
    <>
      {parts.map((part, i) =>
        i % 2 === 1 ? (
          <span key={i} className={styles.hl}>
            {part}
          </span>
        ) : (
          <Fragment key={i}>{part}</Fragment>
        ),
      )}
    </>
  );
}

/** `.big`: two-line uppercase headline; the highlighter sweeps in when scrolled into view. */
export function SectionTitle({
  as: Tag = "h2",
  l1,
  l2,
  size = "default",
  tone = "light",
}: {
  as?: HeadingTag;
  l1: string;
  l2: string;
  size?: "default" | "hero";
  tone?: Tone;
}) {
  const [ref, inView] = useInView<HTMLHeadingElement>({ threshold: 0.4 });
  return (
    <Tag
      ref={ref}
      data-inview={inView ? "true" : "false"}
      className={cx(styles.big, size === "hero" && styles.bigHero, tone === "dark" && styles.dark)}
    >
      <span className={styles.l1}>{l1}</span> <span className={styles.l2}><Marked text={l2} /></span>
    </Tag>
  );
}

export function Lead({ children, tone = "light" }: { children: ReactNode; tone?: Tone }) {
  return <p className={cx(styles.lead, tone === "dark" && styles.leadDark)}>{children}</p>;
}

export type SectionHead = {
  num: string;
  label: string;
  l1: string;
  l2: string;
  lead?: string;
};

/** `.sec`: centered section with eyebrow, two-line title, optional lead, then children. */
export function Section({
  head,
  as = "h2",
  tone = "light",
  className,
  children,
}: {
  head: SectionHead;
  as?: HeadingTag;
  tone?: Tone;
  className?: string;
  children?: ReactNode;
}) {
  return (
    <section className={cx(styles.sec, tone === "dark" && styles.secDark, className)}>
      <div className="wrap">
        <Eyebrow num={head.num} tone={tone}>
          {head.label}
        </Eyebrow>
        <SectionTitle as={as} l1={head.l1} l2={head.l2} tone={tone} />
        {head.lead && <Lead tone={tone}>{head.lead}</Lead>}
        <CardHeadingLevel.Provider value={as === "h1" ? 2 : 3}>{children}</CardHeadingLevel.Provider>
      </div>
    </section>
  );
}

/** Section without a heading (e.g. teaser cards) — content only. */
export function PlainSection({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return (
    <section className={cx(styles.sec, className)}>
      <div className="wrap">{children}</div>
    </section>
  );
}

export const sectionStyles = styles;
