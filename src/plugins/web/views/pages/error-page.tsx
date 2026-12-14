import type { RequestUser } from "../../auth/types/request-user.ts";
import { PageLayout } from "../layouts/page-layout.tsx";

export const ErrorPage = ({ user, message }: { user: RequestUser | null; message: string }) => (
  <PageLayout title="Erreur" user={user}>
    <div class="login card">
      <h1>Oups</h1>
      <p>{message}</p>
      <a class="button" href="/">
        Retour à la vue d'ensemble
      </a>
    </div>
  </PageLayout>
);
