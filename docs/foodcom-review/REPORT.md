# FOODCOM visual identity migration

## Executive summary

**Implemented.** The FOODCOM palette and bilingual mark are live in the local static build. The palette follows the existing editorial composition, and the shared logo covers desktop, mobile, floating and internal headers, the footer and the browser favicon. The source PNG and the operational photos are intact.

**Partially completed.** Alexandria and Manrope still render. The CSS cascade is ready for licensed local 29LT Bukra and Plus Jakarta Sans assets. Bukra files and proof of the company’s web license were unavailable. Plus Jakarta Sans is available under the SIL Open Font License 1.1, but the binary could not be retrieved through the managed workspace network.

**Publication is pending.** The duplicate deliberately retains Ikram editorial content, operational imagery, addresses, claims, business identifiers and hosting configuration. The release checklist below identifies where they live.

## Repository and baseline audit

- Workspace `D:\My_works_Ikram\Foodcom website Project`. Git reported no repository at or above this directory. The directory and the inspected source, asset and documentation trees had no junction or symlink entries. The sibling `Ikram website Project` has its own Git root and Ikram origin. The sibling was only read to verify independence and recover baseline bytes that matched the pre-edit hashes.
- The initial source, public assets, tests and main configuration are recorded in [before/manifest.json](before/manifest.json). [after/manifest.json](after/manifest.json) records the final state. Existing local changes can be distinguished by these hashes even without a Git index. The supplied FOODCOM PNG was already present in this duplicate and differed from the sibling Ikram artwork.
- Astro static output, strict TypeScript, npm, Tailwind through Vite, native CSS, Lucide, and browser scripts for navigation and the existing interactive sections. The production build emits 17 HTML files. Four localized homepages are Arabic RTL and English, Turkish and Indonesian LTR. Each locale has Careers and Contact placeholders and an About redirect to its homepage anchor. The root redirects to `/ar/`.
- The inherited `AGENTS.md` and design documents describe Ikram colors, fonts, logo handling and rollout gates. The owner’s FOODCOM brief controls this migration. The historical documents and phase rules are still available as a record of the existing site.
- Existing mark integration used a 1,157,260-byte opaque PNG as both the header/footer logo and the linked favicon, with extensive white canvas around the artwork. The photo itself can show Ikram uniforms or signage. Careers and Contact are placeholders. There is no contact form, dedicated Projects page, loading screen, web app manifest or social sharing graphic in the audited source.

## Skills

| Available and applied | Application in this migration |
| --- | --- |
| `ui-ux-pro-max` | Checked semantic colors, narrow-width disclosure, RTL mirroring, text hierarchy and control contrast. |
| `design-taste-frontend`, `frontend-skill`, `frontend-design` | Retained the photo-led editorial composition, used a restrained distribution of emerald and stone, and reviewed alignment, legibility and hierarchy in the rendered pages. |
| `impeccable` | Applied the color and typography review playbooks to surface, text, action and selection roles and to metric stability. The optional scanner engine was unavailable locally and its cache directory was inaccessible. |
| `accessibility`, `web-design-guidelines` | Reviewed focus, link and icon names, non-color state cues, text and control contrast, RTL, and reduced motion. |
| `performance`, `core-web-vitals`, `web-quality-audit`, `best-practices` | Compared matching production builds, local browser measurements, requests and asset sizes, and checked console errors and the static document structure. |
| `seo` | Audited localized indexing and origin-dependent canonical and hreflang behavior within the current configuration. |
| `playwright` | Used the installed Chromium and project Playwright library for the route and viewport sweep, screenshots and interaction checks. |

The requested `corporate-editorial-design`, `arabic-rtl-design`, `anti-slop-auditor` and `web-performance-seo` skill names were unavailable. No project-local skill catalog was found. The available editorial, multilingual, browser, performance and SEO skills covered those review methods. The visual migration added no packages or skills.

## Brand mapping and final tokens

