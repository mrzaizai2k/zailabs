import type { CSSProperties, ReactNode } from "react";
import { Link } from "react-router";
import { useReveal } from "~/hooks/useInView";
import { cx } from "~/utils/cx";
import { useCardHeadingLevel } from "./Section";
import styles from "./Card.module.css";

type CardProps = {
  /** Internal link: the whole card becomes a link (`a.card.go`). */
  to?: string;
  /** `.card.main`: ink border + lime offset shadow. */
  featured?: boolean;
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
};

export function Card({ to, featured, className, style, children }: CardProps) {
  const cls = cx("rv", styles.card, featured && styles.main, to && styles.go, className);
  // One observer; the intersection type lets the same ref fit either element.
  const reveal = useReveal<HTMLAnchorElement & HTMLDivElement>();
  if (to) {
    return (
      <Link to={to} className={cls} style={style} {...reveal}>
        {children}
      </Link>
    );
  }
  return (
    <div className={cls} style={style} {...reveal}>
      {children}
    </div>
  );
}

/** `.cards.c2/.c3/.c4` responsive grid; children are staggered on reveal. */
export function CardGrid({
  cols,
  className,
  style,
  children,
}: {
  cols: 2 | 3 | 4;
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
}) {
  return (
    <div className={cx(styles.cards, styles[`c${cols}`], className)} style={style}>
      {children}
    </div>
  );
}

/** Small uppercase blue label (`.num`). */
export function CardTag({ children }: { children: ReactNode }) {
  return <span className={styles.num}>{children}</span>;
}

/** Card heading; level follows the enclosing section (h2 under an h1 section, else h3). */
export function CardTitle({ children }: { children: ReactNode }) {
  const level = useCardHeadingLevel();
  const Tag = level === 2 ? "h2" : "h3";
  return <Tag className={styles.title}>{children}</Tag>;
}

export function CardText({ children }: { children: ReactNode }) {
  return <p className={styles.text}>{children}</p>;
}

export function CardPill({ children }: { children: ReactNode }) {
  return <span className={styles.pill}>{children}</span>;
}

export function CardIcon({ children }: { children: ReactNode }) {
  return (
    <span className={styles.ico} aria-hidden="true">
      {children}
    </span>
  );
}

/** "Read more →" footer for link cards. */
export function CardMore({ children }: { children: ReactNode }) {
  return <span className={styles.more}>{children}</span>;
}

export const cardStyles = styles;
