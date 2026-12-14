import type { ComponentChildren } from "preact";
import type { RequestUser } from "../../auth/types/request-user.ts";
import { Topbar } from "../components/topbar/topbar.tsx";

export type NavItem = "overview" | "metrics";

interface PageLayoutProps {
  title: string;
  user: RequestUser | null;
  active?: NavItem;
  children: ComponentChildren;
}

export const PageLayout = ({ title, user, active, children }: PageLayoutProps) => (
  <html lang="fr">
    <head>
      <meta charset="utf-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1" />
      <meta name="color-scheme" content="light dark" />
      <title>{`${title} · MinisButler`}</title>
      <link rel="icon" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='90'>🎩</text></svg>" />
      <link rel="stylesheet" href="/assets/styles.css" />
      <script src="/assets/htmx.min.js" defer></script>
    </head>
    <body>
      {user && <Topbar user={user} active={active} />}
      {/* Focus au chargement : sans lui, une zone qui défile seule ne répond pas au clavier avant un clic. */}
      <div class="scroller" tabindex={-1} autofocus>
        <main class="page">{children}</main>
      </div>
    </body>
  </html>
);