| Existing role and ink | FOODCOM token and value | Where it applies |
| --- | --- | --- |
| `--color-brand-primary` `#023E23` | `--color-brand-primary` `#062E2B` | Headings, primary actions, active navigation, focus on light surfaces and header shadow tint |
| `--color-brand-secondary` `#365649` | `--color-brand-secondary` `#38665D` | Supporting labels and icons, link accents, selection, hover and scrollbar thumb |
| `--color-accent-gold` `#BC8B27` | `--color-border-accent` → Soft Sage `#B5C3B3` for decorative rules. Muted Teal for tabs, links and icons. | Section headings, metric rules, service tabs, footer contact and links |
| `--color-accent-light-gold` `#E7BF5B` | `--color-accent-on-dark` → Soft Sage `#B5C3B3` | Existing hero carousel progress and non-photographic accent role |
| Footer slogan accent `#8A641A` | `--color-brand-secondary` `#38665D` | Existing second slogan line |
| `--color-background-light` `#F7F8F3` and white editorial surfaces | `--color-background-light` `#FAFAF7` | Page canvas, About, Services, Partners and internal content surfaces. Hero foreground and localized logo field use the same value. |
| `--color-background-tint` `#EEF2ED` | `--color-background-tint` `#E7E4DB` | Capabilities, Why Choose Us, footer, interaction tint and scrollbar track |
| `--color-background-dark` `#10271E` and literal photo scrim RGB | `--color-background-dark` → Deep Emerald `#062E2B` | Dark hero backgrounds and existing photographic scrim |
| `--color-border-decorative` `#CCD5CC` | 65% `--color-brand-support` `#B5C3B3`, 35% Warm Stone `#E7E4DB`, mixed in sRGB | Quiet dividers and framing |
| `--color-background-white`, `--color-header` | `#FFFFFF` | Solid header, panels and footer CTA |
| `--color-text-primary`, `--color-text-secondary` | `#14251D`, `#4C5D53` | Existing neutral body inks |
| `--color-background-footer` | Alias for `--color-background-tint` | Footer surface |

The five approved HEX values live in [tokens.css](../../src/styles/tokens.css). Emerald carries strong hierarchy and dark surfaces. Teal is dark enough for small functional accents on both approved light backgrounds. Sage carries decorative rules on light surfaces and the active progress line on dark surfaces. Photographic overlays derive from the centralized colors and keep their established placement and transitions.

## Typography and licensing

| Role | Approved | Currently served | Integration status |
| --- | --- | --- | --- |
| Arabic | 29LT Bukra Regular, Medium, SemiBold, Bold | Alexandria variable WOFF2, weights 100–900, with Segoe UI, Tahoma and sans-serif fallbacks | `--font-arabic-web` is the activation point. Use foundry-supplied, licensed WOFF2 files and the weights delivered under FOODCOM’s license. |
| English, Turkish, Indonesian and existing Latin numeric roles | Plus Jakarta Sans 400–800 | Manrope variable WOFF2, weights 200–800, with Segoe UI, system UI and sans-serif fallbacks | `--font-latin-web` is the activation point. Vendor the official normal WOFF2 with Latin and Latin Extended coverage and its OFL notice. |

