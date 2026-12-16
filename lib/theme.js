export const THEME_CSS = `
  :root {
    --bg: #111017;
    --text: #ece8f2;
    --muted: #a9a3b7;
    --faint: #777185;
    --gold: #b7a8d6;
    --gold-light: #d5caea;
    --card: rgba(27,24,36,0.66);
    --card-border: rgba(197,184,224,0.14);
    --card-hover: rgba(35,31,47,0.78);
    --ok: #8fc7a3;
    --err: #e3a0a0;
    --warn: #d9c08f;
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
