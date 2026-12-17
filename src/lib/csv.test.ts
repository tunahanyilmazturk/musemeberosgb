import { describe, expect, it } from "vitest";

import { buildCsv, escapeCsvCell } from "@/lib/csv";

describe("escapeCsvCell", () => {
  it("tırnakları çiftler ve hücreyi sarar", () => {
    expect(escapeCsvCell('A "B" C')).toBe('"A ""B"" C"');
    expect(escapeCsvCell(42)).toBe('"42"');
  });
});

describe("buildCsv", () => {
  it("BOM ile başlar, başlık ve satırları noktalı virgülle birleştirir", () => {
    const csv = buildCsv(
      ["Ad", "Not"],
      [
        ["Atlas", "a;b"],
        ["Beta", "satır"],
      ],
    );
    expect(csv.startsWith("\uFEFF")).toBe(true);
    expect(csv).toContain('"Ad";"Not"');
    expect(csv).toContain('"Atlas";"a;b"');
    expect(csv).toContain('"Beta";"satır"');
  });
});
