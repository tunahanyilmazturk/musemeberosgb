import { describe, expect, it } from "vitest";

import {
  BACKUP_STORAGE_KEYS,
  buildBackupPayload,
  parseBackupPayload,
} from "@/lib/backup";

describe("buildBackupPayload", () => {
  it("yalnızca dolu anahtarları toplar", () => {
    const store = new Map([
      ["osgbhub-offers-v2", "[]"],
      ["osgbhub-theme", "dark"],
      ["bilinmeyen-anahtar", "x"],
    ]);
    const payload = buildBackupPayload(
      (key) => store.get(key) ?? null,
      new Date("2026-12-17T10:00:00.000Z"),
    );
    expect(payload.app).toBe("osgbhub");
    expect(payload.version).toBe(1);
    expect(payload.exportedAt).toBe("2026-12-17T10:00:00.000Z");
    expect(payload.data).toEqual({
      "osgbhub-offers-v2": "[]",
      "osgbhub-theme": "dark",
    });
  });
});

describe("parseBackupPayload", () => {
  it("geçerli yedeği izinli anahtarlarla sınırlandırır", () => {
    const text = JSON.stringify({
      app: "osgbhub",
      version: 1,
      exportedAt: "2026-12-17T10:00:00.000Z",
      data: {
        "osgbhub-theme": "dark",
        "zararli-anahtar": "x",
        "osgbhub-offers-v2": 42,
      },
    });
    expect(parseBackupPayload(text)).toEqual({ "osgbhub-theme": "dark" });
  });

  it("uygulama işareti olmayan veya bozuk metni reddeder", () => {
    expect(parseBackupPayload("bozuk-json")).toBeNull();
    expect(
      parseBackupPayload(
        JSON.stringify({ app: "baska-uygulama", version: 1, data: {} }),
      ),
    ).toBeNull();
    expect(
      parseBackupPayload(
        JSON.stringify({ app: "osgbhub", version: 99, data: {} }),
      ),
    ).toBeNull();
  });

  it("yedek anahtar listesi benzersiz kayıtlar içerir", () => {
    expect(new Set(BACKUP_STORAGE_KEYS).size).toBe(BACKUP_STORAGE_KEYS.length);
    expect(BACKUP_STORAGE_KEYS).toContain("osgbhub-screenings-v2");
    expect(BACKUP_STORAGE_KEYS).toContain("osgbhub-demo-password");
  });
});
