import type { ReactNode } from "react";
import { Link } from "react-router";
import { cx } from "~/utils/cx";
import styles from "./Button.module.css";

type Common = {
  variant: "lime" | "dark" | "line";
  size?: "md" | "sm";
  className?: string;
  children: ReactNode;
};

/** Internal link (client-side navigation) or external link (Zalo, tel:, mailto:). */
type Props = Common & ({ to: string; href?: never } | { href: string; to?: never });

export function Button({ variant, size = "md", className, children, ...target }: Props) {
  const cls = cx(styles.btn, styles[variant], size === "sm" && styles.sm, className);
  if (target.to !== undefined) {
    return (
      <Link to={target.to} className={cls}>
        {children}
      </Link>
    );
  }
  return (
    <a href={target.href} className={cls}>
      {children}
    </a>
  );
}
