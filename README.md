# Foodcom Catering

Static multilingual website for شركة فودكوم للإعاشة (Foodcom Catering). The approved website origin is `https://foodcom.sa` and the public contact address is `info@foodcom.sa`. The npm project and Cloudflare Worker are both named `foodcom-catering`.

## Local development

Use Node.js 24.11.1 or later and npm 11.6.2 or later.

```sh
npm ci
npm run dev
```

Open [the local preview](http://127.0.0.1:4321/). The root redirects to Arabic `/ar/`. English, Turkish and Indonesian are available at `/en/`, `/tr/` and `/id/`.

```sh
npm run typecheck
npm run check
npm run build
npm run preview
npm exec -- playwright test
```

The static build writes to `dist/`. The configured Playwright runner looks for specs in `tests/`, which currently has no persistent specs. The visual identity review contains a standalone browser comparison harness.

## Content and publication

- Keep company identity and contact facts in [company.ts](src/config/company.ts). Localized copy lives in `src/content/{ar,en,tr,id}/`. Confirm capacity, certifications, project profiles, clients, partners, jobs, phone and physical address before adding them.
- The homepage contains About, operational planning, services, service priorities, and projects and partnerships. Each localized About route redirects to its homepage section. Careers and Contact retain dedicated routes.
- Build-time canonical URLs use the supplied FOODCOM origin. Localized pages emit reciprocal hreflang, Open Graph metadata and Arabic `x-default`. Localized homepages identify the same organization in JSON-LD. These metadata URLs do not connect the domain.
- The default build emits `noindex, follow` and omits the sitemap. After publication approval, `FOODCOM_INDEXABLE=true` enables indexing and generates `/sitemap.xml` for the four homepages and four Contact pages. Careers stays non-indexable while vacancies are pending. Redirects stay out of the sitemap.
- [Wrangler configuration](wrangler.jsonc) points the `foodcom-catering` Worker at `./dist`. It contains no account identifier, custom domain, route, service binding or integration. Use a separately authorized FOODCOM account and project for any future release. This workspace is an independent directory.
- Review the remaining evidence and asset approvals in the [content migration report](docs/CONTENT_MIGRATION.md). Existing photographs are preserved in the workspace and should be checked for attribution, rights and visible branding before launch.

## Project documentation

- [Current operating instructions](AGENTS.md)
- [Content and company migration report](docs/CONTENT_MIGRATION.md)
- [FOODCOM visual identity review](docs/foodcom-review/REPORT.md)
- [Architecture and project history](docs/ARCHITECTURE.md)
- [Project plan and inherited milestones](docs/PROJECT_PLAN.md)
