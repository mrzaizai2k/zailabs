import { Hero } from "~/components/sections/home/Hero";
import { PainSection } from "~/components/sections/home/PainSection";
import { Teasers } from "~/components/sections/home/Teasers";
import { home as vi } from "~/content/vi/home";
import { pick, useLocale } from "~/i18n/locale";
import { localeFromPath, pathFor } from "~/i18n/route-table";
import { buildMeta } from "~/seo/meta";
import type { Route } from "./+types/home";

const content = { vi };

export const meta: Route.MetaFunction = ({ location }) => {
  const locale = localeFromPath(location.pathname);
  return buildMeta({ meta: pick(content, locale).meta, page: "home", locale });
};

export default function Home() {
  const locale = useLocale();
  const t = pick(content, locale);
  return (
    <>
      <Hero t={t.hero} templatesPath={pathFor("templates", locale)} />
      <PainSection t={t.pain} />
      <Teasers t={t.teasers} locale={locale} />
    </>
  );
}
