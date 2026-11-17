import { Button } from "~/components/ui/Button";
import { Section } from "~/components/ui/Section";
import { common as vi } from "~/content/vi/common";
import { pick, useLocale } from "~/i18n/locale";
import { localeFromPath, pathFor } from "~/i18n/route-table";
import { buildMeta } from "~/seo/meta";
import type { Route } from "./+types/not-found";

const content = { vi };

/**
 * Catch-all route. Prerendered at /404; nginx serves that file with a real
 * 404 status for any unknown URL (no soft-404s for crawlers).
 */
export const meta: Route.MetaFunction = ({ location }) => {
  const locale = localeFromPath(location.pathname);
  return buildMeta({ meta: pick(content, locale).notFound.meta, locale, noindex: true });
};

export default function NotFound() {
  const locale = useLocale();
  const t = pick(content, locale).notFound;
  return (
    <Section head={t.head} as="h1">
      <p style={{ marginTop: 34 }}>
        <Button to={pathFor("home", locale)} variant="dark">
          {t.back}
        </Button>
      </p>
    </Section>
  );
}
