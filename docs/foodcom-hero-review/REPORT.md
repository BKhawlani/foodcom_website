# FOODCOM Hero image review

Three desktop assets had changed since the previous build. Slides 01 and 05 were JPEG files saved with a `.webp` extension, and slide 04 was a PNG with the same extension. Their mobile counterparts were missing from the source tree. The three supplied photos now have correctly encoded WebP desktop derivatives and individually framed 4:5 mobile derivatives. All eight existing Hero files are byte-identical to their pre-review versions.

## Image inventory

File sizes are rounded to the nearest 0.1 KB using 1 KB = 1,000 bytes.

| Slide | Source or existing desktop | Served desktop | Served mobile |
| --- | --- | --- | --- |
| 01 | JPEG · 1280 × 854 · 110.5 KB | WebP · 1280 × 854 · 88.3 KB | WebP · 680 × 850 · 55.6 KB |
| 02 | Existing WebP · 1200 × 1200 · 103.9 KB | 1200 × 1200 · 103.9 KB | Existing 720 × 1200 · 61.6 KB |
| 03 | Existing WebP · 1920 × 1280 · 189.8 KB | 1920 × 1280 · 189.8 KB | Existing 720 × 1200 · 64.9 KB |
| 04 | PNG · 1263 × 1246 · 2,307.5 KB | WebP · 1263 × 1246 · 215.0 KB | WebP · 760 × 950 · 111.5 KB |
| 05 | JPEG · 1960 × 1470 · 286.1 KB | WebP · 1920 × 1440 · 211.1 KB | WebP · 760 × 950 · 91.5 KB |

The three updated desktop files total 514.3 KB, down from 2,704.1 KB. The three new mobile files total 258.6 KB. The existing `slide-05-desktop.jpg` is a separate, preserved asset outside the active manifest.

## Slide-by-slide assessment

| Slide | Desktop and mobile composition | Overlay and remaining issues |
| --- | --- | --- |
| 01 · Chef at work | The wide crop keeps the chef, serving pan, and cooler kitchen context. The phone crop takes a 680 × 850 area from source position (465, 2), with a rightward focal point to hold the chef’s eyes and mask above the text. The far hand is partly cropped on the narrowest screens. | The existing overlay keeps the captions and navigation readable. The green header mark is less distinct over the darker left edge in LTR. A wider, higher-resolution original of the same scene would reduce the trade-off between the face and the serving gesture. |
| 02 · Prepared trays | Repeating service trays give this brighter image visual order. The existing desktop and mobile framing keep the trays recognizable, with the lower photo providing space for the caption. | The existing overlay keeps the white navigation readable against the upper highlights. The brighter whites separate this slide from the darker opener while the food remains visible. |
| 03 · Serving pilgrims | The wide photo provides service context, and the existing mobile crop isolates the central person and serving action. The warm brass links it visually with slide 05. | The dark roof remains the lowest-contrast background for the green header mark, especially on phones. The caption and navigation remain readable. If another original of the same scene is available, a lighter upper background would make the mark easier to see. |
| 04 · Branded fleet | The desktop focal point moves downward to keep the truck fronts and warehouse in frame. The phone derivative uses a 992 × 1240 source crop at (40, 0), then favors the warehouse sign and central truck. Outer trucks are cropped on narrow phones. | The scrim uses a less green tone, with a broader fade across the sky behind the navigation. The vertical stops remain unchanged. The nearly square, 1263-pixel-wide source looks softer at 1920 px. A higher-resolution landscape version of the same fleet would improve wide-screen detail. |
| 05 · Buffet service detail | The desktop focal point moves upward to keep the gloved hand and raised lid. The phone crop takes a 1176 × 1470 area at (508, 0), keeping the hand, lid, and nearest serving pan in the vertical composition. | The less green scrim lets the warm brass and food colors read more naturally. The bottom wash still softens fine detail beneath the white caption. |

The carousel moves from kitchen action to prepared trays, hands-on service, fleet operations, and a close service detail. The photos vary in temperature, with cooler kitchen and fleet scenes and warmer brass and food. The review kept that natural variation and limited color adjustments to the existing scrim on slides 04 and 05.

## Browser screenshots

Each contact sheet shows all five slides and four locales, with one row per language. The [full-resolution screenshot archive](screenshots.zip) contains the individual captures.

- Desktop — [1920 × 1080](overview-1920x1080.jpg), [1440 × 900](overview-1440x900.jpg), [1366 × 768](overview-1366x768.jpg)
- Tablet — [768 × 1024](overview-768x1024.jpg)
- Mobile — [430 × 932](overview-430x932.jpg), [390 × 844](overview-390x844.jpg), [360 × 800](overview-360x800.jpg)

## Verification

Playwright captured 140 rendered views across Arabic, English, Turkish, and Indonesian. Checks covered the active slide, decoded image, served WebP type, desktop or mobile variant at the existing 48 rem breakpoint, focal position, RTL or LTR logo alignment, and horizontal overflow. The visual review used all seven contact sheets and representative full-size screenshots. A separate run with motion enabled confirmed automatic advance and manual next-slide selection.

Production build, TypeScript, and Astro checks passed. The Hero markup, text, layout, carousel timing and behavior, header behavior, and original Ikram project were untouched. No deployment was performed.
