# alt:VI

Static website for **alt:VI**, a PC multiplayer platform and unified desktop launcher for the GTA VI Xbox Series build. The site documents the merged runtime stack:

- **VODKA** - D3D12 Xbox Series compatibility, DLSS 5, MFG-Unlocker, VI-Ultrawide, HDR10, shader prewarm, and PC setup diagnostics.
- **SixM** - isolated multiplayer profiles, SixM Online freeroam, SHA-256 verified updates, and the F8 spawn menu.
- **VI:MP** - FiveM-compatible resources, ACE permissions, ViceHook ASI, voice and text chat, and dedicated server hosting.

No game files, assets, or proprietary SDKs are distributed. The launcher requires a legitimate copy of GTA VI build 1.0.2.1.

## Stack

Zero dependencies. No build step, no package manager, no framework.

- `index.html` - semantic single-page site with launcher mockup, server hosting examples, requirements, and FAQ.
- `css/styles.css` - responsive dark theme, amber and cyan accents, system fonts.
- `js/main.js` - vanilla JavaScript for tabs, copy buttons, server filters, diagnostics preview, mobile navigation, and FAQ accordions.
- `LICENSE` - GPL-3.0.

## Local preview

Open `index.html` directly, or serve the directory over HTTP so clipboard and relative paths behave like production:

```powershell
# Python 3
python -m http.server 8000

# Node.js
npx serve .
```

Then open `http://localhost:8000`.

## Deploy

The repository is published as `alt-VI.github.io` through GitHub Pages:

1. Push to `main`.
2. In repository settings, set Pages to deploy from the `main` branch, root directory.
3. `index.html` is served directly. No workflow or build artifact is required.

## Editing notes

- Keep all copy in English and ASCII-safe. Use HTML entities for symbols.
- The launcher preview is intentionally non-functional: buttons simulate state changes and never perform installs or network handshakes.
- Download buttons point at the repository's latest GitHub release. Publish binaries with the exact filenames shown on the page before announcing a build.
- Update the game build string in `index.html` and the runtime manifest when the supported build changes.

## License

Site source is licensed under GPL-3.0. Upstream components retain their own licenses, including GPL-3.0 and MPL-2.0. See `LICENSE` and the respective repositories:

- https://github.com/skuza-oss/vodka
- https://github.com/PlaySixM/launcher
- https://github.com/VI-MP/VI-MP

alt:VI is an independent community project and is not affiliated with Rockstar Games or Take-Two Interactive.
