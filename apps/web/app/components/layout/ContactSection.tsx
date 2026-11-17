import { Section } from "~/components/ui/Section";
import { site } from "~/config/site";
import { common as vi } from "~/content/vi/common";
import { pick, useLocale } from "~/i18n/locale";
import styles from "./ContactSection.module.css";

/** Dark "talk to Zai" block shown at the bottom of every page. */
export function ContactSection() {
  const t = pick({ vi }, useLocale()).contact;
  const rows = [
    { href: site.phone.tel, label: t.rows.call, value: site.phone.display },
    { href: site.zalo, label: t.rows.zalo, value: site.phone.display },
    { href: site.facebook, label: t.rows.facebook, value: t.rows.facebookValue },
    { href: `mailto:${site.email}`, label: t.rows.email, value: site.email },
  ];
  return (
    <Section head={t} tone="dark">
      <ul className={styles.rows}>
        {rows.map((row) => (
          <li key={row.label}>
            <a href={row.href} className={styles.row}>
              <small>{row.label}</small>
              {row.value}
            </a>
          </li>
        ))}
      </ul>
    </Section>
  );
}
