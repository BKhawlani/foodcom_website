import { existsSync } from "node:fs";
import { isIP } from "node:net";
import { join, sep } from "node:path";
import { fileURLToPath } from "node:url";
import express from "express";
import { ipKeyGenerator, MemoryStore } from "express-rate-limit";
import { handleCareers } from "./careers.ts";
import { careersApi } from "../src/services/recruitment-contract.ts";

export const maxRenderRequestBytes = 22 * 1024 * 1024;
const dist = fileURLToPath(new URL("../dist/", import.meta.url));
const writeLog = entry => console.info(JSON.stringify(entry));

function requestBody(request) {
  const source = request.iterator({ destroyOnReturn: false });
  return new ReadableStream({
    async pull(controller) {
      const { done, value } = await source.next();
      if (done) controller.close();
      else controller.enqueue(value);
    },
    async cancel() {
      // Let Express send the 413 before the HTTP connection closes.
      await source.return();
    },
  }, { highWaterMark: 0 });
}

export function createApp(env = process.env) {
  const app = express();
  const onRender = env.RENDER === "true";
  app.disable("x-powered-by");
  app.disable("etag");
  // Render's edge appends the client address. Ignore all forwarding headers locally.
  app.set("trust proxy", onRender ? 1 : false);

  const store = new MemoryStore();
  store.init({ windowMs: 60_000 });
  const limit = async address => (await store.increment(ipKeyGenerator(address))).totalHits <= 5;

  app.get("/health", (_request, response) => {
    const ready = existsSync(join(dist, "ar/index.html"));
    response.set("Cache-Control", "no-store").status(ready ? 200 : 503).json({ ok: ready });
  });

  app.use(async (request, response, next) => {
    if (!request.path.startsWith("/api/careers/")) return next();
    try {
      const host = request.get("host");
      const url = host && !/[\s/\\?#@]/.test(host) && URL.parse(`${onRender ? "https" : request.protocol}://${host}`);
      if (!url) {
        return response.set("Cache-Control", "no-store").status(400).json({ success: false, code: "invalid_request" });
      }
      url.pathname = request.path;
      const headers = new Headers();
      for (const name of ["Origin", "Content-Type", "Content-Length"]) {
        const value = request.get(name);
        if (value !== undefined) headers.set(name, value);
      }
      const input = {
        url: url.href, method: request.method, headers,
        body: request.method === "POST" && request.path === careersApi ? requestBody(request) : null,
      };
      const address = request.ip;
      const localPeer = ["127.0.0.1", "::1", "::ffff:127.0.0.1"].includes(request.socket.remoteAddress);
      const result = await handleCareers(input, env, {
        clientAddress: address && isIP(address) ? address : undefined,
        limit,
        requestLimit: maxRenderRequestBytes,
        allowLocalHttp: !onRender && env.NODE_ENV !== "production" && localPeer,
        writeLog,
      });
      result.headers.forEach((value, name) => response.set(name, value));
      // Node can flush an early rejection while draining the remaining upload without buffering it.
      if (!request.readableEnded) request.resume();
      response.status(result.status).send(await result.text());
    } catch {
      writeLog({ event: "careers_http_error", status: 500, code: "request_failed" });
      if (!response.headersSent) response.set("Cache-Control", "no-store").status(500).json({ success: false, code: "unavailable" });
    }
  });

  app.get("/", (_request, response) => response.redirect(301, "/ar/"));
  app.get("/_redirects", (_request, response) => response.sendStatus(404));
  app.use(express.static(dist, {
    setHeaders(response, path) {
      response.setHeader("X-Content-Type-Options", "nosniff");
      if (path.startsWith(join(dist, "_astro") + sep)) {
        response.setHeader("Cache-Control", "public, max-age=31536000, immutable");
      }
    },
  }));
  app.use((_request, response) => response.sendStatus(404));
  app.use((_error, _request, response, _next) => {
    writeLog({ event: "site_http_error", status: 500 });
    if (!response.headersSent) response.sendStatus(500);
    else response.end();
  });
  return app;
}

if (import.meta.main) {
  const port = Number(process.env.PORT ?? 10000);
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error("PORT must be a valid TCP port");
  const server = createApp().listen(port, "0.0.0.0", () => writeLog({ event: "server_listening", port }));
  process.once("SIGTERM", () => server.close());
}
