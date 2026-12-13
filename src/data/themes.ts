// Color schemes to try. The CSS for each lives in src/styles/global.css
// under [data-theme='<id>']; `bg` feeds the browser's theme-color, and
// `swatches` are shown in the dev-only theme switcher.

export const themes = [
  { id: 'midnight', name: 'Midnight Shadows', bg: '#1a1a2e', swatches: ['#1a1a2e', '#16213e', '#0f3460', '#e94560'] },
  { id: 'graphite', name: 'Graphite', bg: '#000000', swatches: ['#000000', '#0d0d0f', '#161619', '#ff6b2c'] },
  { id: 'ravens-wing', name: "Raven's Wing", bg: '#000000', swatches: ['#000000', '#2e2e2e', '#4b4b4b', '#7d7d7d', '#bfbfbf'] },
] as const;

export type ThemeId = (typeof themes)[number]['id'];
