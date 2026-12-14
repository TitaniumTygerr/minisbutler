import { ServiceCategory } from "./types/service-category.ts";

export const CATEGORY_LABELS: Record<ServiceCategory, string> = {
  [ServiceCategory.Game]: "🎮 Jeux",
  [ServiceCategory.Apps]: "📦 Apps",
  [ServiceCategory.WebApps]: "💻 Web Apps",
  [ServiceCategory.DevTools]: "🛠️ Dev Tools",
  [ServiceCategory.Interface]: "🖥️ Interface",
  [ServiceCategory.Utils]: "🔧 Utilitaires",
  [ServiceCategory.Network]: "🌐 Réseau",
  [ServiceCategory.Other]: "❔ Autres",
};
