// biome-ignore lint/correctness/noUnusedFunctionParameters: mocks with empty impl
export function setIcon(parent: HTMLElement, iconId: string, size?: number): void {}

// biome-ignore lint/correctness/noUnusedFunctionParameters: mocks with empty impl
export function setTooltip(el: HTMLElement, text: string, options?: TooltipOptions): void {}

export type TooltipOptions = {
  placement?: string;
};

export class App {}
export class PluginSettingTab {}
export class Setting {}

export class Component {
  private cleanups: Array<() => void> = [];

  load(): void {}

  unload(): void {
    for (const cleanup of this.cleanups) {
      cleanup();
    }
    this.cleanups = [];
  }

  register(cb: () => void): void {
    this.cleanups.push(cb);
  }
}

// biome-ignore lint/style/useReactFunctionComponents: mock of Obsidian's Component subclass
export class MarkdownRenderChild extends Component {
  containerEl: HTMLElement;
  constructor(containerEl: HTMLElement) {
    super();
    this.containerEl = containerEl;
  }
}

export class Notice {}

export class Menu {
  addItem(cb: (item: MenuItem) => void): this {
    cb(new MenuItem());
    return this;
  }
  // biome-ignore lint/correctness/noUnusedFunctionParameters: mocks with empty impl
  showAtPosition(position: { x: number; y: number }): this {
    return this;
  }
}

export class MenuItem {
  // biome-ignore lint/correctness/noUnusedFunctionParameters: mocks with empty impl
  setTitle(title: string): this {
    return this;
  }
  // biome-ignore lint/correctness/noUnusedFunctionParameters: mocks with empty impl
  onClick(cb: (evt: MouseEvent | KeyboardEvent) => void): this {
    return this;
  }
}

// biome-ignore lint/complexity/noStaticOnlyClass: mock must match Obsidian's class-based API
export class MarkdownRenderer {
  static renderMarkdown(
    markdown: string,
    el: HTMLElement,
    _sourcePath: string,
    _component: unknown,
  ): Promise<void> {
    // Obsidian's MarkdownRenderer appends paragraph elements to `el`.
    for (const block of markdown.split(/\n{2,}/)) {
      if (block.length === 0) {
        continue;
      }
      const p = document.createElement("p");
      p.textContent = block;
      el.appendChild(p);
    }
    return Promise.resolve();
  }
}
