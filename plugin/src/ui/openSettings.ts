import type GoogleTasksPlugin from "@/index";

/**
 * Opens Obsidian's settings modal directly on this plugin's configuration tab.
 */
export function openPluginSettings(plugin: GoogleTasksPlugin): void {
  try {
    // @ts-expect-error obsidian setting API
    plugin.app.setting?.open();
    // @ts-expect-error obsidian setting API
    plugin.app.setting?.openTabById(plugin.manifest.id);
  } catch {
    // fallback if setting API is unavailable
  }
}
