# Architecture

## Current FOODCOM implementation

This independent project uses Astro static output with four locale homepages and localized About redirects, Careers and Contact routes. The [README](../README.md) documents the FOODCOM origin, Worker name and indexing switch. Canonicals and Open Graph use the approved origin. The sitemap contains only indexable standalone pages when indexing is approved. The historical architecture notes below record the inherited implementation and earlier decisions.

## Runtime and project boundaries

- Astro prerenders HTML and CSS to `dist/`. Tailwind 4 enters through `@tailwindcss/vite` and native CSS lives in `src/styles/`. Lucide Astro components are available for future icons rendered as SVG at build time.
- `src/config/` defines supported locales and direction. `src/content/{ar,en,tr,id}/` contains JSON dictionaries. `src/i18n/` resolves typed keys, directions, and localized paths.
- `src/pages/` owns routes. `src/layouts/` sets the document shell and metadata. Use `src/components/layout/` for shared site chrome, `src/components/sections/` for page sections, and `src/components/ui/` for reusable interface elements as approved designs are implemented.
- `public/images/` and `public/fonts/` are for approved assets served as-is. Place future transformable photos under Astro's source tree when image processing is required. `tests/` is reserved for Playwright specs.

## Localized routing and content

| URL | HTML language | Direction |
| --- | --- | --- |
| `/ar/` | `ar` | `rtl` |
| `/en/` | `en` | `ltr` |
| `/tr/` | `tr` | `ltr` |
| `/id/` | `id` | `ltr` |

The root serves a zero-delay HTML refresh and a plain Arabic link on generic static hosts. Cloudflare Pages applies the `301` in the copied `_redirects` file. The locale route enumerates only supported languages at build time. Directory-format output provides trailing-slash URLs.

Arabic defines the translation keys. Empty, whitespace-only, or missing translations resolve to Arabic with Arabic language and direction metadata for the translated element. Add new keys to Arabic, then populate all other locales. The placeholders use the supplied English company name in the non-Arabic dictionaries pending approved localized names.

The shared layout emits an absolute canonical URL and reciprocal hreflang links when `SITE_URL` is supplied as the public HTTPS origin. The Arabic route is `x-default`. The route helper produces same-path locale alternatives. Before publishing pages whose translations launch at different times or have different slugs, pass their actual available equivalents so navigation and metadata point to built pages. The Phase 01 routes remain `noindex` until replaced by approved content.

## Phase 03 header

`BaseLayout.astro` renders the global header and footer on locale pages. The root redirect remains separate from the header. The navigation config supplies ordered route slugs and dictionary keys to the header and the localized route generator. Each About route redirects to its homepage section. Careers and Contact retain standalone routes in all four locales, with equivalent language-switcher destinations and hreflang links.

The header uses CSS sticky positioning and native HTML disclosures. A small script adds Escape dismissal, outside-click and focus handling, and resets open state when the compact layout crosses the desktop breakpoint. The menus remain usable as disclosures and native links with JavaScript disabled.

### Phase 03 validation

