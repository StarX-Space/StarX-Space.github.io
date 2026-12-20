# StarX website

[English](https://starx-space.github.io/) · [中文](https://starx-space.github.io/zh/) · [Open-source community](https://github.com/StarX-Space)

The website introduces StarX software for satellite operations. Astro renders the same React components as two static pages. The English root and Chinese edition have independent metadata and section links. The hero uses decorative signals on an illustration. It has no satellite tracking, ground station locations, or coverage data.

## Local development

Use Node.js 24 and npm. Run `npm ci` and `npm run dev`. Put translations in the shared locale dictionary and keep the two editions in sync. Button, Badge and Separator come from shadcn/ui with Base UI. The artwork, typography and color tokens are specific to StarX.

## Scroll effects

On desktop, one vertical wheel gesture moves to the next or previous section. The company section shares the last screen with the footer. If content exceeds the viewport, the page stops at the end of that content before it advances. Touch gestures, keyboard navigation and direct links stay native.

GSAP ScrollTrigger selects the destination from the current section positions. It also ties the horizon, heading, satellite and product descriptions to the scroll position. The animation button pauses the signals, scroll effects and wheel snapping.

The site starts with static artwork when visitors request reduced motion. They can still play the signal animation. Product links work without JavaScript.

## Verify and publish

Run `npx astro check`, `npm run build`, `npx playwright install chromium` and `npm test`. Set `CHROMIUM_PATH` to use a local Chromium binary. Tests serve the static build directly to the browser through intercepted requests. To check a deployed build, set `SITE_URL` to its origin.

Pushes to main trigger GitHub Actions. Pages receives the static artifact only after the checks pass. Public use cases go to the organization's GitHub issues. Please use synthetic examples and omit credentials or mission data.

## Credits

- Earth texture by [Solar System Scope](https://www.solarsystemscope.com/textures/) under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). StarX adapted the projection, lighting, clouds and colors.
- [StarX identity](https://github.com/StarX-Space/.github/tree/main/brand), [shadcn/ui](https://github.com/shadcn-ui/ui), [Lucide](https://lucide.dev/), Michroma and Geist. Font licenses are distributed with the site.
- [GSAP ScrollTrigger](https://gsap.com/docs/v3/Plugins/ScrollTrigger/) drives scroll effects.
