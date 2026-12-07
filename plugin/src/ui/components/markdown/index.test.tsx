import { act, render, waitFor } from "@testing-library/react";
import { MarkdownRenderChild, MarkdownRenderer } from "obsidian";
import { afterEach, describe, expect, it, vi } from "vitest";

import { RenderChildContext } from "@/ui/context";

import { Markdown } from "./index";

describe("Markdown", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("unwraps a single paragraph without duplicating on re-render", async () => {
    const { container, rerender } = render(
      <Markdown className="task-desc" content="Single line description" />,
    );

    await waitFor(() => {
      expect(container.querySelector(".task-desc")).toHaveTextContent("Single line description");
    });
    expect(container.querySelectorAll(".task-desc p")).toHaveLength(0);

    rerender(<Markdown className="task-desc" content="Single line description" />);

    await waitFor(() => {
      expect(container.querySelector(".task-desc")?.textContent).toBe("Single line description");
    });
  });

  it("rewrites multi-paragraph content instead of appending duplicates on refresh", async () => {
    const initialContent = "Line 1\n\nLine 2";
    const updatedContent = "Updated 1\n\nUpdated 2";
    const { container, rerender } = render(
      <Markdown className="task-desc" content={initialContent} />,
    );

    await waitFor(() => {
      expect(container.querySelectorAll(".task-desc p")).toHaveLength(2);
    });

    // Re-render with identical content (e.g., parent re-rendered on block refresh)
    rerender(<Markdown className="task-desc" content={initialContent} />);

    await waitFor(() => {
      const paragraphs = container.querySelectorAll(".task-desc p");
      expect(paragraphs).toHaveLength(2);
      expect(paragraphs[0].textContent).toBe("Line 1");
      expect(paragraphs[1].textContent).toBe("Line 2");
    });

    // Update content to a new description
    rerender(<Markdown className="task-desc" content={updatedContent} />);

    await waitFor(() => {
      const paragraphs = container.querySelectorAll(".task-desc p");
      expect(paragraphs).toHaveLength(2);
      expect(paragraphs[0].textContent).toBe("Updated 1");
      expect(paragraphs[1].textContent).toBe("Updated 2");
    });
  });

  it("serializes overlapping async markdown renders and keeps only the latest content", async () => {
    let resolveFirst: (() => void) | undefined;
    let callCount = 0;

    vi.spyOn(MarkdownRenderer, "renderMarkdown").mockImplementation((markdown, el) => {
      callCount += 1;
      const p = document.createElement("p");
      p.textContent = markdown;
      el.appendChild(p);

      if (callCount === 1) {
        return new Promise<void>((resolve) => {
          resolveFirst = resolve;
        });
      }
      return Promise.resolve();
    });

    const { container, rerender } = render(
      <Markdown className="task-desc" content="Initial note" />,
    );

    await waitFor(() => {
      expect(callCount).toBe(1);
    });

    rerender(<Markdown className="task-desc" content="Refreshed note" />);

    await act(async () => {
      resolveFirst?.();
    });

    await waitFor(() => {
      expect(container.querySelector(".task-desc")?.textContent).toBe("Refreshed note");
      expect(container.querySelectorAll(".task-desc p")).toHaveLength(0);
    });
  });

  it("uses RenderChildContext when provided", async () => {
    const spy = vi.spyOn(MarkdownRenderer, "renderMarkdown");
    const el = document.createElement("div");
    const renderChild = new MarkdownRenderChild(el);

    render(
      <RenderChildContext.Provider value={renderChild}>
        <Markdown className="task-desc" content="With context" />
      </RenderChildContext.Provider>,
    );

    await waitFor(() => {
      expect(spy).toHaveBeenCalledWith("With context", expect.any(HTMLElement), "", renderChild);
    });
  });
});
