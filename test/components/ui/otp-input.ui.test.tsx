import { useState } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";

import { OtpInput } from "@/components/ui/otp-input.ui";

function Harness({ initial = "" }: { initial?: string }) {
  const [value, setValue] = useState(initial);
  return (
    <>
      <OtpInput value={value} onChange={setValue} />
      <output>{value}</output>
      <button type="button" onClick={() => setValue("")}>
        reset
      </button>
    </>
  );
}

const boxes = () => screen.getAllByRole<HTMLInputElement>("textbox");
const shown = () => boxes().map((el) => el.value || "_").join("");
const value = () => screen.getByRole("status").textContent;

describe("OtpInput", () => {
  it("types one digit per box and moves on", async () => {
    const user = userEvent.setup();
    render(<Harness />);
    await user.click(boxes()[0]);
    await user.keyboard("112233");
    expect(value()).toBe("112233");
  });

  it("fills every box when the browser autofills the whole code into one", () => {
    render(<Harness />);
    fireEvent.change(boxes()[0], { target: { value: "482931" } });
    expect(value()).toBe("482931");
  });

  it("overwrites a filled box", async () => {
    const user = userEvent.setup();
    render(<Harness initial="123456" />);
    await user.click(boxes()[2]);
    await user.keyboard("9");
    expect(value()).toBe("129456");
    expect(boxes()[3]).toHaveFocus();
  });

  it("moves on when the same digit is typed again", async () => {
    const user = userEvent.setup();
    render(<Harness initial="123456" />);
    await user.click(boxes()[2]);
    await user.keyboard("39");
    expect(value()).toBe("123956");
  });

  it("clears a middle box without shifting the others, then refills it", async () => {
    const user = userEvent.setup();
    render(<Harness initial="123456" />);
    await user.click(boxes()[2]);
    await user.keyboard("{Backspace}");
    expect(shown()).toBe("12_456");
    expect(value()).toBe("12456");
    await user.keyboard("7");
    expect(value()).toBe("127456");
  });

  it("ignores letters and follows a reset from the parent", async () => {
    const user = userEvent.setup();
    render(<Harness initial="123456" />);
    await user.click(boxes()[0]);
    await user.keyboard("a");
    expect(value()).toBe("123456");
    await user.click(screen.getByRole("button", { name: "reset" }));
    expect(shown()).toBe("______");
  });
});
