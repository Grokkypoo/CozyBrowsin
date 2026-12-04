# cozybrowsin

A minimal Chromium browser with tabs and Brave's ad blocker, for everyday personal use. It has its own profile, so it's separate from Discord.

## Status

| Part | State |
|---|---|
| Linux package with everything bundled | Built; the unpacked build starts and loads pages |
| Update check against a feed | Works: the packaged app requested `latest-linux.yml` |
| Download, install and restart | Works against a local feed, for both **Restart and update** and **Later** then quit (`test/update-e2e.mjs`). Not yet tried against a real GitHub release |
| Rejecting a corrupted download | Works: a flipped byte fails the sha512 check and nothing is installed. Updates aren't signed, so this won't catch someone who can also change `latest-linux.yml` |
| Tabs and ad blocking | Works: `test/browser-e2e.cjs` covers tabs, popups, blocking, element hiding, YouTube's scriptlet and the per-site switch |
| Windows installer | **Not built.** It needs Wine or Windows, and neither was usable here. `release.yml` is Linux-only for now |

The AppImage and `.tar.gz` in `dist/` are **test builds**. Their updater points at a local test address, so don't install them for real use.

The AppImage uses a static runtime, so it doesn't need `libfuse2`, but the system still needs `fusermount` (the `fuse3` package). Without it, run the AppImage with `APPIMAGE_EXTRACT_AND_RUN=1`, or use the `.tar.gz`, which doesn't use FUSE but doesn't update itself.

## Run from source

Building needs Rust and a C compiler, because Brave's ad block engine compiles during `npm install`.

```bash
npm install
npm run fetch-filters
npx electron .
```

## Build

The packaged app needs no separate Node install, because Electron ships its own runtime. Node is only needed to build.

```bash
COZYBROWSIN_UPDATE_URL=https://github.com/OWNER/REPO/releases/latest/download npm run dist:linux
```

The URL is built into the app and is where it looks for updates.

## Releasing an update

1. Put this folder in a GitHub repo. Update downloads must be publicly reachable, so a private repo won't work with this setup.
2. Raise `version` in `package.json`, and bump `electron` too, because that is how browser security fixes reach you.
3. Commit, then tag and push: `git tag v0.2.0 && git push --tags`.

Installed apps check 5 seconds after starting, download in the background, then ask before restarting. To check by hand, press Alt to show the menu, then **Browse > Check for Updates**.

Builds are unsigned. Windows SmartScreen will warn on install. Updates are protected only by HTTPS and the checksum in the release metadata, so anyone who controls the GitHub repo can push code to installed copies.

## Keys

| Key | Action |
|---|---|
| Ctrl+L | Type an address or search |
| Alt+Left / Alt+Right | Back / forward |
| Ctrl+R | Reload |
| Ctrl+T | New tab |
| Ctrl+W | Close tab, and the window with its last tab |
| Ctrl+Shift+T | Reopen closed tab |
| Ctrl+Tab / Ctrl+Shift+Tab | Next / previous tab |
| Ctrl+1 to Ctrl+8, Ctrl+9 | Pick a tab, last tab |
| Ctrl+N | New window |
| F12 | Developer tools |
| Ctrl+Q | Quit |

## Good to know

- Middle-click a tab to close it. Ctrl+click or middle-click a link to open it in a new tab.
- Camera, mic, location, notifications, screen capture and clipboard reading ask first. Answers last until you quit.
- Chromium saves cookies on a delay, so a crash or force-kill can lose very recent logins. Quit with Ctrl+Q.
- Ad blocking uses Brave's `adblock-rust` engine with Brave's default lists, minus the mobile-only ones. Lists refresh daily and apply at the next start.
- The button at the top right shows how many requests were blocked on the page. Click it to turn blocking off for that site, for example if blocking breaks it.
- It doesn't have Brave's other protections, such as fingerprint randomizing, or uBlock's procedural (`:has-text`-style) element hiding.
- It has no password manager or Safe Browsing.
- It only gets browser security fixes when a new release is published, so publish regularly.
- Searches typed after Ctrl+L, and new tabs, use DuckDuckGo. To switch, press Alt and pick **Browse > Search Engine**: DuckDuckGo, Brave Search, Google, Bing, Startpage, Ecosia, Mojeek, or **Custom…** for any search URL with `%s` where the words go. The choice is saved per profile in `search-engine.json` in the profile folder, as `{"id": "brave"}` or `{"id": "custom", "url": "https://…?q=%s"}`.
- DuckDuckGo's home page always shows a "Switch to DuckDuckGo" block with Set As Default Search and Add Extension buttons, and it has no close button. `site-fixes.js` hides it.

## Third-party filters

Builds bundle filter lists and scriptlets that keep their own licenses, including EasyList (GPLv3 or CC BY-SA 3.0), uBlock Origin's scriptlets and uAssets lists (GPLv3) and Brave's lists and resources (MPL 2.0). `filters/manifest.json` lists every source.
