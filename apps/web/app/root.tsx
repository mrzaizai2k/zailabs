import { useEffect } from "react";
import {
  isRouteErrorResponse,
  Links,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
} from "react-router";

import type { Route } from "./+types/root";
import latin900 from "./assets/fonts/be-vietnam-pro-latin-900-normal.woff2?url";
import vietnamese900 from "./assets/fonts/be-vietnam-pro-vietnamese-900-normal.woff2?url";
import { useLocale } from "./i18n/locale";
import "./styles/fonts.css";
import "./styles/tokens.css";
import "./styles/base.css";

declare global {
  interface Window {
    __zlReady?: boolean;
  }
}

/**
 * Runs before first paint: `html.js` enables the hidden start state of reveal
 * animations. If the app hasn't hydrated within 4s (slow network, JS error),
 * the class is removed so content is never stuck invisible.
 * Keep in sync with the CSP script hash (Phase 5).
 */
const JS_FLAG_SCRIPT =
  'document.documentElement.classList.add("js");setTimeout(function(){window.__zlReady||document.documentElement.classList.remove("js")},4000)';

export const links: Route.LinksFunction = () => [
  // The 900 weight renders the hero headline (the LCP element) — fetch it early.
  { rel: "preload", href: latin900, as: "font", type: "font/woff2", crossOrigin: "anonymous" },
  { rel: "preload", href: vietnamese900, as: "font", type: "font/woff2", crossOrigin: "anonymous" },
  { rel: "icon", href: "/favicon.svg", type: "image/svg+xml" },
  { rel: "icon", href: "/favicon.ico", sizes: "32x32" },
  { rel: "apple-touch-icon", href: "/apple-touch-icon.png" },
  { rel: "manifest", href: "/site.webmanifest" },
];

export function Layout({ children }: { children: React.ReactNode }) {
  const locale = useLocale();
  return (
    <html lang={locale}>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="theme-color" content="#0E0E10" />
        <meta name="format-detection" content="telephone=no" />
        <script dangerouslySetInnerHTML={{ __html: JS_FLAG_SCRIPT }} />
        <Meta />
        <Links />
      </head>
      <body>
        {children}
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

export default function App() {
  useEffect(() => {
    // Cancels the 4s safety net in JS_FLAG_SCRIPT. If that already fired, leave
    // animations off for this visit rather than re-hiding visible content.
    window.__zlReady = true;
  }, []);
  return <Outlet />;
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  let message = "Có lỗi xảy ra";
  let details = "Anh chị thử tải lại trang giúp Zai.";
  if (isRouteErrorResponse(error)) {
    message = error.status === 404 ? "404" : `Lỗi ${error.status}`;
    details = error.status === 404 ? "Không tìm thấy trang." : error.statusText || details;
  } else if (import.meta.env.DEV && error instanceof Error) {
    details = error.message;
  }
  return (
    <main className="wrap" style={{ padding: "120px 22px", textAlign: "center" }}>
      <h1>{message}</h1>
      <p>{details}</p>
      <p>
        <a href="/">← zailabs.studio</a>
      </p>
    </main>
  );
}
