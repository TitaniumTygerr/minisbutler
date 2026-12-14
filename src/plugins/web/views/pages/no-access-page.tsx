import type { RequestUser } from "../../auth/types/request-user.ts";
import { PageLayout } from "../layouts/page-layout.tsx";

export const NoAccessPage = ({ user }: { user: RequestUser }) => (
  <PageLayout title="Accès refusé" user={user}>
    <div class="login card">
      <h1>Pas encore d'accès</h1>
      <p>
        Ton compte Discord <strong>{user.displayName ?? user.username}</strong> est bien connecté, mais il n'a pas
        encore de rôle qui lui ouvre cette page.
      </p>
      <p class="muted">Demande au propriétaire de MiniHub de t'en donner un.</p>
    </div>
  </PageLayout>
);
