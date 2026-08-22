import type { icon as IconFn } from 'playwright-smart-reporter/dist/generators/icon-provider';

/**
 * Copied verbatim from playwright-smart-reporter's own `HIGH_CONTRAST_THEME`
 * constant (dist/generators/html-generator.js), then re-scoped under
 * `:root[data-theme="high-contrast"]` instead of a bare `:root`. Upstream
 * only ever bakes this in statically (via `theme.preset: 'high-contrast'`
 * at generation time) — scoping it lets `setTheme('high-contrast')` toggle
 * it at runtime like dark/light do.
 */
const HIGH_CONTRAST_CSS = `
    /* High Contrast theme (runtime toggle) */
    :root[data-theme="high-contrast"] {
      --bg-primary: #000000;
      --bg-secondary: #0a0a0a;
      --bg-card: #111111;
      --bg-card-hover: #1a1a1a;
      --bg-sidebar: #050505;
      --border-subtle: #666666;
      --border-glow: #888888;
      --text-primary: #ffffff;
      --text-secondary: #cccccc;
      --text-muted: #999999;
      --accent-green: #00ff00;
      --accent-green-dim: #00cc00;
      --accent-red: #ff0000;
      --accent-red-dim: #dd0000;
      --accent-yellow: #ffff00;
      --accent-yellow-dim: rgb(221, 221, 0);
      --accent-blue: #4488ff;
      --accent-blue-dim: #2266dd;
      --accent-purple: #cc88ff;
      --accent-orange: #ff9944;
    }
    :root[data-theme="high-contrast"] a { text-decoration: underline !important; }
    :root[data-theme="high-contrast"] .card,
    :root[data-theme="high-contrast"] .stat-card,
    :root[data-theme="high-contrast"] .test-item { border-width: 2px !important; }
    /* .hero-stat-card's own light-mode override
       (:root:not([data-theme="dark"]):not([data-theme="dracula"]):not([data-theme="cyberpunk"]))
       out-specifies a plain [data-theme="high-contrast"] selector, so this
       needs !important to actually win under a light OS color scheme. */
    :root[data-theme="high-contrast"] .hero-stat-card {
      background: var(--bg-card) !important;
      backdrop-filter: none !important;
      -webkit-backdrop-filter: none !important;
      border: 1px solid var(--border-subtle) !important;
      box-shadow: none !important;
    }
`;

/**
 * Upstream's Light theme text/status colors fail WCAG AA contrast against its
 * near-white backgrounds (#ffffff / #f5f5f7) — measured contrast ratios:
 * --text-muted 3.4:1, --accent-green 3.05:1, --accent-yellow 2.58:1,
 * --accent-orange 3.5:1 (AA requires 4.5:1 for normal text), which is why
 * secondary labels, captions and status colors read as washed out. These are
 * the same hues darkened just enough to clear ~4.8–7.5:1, applied both to the
 * explicit Light theme and to System-follows-OS-light (the same variable
 * block upstream itself duplicates for those two cases).
 */
const LIGHT_TEXT_CONTRAST_CSS = `
    /* Light theme: darkened text/status colors for readable contrast */
    @media (prefers-color-scheme: light) {
      :root:not([data-theme="dark"]):not([data-theme="high-contrast"]) {
        --text-secondary: #53536a;
        --text-muted: #666678;
        --accent-green: #007a3d;
        --accent-green-dim: #007a3d;
        --accent-red: #d1273a;
        --accent-red-dim: #b3202f;
        --accent-yellow: #8a6600;
        --accent-yellow-dim: #8a6600;
        --accent-blue: #0068b8;
        --accent-blue-dim: #00538f;
        --accent-orange: #b0501a;
      }
    }
    :root[data-theme="light"] {
      --text-secondary: #53536a;
      --text-muted: #666678;
      --accent-green: #007a3d;
      --accent-green-dim: #007a3d;
      --accent-red: #d1273a;
      --accent-red-dim: #b3202f;
      --accent-yellow: #8a6600;
      --accent-yellow-dim: #8a6600;
      --accent-blue: #0068b8;
      --accent-blue-dim: #00538f;
      --accent-orange: #b0501a;
    }
`;

/**
 * The sidebar pass-rate ring (`.progress-ring-container`) is a `role="button"
 * tabindex="0"` div with no custom focus style, so it's left showing the
 * browser's default focus rectangle around a circle — visible in every theme,
 * not just one. `:focus-visible` keeps a visible ring for real keyboard
 * navigation while suppressing it for mouse/programmatic focus.
 */
const UI_FIXES_CSS = `
    /* Sidebar pass-rate ring: replace the default square focus rectangle
       with a ring-shaped outline, and only show it for keyboard focus. */
    .progress-ring-container:focus { outline: none; }
    .progress-ring-container:focus-visible {
      outline: 2px solid var(--accent-blue);
      outline-offset: 2px;
      border-radius: 50%;
    }
`;

/**
 * playwright-smart-reporter's live theme dropdown ships nine choices
 * (System, Light, Dark, Ocean, Sunset, Dracula, Cyberpunk, Forest, Rose) and
 * treats "high-contrast" only as a static, generation-time preset — there's
 * no public option to trim the menu or make High Contrast switchable at
 * runtime. This rewrites the generated menu markup and its backing script
 * directly so only System / Light / Dark / High Contrast remain, each a real
 * runtime toggle.
 */
export function restrictThemeOptions(html: string, icon: typeof IconFn): string {
  const menuHtml = `<div class="theme-menu" role="menu">
            <button class="theme-menu-item" onclick="setTheme('system')" role="menuitem" data-theme="system">
              <span>${icon('monitor')}</span> System
            </button>
            <button class="theme-menu-item" onclick="setTheme('light')" role="menuitem" data-theme="light">
              <span>${icon('sun')}</span> Light
            </button>
            <button class="theme-menu-item" onclick="setTheme('dark')" role="menuitem" data-theme="dark">
              <span>${icon('moon')}</span> Dark
            </button>
            <button class="theme-menu-item" onclick="setTheme('high-contrast')" role="menuitem" data-theme="high-contrast">
              <span>${icon('eye')}</span> High Contrast
            </button>
          </div>`;

  const menuPattern = /<div class="theme-menu" role="menu">[\s\S]*?(?=<div class="timestamp">)/;
  if (!menuPattern.test(html)) {
    throw new Error(
      'restrictThemeOptions: theme menu markup not found — playwright-smart-reporter output shape may have changed',
    );
  }
  let result = html.replace(menuPattern, `${menuHtml}\n        </div>\n        `);

  const themeConfigJs = `const themeConfig = {
      system:          { icon: '${icon('monitor')}', label: 'System',        attr: null },
      light:           { icon: '${icon('sun')}', label: 'Light',         attr: 'light' },
      dark:            { icon: '${icon('moon')}', label: 'Dark',          attr: 'dark' },
      'high-contrast': { icon: '${icon('eye')}', label: 'High Contrast', attr: 'high-contrast' },
    };`;
  const jsPattern = /const themeConfig = \{[\s\S]*?\};/;
  if (!jsPattern.test(result)) {
    throw new Error(
      'restrictThemeOptions: themeConfig script not found — playwright-smart-reporter output shape may have changed',
    );
  }
  result = result.replace(jsPattern, themeConfigJs);

  if (!result.includes('</style>')) {
    throw new Error('restrictThemeOptions: no </style> tag found to inject theme CSS into');
  }
  return result.replace(
    '</style>',
    `${HIGH_CONTRAST_CSS}${LIGHT_TEXT_CONTRAST_CSS}${UI_FIXES_CSS}  </style>`,
  );
}