The existing `@font-face` declarations still use local files and `font-display: swap`. [fonts.css](../../src/styles/fonts.css) is the place to declare the supplied faces and activate the respective token. Keep the existing hierarchy, preserve Arabic line heights and confirm Turkish `Ç Ğ İ ı Ö Ş Ü` coverage and the Latin numeral role on actual assets after activation. The 29LT web license is for self-hosted foundry files and is limited by the licensed domain and traffic tier. [29LT Bukra family](https://www.29lt.com/product/29lt-bukra/) · [29LT web license](https://www.29lt.com/info/) · [Plus Jakarta Sans project](https://github.com/tokotype/PlusJakartaSans) · [Plus Jakarta Sans OFL 1.1](https://github.com/google/fonts/blob/main/ofl/plusjakartasans/OFL.txt)

## Logo and favicon

- [Supplied PNG](../../public/images/brand/logo.png) stays intact at 1448 × 1086. Its SHA-256 is `0406bc9dfa75f9c022e5638e879a90c7879512f8bfc49b8832f81612dbb892c7`, matching the owner’s supplied copy.
- [Transparent WebP](../../public/images/brand/foodcom-lockup.webp) is a 432 × 159 raster derived by removing the white matte and excess canvas, preserving the undistorted bilingual composition and opaque artwork color before resampling. The header and footer share this 48,752-byte file with intrinsic dimensions. Arabic logo alternatives say `فودكوم`. English, Turkish and Indonesian use `FOODCOM`. The existing hero overlay receives a compact Off White logo surface and its localized glow was reduced. Solid headers and the stone footer use the transparency directly.
- [Favicon](../../public/images/favicon.ico) contains the supplied emblem sampled at 16, 32 and 48 px on Off White. It replaces the inherited ICO and is linked explicitly from every document, including redirects. There are no additional app or social icons in the source to migrate.

## Screenshot archive

Each pair covers a **390 × 844 mobile viewport** or a **1440 × 900 desktop viewport**. Full-page files extend beyond the initial viewport. About captures show the redirected homepage because the existing route takes visitors to its About anchor. Both capture folders also contain 40 viewport screenshots per phase showing each of the five carousel slides across desktop, mobile and the four locales.

| Page | Arabic | English | Turkish | Indonesian |
| --- | --- | --- | --- | --- |
| Home, desktop | [Before](before/ar-home-1440.jpg) · [After](after/ar-home-1440.jpg) | [Before](before/en-home-1440.jpg) · [After](after/en-home-1440.jpg) | [Before](before/tr-home-1440.jpg) · [After](after/tr-home-1440.jpg) | [Before](before/id-home-1440.jpg) · [After](after/id-home-1440.jpg) |
| Home, mobile | [Before](before/ar-home-390.jpg) · [After](after/ar-home-390.jpg) | [Before](before/en-home-390.jpg) · [After](after/en-home-390.jpg) | [Before](before/tr-home-390.jpg) · [After](after/tr-home-390.jpg) | [Before](before/id-home-390.jpg) · [After](after/id-home-390.jpg) |
| About redirect, desktop | [Before](before/ar-about-1440.jpg) · [After](after/ar-about-1440.jpg) | [Before](before/en-about-1440.jpg) · [After](after/en-about-1440.jpg) | [Before](before/tr-about-1440.jpg) · [After](after/tr-about-1440.jpg) | [Before](before/id-about-1440.jpg) · [After](after/id-about-1440.jpg) |
| About redirect, mobile | [Before](before/ar-about-390.jpg) · [After](after/ar-about-390.jpg) | [Before](before/en-about-390.jpg) · [After](after/en-about-390.jpg) | [Before](before/tr-about-390.jpg) · [After](after/tr-about-390.jpg) | [Before](before/id-about-390.jpg) · [After](after/id-about-390.jpg) |
| Careers, desktop | [Before](before/ar-careers-1440.jpg) · [After](after/ar-careers-1440.jpg) | [Before](before/en-careers-1440.jpg) · [After](after/en-careers-1440.jpg) | [Before](before/tr-careers-1440.jpg) · [After](after/tr-careers-1440.jpg) | [Before](before/id-careers-1440.jpg) · [After](after/id-careers-1440.jpg) |
| Careers, mobile | [Before](before/ar-careers-390.jpg) · [After](after/ar-careers-390.jpg) | [Before](before/en-careers-390.jpg) · [After](after/en-careers-390.jpg) | [Before](before/tr-careers-390.jpg) · [After](after/tr-careers-390.jpg) | [Before](before/id-careers-390.jpg) · [After](after/id-careers-390.jpg) |
| Contact, desktop | [Before](before/ar-contact-1440.jpg) · [After](after/ar-contact-1440.jpg) | [Before](before/en-contact-1440.jpg) · [After](after/en-contact-1440.jpg) | [Before](before/tr-contact-1440.jpg) · [After](after/tr-contact-1440.jpg) | [Before](before/id-contact-1440.jpg) · [After](after/id-contact-1440.jpg) |
| Contact, mobile | [Before](before/ar-contact-390.jpg) · [After](after/ar-contact-390.jpg) | [Before](before/en-contact-390.jpg) · [After](after/en-contact-390.jpg) | [Before](before/tr-contact-390.jpg) · [After](after/tr-contact-390.jpg) | [Before](before/id-contact-390.jpg) · [After](after/id-contact-390.jpg) |

## Verification and results

Browser checks cover 360, 390, 430, 768, 1024, 1280, 1440 and 1920 px. The 16 locale and route combinations produce 128 checks before and 128 after. See [before metrics](before/results.json) and [after metrics](after/results.json). The [capture script](capture.cjs) runs against built HTML and uses an isolated loopback server. Set `FOODCOM_CHROMIUM` to point it at a compatible local browser when the installed Playwright browser revision differs.

| Check | Result |
| --- | --- |
| Desktop and mobile layouts | All 128 final cases returned HTTP 200, loaded the header logo and had zero document overflow or duplicate IDs. Compared heading widths and heights matched the baseline. The cropped logo reduced footer height in the sampled layouts while the footer’s start position stayed the same. |
| Four locales | Arabic rendered RTL with the mark on the right. English, Turkish and Indonesian rendered LTR with the mark on the left. Representative screenshots showed readable Arabic shaping and diacritics, Turkish characters and the existing Indonesian line wraps. |
| Accessibility and controls | The 32 homepage cases each verified the skip link’s keyboard focus, language disclosure, four language options, Escape dismissal, reduced-motion carousel behavior, manual slide advance, and the scroll-triggered solid header. The 16 cases below the desktop navigation breakpoint also verified keyboard opening and dismissal of the mobile menu. |
| Desktop and mobile journeys | Eight journeys per phase exercised carousel autoplay, pause, directional keyboard navigation, Services tab selection, the Careers link and an equivalent-language switch on Careers. Both builds served their explicit favicon with HTTP 200. [Before journeys](before/navigation.json) · [After journeys](after/navigation.json) |
| Build and type checks | `npm run build`, `npm run check`, and `npm run typecheck` passed before and after. The final Astro check reported zero errors, warnings and hints. The Playwright test listing found zero configured tests. The project defines no lint script. The standalone comparison harness supplied the browser coverage. |
| Browser and asset diagnostics | No external HTTP requests were recorded in the sweep. Chromium canceled some mobile image requests during desktop full-page capture in both builds. The same media bytes remained present and the representative screenshots loaded their expected variants. Two baseline About redirect cases logged a generic 404; the final sweep logged no HTTP or JavaScript errors. |
| Local performance | The logo file served to pages fell from 1,157,260 to 48,752 bytes, approximately 96% smaller. The separate favicon is 6,613 bytes. The two gzip-compressed generated CSS files increased from 10,861 to 11,034 bytes combined. All six compiled inline homepage modules matched byte for byte. The highest initial local layout-shift sample was 0.068 in both sweeps. |
| Testing limits | Chromium on Windows and local loopback only. Lighthouse, screen-reader testing, other browser engines, physical devices, field Core Web Vitals and exhaustive photographic contrast verification were untested. The optional `design-taste-frontend` checker timed out opening its DevTools session. The screenshot review and direct Playwright checks ran independently. |

| Foreground and background | WCAG contrast ratio |
| --- | ---: |
| Deep Emerald on Off White | 14.01:1 |
| Deep Emerald on pure white | 14.65:1 |
| Muted Teal on Off White | 6.22:1 |
| Muted Teal on Warm Stone | 5.12:1 |
| Secondary neutral text on Warm Stone | 5.51:1 |
| White selection text on Muted Teal | 6.51:1 |
| Soft Sage on Deep Emerald | 7.97:1 |
| Soft Sage on Muted Teal | 3.54:1 |
| Soft Sage on Off White | 1.76:1, decorative rules only |

## Remaining Ikram references and release work

| Area | Owner review required |
| --- | --- |
| Names, labels, claims and translations | All locale `common.json` and `hero.json` dictionaries carry Ikram names, section copy, navigation labels, page titles, copyright or operational claims. Verify and replace all company descriptions, addresses, statistics, certification claims, and language variants using approved FOODCOM material. |
| Quantities and partners | `src/content/operational-metrics.json` and `src/content/partners.json` plus the translations and existing partner imagery require owner verification. |
| Contact and Careers | `src/config/company.ts` contains the inherited public email and address values. Careers and Contact are placeholders. Complete them with approved destinations, content and privacy details. No submission was made. |
| Photography | Original hero photos include Ikram marks on uniforms or signage. Existing service, operational, partner and footer images were preserved. Replace or approve those assets manually. |
| Technical names | `WhyIkram.astro`, `public/images/why-ikram/`, existing localized anchors or keys, package name `ikram-catering-website`, and Wrangler Worker name `ikram-website` are inherited. Existing anchors have incoming link implications. |
| Publication and search | Production origin comes from `SITE_URL`. There was no configured origin for this audit, and canonical and hreflang tags are conditional on it. Homepage and placeholders carry inherited `noindex` status. Set the approved FOODCOM origin and verify canonical URLs, reciprocal alternates, metadata, indexing and sitemap when the content is ready. The audited source has no Open Graph images, structured data or analytics configuration to migrate. |
| Hosting, Git and environments | Preserve the original Cloudflare Worker and Ikram origin. The standalone duplicate currently has no Git remote. Establish separate FOODCOM repository and Cloudflare targets before any authorized release. Review dashboard-only settings and secrets with the owner. |
| Historical instructions | The README and prior architecture, color, design-system, art-direction and phase records still describe Ikram. Update project-facing ownership and publication guidance in a later documentation pass. |

## Modified files and scope verification

| Group | Files |
| --- | --- |
| Shared styles | `src/styles/tokens.css`, `src/styles/fonts.css`, `src/styles/global.css`, `src/styles/header.css`, `src/styles/hero.css` |
| Logo and layout | `src/config/company.ts`, `src/layouts/BaseLayout.astro`, `src/components/layout/Header.astro`, `src/components/layout/Footer.astro`, `public/images/brand/foodcom-lockup.webp`, `public/images/favicon.ico` |
| Component styling | `src/components/sections/About.astro`, `src/components/sections/OperationalCapabilities.astro`, `src/components/sections/Partners.astro`, `src/components/sections/Services.astro`, `src/components/sections/TemporaryPage.astro`, `src/components/ui/SectionHeading.astro` |
| Review artifacts | This report, [capture.cjs](capture.cjs), [prepare-logo.cjs](prepare-logo.cjs), and the `before/` and `after/` evidence folders, outside the public and build-output directories. |

The file hashes establish that locale dictionaries, route files, scripts, operational imagery, partner logos, font binaries, dependency manifests and hosting files were preserved. The only edited public asset was the favicon, and the transparent logo was added alongside its original. Changes were confined to the FOODCOM duplicate and the local verification artifacts. No deployment or push took place.
