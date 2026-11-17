import { Outlet } from "react-router";
import { ContactSection } from "~/components/layout/ContactSection";
import { FloatingContact } from "~/components/layout/FloatingContact";
import { SiteFooter } from "~/components/layout/SiteFooter";
import { SiteHeader } from "~/components/layout/SiteHeader";
import { common as vi } from "~/content/vi/common";
import { pick, useLocale } from "~/i18n/locale";

/** Shared chrome for every page: header tabs, page content, contact block, footer. */
export default function SiteLayout() {
  const t = pick({ vi }, useLocale());
  return (
    <>
      <a className="skip-link" href="#main">
        {t.skipLink}
      </a>
      <SiteHeader />
      <main id="main" tabIndex={-1}>
        <Outlet />
      </main>
      <ContactSection />
      <SiteFooter />
      <FloatingContact />
    </>
  );
}
