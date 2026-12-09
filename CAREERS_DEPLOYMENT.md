# FOODCOM Careers deployment

The Astro build stays static. Express serves `dist/` on Render, and the retained Cloudflare Worker supports the same Careers endpoints. The browser prepares the PDF and sends JSON to the same-origin application route. Both hosts run the same validation, Turnstile verification and Apps Script forwarding code. The existing ATS remains responsible for durable storage and idempotency.

## Render Web Service

### Local verification

Use Node.js 24.11.1 or a newer Node 24 patch release. Create a local `.env` from `.env.example` if you need to override defaults. The server loads it automatically, and exported environment variables take precedence.

```sh
npm ci --include=dev
npm run check
npm run typecheck
npm run build
npm run test:server
npm start
```

Open `http://127.0.0.1:10000/health` for `200 {"ok":true}`. The localized site loads with intake off, and `GET /api/careers/config` returns `503` with `code: "closed"`. The automated tests use synthetic requests and stub Turnstile and Apps Script. Local HTTP configuration is accepted only for a loopback request in `synthetic` mode outside production.

### Configure Render

1. In Render, create a **Web Service** with the **Node** runtime. Connect the reviewed branch of the independent FOODCOM repository. Leave **Root Directory** at the repository root and turn off **Auto-Deploy** for the controlled cutover.
2. Set **Build Command** to `npm ci --include=dev && npm run build`, **Start Command** to `npm start`, and **Health Check Path** to `/health`. Set `NODE_VERSION` to `24.11.1` or a newer Node 24 patch release, `NODE_ENV` to `production`, and `SKIP_INSTALL_DEPS` to `true` so the build command handles dependency installation. Render supplies `PORT`. Express listens on `0.0.0.0`.
3. Enter these runtime settings in the Render dashboard. Keep intake off for the first deploy.

   | Setting | Value |
   | --- | --- |
   | `CAREERS_MODE` | `off` initially. Use `synthetic` for approved tests using `@example.test` addresses. Switch to `live` after acceptance. |
   | `CAREERS_ALLOWED_ORIGIN` | Exact HTTPS origin that serves the form, such as the service's `onrender.com` origin for testing. Update it when cutting over to the production hostname. |
   | `ATS_WEB_APP_URL` | The existing approved Apps Script `https://script.google.com/macros/s/<deployment-id>/exec` URL. |
   | `ATS_SECRET_FIELD` | The existing ATS field name for the shared secret. |
   | `CAREERS_API_SECRET` | The existing ATS shared secret. |
   | `TURNSTILE_SITE_KEY` | The public Turnstile site key authorized for the current hostname. |
   | `TURNSTILE_SECRET_KEY` | The corresponding private Turnstile verification key. |

