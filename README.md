# Signup Planner Chrome Extension

A Manifest V3 Chrome extension built with Vite, React, and TypeScript. The main UI lives in the Side Panel (`sidepanel.html`), with an Options page for settings and a background service worker for auth/sync stubs.

## Features

- Side Panel UI with a workspace layout and SVAR React Gantt timeline.
- Options page that stores settings in `chrome.storage.sync`.
- Background service worker that handles messaging and stub sync calls.

## Development

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```

The build output is written to the `dist/` directory and is ready for Chrome's **Load unpacked** flow.

## Load unpacked in Chrome

1. Open `chrome://extensions`.
2. Enable **Developer mode** (top right).
3. Click **Load unpacked** and select the `dist/` folder in this repo.
4. Click the extension icon to open the side panel or use the action button.

## Notes

- `chrome.storage.local` caches tasks for the timeline.
- `chrome.storage.sync` stores user settings.
