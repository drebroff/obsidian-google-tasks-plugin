import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import type { GoogleTasksApiClient } from "@/api";
import { GoogleTasksAdapter } from "@/data";
import { makeQuery } from "@/factories/query";
import type GoogleTasksPlugin from "@/index";
import { useSettingsStore } from "@/settings";
import { PluginContext } from "@/ui/context";

import { QueryRoot } from "./QueryRoot";

describe("QueryRoot authentication state", () => {
  const originalState = useSettingsStore.getState();

  afterEach(() => {
    useSettingsStore.setState(originalState, true);
  });

  const makeMockPlugin = (adapter: GoogleTasksAdapter) =>
    ({
      services: {
        tasks: adapter,
      },
      app: {
        setting: {
          open: vi.fn(),
          openTabById: vi.fn(),
        },
      },
      manifest: { id: "obsidian-google-tasks-plugin" },
    }) as unknown as GoogleTasksPlugin;

  it("renders authentication prompt when no Google credentials are present", async () => {
    useSettingsStore.setState({ accessToken: null, refreshToken: null });
    const adapter = new GoogleTasksAdapter();
    const query = makeQuery({ filter: { status: "needsAction", due: "today" } });

    await act(async () => {
      render(
        <PluginContext.Provider value={makeMockPlugin(adapter)}>
          <QueryRoot query={query} warnings={[]} />
        </PluginContext.Provider>,
      );
    });

    expect(screen.getByText("Not authenticated")).toBeInTheDocument();
    expect(screen.getByText(/Please authenticate in the plugin configuration/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Open plugin settings" })).toBeInTheDocument();
  });

  it("does not render authentication prompt while syncing when credentials exist", async () => {
    useSettingsStore.setState({ accessToken: "valid-token", refreshToken: "refresh-token" });
    const adapter = new GoogleTasksAdapter();
    const query = makeQuery({ filter: { status: "needsAction", due: "today" } });

    await act(async () => {
      render(
        <PluginContext.Provider value={makeMockPlugin(adapter)}>
          <QueryRoot query={query} warnings={[]} />
        </PluginContext.Provider>,
      );
    });

    expect(screen.queryByText("Not authenticated")).not.toBeInTheDocument();
  });

  it("rewrites task descriptions without duplicating on repeated block refreshes", async () => {
    useSettingsStore.setState({ accessToken: "valid-token", refreshToken: "refresh-token" });
    const taskList = { id: "list-1", title: "My Tasks", updated: new Date().toISOString() };
    let currentNotes = "First paragraph\n\nSecond paragraph";

    const mockApi = {
      getTaskLists: vi.fn().mockResolvedValue([taskList]),
      getTasks: vi.fn().mockImplementation(async () => [
        {
          id: "task-1",
          title: "Task with description",
          notes: currentNotes,
          status: "needsAction" as const,
          position: "00000000000000000000",
          taskListId: "list-1",
          updated: new Date().toISOString(),
        },
      ]),
    } as unknown as GoogleTasksApiClient;

    const adapter = new GoogleTasksAdapter();
    await adapter.initialize(mockApi);

    const query = makeQuery({ list: "all", filter: { status: "all", due: "all" } });

    const { container } = await act(async () =>
      render(
        <PluginContext.Provider value={makeMockPlugin(adapter)}>
          <QueryRoot query={query} warnings={[]} />
        </PluginContext.Provider>,
      ),
    );

    await waitFor(() => {
      const paragraphs = container.querySelectorAll(".google-tasks-task-description p");
      expect(paragraphs).toHaveLength(2);
      expect(paragraphs[0].textContent).toBe("First paragraph");
      expect(paragraphs[1].textContent).toBe("Second paragraph");
    });

    const refreshButton = container.querySelector(".refresh-query") as HTMLButtonElement;
    expect(refreshButton).not.toBeNull();

    // Refresh with unchanged description
    await act(async () => {
      fireEvent.click(refreshButton);
    });

    await waitFor(() => {
      const paragraphs = container.querySelectorAll(".google-tasks-task-description p");
      expect(paragraphs).toHaveLength(2);
    });

    // Refresh with updated description
    currentNotes = "Updated paragraph 1\n\nUpdated paragraph 2";
    await act(async () => {
      fireEvent.click(refreshButton);
    });

    await waitFor(() => {
      const paragraphs = container.querySelectorAll(".google-tasks-task-description p");
      expect(paragraphs).toHaveLength(2);
      expect(paragraphs[0].textContent).toBe("Updated paragraph 1");
      expect(paragraphs[1].textContent).toBe("Updated paragraph 2");
    });
  });
});
