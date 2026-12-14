import type { RequestUser } from "../../../auth/types/request-user.ts";
import { ROLE_LABELS } from "../../../../../dictionaries/permissions/permissions-dictionary.ts";
import type { NavItem } from "../../layouts/page-layout.tsx";
import { Avatar } from "./avatar.tsx";
import { Icon } from "../ui/icon.tsx";

interface TopbarProps {
  user: RequestUser;
  active: NavItem | undefined;
}

const MENU_ID = "mobile-menu";

const NavLinks = ({ active }: { active: NavItem | undefined }) => (
  <nav class="nav">
    <a href="/" aria-current={active === "overview" ? "page" : undefined}>
      <Icon name="eye" /> Vue d'ensemble
    </a>
    <a href="/metrics" aria-current={active === "metrics" ? "page" : undefined}>
      <Icon name="chart" /> Métriques
    </a>
  </nav>
);

const Account = ({ user }: { user: RequestUser }) => (
  <div class="account">
    <Avatar user={user} />
    <span class="account-name">
      {user.displayName ?? user.username}
      <small>{ROLE_LABELS[user.role]}</small>
    </span>
    <form method="post" action="/auth/logout">
      <button type="submit" class="button icon-button danger" title="Se déconnecter" aria-label="Se déconnecter">
        <Icon name="power" />
      </button>
    </form>
  </div>
);

export const Topbar = ({ user, active }: TopbarProps) => (
  <>
    <header class="topbar">
      <a class="brand" href="/">
        <span aria-hidden="true">🎩</span> MinisButler
      </a>
      <NavLinks active={active} />
      <Account user={user} />
    </header>
    <button type="button" class="menu-toggle" popovertarget={MENU_ID} title="Menu" aria-label="Menu">
      <Icon name="menu" />
    </button>
    <div id={MENU_ID} class="mobile-menu" popover="auto">
      <NavLinks active={active} />
      <hr class="menu-separator" />
      <Account user={user} />
    </div>
  </>
);
