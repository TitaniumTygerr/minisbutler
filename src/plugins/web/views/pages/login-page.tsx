import { Icon } from "../components/ui/icon.tsx";
import { PageLayout } from "../layouts/page-layout.tsx";

export const LoginPage = ({ error }: { error: boolean }) => (
  <PageLayout title="Connexion" user={null}>
    <div class="login card">
      <h1>
        <span aria-hidden="true">🎩</span> MinisButler
      </h1>
      <p class="muted">Le majordome de MiniHub.</p>
      {error && <p class="flash flash-error">La connexion avec Discord a échoué, réessaie.</p>}
      <a class="button primary" href="/auth/discord">
        <Icon name="discord" /> Se connecter avec Discord
      </a>
    </div>
  </PageLayout>
);
