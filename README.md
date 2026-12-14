<p align="center"><img src="public/icons/icon128.png" width="76" alt="Tabo"></p>

# Tabo — Persian & English New Tab for Chrome and Edge

[راهنمای فارسی](README.fa.md) · [Install](#install) · [Development](#development) · [Permissions](public/manifest.json)

Tabo replaces your browser’s new tab with a clock, web search and favorite sites. Three compact widgets bring the **Jalali calendar**, local weather and Iranian market prices into one view. The interface starts in English and switches to Persian with a right-to-left layout.

## A day in Tabo

| Widget | What you can do |
| --- | --- |
| Calendar | Hover over a day to see observances. Click to open details and add a personal event. |
| Weather | Choose a city and open the temperature card for the next six days of highs and lows. |
| Markets | Follow currencies, gold and crypto in tomans. Green and red arrows indicate gains and losses. |

Press `/` to search or `Ctrl+K` / `Cmd+K` to open the command palette. Add a favorite with just a URL and Tabo uses its domain as the title.

## Install

**[Download Tabo for Chrome and Edge](https://github.com/parsico/Tabo/releases/latest/download/Tabo-browser.zip)** · Extract the ZIP and follow steps 1–3 below, selecting the extracted folder instead of `dist/`. No Node.js installation is needed for the ZIP.

### Build from source

From the project root with Node.js and npm installed, run

```sh
npm ci
npm run build
```

1. Open `chrome://extensions` or `edge://extensions` and enable **Developer mode**.
2. Choose **Load unpacked** and select `dist/`, the folder containing the built manifest.
3. Open a new tab. After rebuilding, click **Reload** on the extension card.

For a temporary Firefox test, open `about:debugging#/runtime/this-firefox` and load `dist/manifest.json` with **Load Temporary Add-on**.

## Make it yours

Open Settings to choose separate clock and interface fonts, adjust card spacing, change colors or set a wallpaper. Lightweight mode starts on and reduces glass blur and continuous effects. Wallpaper motion starts off and pauses when the tab is hidden or the system requests reduced motion.

## Data and privacy

Tabo saves preferences locally. Online widgets contact external services. Open-Meteo receives city searches and forecast coordinates. Sarfe and Nobitex supply market data. Sarfe changes use the first price recorded locally that day. Nobitex changes use daily market data. Cached values can be stale.

The offline calendar includes [FarsiUI](https://farsiui.ir/calendar) entries for 1383–1405 SH and uses a smaller recurring list outside that range. Check each Wikimedia Commons photo’s source page for credit and license details. Searches go to your selected engine.

## Development

Run `npm run dev` for the Vite development server or `npm run preview` after building. Test new-tab replacement in the loaded extension. The [React app](src/App.tsx) uses TypeScript, Zustand, CSS Modules and Framer Motion. See [widgets](src/components/widgets) and [defaults](src/store/defaults.ts).

Peyda is optional and excluded from this repository. The public build uses fallback fonts when Peyda is unavailable.
