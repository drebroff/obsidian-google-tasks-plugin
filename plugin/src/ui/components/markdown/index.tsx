import { Component, MarkdownRenderer } from "obsidian";
import type React from "react";
import { useEffect, useMemo, useRef } from "react";

import { RenderChildContext } from "@/ui/context";

interface MarkdownProps {
  content: string;
  className?: string;
}

export const Markdown: React.FC<MarkdownProps> = ({ content, className }) => {
  const contextRenderChild = RenderChildContext.useOptional();
  const fallbackRenderChild = useMemo(() => new Component(), []);
  const renderChild = contextRenderChild ?? fallbackRenderChild;
  const ref = useRef<HTMLDivElement>(null);
  const renderQueueRef = useRef<Promise<void>>(Promise.resolve());

  useEffect(() => {
    if (contextRenderChild !== undefined) {
      return;
    }

    fallbackRenderChild.load();
    return () => {
      fallbackRenderChild.unload();
    };
  }, [contextRenderChild, fallbackRenderChild]);

  useEffect(() => {
    let cancelled = false;

    renderQueueRef.current = renderQueueRef.current.then(async () => {
      const el = ref.current;
      if (cancelled || el === null) {
        return;
      }

      // MarkdownRenderer.renderMarkdown appends to `el`, so clear prior output first.
      el.replaceChildren();
      try {
        await MarkdownRenderer.renderMarkdown(content, el, "", renderChild);
      } catch (error) {
        console.error("Failed to render markdown", error);
        return;
      }

      if (cancelled) {
        el.replaceChildren();
        return;
      }

      if (el.childElementCount === 1 && el.firstElementChild?.tagName === "P") {
        el.replaceChildren(...el.firstElementChild.childNodes);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [content, renderChild]);

  return <div ref={ref} className={className} />;
};
