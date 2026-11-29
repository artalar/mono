# MONO - monotone css framework for semantic html

Live showcase: https://monocss.vercel.app

## Motivation and goals

The main purpose of this design is document or blog sites, the classic web.

- communicate with a user through forms rather than colors, which is more obvious and accessible
- get a unique design, away from boring standards
- possibility to apply any color you need for branding
- use only semantic selectors, no component classes to force a native platform and a11y

## Instalation

```
npm i @artalar/mono
```

Or

```
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@artalar/mono/mono.css">
```

## Usage

### Setup docs site


There are two options (first the simple one).

1. Add `mono-all` class to the root (body) of your site and write semantic html
2. Add `mono` class to needed semantic elements

### Template

Create html file and fill it like [this](https://github.com/artalar/mono/blob/main/404.html), then paste all you content (`.md` generator output) to the `main` tag. Change navigation and footer as you need.

### Change colors

Use `--mono-main` and `--mono-back` css variables. The [live showcase](https://monocss.vercel.app) includes examples you can use to test combinations.

### Typography

MONO pairs a sans-serif reading face with bold upright quotations and monospace code. The showcase uses a serif accent for its typography specimen. Override `--mono-sans`, `--mono-serif`, and `--mono-typewriter` to customize these roles. The defaults use local system fonts, with no font downloads required.

## Development

- `npm run dev` starts the site locally.
- `npm run build` builds the production site, including the 404 page, into `dist`.
- `npm run build:css` rebuilds `mono.css` from the component styles.
- `npm run storybook` starts the showcase and component catalog.
- `npm run build-storybook` builds the static Storybook site.
- `npm run test` runs color unit tests, browser state checks, and Storybook interaction and accessibility tests in Vitest.
- `npm run test:states` verifies visible hover, press, keyboard focus, and disabled states with real Chromium input in both opt-in modes and light/dark palettes. It also checks the range thumb’s focus ring and native arrow-key adjustment.
- `npm run test:unit` checks readable theme colors, including grays and an RGB sample grid.
- `npx playwright install chromium` installs the browser required by Storybook tests.
- `npm run test:watch` runs Storybook tests in watch mode.

## Site deployment

The site is deployed directly by Vercel through the repository integration. The root URL serves the MONO showcase and manual. Storybook remains available locally through `npm run storybook` and as a separate build through `npm run build-storybook`.

- Pull requests get Vercel preview deployments.
- `main` updates production at https://monocss.vercel.app.
- `vercel.json` defines the build pipeline (`npm run build`) and output directory (`dist`).
- Runtime expectation is Node.js `24.x` (`package.json` engines and `.nvmrc`).
- In Vercel Project Settings, set **Node.js Version** to `24.x`.

## Storybook information architecture

- `Overview/Home` presents the interactive component specimen as the entry point.
- `Components/*` contains one or more stories for every MONO style part.
- Storybook preview applies `mono-all` and default brand variables on the iframe `body`.

## Roadmap

- add styles to input elements and it variations
- add styles to the rest html elements
- fix design consistance
- use consistent sizings by css variables
- fix cross-browser issues

PR welcome!

## Inspiration

- https://every-layout.dev/
- https://yegor256.github.io/tacit/
- https://codehipsters.com/
