import { site } from "~/config/site";
import { common as vi } from "~/content/vi/common";
import { pick, useLocale } from "~/i18n/locale";
import styles from "./FloatingContact.module.css";

/** Phone handset (outline style, 24px grid). */
function PhoneIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="24"
      height="24"
      aria-hidden="true"
      focusable="false"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2Z" />
    </svg>
  );
}

/** Fixed Zalo + call buttons, bottom-right on every page. */
export function FloatingContact() {
  const t = pick({ vi }, useLocale()).floating;
  return (
    <div className={styles.float}>
      <a className={`${styles.btn} ${styles.zalo}`} href={site.zalo} aria-label={t.zaloLabel}>
        <img className={styles.zaloIcon} src="/icons/zalo.svg" width="52" height="52" alt="" decoding="async" />
        <span className={styles.hint} aria-hidden="true">
          {t.zaloHint}
        </span>
      </a>
      <a className={`${styles.btn} ${styles.call}`} href={site.phone.tel} aria-label={t.callLabel}>
        <PhoneIcon />
        <span className={styles.hint} aria-hidden="true">
          {t.callHint}
        </span>
      </a>
    </div>
  );
}
