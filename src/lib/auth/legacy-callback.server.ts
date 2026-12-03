/**
 * Keep the broker's OAuth callback URL stable across the Better Auth 1.7 upgrade
 * (server-only — NEVER import from the client).
 *
 * Better Auth 1.7 rebuilt the `genericOAuth` plugin on the social-provider path:
 * its callback moved from `/api/auth/oauth2/callback/<providerId>` to
 * `/api/auth/callback/<providerId>`. The Grok auth broker registers (and, for the
 * shared preview client, wildcard-matches) the OLD path, so changing the
 * `redirect_uri` would break sign-in until every client registration is updated.
 *
 * This plugin keeps the old public URL:
 *   - `init` sets each Grok provider's `callbackPath` (an official
 *     `OAuthProvider` field) so the `redirect_uri` sent to the broker — and
 *     re-sent at token exchange — stays `<baseURL>/oauth2/callback/<id>`.
 *   - `onRequest` rewrites an incoming GET on that legacy path to the core
 *     `/callback/<id>` handler, keeping the query (`code`, `state`, `iss`, …).
 *
 * MUST be listed after `genericOAuth` in `plugins` (init runs in order).
 */
import type { BetterAuthPlugin } from "better-auth";

const LEGACY_CALLBACK_SEGMENT = "/oauth2/callback/";
const DEFAULT_BASE_PATH = "/api/auth";

export function legacyOAuthCallbackPath(providerIds: readonly string[]): BetterAuthPlugin {
  const ids = new Set(providerIds);
  return {
    id: "grok-legacy-oauth-callback",
    init(ctx) {
      for (const provider of ctx.socialProviders) {
        if (ids.has(provider.id)) {
          provider.callbackPath = `${LEGACY_CALLBACK_SEGMENT}${provider.id}`;
        }
      }
    },
    async onRequest(request, ctx) {
      if (request.method !== "GET" && request.method !== "HEAD") return;
      const url = new URL(request.url);
      const basePath = (ctx.options.basePath ?? DEFAULT_BASE_PATH).replace(/\/+$/, "");
      const legacyPrefix = `${basePath}${LEGACY_CALLBACK_SEGMENT}`;
      if (!url.pathname.startsWith(legacyPrefix)) return;
      const providerId = url.pathname.slice(legacyPrefix.length);
      if (!ids.has(providerId)) return;
      url.pathname = `${basePath}/callback/${providerId}`;
      return { request: new Request(url, request) };
    },
  };
}
