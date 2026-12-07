import type React from "react";

import { t } from "@/i18n";
import { Callout } from "@/ui/components/callout";
import { PluginContext } from "@/ui/context";
import { openPluginSettings } from "@/ui/openSettings";

export const NotAuthenticatedDisplay: React.FC = () => {
  const i18n = t().query.displays.notAuthenticated;
  const plugin = PluginContext.useOptional();

  return (
    <Callout
      className="google-tasks-not-authenticated"
      title={i18n.header}
      iconId="lucide-alert-triangle"
      contents={[i18n.message]}
    >
      {plugin && (
        <div className="google-tasks-not-authenticated-actions">
          <button type="button" className="mod-cta" onClick={() => openPluginSettings(plugin)}>
            {i18n.openSettingsButton}
          </button>
        </div>
      )}
    </Callout>
  );
};
