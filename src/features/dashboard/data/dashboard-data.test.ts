import { afterEach, describe, expect, it } from "vitest";

import { getLiveSectionBadges } from "@/features/dashboard/data/dashboard-data";
import { OFFERS_STORAGE_KEY } from "@/features/offers/data/offers-data";
import { SCREENINGS_STORAGE_KEY } from "@/features/screenings/data/screenings-data";

afterEach(() => {
  window.localStorage.removeItem(OFFERS_STORAGE_KEY);
  window.localStorage.removeItem(SCREENINGS_STORAGE_KEY);
});

describe("getLiveSectionBadges", () => {
  it("bekleyen teklif ve aktif tarama sayılarını rozet yapar", () => {
    window.localStorage.setItem(
      OFFERS_STORAGE_KEY,
      JSON.stringify([
        { id: 1, status: "beklemede" },
        { id: 2, status: "taslak" },
        { id: 3, status: "beklemede" },
      ]),
    );
    window.localStorage.setItem(
      SCREENINGS_STORAGE_KEY,
      JSON.stringify([
        {
          id: 1,
          date: "2026-12-15",
          time: "09:00",
          durationMinutes: 60,
          status: "planlandi",
        },
        {
          id: 2,
          date: "2026-12-16",
          time: "09:00",
          durationMinutes: 60,
          status: "devam",
        },
        {
          id: 3,
          date: "2026-12-10",
          time: "09:00",
          durationMinutes: 60,
          status: "tamamlandi",
        },
      ]),
    );

    const badges = getLiveSectionBadges();
    expect(badges.offers).toBe("2");
    expect(badges.screenings).toBe("2");
  });

  it("aktif kayıt yoksa rozet üretmez", () => {
    window.localStorage.setItem(
      OFFERS_STORAGE_KEY,
      JSON.stringify([{ id: 1, status: "kabul" }]),
    );
    window.localStorage.setItem(
      SCREENINGS_STORAGE_KEY,
      JSON.stringify([
        {
          id: 1,
          date: "2026-12-10",
          time: "09:00",
          durationMinutes: 60,
          status: "tamamlandi",
        },
      ]),
    );

    const badges = getLiveSectionBadges();
    expect(badges.offers).toBeUndefined();
    expect(badges.screenings).toBeUndefined();
  });
});
