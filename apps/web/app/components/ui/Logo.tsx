import { Link } from "react-router";
import styles from "./Logo.module.css";

export function Logo({ to, label }: { to: string; label: string }) {
  return (
    <Link to={to} className={styles.logo} aria-label={label}>
      <span aria-hidden="true">
        z<i>ai</i>labs
      </span>
    </Link>
  );
}
