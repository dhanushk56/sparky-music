export const THEME_CSS = `
  :root {
    --bg: #08050f;
    --text: #e8e0d8;
    --muted: #a09890;
    --faint: #606070;
    --gold: #a855f7;
    --gold-light: #c084fc;
    --card: rgba(18,10,30,0.58);
    --card-border: rgba(168,85,247,0.22);
    --card-hover: rgba(30,14,48,0.72);
    --ok: #4ade80;
    --err: #f87171;
    --warn: #fbbf24;
  }
  * { margin: 0; padding: 0; box-sizing: border-box; }
  html { scroll-behavior: smooth; }
  body {
    font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
    background: var(--bg);
    color: var(--text);
    min-height: 100vh;
  }
  a { color: var(--gold); text-decoration: none; transition: color .3s; }
  a:hover { color: var(--gold-light); }
`;
