# FOODCOM content and company migration

The website now uses شركة فودكوم للإعاشة / Foodcom Catering, the FOODCOM / فودكوم brand, `info@foodcom.sa`, and `https://foodcom.sa`. Both the npm package and Cloudflare Worker are named `foodcom-catering`. The supplied domain is used in generated metadata. This migration did not deploy a Worker, connect a domain, send email, or modify the original project.

## What changed

| Area | Result |
| --- | --- |
| Homepage and hero | Five rewritten slides cover the company, meal planning, pilgrim service, coordination and food safety. The existing slide media, controls and timing remain in use. |
| About | The existing three paragraphs cover the company’s service approach, mission, vision and values. The image alternatives describe the photographs themselves. |
| Services and service priorities | The four existing service categories describe what organizations can discuss with Foodcom. The copy emphasizes defined requirements, dietary needs, safe handling and peak-period planning. |
| Operations | Six planning topics occupy the existing section and grid. The inherited kitchen, meal, pilgrim, staffing, area and availability figures were removed from the dataset. The numeric presentation remains available for verified future entries. |
| Projects and partners | The section explains that the photos illustrate catering settings and that Foodcom profiles will follow approval. The partner list is empty, so the site shows no client names or logos in that section. The existing assets and partner carousel implementation are preserved. |
| Careers, contact and footer | Careers explains where confirmed vacancies will appear. Contact invites a catering brief by email. Footer copy, copyright and email links use the approved company identity. The inherited address was removed. |
| Localization | Arabic, English, Turkish and Indonesian have complete dictionaries and the same five slides. Arabic retains RTL, and the other locales retain LTR. The English company name appears as a proper name in the Turkish and Indonesian copy. |

## Publication and project isolation

- Astro uses `https://foodcom.sa` as the site origin. Standalone locale pages have self-canonicals, localized titles and descriptions, Open Graph metadata, reciprocal hreflang and Arabic `x-default`. The four homepages emit one consistent organization ID in JSON-LD using the approved identity and email. About and root redirects canonicalize to the corresponding homepage. Open Graph uses the existing FOODCOM PNG. [Localized metadata guidance](https://developers.google.com/search/docs/specialty/international/localized-versions) · [Open Graph protocol](https://ogp.me/)
- The default build remains non-indexable and emits no sitemap. The `FOODCOM_INDEXABLE=true` build setting generates a sitemap for the four homepages and four Contact pages. Careers and redirect pages remain non-indexable. The verified local `dist/` was restored to the default review build after testing the indexing switch.
- Wrangler serves `./dist` under the new Worker name. The config contains no bound domain, route, account ID, service binding or form integration. The workspace is a standalone duplicate with no Git root or remote. The original sibling repository was read for isolation checks only. [Cloudflare Static Assets configuration](https://developers.cloudflare.com/workers/static-assets/binding/)

## Pending information and intentionally retained references

- Confirm FOODCOM operating locations, physical address, telephone, service scope, production capacity, kitchen count, meal and pilgrim totals, staffing, years of experience, and any certifications before making numerical or credential claims.
- Obtain approval for FOODCOM project profiles, clients, partners, job openings, and recruitment instructions before publication. No names, credentials or capacity figures were inferred from the inherited site.
- Review image rights and visible Ikram branding in the photos before launch. Images and logos remain byte-for-byte intact. The URL directory `public/images/why-ikram/` remains in use to preserve the existing image assets. Inherited artwork under `public/images/partners/` remains on disk and is not rendered as a FOODCOM partnership.
- The old **About** and **Ikram in numbers** fragment identifiers were superseded by FOODCOM About and operational planning anchors. Page URLs, including each locale’s `/about/` redirect, are preserved. Previously saved links with those specific legacy hashes need the new fragments.
- Ikram references in the dated architecture, design, photo and project records and in `docs/foodcom-review/` preserve the original implementation and visual migration evidence. The current README and agent instructions point to FOODCOM configuration and publication guidance.
- Final translation and company approval, permission to use the inherited images, and authorized hosting and domain setup remain release work.

## Modified files

| Group | Files |
| --- | --- |
| Localization and facts | `src/content/{ar,en,tr,id}/common.json`, `src/content/{ar,en,tr,id}/hero.json`, `src/content/operational-metrics.json`, `src/content/partners.json`, `src/config/company.ts` |
| Navigation and content presentation | `src/config/navigation.ts`, `src/components/layout/Footer.astro`, `src/components/sections/OperationalCapabilities.astro`, `Partners.astro`, `Services.astro`, `TemporaryPage.astro`, `WhyChooseUs.astro` (renamed from `WhyIkram.astro`), `src/pages/[locale]/index.astro`, `src/pages/[locale]/[section].astro` |
| SEO, build and hosting | `src/layouts/BaseLayout.astro`, `src/config/publication.ts`, `src/pages/[sitemap].xml.ts`, `astro.config.mjs`, `package.json`, `package-lock.json`, `wrangler.jsonc` |
| Current documentation and archival notes | `AGENTS.md`, `README.md`, `docs/ARCHITECTURE.md`, `ART_DIRECTION.md`, `BRAND_GUIDELINES.md`, `DESIGN_RULES.md`, `DESIGN_SYSTEM.md`, `IMAGE_GUIDE.md`, `PROJECT_PLAN.md`, `REFERENCE_ANALYSIS.md`, and this report |

## Validation

| Check | Result |
| --- | --- |
| Build and types | `npm run check` reported zero errors, warnings and hints. `npm run typecheck` and both `npm run build` configurations passed. The review build contains 17 HTML pages and no sitemap. The indexing-enabled build emitted the expected eight sitemap URLs. |
| Generated content and SEO | Verified complete locale keys and hero slides, official email links, per-page titles and descriptions, Foodcom-only canonicals, reciprocal hreflang, Open Graph URLs, organization JSON-LD, and the expected indexing rules. Scanned built HTML for inherited emails, certifications, partnership names and figures. |
| Responsive browser checks | Passed 96 Chromium checks covering 12 standalone pages at 360, 390, 430, 768, 1024, 1280, 1440 and 1920 px. The checks found no document overflow, broken same-page fragments, duplicate IDs, missing image alternatives, or page and HTTP errors. All four locales had the expected direction and logo placement. |
| Interactions and redirects | Passed eight mobile and desktop journeys covering reduced-motion carousel controls, Services tab selection, the floating header, keyboard focus and mobile menu dismissal where applicable, and equivalent-language navigation on Careers. Root and all four About redirects passed. Visually reviewed the four locales in Chromium. |
| Preservation | Hash comparison confirmed that public assets, shared styles and the existing interaction scripts are byte-for-byte unchanged. |
| Test coverage limits | The configured Playwright runner discovered zero persistent specs. The browser checks used the existing Playwright library with local Chromium. Cross-browser, physical-device, screen-reader and field performance checks were outside this run. |

The review applied the available SEO, accessibility, Playwright, web quality audit and UI/UX Pro Max guidance. Local skill discovery found no dedicated corporate copywriting or translation skill. The copy was written and reviewed across the four dictionaries, with company and native-language publication approval still pending.
