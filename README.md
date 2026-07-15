# Personal Site

Desktop-first personal portfolio site with an ink-wash visual system.

## Stack

- Next.js App Router
- TypeScript
- Tailwind CSS v4
- OGL for the React Bits style circular gallery
- Local static assets in `public/site-assets/`

## Run

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Verify

```bash
npm run lint
npm run build
npm run preview
```

The scripts use `--webpack` because the local macOS native SWC package currently reports a code-signature issue. Next falls back to WASM successfully with webpack.

## Cloudflare Workers

This project is configured for Cloudflare Workers using the official OpenNext adapter.

```bash
npm install
npm run preview
npm run deploy
```

- Worker name: `xyr-personal-site`
- Worker config: `wrangler.jsonc`
- OpenNext config: `open-next.config.ts`

For Cloudflare Git builds, use the repository root as the project root when deploying the isolated deployment branch for this site.

## Recent Version Notes

### 2026-07-13

- Refined the Works section background so the global ink-wash page background shows through instead of a hard dark rectangular stage.
- Kept the circular gallery interaction unchanged while replacing the solid stage fill with a transparent shell plus very light local mist layers.
- Softened the top and bottom dividers around the gallery from `line-strong` to `line` so the section still closes visually without drawing attention first.
- Reduced the base background mist density so the ink landscape reads more clearly through the lowest visual layer.
- Added an internal `/studio/background` workspace for tuning `LiquidEther` against the actual personal-site background stack, with live controls and shareable URL params.
- Exposed explicit `trailStrength`, `trailLength`, `inkDarkness`, and `inkOpacity` controls so the studio can tune drag persistence and ink density instead of treating them as fixed shader behavior.
- Exposed `ringIntensity` in the background studio so the cursor halo can be tuned visually instead of hard-coded in the shader.
- Updated the shared homepage/background-studio default profile to a lighter, tighter ink response with `mouseForce 5.8`, `cursorSize 108`, `viscous 8`, shorter trailing, and full `resolution 1`.
- Updated the shared default profile again to a tighter cursor footprint with higher `trailStrength 1.15`, shorter `trailLength 0.5`, slightly restored `ringIntensity 0.09`, and stronger `autoIntensity 1.55`.
- Updated the shared default profile once more with a wider `cursorSize 102`, stronger `ringIntensity 0.12`, and softer `inkDarkness 0.95` while keeping the same motion profile.
- Verified with `npm run lint` and `npm run build`.

## Content

- Edit section labels, about cards, works, and the WeChat handle in `src/lib/site-data.ts`.
- Replace the Hero video at `public/site-assets/hero-ink.mp4`.
- Replace project covers in `public/site-assets/`.
