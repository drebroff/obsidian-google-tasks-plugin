import { type MarkdownPostProcessorContext, MarkdownRenderChild } from "obsidian";
import React from "react";
import ReactDOM from "react-dom/client";

import type GoogleTasksPlugin from "@/index";
import { debugWarn } from "@/log";
import { parseQuery, type QueryWarning } from "@/query/parser";
import type { TaskQuery } from "@/query/schema/tasks";
import { taskQueryDefinition } from "@/query/schema/tasks";
import { PluginContext, QueryContext, RenderChildContext } from "@/ui/context";
import { QueryRoot } from "@/ui/query/QueryRoot";

export class QueryInjector {
  private readonly plugin: GoogleTasksPlugin;

  constructor(plugin: GoogleTasksPlugin) {
    this.plugin = plugin;
  }

  onNewBlock = (source: string, el: HTMLElement, ctx?: MarkdownPostProcessorContext) => {
    try {
      const [query, warnings] = parseQuery(source, taskQueryDefinition);

      warnings.forEach((warning) => {
        debugWarn("Query warning:", warning);
      });

      const renderChild = new MarkdownRenderChild(el);
      ctx?.addChild(renderChild);

      // Mount React component using existing QueryRoot
      this.mountReactQuery(query, el, warnings, renderChild);
    } catch (error) {
      console.error("Failed to parse query:", error);
      el.innerHTML = `<div class="gtasks-error">Error parsing query: ${(error as Error).message}</div>`;
    }
  };

  private mountReactQuery(
    query: TaskQuery,
    container: HTMLElement,
    warnings: QueryWarning[],
    renderChild: MarkdownRenderChild,
  ) {
    // Clear existing content
    container.innerHTML = "";

    // Create root div for React
    const rootDiv = document.createElement("div");
    container.appendChild(rootDiv);

    // Create React root and render QueryRoot
    const root = ReactDOM.createRoot(rootDiv);
    renderChild.register(() => {
      root.unmount();
    });

    root.render(
      React.createElement(
        PluginContext.Provider,
        { value: this.plugin },
        React.createElement(
          RenderChildContext.Provider,
          { value: renderChild },
          React.createElement(
            QueryContext.Provider,
            { value: query },
            React.createElement(QueryRoot, {
              query,
              warnings,
            }),
          ),
        ),
      ),
    );
  }
}
