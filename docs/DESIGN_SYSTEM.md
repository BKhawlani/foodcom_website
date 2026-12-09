# Design system

**Current tokens.** Use [`src/styles/tokens.css`](../src/styles/tokens.css) and the [FOODCOM visual identity report](foodcom-review/REPORT.md). The palette and approved font direction below document the original project.

**Approved visual direction.** Premium Corporate Editorial. Phase 03 implements the white header and navigation. The remaining page composition and type scale are guidance for later visual review.

## Color and component roles

Use the [option A palette](BRAND_GUIDELINES.md#proposed-palettes). Primary green carries links, important labels and the primary action. Secondary green supports quieter accents and control boundaries. Primary and secondary text sit on the light canvas. Use light type in dark bands. Apply decorative borders only between groups. Use square media, no elevation on content surfaces and approximately 0–4 px radius on controls. Keep one primary button, one outlined or text secondary action, and recognizable text links. Use a functional Lucide SVG sparingly.

## Typography

**Approved families** are Alexandria for Arabic and Manrope for English, Turkish and Indonesian. The Phase 02 alternatives below are historical. Self-hosting status is recorded under [Phase 03 implementation](#phase-03-implementation).

The pairings map Arabic to the first family and English, Turkish and Indonesian to the second. The Latin families publish `latin` and `latin-ext` coverage. Verify the approved WOFF2 output with **Ç Ğ İ I ı Ö Ş Ü ç ğ i ö ş ü**, Indonesian names and punctuation, and the full Arabic slogan including tashkeel, before shipping. Metadata and specimen review establish candidates. Browser rendering and bundle weight remain approval-stage checks.

| Pair | Letterforms, use and trade-off | Available weights and delivery |
| --- | --- | --- |
| **Alexandria + Manrope** (A, recommended) | Arabic has strong geometric patterning and gives the slogan presence. Manrope has compatible proportions and a clean Latin hierarchy. Wide Arabic forms and the Latin family’s geometric tone call for a mobile proof. Use Arabic 650–700 display, 400–450 text. | Alexandria variable 100–900, Arabic and Latin subsets. Manrope variable 200–800, Latin and Latin Extended. One variable upright per active script where appropriate. [Alexandria](https://github.com/google/fonts/blob/main/ofl/alexandria/METADATA.pb) · [Manrope](https://github.com/google/fonts/blob/main/ofl/manrope/METADATA.pb) |
| **IBM Plex Sans Arabic + IBM Plex Sans** (B) | Matched corporate system with open text shapes and confident but restrained display. Good for navigation and dense service explanations. Some headings may need extra size to create the same contrast as Alexandria. | Arabic 100–700 in seven discrete upright weights in the reviewed distribution. Latin variable 100–700 with width 75–100. Start with Arabic 400 and 700. Verify whether a third weight earns its transfer. [IBM Plex Sans Arabic](https://github.com/google/fonts/blob/main/ofl/ibmplexsansarabic/METADATA.pb) · [IBM Plex Sans](https://github.com/google/fonts/blob/main/ofl/ibmplexsans/METADATA.pb) |
| **Noto Sans Arabic + Source Sans 3** (C) | Broad Arabic repertoire and calm, legible Arabic text. The humanist Latin face suits explanations and metadata. Photography carries more of the personality. Give the taller Arabic line box room. | Noto variable 100–900 with width 62.5–100. Source Sans 3 variable 200–900. Start with natural widths and one upright web build per script. [Noto Sans Arabic](https://github.com/google/fonts/blob/main/ofl/notosansarabic/METADATA.pb) · [Source Sans 3](https://github.com/google/fonts/blob/main/ofl/sourcesans3/METADATA.pb) |

All six reviewed families publish under the SIL Open Font License. After approval, self-host pinned, licensed WOFF2 builds and retain the relevant copyright and license files. Observe Reserved Font Name terms if creating derivatives. Load only necessary script ranges and weights. Verify Arabic marks and Latin Extended survive subsetting. Use `font-display: swap`, a readable system fallback and measured metric overrides when useful. Preload at most the verified critical font for the route and keep the photo request competitive. Phase 02 includes font research only. [SIL Open Font License FAQ](https://openfontlicense.org/ofl-faq/)

### Responsive scale

Values use CSS px at default settings for review. Implement with rem and measured fluid interpolation so user zoom remains effective. Line heights are unitless targets for the recommended pair.

| Style | Mobile | Tablet | Desktop | Arabic / Latin line height | Weight |
| --- | ---: | ---: | ---: | --- | ---: |
| Hero display | 36–44 | 48–60 | 64–80 | 1.55 / 1.10 | 700 |
| Page heading | 32–36 | 40–48 | 48–60 | 1.32 / 1.14 | 650–700 |
| Section heading | 26–33 | 31–37 | 34–48 | 1.55 / 1.17–1.2 | 500 |
| Subheading | 20–22 | 22–24 | 24–28 | 1.45 / 1.26 | 600–650 |
| Body | 16–17 | 17–18 | 18 | 1.75 / 1.60 | 400–450 |
| Navigation | 15–16 | 16 | 16–17 | 1.5 / 1.35 | 600 |
| Caption and source | 14 | 14 | 14–15 | 1.6 / 1.45 | 400–500 |
| Statistics | 22–32 | 32–38 | 38–57.6 | 1.23 / 1.23 | 500 |

Use a unitless line-height of `1.55` for the Arabic carousel headlines set in Alexandria at weight 700. Start with `1.55` for future multiline Arabic headings in Alexandria, then verify the actual wrapped text on desktop, tablet and mobile. Check the space between dots and descenders on one line and ascenders and diacritics on the next. A `1.45` line-height still allowed the dots beneath **في** to touch the alif in **الرحمن** on the next line in the hero.

Prefer a 60–70 character Latin body measure and a visually similar Arabic block of about 35–50 characters, tuned optically. Set Arabic letter spacing to normal and allow enough room for marks. Keep natural source punctuation and numeral direction, and isolate mixed-script content with language and direction metadata. Use tabular numerals for aligned statistics after confirming the selected font’s support. Keep source and period next to each number.

## Global Section Heading System

- Use `src/components/ui/SectionHeading.astro` for homepage section introductions. Pass the localized eyebrow and title from the locale dictionaries and give the semantic `h2` the ID referenced by the section’s `aria-labelledby`.
- Set the eyebrow in the active script’s approved family at 15 px and weight 650. Use secondary green `#365649` for the eyebrow and primary green `#023E23` for the title. Both heading variants use the shared `--font-weight-medium` token for the title and retain the approved responsive scales and Arabic leading.
- Use the 24–36 px `--editorial-rule` token for the 2 px gold rule. Place it at inline start, on the right in RTL and left in LTR. Cap the gap next to the rule and beneath the eyebrow at 12 px.
- Below 48 rem, hide the eyebrow and its rule so the main heading starts the section introduction.
- Use the shared heading gap below the entire heading group. Leave the eyebrow free of extra section padding or margins.

## Global Scrollbar System

- Style the native vertical page scrollbar for fine-pointer, hover-capable devices in standard contrast mode. Where WebKit scrollbar selectors are supported, use a flat 3 px bar flush with the viewport edge, with square corners and no borders, shadows, gradients, or decorative spacing. Use `#EEF2ED` for the track, `#365649` for the thumb, and `#023E23` for the thumb on hover. Firefox and other standards-only engines use the platform’s thin width, branded colors, and native thumb shape and hover behavior. [Chrome scrollbar styling guidance](https://developer.chrome.com/docs/css-ui/scrollbar-styling)
- Let touch-capable devices, forced-colors mode, and explicit contrast preferences use the system scrollbar. Keep wheel, trackpad, and touch scrolling native.
- Use native smooth fragment navigation where reduced motion is inactive. Keep skip-to-content immediate. Base the root scroll inset on the existing header height and use the compact inset while the header floats. Preserve the header’s scroll-direction behavior.

## Grid and rhythm

### Homepage section backgrounds

Apply the background to the full-width section and keep content on the existing editorial grid. Section edges meet directly. Let the change in surface color mark the transition.

| Surface token | Color | Homepage sections |
| --- | --- | --- |
| `--color-background-white` | `#FFFFFF` | About Ikram, Our Services, Success Partners |
| `--color-background-light` | `#F7F8F3` | Operational Capabilities, Projects (planned) |
| `--color-background-tint` | `#EEF2ED` | Why Choose Us |
| `--color-background-footer` | `#EEF2ED` | Corporate Footer |

The light surfaces stay close in tone. The footer uses the shared tinted background.

Homepage content and the footer share one centered container. Each side gutter is at least 18 px or 4.5% of the available width, whichever is larger. The container caps at 109 rem (1744 px), close to the original 1920 px desktop grid. Section surfaces remain full width. The hero, header and disclosures keep their own sizing.

### Global Section Spacing System

The shared values live in `src/styles/tokens.css`. Pixel equivalents assume a 16 px root font size.

| Token | Fluid range |
| --- | ---: |
| `--section-padding-start`, `--section-padding-end` | 26–48 px |
| `--section-heading-gap` | 18–32 px |
| `--section-content-gap` | 14–24 px |
| `--editorial-grid-gap` | 12–24 px |
| `--editorial-detail-gap` | 10–16 px |
| `--editorial-heading`, `--editorial-heading-large` | 26–44 px / 28–48 px |
| `--editorial-secondary-heading`, `--editorial-feature-heading` | 18–28 px / 22–40 px |
| `--editorial-page-heading` | 30–56 px |
| `--editorial-body` | 16–18 px |
| `--editorial-footer-heading`, `--editorial-footer-body` | 18–22 px / 15–15.5 px |
| `--editorial-stat` | 22–57.6 px |
| `--editorial-rule`, `--editorial-radius` | 24–36 px / 16–24 px |

Use intrinsic media sizing for the gallery, service photographs and partner artwork. Keep layout changes at content-driven breakpoints, with the mobile eyebrow and footer image cutoffs at 48 rem. Allow the temporary Careers and Contact pages to grow with their localized copy.

- Apply logical block padding to each section and keep adjacent surfaces flush. Review the padding on both sides of each boundary as one spacing budget. Use the heading gap once between the introduction and the first content block. Use the internal gap for stacked peer groups, such as the Services presentation and selector.
- New sections start with these tokens and the established editorial container. Keep approved typographic spacing, gallery gutters, metrics spacing, and interactive dimensions when the composition depends on them. Document any section-level override against the shared token it scales.
- Use the compact approved seams from Services to Why Choose Us and from Why Choose Us to Partners. The first feature row uses half the internal gap before its content, and the last row ends at its content edge.
- Keep spacing in normal flow. Avoid adjacent section margins, repeated heading gaps, decorative boundary rules, and viewport-height filler.

### Responsive visual QA

- The shared container closes the gap between About’s former 1440 px cap and the other sections, which reached about 2325 px at a 2560 px viewport. At 1920 px, the shared grid stays near 1744 px. The Arabic 320 px statistics section shrank from about 1038 px to 676 px after moving to two columns.
- Compare desktop, tablet and mobile screenshots in `design/reviews/fluid-responsive/`. Verify all four locales at 320, 375, 390, 430, 768, 1024, 1280, 1440, 1920 and 2560 px. Keep image frames intrinsic and test the reflow across each breakpoint.

**Protected hero observation.** At 667 × 375, the first slide's arrow buttons extend below the initial viewport. At 844 × 390, they sit just below it. The 44 px controls remain reachable after scrolling. Any change to that short-landscape composition requires separate visual approval.

- Rhythm uses 4, 8, 12, 16, 24, 32, 48, 64, 80, 96 and 128 px spacing steps. Compact proof bands may use 40–64 px block padding. Content sets section height.
- Constrain text to the grid, use full bleed for the hero and an occasional operational image, and return to the same outer grid throughout. Reserve media dimensions. Asymmetrical text/photo compositions use 5/7 or 4/8 columns, then stack at content-driven tablet or mobile widths. Use one image-led band, one text-led section and one compact proof band where the content supports them.
- Use 16:9 or 2:1 hero desktop, near-square tablet and 4:5 mobile, 4:3 editorial images, 3:2 case-study photographs and 1:1 only when a detail needs it. For photography use approved art-directed crops, with no reflection of the source.
- Mirror logical placement and align text inline-start. Keep DOM order consistent with reading and keyboard order. Mirror directional navigation affordances as appropriate. Leave the globe, logo and downward control unchanged in orientation. Test 320, 390, 768/820, 1024 and 1440 px, plus 200% text and 400% browser zoom reflow.

## Header and navigation

**Desktop Arabic, reading order from far right to far left:** official logo → generous open grid space → **عن إكرام** → **التوظيف** → **تواصل معنا** → globe at the far left. LTR mirrors physical placement while retaining destination order. Group the links toward the inline-end side. Use 24–36 px between links and 32–48 px between link group and globe where space allows. Reserve a flexible empty band of at least 48 px at the desktop threshold when the approved strings fit. Collapse earlier if translation or zoom requires it.

- **Solid white.** Deep green text and icons on `#FFFFFF`. The rail is 112 CSS px from 64 rem and 80 CSS px below. It stays white and keeps its height as it sticks to the viewport top. A 12 CSS px offset beyond the rail height reserves room for focused or linked content.
- **Logo.** The full supplied canvas renders at 120 × 90 CSS px on desktop and 88 × 66 CSS px on compact widths. The visible artwork is smaller because the source includes transparent padding.
- **Mobile.** Keep the logo at inline-start with independent globe and menu controls at inline-end. Use a simple vertical disclosure on a light surface below the rail. Keep links reachable by Tab and touch. Open by activation, close on Escape or destination selection, and return focus to the trigger on Escape. Use real links for destinations and provide readable labels without relying on hover.
- **Language control.** Use the existing Lucide library’s professional SVG globe with a localized accessible name, expanded state and a 44 × 44 px hit area. List **العربية**, **English**, **Türkçe**, **Bahasa Indonesia** as real links with proper `lang`, `dir`, and current-page indication. Align the panel inward from the viewport edge. Use the equivalent route when available. Use an underline on hover, a separate visible focus indicator and an active state with a non-color cue.

## Motion

| Interaction | Proposed timing and behavior |
| --- | --- |
| Link and button color or underline | 120–160 ms, ease-out `cubic-bezier(.2,.7,.3,1)`. No layout shift or position change. |
| Primary header navigation | A 4 px deep green underline spans the label and reveals from inline-start in 350 ms with `cubic-bezier(.2,.7,.3,1)`. It retracts on pointer exit. The current route retains its underline, and keyboard focus also shows an outline. Touch retains the route indicator, and reduced motion makes state changes immediate. |
| Language and mobile disclosure | 160–220 ms opening, 120–160 ms closing, same ease-out. Update semantic state on activation, never after the animation. |
| Optional solid header surface change | 160–200 ms for opacity or color at a stable height. Avoid scroll-linked transforms. |
| Optional hero entrance | One light emphasis of 280–360 ms, with at most a small translation. Keep the H1 visible and the LCP image unchanged. |
| Section and page navigation | Sections are fully visible on arrival by default. No blanket reveals. Native route navigation and scrolling. An in-page anchor may scroll smoothly only when motion preferences allow. |

Use native CSS and minimal behavior code only for necessary state or focus management. Respect `prefers-reduced-motion` with immediate state changes, unchanged focus behavior and no smooth scrolling or entrance. No motion libraries are planned.

## Accessibility and performance acceptance

- Target WCAG 2.2 AA. Verify at least **4.5:1** normal text, **3:1** large text and **3:1** for necessary non-text control details. Check hover, active and overlay states at each crop. Use a visible 2 px focus ring with a 2–3 px offset and enough contrast on both surfaces. Keep active targets unobscured, including beneath any sticky rail. [WCAG 2.2](https://www.w3.org/TR/WCAG22/)
- Design controls around a 44 × 44 CSS px target and practical spacing. WCAG AA’s 24 × 24 CSS px minimum has documented exceptions. Provide a skip link, meaningful landmarks, useful alt text, titled destinations, labeled controls and current-page states. Test RTL and LTR Tab order, Escape, focus return, zoom, landscape, high contrast, NVDA or VoiceOver and reduced motion.
- Plan a single responsive above-fold image request. Give it intrinsic dimensions and priority when it is the LCP image, and lazy-load below-fold photos. Aim for ≤320 KB mobile and ≤480 KB wide hero variants, ≤100 KB critical fonts and ≤1.5 MB initial transfer including the official logo. The logo alone is about 700 KiB. Cache the original and account for it in cold loads. Review a separately supplied, approved compact variant if this budget cannot hold. [Image guide](IMAGE_GUIDE.md)
- At release, target field p75 **LCP ≤2.5 s**, **INP ≤200 ms** and **CLS ≤0.1** for mobile and desktop. Compare three cold mobile lab runs with consistent conditions, report median and range, and trace the LCP element, font swaps and menu responsiveness. Use CrUX or first-party field data after release when available. These are design targets, with measurement pending real pages and assets. [Core Web Vitals thresholds](https://web.dev/articles/defining-core-web-vitals-thresholds)

## Phase 03 implementation

- The rail has a 1312 CSS px content maximum, 48–64 px desktop gutters and 18–32 px compact gutters. Desktop links have 24–36 px gaps and sit 28 px from the globe target. Compact controls have an 8 px gap and independent 44 × 44 px targets. The compact navigation panel extends across the viewport with links inset to the rail gutters. Panels have a 160 ms entry under normal motion preferences.
- Self-hosted upright variable fonts use `font-display: swap`. Arabic uses Alexandria (100–900), and English, Turkish and Indonesian use Manrope (200–800). Both WOFF2 files were compressed from the supplied variable TrueType fonts without subsetting. The supplied originals and SIL Open Font License 1.1 notices are preserved. [Alexandria license](../public/fonts/Alexandria/OFL.txt) · [Manrope license](../public/fonts/Alexandria,Manrope/Manrope/OFL.txt)
- Each locale initially requests only its own font. Opening the language selector can load the other family for native language labels. Alexandria is 130,060 bytes, above the 100 KB initial font target, and Manrope is 59,148 bytes. The header uses weight 600 for navigation and 500/700 for the language list. The font tables and Chromium rendering were checked for the Turkish character set, including dotted and dotless I.

## Phase 06 Operational Capabilities

- Use the shared editorial width and 45% / 50% split introduction on tablet and desktop. Place the six metrics in three equal columns from 64 rem, two from 20 rem, and one below that. Keep the light background, deep-green tabular numerals, secondary text, 1 px divider and short gold rule.
- Keep values and affixes in `src/content/operational-metrics.json` and translate the labels, Hajj season and area unit through the locale dictionaries. The meal figure describes meals per day. Kitchen area is expressed in square meters, with a static superscript after `م` or `m` and a localized spoken unit. Metric numerals use the shared `--font-weight-medium` token and the plus sign uses 78% of the numeral size.
- Count up visible numerical values together once over 1,800 ms using cubic ease-out. Keep `24/7` static. Reserve final-width space and isolate numeral direction from the surrounding language. Assistive technology, reduced-motion users, and browsers with scripting disabled receive the final values without animation.

## Why Choose Us

- Use the 91% wide desktop container and shared compact gutters. The approved green-tinted neutral separates the section from the white Services section. Four editorial rows use thin separators, inline-start photography and headings, and a stable description column. Below 48 rem, the description sits beneath the image and heading.
- At 64 rem and above, fine-pointer hover and keyboard focus expand the photo within its column. At wide desktop sizes the frame moves from 180 × 180 px to 360 × 180 px. Reserve the height of the heading at its narrowest width. Use the shared easing over 450 ms and switch instantly with reduced motion. Compact layouts keep the photos static, and all text is available without scripting.
- Set HACCP and ISO 22000 inline in the quality paragraph, using semibold Manrope. Keep each certification name together and isolate it in LTR direction in every locale. Use the same 20 px photo radius as the adjacent editorial photography.
- At the Services boundary, use 65% of the shared exit padding for Services and 75% of the shared entry padding for Why Choose Us. Use the shared heading gap before the rows. The Services selector uses the active gold underline.
- At the Partners boundary, end the final feature row without a lower rule or extra row padding. Use 40% of the shared exit padding for Why Choose Us and 70% of the shared entry padding for Partners. The background change marks the section boundary.

## Success Partners

- Use the white canvas, the shared 91% desktop container, and the 45% / 50% split introduction from 48 rem, with the heading at inline start. Stack the introduction below that width and keep the marks in one row.
- Give the contained artwork up to 176 × 96 CSS px and distribute the logo cells evenly when they fit. Use intrinsic proportions, no link treatment, and a fixed responsive image height.
- Run the marquee at 22 CSS px per second at every viewport width. Pause for hover, focus, mouse dragging, touch interaction, and offscreen strips. Keep the localized pause and resume button in the keyboard tab order and reveal it within the shared section padding on keyboard focus. Visual repeats are hidden from assistive technology. With reduced motion or scripting disabled, use the original semantic list with native scrolling when it overflows.

## Corporate Editorial Footer

- Use the full-width `#EEF2ED` surface with `#023E23` headings and focus outlines, `#4C5D53` body text, `#BC8B27` decorative accents, and `#CCD5CC` separators. Use `#023E23` for the first slogan phrase and `#8A641A` for the second, which gives gold text 4.74:1 contrast on this surface.
- Align the original transparent logo at inline start in the information area. Use a 62% information column and 38% photo column on the shared editorial grid, with a fluid gap. Mirror the columns in RTL. Adjust the split for landscape tablets and stack the photo beneath the information between 48 and 56 rem.
- From 48 rem, show Mina’s tent rows and pedestrian route in a 24 px rounded photo frame. Where the photo sits beside the information, match its height to the information column. Use a shallower frame on stacked tablets. Lazy-load the WebP and place the white editorial CTA at the photo’s bottom inline end, with an 18 px radius. Its arrow mirrors in RTL and moves on hover for users who allow motion. Below 48 rem, omit the photo and CTA from the layout and prevent Mina image requests. Retain the supplied original and both optimized assets.
- Keep About, Services, and Contact groups in reading order, with homepage links ahead of standalone pages. Retain native section and service fragments. Use 20–22 px headings and slogan typography, 15–16 px body text, desktop link targets at least 24 px high, and 44 px touch targets.
- Set the two-line slogan beside the logo with 24–32 px between them and align their vertical centers. At 400 px and below, stack the slogan below the logo. Use one full-width rule above the legal row. Keep the configured address and mail link in Contact. Generate the UTC copyright year at build time and render the Privacy Policy link once approved localized pages exist.
