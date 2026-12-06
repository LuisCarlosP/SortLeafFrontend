import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, expect, it } from "vitest";
import AssistantReply from "../src/pages/Classifier/AssistantReply";

afterEach(cleanup);

const rows = [
  "| Material | Where it goes | How to prepare it |",
  "|---|---|---|",
  "| Paper | Paper collection | Keep dry |",
  "| Glass | Collection point | Empty the jar |",
];

it.each(["\n", " "])("renders new and saved comparison tables with accessible cells", (separator) => {
  render(<AssistantReply language="en" text={"Sorting at home\n\n" + rows.join(separator) + "\n\n- Check local rules"} />);
  const region = screen.getByRole("region", { name: "Response table" });
  expect(region.tabIndex).toBe(0);
  const table = within(region).getByRole("table");
  expect(within(table).getAllByRole("columnheader")).toHaveLength(3);
  expect(within(table).getAllByRole("row")).toHaveLength(3);
  expect(within(table).getByRole("cell", { name: "Keep dry" })).toBeTruthy();
  expect(screen.getByRole("listitem").textContent).toBe("Check local rules");
});

it("leaves a pipe example in a fenced code block unchanged", () => {
  const example = rows.join(" ");
  render(<AssistantReply language="es" text={["~~~", example, "~~~"].join("\n")} />);
  expect(screen.queryByRole("table")).toBeNull();
  expect(screen.getByText(example).tagName).toBe("CODE");
});
