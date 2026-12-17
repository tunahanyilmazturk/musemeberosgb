import { describe, expect, it } from "vitest";

import { nextCalibrationAfterMaintenance } from "@/features/equipment/data/equipment-data";

describe("nextCalibrationAfterMaintenance", () => {
  it("bugünden bir yıl sonrasını ISO olarak döner", () => {
    expect(nextCalibrationAfterMaintenance(new Date(2026, 11, 17))).toBe(
      "2027-12-17",
    );
    expect(nextCalibrationAfterMaintenance(new Date(2026, 0, 5))).toBe(
      "2027-01-05",
    );
  });

  it("artık yıl 29 Şubat'ı bir sonraki yılda 1 Mart'a taşır", () => {
    expect(nextCalibrationAfterMaintenance(new Date(2024, 1, 29))).toBe(
      "2025-03-01",
    );
  });
});