- TypeScript, Astro diagnostics and the production build passed. The build emitted 17 static HTML files, including 12 localized destination placeholders and the original root redirect.
- Production-preview Chromium passed Arabic, English, Turkish and Indonesian at 1920 × 1080, 1440 × 900, 1280 × 800, 820 × 1180, 390 × 844 and 360 × 800. The matrix checked mirrored positions, navigation order, layout, focus visibility, keyboard dismissal, dropdown alignment, no horizontal overflow, sticky behavior, reduced motion and console errors. A separate 320 px forced-colors case checked focus behind the sticky rail and exclusive disclosure state.
- All three destinations per locale and language switching on each equivalent page passed. Navigation also passed with JavaScript disabled. Axe 4.12.1 reported zero violations across the eight locale and open-panel combinations. Screen reader sessions on physical devices and additional browser engines remain release checks.
- Solid header and focus color contrast is 12.24:1 on white and 11.47:1 on the open-state background. The original 716,911-byte PNG was copied without modification. The minified build’s client script was 355 bytes and its CSS was 3,454 bytes in the local gzip check.
- Review captures cover [Arabic desktop](../design/reviews/phase-03/ar-desktop.png), [English desktop](../design/reviews/phase-03/en-desktop.png), [Arabic mobile](../design/reviews/phase-03/ar-mobile.png) and [English mobile](../design/reviews/phase-03/en-mobile.png), with open language and mobile panels in the same directory. The captures were regenerated with the self-hosted approved fonts.
- The typography retest inspects Chromium’s actual rendered glyph fonts in all 24 locale/viewport combinations. It checks Alexandria and Manrope in the navigation and mixed-language menu, weights 400, 500, 600 and 700 across the page and header, and the Turkish glyph sample in Manrope. Initial pages request just their own WOFF2. The font sources, licenses and transfer sizes are documented in the [design system](DESIGN_SYSTEM.md#phase-03-implementation).

## Phase 04 hero and header

Localized homepages use an overlay variant of the shared header. The hero overlaps the header's existing layout space, so the sticky rail keeps the same dimensions through the transition. Internal routes start solid. The transparent logo sits directly over the hero. The photo scrim eases off at the logo side of the rail and retains its full strength at the navigation side in both directions. Both disclosures retain light panels with dark text. Phase 05 updates when the rail shows and when it switches to white.

The full-width hero is a five-slide carousel. The order, enabled state and placeholder surface are defined in `src/content/hero-slides.json`. Each locale's `hero.json` supplies the controls and temporary slide copy keyed by ID. A missing localized slide falls back to Arabic with its language and direction.

Rotation advances every six seconds while visible. It pauses while hovered, offscreen or in a hidden tab. Keyboard focus entering the carousel and manual selection pause it until playback is requested again. Reduced motion disables automatic playback, crossfades and image scaling. The carousel displays selected WebP derivatives. Brand-color surfaces remain available as a fallback. The first available active image gets high fetch priority. The browser chooses one responsive variant, and subsequent images are requested on selection or shortly before they are due. The current slide stays visible while a newly requested photograph decodes.

Phase 04 is approved. During its review, Playwright supplied temporary scroll space to capture the sticky white state because the hero was the only homepage section. The test spacer is absent from production. [Photo requirements](IMAGE_GUIDE.md#phase-04-hero-photograph) · [Review captures](../design/reviews/phase-04/)

## Phase 05 onward homepage and navigation

The localized home route composes approved sections in the [homepage sequence](PROJECT_PLAN.md#approved-homepage-sequence). Keep section rendering in `src/components/sections/` and section copy in the four locale content directories. The homepage owns their order. The shared layout owns the header, footer, and document metadata. Preserve the completed hero, logo, header layout, and overlay-to-solid behavior.

| Header item | Approved destination |
| --- | --- |
| Official logo | Top of the current locale’s homepage |
| About Ikram | Localized About Ikram fragment on the current locale’s homepage |
| Careers | Dedicated `/{locale}/careers/` route |
| Contact Us | Dedicated `/{locale}/contact/` route |

- `src/config/navigation.ts` defines the localized fragments for About, Operational Capabilities, Services, Why Choose Us, and Success Partners. The section IDs and footer links use the same map. Header, mobile navigation, and footer resolve Contact Us to the standalone localized page through the shared route helper.
- Reuse the existing sticky-header height and scroll padding for fragment landing and focus visibility. Enable smooth scrolling for users who allow motion and use immediate scrolling for `prefers-reduced-motion: reduce`. Verify keyboard navigation reaches the destination and the heading stays visible below the header. Passive scrolling must leave keyboard focus in place.
- Keep the approved underline. Set `aria-current="page"` on the dedicated Careers and Contact routes. The existing header script updates `aria-current="location"` for About based on viewport and fragment navigation. Keep footer links functional without JavaScript.
- Keep all links in the current locale. When switching languages from a linked homepage section, resolve its stable section key to the equivalent locale’s fragment when available. Use that locale’s homepage if the equivalent section is unavailable. Keep page canonicals and hreflang at document URLs.
- Validate each newly wired destination across Arabic, English, Turkish, and Indonesian, including links from Careers, direct fragment loads, logo return to top, back and forward navigation, active state, sticky offsets, mobile disclosure, reduced motion, and navigation without JavaScript.

### Phase 05 About Ikram

`About.astro` follows the hero directly in the shared localized homepage. It reads the temporary copy from each locale’s `common.json` and uses the existing translation fallback. `aboutAnchors` in `src/config/navigation.ts` supplies the four fragment IDs. The former `/about/` placeholders now serve static redirects to the localized homepage sections, with an ordinary link as a fallback. Careers and Contact keep their dedicated placeholder routes.

The native fragment focuses the About content and uses the document’s sticky-header offset. In supported browsers with scripting disabled, the solid header keeps navigation readable and the fragment highlights the About link visually. With scripting enabled, the underline and language-switcher destinations update as the section reaches the reading area. A one-time reveal runs on entry for users who allow motion. [Review captures](../design/reviews/phase-05/)

The About section starts directly after the hero and uses the shared section padding. The introduction and gallery share a 91% desktop grid. At 48 rem and above, the heading and prose split into 45% and 50% columns, and the gallery uses a single equal-height row with a half-width lead and two quarter-width supporting images. Reading direction mirrors both grids and the photos keep their orientation. Below 48 rem, the introduction stacks and the gallery places the supporting pair below the wide lead. [Homepage surfaces and spacing](DESIGN_SYSTEM.md#global-section-spacing-system)

### Phase 10 footer and Contact routes

- `Footer.astro` is shared by the localized home, Careers, and Contact pages. Redirect documents skip shared navigation chrome.
- `src/config/company.ts` centralizes the company-name and address keys, official logo, email, postal code, and optional legal, contact, and social values. It stores 3736 and 6794 as unclassified address numbers. The localized address, slogan, labels, and copyright stay in the dictionaries. The static build generates the UTC copyright year.
- `src/config/services.ts` keeps the Services presentation and footer links on the same catalog. Native service fragments land at the Services section. With scripting enabled, the fragment also activates the matching service via the existing selector.
- Add the approved localized Privacy Policy routes before setting `company.legal.privacyPolicy`. The footer omits the link while the destination is pending.
- `/ar/contact/`, `/en/contact/`, `/tr/contact/`, and `/id/contact/` use the standalone management preview page until the full Contact page is approved. Map and directions remain in that future phase.

## Management preview pages

The existing localized Careers and Contact routes render `TemporaryPage.astro` within the shared layout. The component reads copy from the locale dictionaries and uses the configured company email for the Contact page. Each route retains its localized title, solid header, footer and language switching.

All eight temporary routes emit `noindex, follow`. Homepage indexing remains governed by the existing layout default. The current build has no public XML sitemap. Keep the temporary URLs out of any sitemap introduced during review. When the completed pages are approved for public release, remove the temporary indexing restriction, apply the approved public robots directive and include the finalized URLs in the public sitemap.

For a preview reachable from the public internet, protect access with reviewer authentication. The robots directive only controls indexing.

`header-scroll.ts` samples scroll direction once per animation frame during scrolling. After 12 px in one direction, the sticky rail hides on descent and reappears as an inset white bar on ascent. The homepage returns to its full-width transparent rail at the top. The transition translates the header over 300 ms without changing its height or the alignment of its controls. Open disclosures, keyboard focus, and fragment navigation keep the rail visible. Reduced motion removes the slide transition.

The floating bar has 16 px of top inset, 24 px side insets, and a 24 px radius on desktop. Tablet uses 14 px, 16 px, and 20 px, and mobile uses 12 px, 12 px, and 18 px. The floating bar has a transparent bottom edge. The mobile panel follows the inset bar, and fragment navigation reserves the bar’s height plus its top inset and the existing focus clearance.

## Build verification

Run `npm run typecheck`, `npm run check`, and `npm run build`. With `SITE_URL` configured, check `dist/index.html`, `dist/_redirects`, and each `dist/<locale>/index.html` for the redirect, document language and direction, and all expected canonical and alternate links. Use Playwright against development and production preview for root navigation, language switching, and keyboard focus. Compare the emitted files to the route list and confirm the build has no server runtime.

### Phase 01 validation results

Validated on 2 December 2026 with Node.js 24.11.1, npm 11.6.2, and Git 2.49.0.windows.1.

| Check | Result |
| --- | --- |
| Registry provenance and compatibility | All eight pinned versions matched the installed packages and cached `registry.npmjs.org` tarballs. Their SHA-512 digests matched `package-lock.json`. A clean `npm ci --offline --strict-peer-deps --engine-strict --no-audit --no-fund` installed 287 packages successfully. All pins were retained. Astro and Tailwind resolved the same Vite 8.4.1 version. |
| TypeScript and Astro | `npm run typecheck` passed. `npm run check` checked nine files with zero errors, warnings, or hints. |
| Static build | `npm run build` produced five HTML pages, compiled CSS, and the Cloudflare `_redirects` file. The output contained no server runtime or client JavaScript files. |
| Development and preview | Playwright 1.61.1 drove local Chromium at a 375 px viewport with page JavaScript disabled. All four routes returned HTTP 200 and exposed the expected document language, direction, and computed CSS direction. Language switching and keyboard focus passed. |
| Redirects | Chromium followed the root HTML refresh to `/ar/` in development and preview. The emitted `_redirects` file contained `/ /ar/ 301`. Cloudflare's deployed HTTP response was outside this local validation. |
| Translation fallback | An isolated Turkish test build replaced one message with whitespace and removed another. Both rendered the Arabic text and element attributes `lang="ar" dir="rtl"` inside an LTR Turkish document. |
| SEO | With `SITE_URL=https://ikram.example`, all four locale pages emitted a self-canonical, four alternate language URLs, Arabic `x-default`, and `noindex`. A build without `SITE_URL` omitted canonical and hreflang links. |
| Git ignore | Dependencies, build output, Astro metadata, local cache files, environment files, logs, and browser reports matched the ignore rules. The npm lockfile was eligible for tracking. |
| Git initialization and commit | Initialized the local repository on `main`. The workspace denied creation of `.git/index.lock` during staging. The initial commit is pending write access to Git metadata. |

The workspace blocked live npm registry calls with `EACCES`. Registry verification used cached artifacts, and browser checks used the installed Playwright library with an available local Chromium executable because the separate `@playwright/cli` was unavailable. npm lists the optional `@img/sharp-wasm32@0.35.6` package as extraneous on this Windows installation. The clean install and static build both passed.

## Phase 01 skill inventory

The audit found 51 skill definitions in the user, shared-agent, and plugin-cache directories. The session skill catalog lists the definitions available for use. Project roles for relevant skills are listed in [AGENTS.md](../AGENTS.md#installed-skills).

| Directory | Skill definitions |
| --- | --- |
| Codex and system | `create-statusline`, `frontend-skill`, `imagegen`, `openai-docs`, `playwright`, `review-agent`, `skill-creator`, `skill-installer`, `ui-ux-pro-max` |
| Shared agents | `accessibility`, `best-practices`, `core-web-vitals`, `design-taste-frontend`, `find-skills`, `frontend-design`, `impeccable`, `performance`, `seo`, `web-design-guidelines`, `web-quality-audit` |
| Plugin workflows | Pages `maintain-space`, `manage-schedules`, `organize-space`, `write-page`. Sites `sites`, `sites-remix`. Work Pets `create-pet`, `pets`, `update-pet`. Also `plugin-management` and `visualize`. |
| Artifact templates | `artifact-template-` prefix followed by `analytics-dashboard`, `business-review`, `design-report`, `experiment-analysis`, `financial-budget`, `investment-committee-memo`, `legal-memorandum`, `market-trends-report`, `minimal-letterhead`, `operating-calendar`, `operating-review`, `project-kickoff`, `project-tracker`, `sales-pipeline`, `simple-dark-mode`, `simple-light-mode`, `strategy-memorandum`, `system-design`, `team-alignment`, `three-statement-forecast`. |
