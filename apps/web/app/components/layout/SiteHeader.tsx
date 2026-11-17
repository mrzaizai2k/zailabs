import { useEffect, useRef } from "react";
import { Link } from "react-router";
import { Button } from "~/components/ui/Button";
import { Logo } from "~/components/ui/Logo";
import { site } from "~/config/site";
import { common as vi } from "~/content/vi/common";
import { pick, useLocale, usePathname } from "~/i18n/locale";
import { NAV_PAGES, pageKeyFromPath, pathFor } from "~/i18n/route-table";
import { cx } from "~/utils/cx";
import styles from "./SiteHeader.module.css";

export function SiteHeader() {
  const locale = useLocale();
  const t = pick({ vi }, locale);
  const pathname = usePathname();
  // Active tab comes from the route table (slash-insensitive), not NavLink's exact
  // string match, so the prerendered HTML already has the right tab highlighted.
  const activeKey = pageKeyFromPath(pathname);
  const mobileNav = useRef<HTMLElement>(null);

  // Keep the active tab centred in the horizontally-scrolling mobile nav
  // (adjusts scrollLeft only, so the page itself never jumps).
  useEffect(() => {
    const nav = mobileNav.current;
    const active = nav?.querySelector<HTMLElement>('[aria-current="page"]');
    if (!nav || !active) return;
    nav.scrollLeft = active.offsetLeft - (nav.clientWidth - active.offsetWidth) / 2;
  }, [pathname]);

  const links = (variant: "desktop" | "mobile") =>
    NAV_PAGES.map((key) => {
      const isActive = key === activeKey;
      return (
        <Link
          key={key}
          to={pathFor(key, locale)}
          aria-current={isActive ? "page" : undefined}
          className={cx(styles.link, isActive && (variant === "desktop" ? styles.on : styles.onMobile))}
        >
          {t.nav[key]}
        </Link>
      );
    });

  return (
    <header className={styles.top}>
      <div className={cx("wrap", styles.bar)}>
        <Logo to={pathFor("home", locale)} label={t.logoLabel} />
        <nav className={styles.tabs} aria-label={t.navLabel}>
          {links("desktop")}
        </nav>
        <Button href={site.zalo} variant="lime" size="sm" className={styles.cta}>
          {t.headerCta}
        </Button>
      </div>
      <nav ref={mobileNav} className={styles.tabsMobile} aria-label={t.navLabel}>
        {links("mobile")}
      </nav>
    </header>
  );
}
