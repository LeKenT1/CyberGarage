# CyberGarage

Synthwave vehicle configurator — interactive HUD prototype.

## Run locally

```bash
# Option 1: open directly
open index.html        # macOS
xdg-open index.html    # Linux
start index.html       # Windows

# Option 2: serve over HTTP (recommended — some browsers block local file:// media)
python3 -m http.server 8000
# then visit http://localhost:8000
```

## Deploy

### Vercel (drag & drop)

1. [vercel.com](https://vercel.com) → New Project → drop this folder.
2. Framework Preset: **Other**. No build command needed.
3. Deploy.

### Vercel CLI

```bash
npm i -g vercel
vercel
```

### GitHub Pages

Push to a public repo, then Settings → Pages → Source: `main / (root)`.

## Stack

Pure HTML + CSS + Babel-transpiled JSX (no build step). Uses:

- React 18 (from CDN)
- Web Audio API for synth SFX (`cybergarage-sound.js`)
- HTML5 `<audio>` for music playback
- HTML5 `<video>` for background plates
- CSS animations + masks for all visual effects

## Controls

- **Click any chip / toggle / slider** in the four pods to configure
- **ENGAGE DRIVE** — runs charge sequence → enters Test Drive mode
- **ESC** — exit Test Drive
- **Audio player** — bottom of screen; click album art for playlist
- **Tweaks panel** — toggle audio, particles, grid, scanlines
