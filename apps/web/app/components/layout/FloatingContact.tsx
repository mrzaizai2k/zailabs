import { site } from "~/config/site";
import { common as vi } from "~/content/vi/common";
import { pick, useLocale } from "~/i18n/locale";
import styles from "./FloatingContact.module.css";

/** Fixed Zalo + call buttons, bottom-right on every page. */
export function FloatingContact() {
  const t = pick({ vi }, useLocale()).floating;
  return (
    <div className={styles.float}>
      <a className={styles.zalo} href={site.zalo} aria-label={t.zaloLabel}>
        {t.zalo}
      </a>
      <a className={styles.call} href={site.phone.tel} aria-label={t.callLabel}>
        <span aria-hidden="true">📞</span>
      </a>
    </div>
  );
}
