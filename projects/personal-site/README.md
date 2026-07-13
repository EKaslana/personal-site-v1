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
```

The scripts use `--webpack` because the local macOS native SWC package currently reports a code-signature issue. Next falls back to WASM successfully with webpack.

## Content

- Edit section labels, about cards, works, and the WeChat handle in `src/lib/site-data.ts`.
- Replace the Hero video at `public/site-assets/hero-ink.mp4`.
- Replace project covers in `public/site-assets/`.
