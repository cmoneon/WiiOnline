# Dolphin WiiWare Web (Beta)

A browser-based **WiiWare (`.wad`)** and Wii/homebrew emulator built on Dolphin Emulator in WebAssembly + WebGPU — no install required.

> **Beta Playtest Notice:** Bring your own legally dumped `.wad` (WiiWare) or `.dol`/`.elf` homebrew files. **No commercial games or copyrighted files are included in this repository.**

---

## Quick Start for Playtesters

1. Open the deployed GitHub Pages link in a modern browser with **WebGPU** enabled (Chrome 113+, Edge 113+, Safari 26+, or recent Chromium-based browsers).
2. Click **Open WAD / Disc** (or drag and drop a `.wad` file onto the screen).
3. Click the game screen once to focus keyboard input, or connect a USB / Bluetooth gamepad.

### Tips for Best Performance
- **Shader cache warmup:** On the **first run** of a brand-new WiiWare title, Dolphin records every shader pipeline the game uses into your browser's IndexedDB. Starting on the **second load**, those shaders precompile during boot for smooth 60 FPS gameplay.
- **Older Mac / 8 GB RAM machines:** Open **Settings** below the game and click the **Older Mac / 8 GB RAM** preset for lower memory usage and lighter pacing.
- **Persistent Wii saves:** WiiWare NAND save data is automatically stored locally in your browser's IndexedDB per Title ID and restored on reload. Use **Clear NAND save** in the **Game** box to reset a title's save data.
- **Save states:** Save/load instant snapshots in the **Save states** box or download/upload `.sav` files.

### Controls (Default)
- **Keyboard:** Click **Input → Keyboard, mouse & Bluetooth controller** to view or rebind keys. Note that some WiiWare titles (e.g., *ThruSpace*) use sideways Wii Remote D-pad + buttons rather than the IR pointer.
- **Mouse:** Hover moves the Wii IR pointer; Left/Right click = A/B. Can be switched to Main Stick or Disabled in the **Input** box.
- **Gamepad:** Connect any USB or Bluetooth controller and press a button to activate.

---

## How to Report Playtest Results

When testing WiiWare titles in this beta, please open an issue with:
- **Game title & region** (e.g. `ThruSpace (USA)`)
- **Device & browser** (OS, RAM, GPU, browser version)
- **Result:** Boots? Playable? Approximate **Visual FPS** & **Game Speed %** from the **Live Stats** panel (both 1st run and 2nd run after shader cache builds)
- **Issues:** Any graphical glitches, audio crackle, control quirks, or console errors

---

## Deploying Your Own Beta on GitHub Pages

This repository is pre-configured for **GitHub Pages** with `coi-serviceworker.js` (required so `SharedArrayBuffer` / WebAssembly threads work on static GitHub Pages hosting):

1. Push this directory as the root of a GitHub repository (`main` branch).
2. In your GitHub repo go to **Settings → Pages** and set **Source** to **GitHub Actions**.
3. The included [`.github/workflows/pages.yml`](.github/workflows/pages.yml) workflow automatically validates the WASM core, manifests, and unit tests, then publishes `web/`.

---

## Running Locally

Requires Node.js 20+.

```bash
node tools/build.mjs
cd web && node ../tools/serve.mjs --open 8080
```

Or simply run:
```bash
npm run play
```

The local dev server (`tools/serve.mjs`) serves `web/` with `Cross-Origin-Opener-Policy: same-origin` and `Cross-Origin-Embedder-Policy: require-corp` headers enabled out of the box.

---

## Project Layout

```text
.github/workflows/pages.yml   GitHub Pages CI verification & deploy workflow
app/                          Frontend UI source (HTML, CSS, JS, Dolphin Sys assets)
  sys/                        Open-source Dolphin GC fonts, DSP ROMs, WC24 defaults
web/                          Built static site deployed to GitHub Pages
  cores/dolphin/              Dolphin WebAssembly core + provenance manifest
  coi-serviceworker.js        COOP/COEP service worker for SharedArrayBuffer on Pages
  src/                        Runtime workers, WebGPU replay, audio worklet, NAND/shader sync
tools/                        Build, contract verification, and local dev server scripts
tests/                        Artifact contract & unit tests
```

---

## License & Attribution

- Licensed under **GPL-2.0-or-later** — see [LICENSE](LICENSE).
- Built upon [Dolphin Emulator](https://github.com/dolphin-emu/dolphin), [dougchansan/wasm-dolphin](https://github.com/dougchansan/wasm-dolphin), and [Shubin123/dolphin_web](https://github.com/Shubin123/dolphin_web). Original upstream documentation is preserved in [README.upstream.md](README.upstream.md).
- Includes Dolphin's clean-room GPL-2.0-or-later `Sys/GC` font/DSP files and `Sys/Wii/shared2/wc24` defaults (see `app/sys/GC/font-licenses.txt`).
- Independent project; not affiliated with Nintendo or the Dolphin Emulator Project.
