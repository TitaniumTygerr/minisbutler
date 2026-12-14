import { describe, expect, it } from "vitest";
import { HealthStatus } from "../../../src/commons/types/health-status.ts";
import { ServiceCategory } from "../../../src/dictionaries/service-categories/types/service-category.ts";
import { fitDiscordContent } from "../../../src/plugins/discord/helpers/fit-discord-content.ts";
import { temperatureText } from "../../../src/plugins/discord/managers/commands/internals/host/temperature-text.ts";
import { parseServiceChoiceValue, toServiceChoiceValue } from "../../../src/plugins/discord/managers/commands/internals/service-choices/service-choice.ts";
import { buildServicesMessage } from "../../../src/plugins/discord/managers/commands/internals/services/build-services-message.ts";
import { serviceStatus } from "../../fixtures/service-status.ts";

describe("buildServicesMessage", () => {
  it("reprend le format texte de la v2, par catégorie", () => {
    const message = buildServicesMessage(
      ["## 📊 Statut"],
      [
        serviceStatus({ id: "valheim", category: ServiceCategory.Game, health: HealthStatus.Healthy }),
        serviceStatus({ id: "cobblemon", category: ServiceCategory.Game, state: "exited" }),
        serviceStatus({ id: "jellyfin", health: HealthStatus.Unhealthy, restartCount: 2 }),
        serviceStatus({ id: "nextcloud", state: "restarting", restartCount: 7 }),
      ],
      (service) => (service.definition.id === "valheim" ? "CPU `12%`" : null),
    );

    expect(message).toBe(
      [
        "## 📊 Statut",
        "### 🎮 Jeux",
        "💚 📦 **Valheim** — CPU `12%`",
        "-# ⚫ Arrêtés : Cobblemon",
        "### 📦 Apps",
        "❤️‍🩹 📦 **Jellyfin** — `unhealthy` · 🔁 2",
        "🔴 📦 **Nextcloud** — `restarting` · 🔁 7",
      ].join("\n"),
    );
  });
});

describe("fitDiscordContent", () => {
  it("laisse passer un message court", () => {
    expect(fitDiscordContent("salut")).toBe("salut");
  });

  it("coupe à la dernière ligne entière et le signale", () => {
    const content = Array.from({ length: 300 }, (_, i) => `ligne ${i} 🟢`).join("\n");
    const fitted = fitDiscordContent(content);
    expect(fitted.length).toBeLessThanOrEqual(2000);
    expect(fitted.endsWith("\n-# … message tronqué")).toBe(true);
    expect(fitted.split("\n").at(-2)).toMatch(/^ligne \d+ 🟢$/);
  });
});

describe("service choice", () => {
  it("fait l'aller-retour machine/service", () => {
    expect(parseServiceChoiceValue(toServiceChoiceValue("minilab", "valheim"))).toEqual({ machine: "minilab", service: "valheim" });
  });

  it("refuse une valeur tapée à la main", () => {
    expect(parseServiceChoiceValue("valheim")).toBeNull();
    expect(parseServiceChoiceValue("minilab/")).toBeNull();
  });
});

describe("temperatureText", () => {
  it("n'ajoute une pastille qu'à partir de 60 °C", () => {
    expect(temperatureText(52.4)).toBe("🌡️ 52°C");
    expect(temperatureText(60)).toBe("🌡️ 60°C 🟡");
    expect(temperatureText(71)).toBe("🌡️ 71°C 🔴");
    expect(temperatureText(null)).toBe("🌡️ ❌");
  });
});
