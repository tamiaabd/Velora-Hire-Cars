// @vitest-environment jsdom

import * as React from "react";
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { SegmentedControl } from "./segmented-control";

afterEach(cleanup);

describe("SegmentedControl", () => {
  it("uses roving focus and radio-group arrow-key behavior", async () => {
    const user = userEvent.setup();

    function Example() {
      const [value, setValue] = React.useState("light");
      return (
        <SegmentedControl
          label="Color theme"
          value={value}
          onValueChange={setValue}
          options={[
            { value: "light", label: "Light" },
            { value: "dark", label: "Dark" },
            { value: "system", label: "System" },
          ]}
        />
      );
    }

    render(<Example />);
    const light = screen.getByRole<HTMLButtonElement>("radio", { name: "Light" });
    const dark = screen.getByRole<HTMLButtonElement>("radio", { name: "Dark" });
    const system = screen.getByRole<HTMLButtonElement>("radio", { name: "System" });

    expect(light.tabIndex).toBe(0);
    expect(dark.tabIndex).toBe(-1);
    expect(system.tabIndex).toBe(-1);

    light.focus();
    await user.keyboard("{ArrowRight}");

    expect(dark.getAttribute("aria-checked")).toBe("true");
    expect(dark.tabIndex).toBe(0);
    expect(document.activeElement).toBe(dark);
  });
});
