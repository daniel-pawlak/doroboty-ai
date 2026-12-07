import { describe, expect, it } from "vitest";
import { analyticsRoute } from "./posthog-route";

const base = { origin: "https://doroboty-ai-mocha.vercel.app", pathname: "/" };

describe("analyticsRoute", () => {
  it("uses the home route when there is no hash", () => {
    expect(analyticsRoute({ ...base, hash: "" })).toEqual({
      path: "/",
      url: "https://doroboty-ai-mocha.vercel.app/#/",
    });
  });

  it("keeps the hash route path", () => {
    expect(analyticsRoute({ ...base, hash: "#/oferty/ai-product-manager" }).url).toBe(
      "https://doroboty-ai-mocha.vercel.app/#/oferty/ai-product-manager",
    );
  });

  it("drops search text and redirect targets from the hash query", () => {
    expect(analyticsRoute({ ...base, hash: "#/oferty?query=tajne&location=Warszawa" })).toEqual({
      path: "/oferty",
      url: "https://doroboty-ai-mocha.vercel.app/#/oferty",
    });
    expect(analyticsRoute({ ...base, hash: "#/auth/sign-in?next=/app/profil" }).path).toBe(
      "/auth/sign-in",
    );
  });

  it("drops in-page section anchors", () => {
    expect(analyticsRoute({ ...base, hash: "#/oferty/ai-product-manager#warunki" }).path).toBe(
      "/oferty/ai-product-manager",
    );
  });
});
