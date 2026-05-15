import { describe, expect, it } from "vitest";
import { validateImageFile } from "../lib/validation/schemas";

describe("validateImageFile", () => {
  it("accepts supported image files", () => {
    const file = new File(["image"], "sample.jpg", { type: "image/jpeg" });
    expect(validateImageFile(file)).toBeNull();
  });

  it("rejects unsupported files", () => {
    const file = new File(["svg"], "sample.svg", { type: "image/svg+xml" });
    expect(validateImageFile(file)?.userMessage).toContain("JPEG");
  });
});
