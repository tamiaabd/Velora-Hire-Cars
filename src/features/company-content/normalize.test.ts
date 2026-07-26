import { describe, expect, it } from "vitest";
import { defaultCompanyContent } from "@/features/company-content/defaults/company-content";
import { cloneCompanyContent, normalizeCompanyContent } from "@/features/company-content/normalize";

describe("company content normalization", () => {
  it("preserves the website/pages Firestore wire shape and drops unknown root fields", () => {
    const normalized = normalizeCompanyContent({
      website: defaultCompanyContent.website,
      pages: defaultCompanyContent.pages,
      unexpectedRoot: { shouldNotPersist: true },
    });

    expect(Object.keys(normalized).sort()).toEqual(["pages", "website"]);
    expect(Object.keys(normalized.pages).sort()).toEqual([
      "about",
      "cancellation",
      "cookies",
      "driverBehaviour",
      "fare",
      "payment",
      "privacy",
      "refund",
      "terms",
    ]);
  });

  it("migrates legacy article paragraph arrays without changing article order", () => {
    const firstArticle = defaultCompanyContent.website.articles[0];
    const normalized = normalizeCompanyContent({
      website: {
        ...defaultCompanyContent.website,
        articles: [
          {
            ...firstArticle,
            body: ["First paragraph.", "Second paragraph."],
          },
        ],
      },
      pages: defaultCompanyContent.pages,
    });

    expect(normalized.website.articles).toHaveLength(1);
    expect(normalized.website.articles[0].id).toBe(firstArticle.id);
    expect(normalized.website.articles[0].body).toBe(
      "First paragraph.\n\nSecond paragraph.",
    );
  });

  it("restores protected policy sections while retaining custom non-protected sections", () => {
    const protectedFallback = defaultCompanyContent.pages.privacy.sections.find(
      (section) => section.id === "who-we-are",
    );
    const normalized = normalizeCompanyContent({
      website: defaultCompanyContent.website,
      pages: {
        ...defaultCompanyContent.pages,
        privacy: {
          ...defaultCompanyContent.pages.privacy,
          sections: [
            { id: "who-we-are", heading: "Unsafe edit", body: "Unsafe edit" },
            { id: "cms-extra", heading: "Additional note", body: "CMS-authored note" },
          ],
        },
      },
    });

    expect(normalized.pages.privacy.sections.find((section) => section.id === "who-we-are")).toEqual(
      protectedFallback,
    );
    expect(normalized.pages.privacy.sections).toContainEqual({
      id: "cms-extra",
      heading: "Additional note",
      body: "CMS-authored note",
    });
  });

  it("returns a deep normalized clone for the admin editor", () => {
    const clone = cloneCompanyContent(defaultCompanyContent);

    expect(clone).toEqual(defaultCompanyContent);
    expect(clone).not.toBe(defaultCompanyContent);
    expect(clone.website).not.toBe(defaultCompanyContent.website);
    expect(clone.pages.privacy.sections).not.toBe(defaultCompanyContent.pages.privacy.sections);
  });
});
