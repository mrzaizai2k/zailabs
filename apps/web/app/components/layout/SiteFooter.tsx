import { Link } from "react-router";
import { Logo } from "~/components/ui/Logo";
import { site } from "~/config/site";
import { common as vi } from "~/content/vi/common";
import { pick, useLocale } from "~/i18n/locale";
import { pathFor } from "~/i18n/route-table";
import styles from "./SiteFooter.module.css";

const BUILD_YEAR = new Date().getFullYear();

export function SiteFooter() {
  const locale = useLocale();
  const t = pick({ vi }, locale);
  const years = BUILD_YEAR > site.foundingYear ? `${site.foundingYear}–${BUILD_YEAR}` : site.foundingYear;
  return (
    <footer className={styles.footer}>
      <div className={`wrap ${styles.inner}`}>
        <Logo to={pathFor("home", locale)} label={t.logoLabel} />
        <p>
          © {years} {site.name} · {t.footer.place} ·{" "}
          <a href={site.links.beacons}>beacons.ai/zailabs</a> ·{" "}
          <Link to={pathFor("privacy", locale)}>{t.footer.privacy}</Link>
        </p>
      </div>
    </footer>
  );
}