4. After manually deploying, confirm `/health`, the four localized pages, the root redirect, and the closed Careers configuration response. Configure Turnstile for the exact test hostname, switch to `synthetic`, and confirm `/api/careers/config` returns 200. Submit a synthetic PDF to the approved ATS destination and verify the receipt and retry behavior before accepting real applications.
5. Attach the approved custom domain using [Render's custom domain instructions](https://render.com/docs/custom-domains). Use direct DNS to Render during cutover so the rate limiter sees the client address from a single trusted ingress proxy. Confirm TLS, set `CAREERS_ALLOWED_ORIGIN` and Turnstile for the final hostname, and retest before setting `CAREERS_MODE=live`. The build continues to use `https://foodcom.sa` for canonical URLs. Leave indexing disabled until publication is approved.

The Express route streams up to 22 MiB of JSON and retains the existing PDF and PNG validation limits. It allows five attempts per minute per IP or IPv6 subnet, with counters held in memory per instance. Use one instance for the initial release. A scaled release would need a shared rate-limit store to enforce the same limit across instances. Render logs contain `careers_config_readiness` and `careers_submission_diagnostics` events with fixed reason codes and HTTP statuses. Request bodies, addresses, tokens, and secrets are excluded.

## Retained Cloudflare deployment

On Cloudflare, `wrangler.jsonc` routes `/api/careers/*` to the Worker and serves all other URLs with Static Assets. The Worker keeps its Cloudflare rate-limit binding and request limits.

## Before connecting GitHub

1. Use the independent FOODCOM repository and Cloudflare account. With registry access and Node 24, run:

   ```sh
   npm ci
   npm run check
   npm run typecheck
   npm run build
   node --test worker/careers.test.ts
   npx playwright install chromium
   npx playwright test -c playwright.careers.config.ts
   npx wrangler@4 deploy --config wrangler.jsonc --dry-run
   ```

   A successful build must contain `dist/_careers/pdfjs/pdf.mjs`, its matching worker, and the PDF.js resource directories. The browser test uses real PDF.js output by default and intercepts the application API and Turnstile. `FOODCOM_TEST_PDF_FIXTURE=1` substitutes a renderer for UI and payload testing only. Remove it for the PDF.js test run. The Worker tests stub Google and Cloudflare requests.
2. Confirm the existing Apps Script staging `/exec` endpoint with the ATS owner. The Worker sends the application, original PDF, and page images as JSON and adds the shared secret to the approved top-level body field. Use the actual field name from the existing integration. The Worker consumes Turnstile at the edge and excludes the token from the ATS body. Confirm that the backend expects `success: true`, an application reference string, and `status: "RECEIVED"` after storage. Keep the ATS responsible for durable idempotency, data validation, Drive/Sheets storage, and AI processing.
3. Review `git status --short` and `git diff --check`. Commit only the intended files and the lockfile. Keep actual `.dev.vars`, `.env`, and environment-specific variants out of Git. `.dev.vars.example` contains placeholders. Push the reviewed branch to the independent FOODCOM GitHub repository when authorized.

## Controlled Cloudflare release

1. In **Cloudflare → Workers & Pages → foodcom-catering → Settings → Build**, connect the reviewed GitHub branch to the existing Worker. Set the root directory to the repository root, the build command to `npm run build`, and the deploy command to `npx wrangler@4 deploy --config wrangler.jsonc --keep-vars`. Set the build variable `NODE_VERSION=24.11.1` or use a newer Node 24 release. The branch must contain both `wrangler.jsonc` with `main: "worker/careers.ts"` and the entry point itself. Deploy the repository from its root so Wrangler reads both the script and `assets.directory`. Uploading the `dist` directory by itself leaves the deployment assets-only. If the branch triggers are configured to deploy on push, the first push is a deployment action.
2. Keep intake closed for the first deployment. Set up a dedicated testing hostname protected by a Cloudflare Access policy that allows named testers. Apply that policy to the entire hostname, including `/api/careers/*`. Configure a Turnstile widget for the same hostname. Keep the official domain outside the test origin.
3. After the first Worker-plus-assets version is active, request `GET /api/careers/config` on that version. With intake off, the route should return HTTP 503 with `{"success":false,"code":"closed"}`, while normal site pages remain available. If Cloudflare still says variables cannot be added to a static-only Worker, verify the active deployment's commit, root, and command from step 1. Once the Worker route is confirmed, set the following in **Worker → Settings → Variables and Secrets**, under runtime settings. Use the existing ATS test deployment or a test destination approved by its owner.

   | Setting | Type | Controlled testing value |
   | --- | --- | --- |
   | `CAREERS_MODE` | Variable | Start with `off`. Switch to `synthetic` after protection and configuration are in place. |
   | `CAREERS_ALLOWED_ORIGIN` | Variable | Exact testing origin, e.g. `https://careers-test.example.invalid`, without a trailing slash |
   | `ATS_WEB_APP_URL` | Variable | Existing HTTPS Google Apps Script `/macros/s/<deployment-id>/exec` URL |
   | `ATS_SECRET_FIELD` | Variable | Confirmed Apps Script JSON field, e.g. `api_secret` |
   | `TURNSTILE_SITE_KEY` | Variable | Public key for the testing hostname |
   | `CAREERS_API_SECRET` | Secret | Existing Apps Script shared secret |
   | `TURNSTILE_SECRET_KEY` | Secret | Private key for the testing widget |

   Wrangler declares `ASSETS` and `CAREERS_RATE_LIMITER`. The limiter allows five requests per IP per minute and is approximate per Cloudflare location. Its numeric namespace ID must be unique in the account unless the account deliberately shares counters. Use the runtime secret fields, not build-time or public variables.
4. Verify the public domain and default Worker URL still show closed intake. Sign in on the protected test hostname and submit a one- or two-page PDF with a fictional applicant, such as `Synthetic Applicant`, `qa@example.test`, and `+966555010001`. Use a PDF created solely for testing, with no personal data. Confirm the displayed application reference exists exactly once in the intended ATS destination and verify all page images. Test an unchanged retry when possible. The application bytes and idempotency key stay the same, with a fresh Turnstile token per attempt.
5. Switch `CAREERS_MODE` back to `off` when controlled testing ends. Before accepting real applicants, obtain approval for the ATS destination and privacy/retention terms, set the approved public origin and matching widget, and change the runtime mode to `live`.

The PDF cap is 5,000,000 bytes and five pages. PNGs are rendered at about 150 DPI and capped at 10,000,000 bytes combined before Base64 encoding. Unusually large pages are rendered at a lower scale to cap canvas memory. The request cap includes Base64 and JSON overhead.

## Diagnose a disabled submit button

Send a read-only `GET /api/careers/config` request from the same hostname as the form. The browser uses this endpoint for readiness. A `GET /api/careers/apply` response of HTTP 405 confirms routing only.

- **200** with `siteKey` and `mode` means the Worker has its required runtime configuration. The button becomes available when the required inputs, consent, and PDF selection pass the browser checks. PDF parsing and rendering and a fresh Turnstile challenge still have to succeed before application data is sent.
- **503 `closed`** means `CAREERS_MODE` is off or unset.
- **503 `not_configured`** means an enabled mode is missing a required setting or a binding, or its origin or ATS URL is invalid. For the website on `https://engbashar.com`, the Worker runtime value of `CAREERS_ALLOWED_ORIGIN` must be that origin. Configure the Turnstile widget to allow `engbashar.com` and use its matching site key and secret. Check the rest of the settings in the table above. The frontend obtains its public site key at request time, so Astro needs no public build variable for Turnstile.
