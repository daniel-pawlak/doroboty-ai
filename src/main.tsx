import { PostHogProvider } from "@posthog/react";
import posthog from "posthog-js";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { withAnalyticsRoute } from "./lib/posthog-route";
import { App } from "./features/prototype/app";
import "./app/globals.css";

const posthogToken = import.meta.env.VITE_PUBLIC_POSTHOG_PROJECT_TOKEN?.trim();
const posthogHost = import.meta.env.VITE_PUBLIC_POSTHOG_HOST?.trim();
const posthogEnabled = Boolean(posthogToken && posthogHost);

if (posthogToken && posthogHost) {
  posthog.init(posthogToken, {
    api_host: posthogHost,
    defaults: "2026-08-30",
    // Hash routes change without a page load: App sends one `$pageview` per route, and every
    // event reports the route path (without its query) as its URL.
    capture_pageview: false,
    capture_pageleave: true,
    before_send: withAnalyticsRoute,
    // Profiles, CVs, applications and notes are free text: autocapture and replay keep
    // interaction structure but never record rendered text, input values or attributes.
    mask_all_text: true,
    mask_all_element_attributes: true,
    session_recording: {
      maskAllInputs: true,
      maskTextSelector: "*",
      // `ph-no-capture` marks private areas for autocapture only; replay keeps their masked
      // layout so usability sessions still show how forms are used.
      blockClass: "ph-no-replay",
      // rrweb records file input values unmasked.
      blockSelector: 'input[type="file"]',
    },
    logs: {
      serviceName: "doroboty-ai-case-web",
      environment: import.meta.env.MODE,
    },
  });
} else if (import.meta.env.DEV) {
  if (!posthogToken) {
    console.error(
      "VITE_PUBLIC_POSTHOG_PROJECT_TOKEN variable required by PostHog is missing or un-configured, this causes events to be silently missed. This error stops appearing once VITE_PUBLIC_POSTHOG_PROJECT_TOKEN is configured",
    );
  }
  if (!posthogHost) {
    console.error(
      "VITE_PUBLIC_POSTHOG_HOST variable required by PostHog is missing or un-configured, this causes events to be silently missed. This error stops appearing once VITE_PUBLIC_POSTHOG_HOST is configured",
    );
  }
}

const app = <App posthogEnabled={posthogEnabled} />;

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    {posthogEnabled ? <PostHogProvider client={posthog}>{app}</PostHogProvider> : app}
  </StrictMode>,
);
