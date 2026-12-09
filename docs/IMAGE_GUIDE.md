# Image guide

**Current use.** Existing assets are retained for this migration. Confirm FOODCOM usage rights and replace or approve old company branding visible in photography before publication. Partner artwork files are retained outside the rendered pages until approved. The guide below records the original image audit.

**Approved photography direction.** Use authentic Ikram facilities and operations. The image directory currently contains the official logo. Individual photographs, crops and delivery settings remain subject to asset review.

- Store the official, unmodified logo and approved variants in `public/images/brand/`. Only use variants supplied or explicitly approved by the company.
- Keep approved, ready-to-serve assets in the relevant location under `public/images/`. Use `home/`, `about/`, `services/`, `operations/`, `quality/`, `projects/`, `careers/`, and `contact/` for their respective content. Use `public/fonts/` for licensed, approved font files.
- Record source, ownership, usage rights, approvals, and any required credits. Confirm that photographs published as Ikram people, facilities, or operations accurately represent the company.
- Prefer descriptive filenames, responsive image sizes, and efficient formats. Preserve originals, reserve rendered dimensions to avoid layout shifts, and lazy-load below-the-fold photos. Review meaningful crops at mobile and desktop widths.
- Write localized alt text for informative images and use empty alt text for purely decorative images. Avoid relying on text embedded in imagery. Check readability when approved photographs are placed behind text.

## Commissioning and selection

| Placement | What the photograph should establish | Starting crop |
| --- | --- | --- |
| Hero | Operational scale in one approved real Ikram setting. Show depth, people at work and a clear relationship between stages. Reserve calm space for Arabic text at the right. | Wide 16:9 or 2:1 desktop, near-square tablet and separate 4:5 mobile frame. |
| About and Careers | People in a recognizable, approved Ikram workplace. A thoughtful team context for About and an individual at work for Careers give each section a different scale. | 4:3 or portrait as the subject requires. |
| Services and Operations | A genuine service in delivery followed by a wider frame proving the environment or workflow. | 4:3 editorial or wide full-bleed operations frame. |
| Quality and Food Safety | An approved quality procedure shown accurately. Confirm the subject and details with operational reviewers. | 4:3 or square detail. |
| Projects and Achievements | The scope and outcome of a specific verified project, with clearance for any identifiable third parties or client material. | 3:2 case-study crop. |

Use neutral color correction, consistent white balance and enough detail to read the operating environment. Preserve people, equipment and relevant safety context. Avoid stylized grading, plated-food-only hero imagery, staged claims, or substitutions for actual Ikram personnel and facilities. Use a separate approved photograph or crop for LTR when needed. Avoid reflecting images, especially those with signage, uniforms or directional work.

## Asset review and delivery

### Phase 04 hero photograph

The carousel uses five of the six project candidates. The original JPG and PNG files are retained byte-for-byte, and the WebP derivatives are served from the same directory.

| Slide | Source | Editorial use |
| --- | --- | --- |
| 01 | `slide-01-desktop.png` | Central kitchen equipment and preparation |
| 02 | `slide-03-desktop.jpg` | Repeated trays and service volume |
| 03 | `slide-05-desktop.jpg` | Catering in the pilgrimage setting |
| 04 | `slide-06-desktop.png` | Ikram team at work on meal distribution |
| 05 | `slide-04-desktop.png` | Organized service presentation |

The portrait buffet source `slide-02-desktop.jpg` was kept as an alternate. Each selected photograph has a desktop derivative and a separate 3:5 mobile crop with its own focal position in the manifest. Derivatives were created at or below the original pixel dimensions.

The served files in `public/images/home/hero/` are named `slide-01-desktop.webp` through `slide-05-desktop.webp`, with a corresponding `slide-NN-mobile.webp` for each crop. The manifest controls filenames and focal positions. If only one variant exists, it serves both viewport ranges. When both exist, the mobile crop is selected below 48 rem. Keep the upper and lower scrims and off-white photo eyebrows legible against any replacement crop.

Tune `logoLight.desktop` and `logoLight.mobile` in `src/content/hero-slides.json` when replacing a crop. These values set the opacity of the soft radial light centered behind the logo on each photograph. The light crossfades with its slide and turns off when the sticky header turns white. Review the full logo, including the small Arabic and English text, at each crop size.

The slide manifest in `src/content/hero-slides.json` controls order, visibility and placeholder colors. To add a slide, add an ID to the manifest, use it for the filenames and add the matching copy keys in each locale's `hero.json`.

