# Project plan

## Current FOODCOM milestones

The visual identity and multilingual content migrations are complete in the local workspace. Company metrics, commercial claims, imagery rights, the applicable domain and hosting account, and translation sign-off remain release review items. The [content migration report](CONTENT_MIGRATION.md) records the current scope. The remainder preserves the inherited project history.

Phases 01–05 are approved. Operational Capabilities, Our Services, Why Choose Us and Success Partners are implemented. The owner authorized the Corporate Editorial Footer for Phase 10. The content team will provide approved corporate copy before release.

## Phases

1. **Phase 01 · Foundation.** Static Astro, four locale routes, and technical validation.
2. **Phase 02 · Art direction.** Premium Corporate Editorial, with approved Arabic-first design and LTR equivalents.
3. **Phase 03 · Header and navigation.** Shared header, language switcher, and responsive navigation.
4. **Phase 04 · Hero carousel.** Approved five-slide carousel and overlay-to-solid header behavior.
5. **Phase 05 · About Ikram.** Approved company introduction and editorial photo gallery.
6. **Phase 06 · Operational Capabilities.** Six owner-supplied operational figures, localized across the site. Await visual approval.
7. **Our Services.** Present the four approved services in the interactive editorial section.
8. **Why Choose Us.** Present four editorial rows immediately after Services. Global cuisines is one of the four advantages.
9. **Success Partners.** Present the enabled partner marks immediately after Why Choose Us.
10. **Corporate Editorial Footer.** Present the official mark, slogan, localized navigation, confirmed email, and copyright. The Privacy Policy is pending.
11. **Deferred sections.** Operational Ecosystem remains planned. A standalone Global Cuisines section is outside the current scope.
12. **Release validation.** Verify approved copy, localization, accessibility, performance, metadata, and deployment. Publish after release approval.

## Approved homepage sequence

Each localized homepage follows the same editorial sequence.

| Order | Section | Content |
| --- | --- | --- |
| 1 | Hero Carousel | Approved carousel, complete |
| 2 | About Ikram | Company introduction, identity, vision, and mission |
| 3 | Operational Capabilities | Company scale and verified operating figures, with source and reporting period |
| 4 | Our Services | Four localized service descriptions with a responsive selector and supplied photos |
| 5 | Why Choose Us | Food safety and the confirmed HACCP and ISO 22000 certifications, global cuisines, modern equipment, and seasonal catering experience |
| 6 | Success Partners | Enabled organization marks in one continuous marquee |
| Deferred | Operational Ecosystem | Central kitchens, facilities, equipment, workforce, and logistics |
| 7 | Our Projects | Company-approved project references and outcomes |
| 8 | Corporate Footer | Corporate and service navigation, contact information, and copyright |

Use the approved Premium Corporate Editorial system to carry a continuous narrative below the hero. Give each section a distinct composition within the shared typography, spacing, authentic photography, palette, and hierarchy. Avoid repetitive card grids, generic AI-generated layouts, excess decoration, and unnecessary calls to action.

Careers and Contact Us use dedicated localized routes with temporary pages for management review. About Ikram links to the localized homepage fragment. The full Careers and Contact pages await approval of their respective briefs. [Management preview](ARCHITECTURE.md#management-preview-pages)

Treat section copy as temporary until the company content team approves it. Use verified sources for operational figures, certifications, projects, partners, and contact details. Omit facts the company has yet to supply.

## Maintain Success Partners

1. Put the supplied logo or optimized derivative in `public/images/partners/` and keep the original. Add an entry to `src/content/partners.json` with `name` for the confirmed organization and image alternative text, `logo` for the local public path such as `/images/partners/example.webp`, `order` for the display position, and `enabled` set to `true`.
2. Reorder by changing the numeric `order` values. The smallest value is first in both reading directions. Use distinct values. Set `enabled` to `false` to hide a partner temporarily. Delete its JSON entry to remove it from the homepage and retain the original asset.
3. Rebuild and check the result at desktop and mobile widths. The marquee measures the enabled logo sequence and builds its visual repeats automatically. The reduced-motion layout uses the original list. Partner changes require only the logo asset and JSON record.
