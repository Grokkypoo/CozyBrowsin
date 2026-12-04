// The search engine used by the address box and as the new-tab page. DuckDuckGo unless the profile picked
// another one in Browse > Search Engine. The choice is saved per profile in <userData>/search-engine.json as
// {"id": "brave"} or {"id": "custom", "url": "https://example.com/?q=%s"}.
const fs = require('node:fs');
const path = require('node:path');

const ENGINES = [
  { id: 'duckduckgo', name: 'DuckDuckGo', url: 'https://duckduckgo.com/?q=%s' },
  { id: 'brave', name: 'Brave Search', url: 'https://search.brave.com/search?q=%s' },
  { id: 'google', name: 'Google', url: 'https://www.google.com/search?q=%s' },
  { id: 'bing', name: 'Bing', url: 'https://www.bing.com/search?q=%s' },
  { id: 'startpage', name: 'Startpage', url: 'https://www.startpage.com/sp/search?query=%s' },
  { id: 'ecosia', name: 'Ecosia', url: 'https://www.ecosia.org/search?q=%s' },
  { id: 'mojeek', name: 'Mojeek', url: 'https://www.mojeek.com/search?q=%s' },
];
const DEFAULT = ENGINES[0];

// A custom engine is any http(s) URL with %s where the search text goes.
function checkTemplate(url) {
  const t = String(url ?? '').trim();
  if (!t.includes('%s')) return null;
  try {
    const u = new URL(t.replace(/%s/g, 'x'));
    return /^https?:$/.test(u.protocol) ? t : null;
  } catch { return null; }
}

function createSearch(file) {
  const read = () => {
    try {
      const saved = JSON.parse(fs.readFileSync(file, 'utf8'));
      if (saved.id === 'custom') {
        const url = checkTemplate(saved.url);
        if (url) return { id: 'custom', name: new URL(url.replace(/%s/g, 'x')).hostname, url };
      }
      return ENGINES.find(e => e.id === saved.id) ?? DEFAULT;
    } catch { return DEFAULT; }
  };
  let current = read();

  const save = data => {
    fs.mkdirSync(path.dirname(file), { recursive: true });
    const tmp = `${file}.${process.pid}.tmp`;
    fs.writeFileSync(tmp, `${JSON.stringify(data)}\n`);
    fs.renameSync(tmp, file);
    current = read();
    return current;
  };

  return {
    engines: ENGINES,
    current: () => current,
    // The engine's front page, for new tabs and windows.
    home: () => `${new URL(current.url.replace(/%s/g, '')).origin}/`,
    urlFor: text => current.url.replace(/%s/g, encodeURIComponent(text)),
    use: id => {
      if (!ENGINES.some(e => e.id === id)) throw new Error(`unknown search engine: ${id}`);
      return save({ id });
    },
    useCustom: url => {
      const t = checkTemplate(url);
      if (!t) throw new Error('A custom search URL must start with http:// or https:// and contain %s');
      return save({ id: 'custom', url: t });
    },
  };
}

module.exports = { createSearch, checkTemplate, ENGINES };
