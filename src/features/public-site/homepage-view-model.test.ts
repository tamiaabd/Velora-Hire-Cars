import { describe, expect, it } from "vitest";
import { defaultHomepageContent } from "@/features/company-content/defaults/homepage";
import { protectedCompanyFacts } from "@/features/company-content/protected-content";
import { createHomepageViewModel } from "@/features/public-site/homepage-view-model";

describe("createHomepageViewModel", () => {
  it("features the first published airport service and keeps the remaining order", () => {
    const website = structuredClone(defaultHomepageContent);
    website.services = [
      { ...website.services[1], id: "local-first" },
      { ...website.services[0], id: "hidden-airport", published: false },
      { ...website.services[0], id: "published-airport", published: true },
      { ...website.services[2], id: "maxi-last" },
    ];

    const model = createHomepageViewModel(website);

    expect(model.featuredService?.id).toBe("published-airport");
    expect(model.featuredService?.bookingHref).toBe("/booking?preset=airport");
    expect(model.supportingServices.map((service) => service.id)).toEqual([
      "local-first",
      "maxi-last",
    ]);
  });

  it("falls back to the first published service and supports an empty service list", () => {
    const website = structuredClone(defaultHomepageContent);
    website.services = website.services
      .filter((service) => service.icon !== "airport")
      .map((service, index) => ({ ...service, published: index === 0 }));

    expect(createHomepageViewModel(website).featuredService?.id).toBe(website.services[0].id);

    website.services = [];
    const emptyModel = createHomepageViewModel(website);
    expect(emptyModel.featuredService).toBeNull();
    expect(emptyModel.supportingServices).toEqual([]);
  });

  it("keeps CMS ledger rows but appends the protected licence fact", () => {
    const model = createHomepageViewModel(defaultHomepageContent);
    const licence = model.operationalRows.at(-1);

    expect(model.operationalRows.slice(0, -1)).toEqual(
      defaultHomepageContent.infoRows.map((row) => ({ ...row, authoritative: false })),
    );
    expect(licence).toMatchObject({
      id: "protected-bsp-licence",
      authoritative: true,
    });
    expect(licence?.value).toContain(protectedCompanyFacts.bspLicenceNumber);
  });

  it("filters unpublished journey notes and exposes booking catalogue guidance", () => {
    const website = structuredClone(defaultHomepageContent);
    website.articles[0].published = false;

    const model = createHomepageViewModel(website);

    expect(model.articles.some((article) => article.id === website.articles[0].id)).toBe(false);
    expect(model.suitability.map((option) => option.label)).toEqual([
      "Executive Sedan",
      "First Class Sedan",
      "Luxury People Mover",
      "Wheelchair Accessible",
      "Luxury Minibus",
    ]);
  });
});
