// @vitest-environment jsdom

import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { Button, buttonVariants } from "./button";
import { Input } from "./input";

afterEach(cleanup);

describe("public primitive contracts", () => {
  it("provides distinct controlled button variants and sizes", () => {
    // Primary is the champagne-gold CTA surface with graphite text; secondary
    // is the dark-ink / platinum surface. Both must resolve to semantic tokens.
    expect(buttonVariants({ variant: "primary" })).toContain("--ds-color-gold");
    expect(buttonVariants({ variant: "primary" })).toContain("--ds-color-midnight");
    expect(buttonVariants({ variant: "secondary" })).toContain("--ds-color-brand");
    expect(buttonVariants({ variant: "danger" })).toContain("--ds-color-danger");
    expect(buttonVariants({ size: "lg" })).toContain("--ds-control-lg");
  });

  it("owns loading, disabled, and error accessibility states", () => {
    render(
      <>
        <Button loading loadingLabel="Preparing">Send</Button>
        <Input aria-label="Email" invalid />
      </>,
    );

    const button = screen.getByRole<HTMLButtonElement>("button", { name: "Preparing" });
    const input = screen.getByRole<HTMLInputElement>("textbox", { name: "Email" });
    expect(button.disabled).toBe(true);
    expect(button.getAttribute("aria-busy")).toBe("true");
    expect(input.getAttribute("aria-invalid")).toBe("true");
  });
});