- Supply an approved landscape original at least **2400 × 1350 px**, preferably with additional space around the subject for a wide 16:9 or 2:1 crop. A real preparation, dispatch, or hotel catering operation in Makkah should show people at work and enough context to convey scale.
- Keep the upper band visually quiet for the white navigation. Reserve a low-detail area in the lower right for Arabic. An alternate frame with clear lower-left space is useful for English, Turkish, and Indonesian. Keep signage and people in their original orientation.
- Supply a near-square tablet crop or enough source space to create one, and preferably a separate **4:5 portrait** original at least **1200 × 1500 px**. Keep faces, hands, and the main operation clear of the headline area. Send the original along with the publication approval and any credit or usage restrictions.
- Review text and logo contrast on each crop before choosing overlay strength. Use responsive AVIF or WebP derivatives for the published page.

### Phase 05 About gallery

- The gallery uses all three supplied originals in `public/images/about/`. The 1199 × 672 plating photograph leads, followed by the overhead kitchen scene and spices. The overhead image’s 564 × 564 source limits fine detail on high-density screens and suits the smaller supporting tile.
- Preserve the source JPEGs and serve lazy-loaded `about-01-desktop.webp` through `about-03-desktop.webp`, with matching mobile variants. The plating tile centers on the dish slightly below the source midpoint. The spices derivatives trim the light edge baked into the source. The equal-height row uses cover crops, while smaller screens use a wide lead crop and square supporting crops. For replacements, update the intrinsic dimensions and localized alt text.

### Our Services photography

- The four supplied originals remain in `public/images/services/`. Each service has a matching 3:2 desktop and mobile WebP. The mobile derivatives are 540 × 360. The portrait ready-meals photo uses a crop centered on the trays.
- Hajj and Umrah has a 680 × 488 original and a 678 × 452 desktop WebP. The WebP retains native detail and fills the same 3:2 column as the other services. At wide viewports the browser displays it beyond its native dimensions, so this photo looks softer than the higher-resolution images.

### Why Choose Ikram photography

- Keep the four supplied JPEG originals in `public/images/why-ikram/`. Each has a 720 px desktop and 320 px compact WebP, with proportional dimensions and no upscaling. Serve the compact files below 64 rem and lazy-load both variants.
- Use the same image for the square and expanded desktop frames. Set focal points around the thermometer and chicken, the middle of the food spread, the central ovens and racks, and the main flow of pilgrims. The compact crops show less of the surroundings. The expanded crops retain the width of the scene.
- The seasonal operations image is a wide crowd scene with small subjects. Treat it as context for seasonal catering experience.

### Success Partners logos

- Keep the supplied originals in `public/images/partners/`. The collection contains six opaque JPEGs and one transparent WebP. The WebP derivatives trim excess white canvas from marks 01–04 and 07. Marks 05 and 06 retain their original canvas. Resize without upscaling and preserve the proportions, colors, and transparency of each mark.
- Use a supplied SVG directly when appropriate. Preserve genuine transparency in raster sources. Keep the artwork centered by trimming surplus canvas in the derivative while leaving breathing room around the complete mark and name. The site sizes the optical frame and uses contained rendering, so each logo can retain its own proportions.
- Use the name shown on the supplied mark or confirmed by Ikram as the image alternative text. The third mark reads “Al Rajhi” and does not identify a specific legal entity. [Partner entry instructions](PROJECT_PLAN.md#maintain-success-partners)

### Delivery checklist

1. Record filename, authorship, subject and location, usage permission, people or client clearances, approval owner, crop and alt-text intent. Preserve the source photograph and make optimized derivatives separately. Preserve the supplied PNG byte-for-byte. See [brand guidelines](BRAND_GUIDELINES.md#identity-and-mark).
2. Map focal areas to desktop, tablet and mobile and inspect each crop with the actual H1, header and photometric contrast. Account for the brightest region behind text. Use a controlled dark scrim or solid reading surface as needed.
3. Serve responsive AVIF or WebP derivatives with an appropriate fallback and intrinsic dimensions. For an LCP hero use eager discovery and high fetch priority after measurement. Use lazy loading for below-fold images. Start around 480, 768, 1280, 1600 and 1920 px widths where source quality and display demands warrant them.
4. Keep the mobile hero near or below 320 KB and a wide crop near or below 480 KB. Check quality and actual transfer in a cold-run waterfall. Track the original logo’s transfer separately. [Performance acceptance](DESIGN_SYSTEM.md#accessibility-and-performance-acceptance)
