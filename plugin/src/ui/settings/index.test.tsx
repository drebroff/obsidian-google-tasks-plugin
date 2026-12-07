import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import type GoogleTasksPlugin from "@/index";

import { GOOGLE_CLOUD_CONSOLE_CLIENTS_URL, SettingsRoot } from "./index";

describe("SettingsRoot", () => {
  const makeMockPlugin = () =>
    ({
      services: {
        auth: {
          getAuthUrl: vi.fn(),
          login: vi.fn(),
          logout: vi.fn(),
        },
        tasks: {
          markUnauthenticated: vi.fn(),
        },
      },
      writeOptions: vi.fn(),
      loadApiClient: vi.fn(),
    }) as unknown as GoogleTasksPlugin;

  it("renders a link to the Google Cloud Console OAuth clients page in the authentication form", () => {
    render(<SettingsRoot plugin={makeMockPlugin()} />);

    const link = screen.getByRole("link", { name: "Google Cloud Console" });
    expect(link).toHaveAttribute("href", GOOGLE_CLOUD_CONSOLE_CLIENTS_URL);
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", "noopener noreferrer");
  });

  it("opens the Google Cloud Console link in a new browser window on click", () => {
    const openSpy = vi.spyOn(window, "open").mockImplementation(() => null);
    try {
      render(<SettingsRoot plugin={makeMockPlugin()} />);

      const link = screen.getByRole("link", { name: "Google Cloud Console" });
      fireEvent.click(link);

      expect(openSpy).toHaveBeenCalledWith(GOOGLE_CLOUD_CONSOLE_CLIENTS_URL, "_blank");
    } finally {
      openSpy.mockRestore();
    }
  });
});
