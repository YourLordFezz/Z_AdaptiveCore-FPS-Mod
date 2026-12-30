![Z_AdaptiveCore — FPS Boost & Optimization Mod](banner.png)

# Z_AdaptiveCore - FPS Boost & Optimization Mod
*Created by Fezz (YourLordFezz)*

A lightweight performance optimization mod for **A Simple Life with My Unobtrusive Sister (Usuimo)** designed for low/mid-end PCs and integrated graphics. Tested on an Intel Core i5-1235U (Intel Iris Xe), boosting framerate from **~14 FPS to a locked 60 FPS** without removing tall grass, special weapon effects, or breaking save files.

---

## How It Works (Technical Architecture)
Instead of deleting game assets or disabling mechanics, **Z_AdaptiveCore** optimizes how RPG Maker MZ (NW.js / Chromium) executes its rendering and logic loops:

* **WebAssembly Event Culling (`WASM_BIN`):** Embeds a pure, hand-compiled WebAssembly binary module to evaluate off-screen coordinates at native speed, throttling out-of-view event updates without breaking AI or triggers.
* **Smart Particle Throttling:** Hooks into `ShiroinPixelFX` to cap background particle spikes while keeping special weapon animations intact.
* **Adaptive Filter & Menu Scrubbing:** Monitors frame times via an Exponential Moving Average (`emaFrameMs`) to clean hidden PixiJS map shader bottlenecks and replaces heavy real-time menu blurs with instant static snapshots.
* **Fast 2D Canvas Reads:** Forces `willReadFrequently: true` on 2D contexts to speed up CPU pixel operations.
* **Chromium GPU Acceleration (`package.json`):** Configures NW.js flags for Direct3D 11 (`--use-angle=d3d11`), GPU rasterization, and zero-copy memory transfers.
* **Safe Silent Loader (`Z_AdaptiveCore_Loader.js`):** Injects the mod without overwriting `plugins.js`—compatible with both the Demo and game updates (`v1.5.5` – `v1.5.9+`).

---

## Download & Installation
1. Download `Z_AdaptiveCore_FPS_Mod_Release.zip` from **[GitHub Releases](https://github.com)**, **[itch.io](https://itch.io)**, or **Nexus Mods**.
2. Extract the archive and drag/copy the `bin` folder into your game's root directory, then select **Replace**.
3. Launch the game normally (includes installation notes in **13 languages** inside the archive).
