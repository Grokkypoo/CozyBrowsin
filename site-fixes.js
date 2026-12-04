// CSS for sites whose nags can't be turned off. DuckDuckGo's home page always shows a "Switch to DuckDuckGo"
// block with Set As Default Search and Add Extension buttons, and it has no close button or setting.
// Selectors use DuckDuckGo's data-testid names, because its class names change with each build.
const FIXES = [
  {
    host: /(^|\.)duckduckgo\.com$/,
    css: `section:has(> [data-testid^="cta-cards"]), [data-testid^="cta-cards"], [data-testid="social-proof"],
      [data-testid="cta-setdefault-button"], [data-testid="cta-extension-button"] { display: none !important; }`,
  },
];

function setUpSiteFixes(app) {
  app.on('web-contents-created', (_e, wc) => {
    wc.on('dom-ready', () => {
      let host;
      try { host = new URL(wc.getURL()).hostname; } catch { return; }
      for (const fix of FIXES) if (fix.host.test(host)) wc.insertCSS(fix.css, { cssOrigin: 'user' }).catch(() => {});
    });
  });
}

module.exports = { setUpSiteFixes };
