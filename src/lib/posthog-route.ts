import type { CaptureResult } from "posthog-js";

type RouteLocation = Pick<Location, "origin" | "pathname" | "hash">;

/**
 * The app uses hash routes, and PostHog strips URL hashes by default. This keeps the route path
 * (for example `/oferty/ai-product-manager`) and drops the hash query, which can hold search text
 * or a `next` redirect.
 */
export function analyticsRoute(location: RouteLocation) {
  const raw = location.hash.replace(/^#/, "").split(/[?#]/)[0] ?? "";
  const path = raw.startsWith("/") ? raw : `/${raw}`;
  return { path, url: `${location.origin}${location.pathname}#${path}` };
}

/** PostHog `before_send` hook: every event reports the hash route without its query. */
export function withAnalyticsRoute(event: CaptureResult | null): CaptureResult | null {
  if (!event?.properties || typeof window === "undefined") return event;
  const route = analyticsRoute(window.location);
  event.properties.$current_url = route.url;
  event.properties.$pathname = route.path;
  return event;
}
