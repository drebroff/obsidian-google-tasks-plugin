import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import type GoogleTasksPlugin from "@/index";
import { PluginContext } from "@/ui/context";

import { NotAuthenticatedDisplay } from "./NotAuthenticatedDisplay";

describe("NotAuthenticatedDisplay", () => {
  it("renders authentication required header and message", () => {
    render(<NotAuthenticatedDisplay />);

    expect(screen.getByText("Not authenticated")).toBeInTheDocument();
    expect(screen.getByText(/Please authenticate in the plugin configuration/)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Open plugin settings" })).not.toBeInTheDocument();
  });

  it("renders Open plugin settings button when PluginContext is provided and opens settings on click", () => {
    const open = vi.fn();
    const openTabById = vi.fn();
    const mockPlugin = {
      app: { setting: { open, openTabById } },
      manifest: { id: "obsidian-google-tasks-plugin" },
    } as unknown as GoogleTasksPlugin;

    render(
      <PluginContext.Provider value={mockPlugin}>
        <NotAuthenticatedDisplay />
      </PluginContext.Provider>,
    );

    const button = screen.getByRole("button", { name: "Open plugin settings" });
    fireEvent.click(button);

    expect(open).toHaveBeenCalledTimes(1);
    expect(openTabById).toHaveBeenCalledWith("obsidian-google-tasks-plugin");
  });
});
