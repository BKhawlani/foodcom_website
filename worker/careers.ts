import { handleCareers, type CareersEnv } from "../server/careers.ts";

interface Env extends CareersEnv {
  ASSETS: { fetch(request: Request): Promise<Response> };
  CAREERS_RATE_LIMITER?: { limit(input: { key: string }): Promise<{ success: boolean }> };
}

export default {
  fetch(request: Request, env: Env) {
    if (!new URL(request.url).pathname.startsWith("/api/careers/")) return env.ASSETS.fetch(request);
    const limiter = env.CAREERS_RATE_LIMITER;
    return handleCareers(request, env, {
      clientAddress: request.headers.get("CF-Connecting-IP") ?? undefined,
      limit: limiter ? async address => (await limiter.limit({ key: address })).success : undefined,
    });
  },
};
