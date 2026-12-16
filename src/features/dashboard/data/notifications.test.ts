import { afterEach, describe, expect, it } from "vitest";

import {
  buildNotifications,
  loadNotificationsState,
  NOTIFICATIONS_STATE_KEY,
  saveNotificationsState,
} from "@/features/dashboard/data/notifications";

const today = "2026-12-15";

describe("buildNotifications", () => {
  it("gecikmiş ve bugünkü taramaları üretir", () => {
    const items = buildNotifications({
      screenings: [
        {
          id: 1,
          title: "Geciken Tarama",
          companyName: "Atlas",
          date: "2026-12-10",
          status: "planlandi",
        },
        {
          id: 2,
          title: "Bugünkü Tarama",
          companyName: "Atlas",
          date: today,
          status: "devam",
        },
        {
          id: 3,
          title: "Gelecek Tarama",
          companyName: "Atlas",
          date: "2026-12-20",
          status: "planlandi",
        },
        {
          id: 4,
          title: "Tamamlanan",
          companyName: "Atlas",
          date: "2026-12-01",
          status: "tamamlandi",
        },
      ],
      equipment: [],
      offers: [],
      today,
    });
    expect(items.map((item) => item.kind)).toEqual([
      "overdue-screening",
      "today-screening",
    ]);
    expect(items[0].severity).toBe("danger");
    expect(items[0].key).toContain("2026-12-10");
  });

  it("kalibrasyon gecikmiş ve yakın bildirimlerini ayırır", () => {
    const items = buildNotifications({
      screenings: [],
      equipment: [
        { id: 1, name: "Eski Cihaz", nextCalibration: "2026-12-01" },
        { id: 2, name: "Yakın Cihaz", nextCalibration: "2026-12-20" },
        { id: 3, name: "Uzak Cihaz", nextCalibration: "2027-06-01" },
      ],
      offers: [],
      today,
    });
    expect(items.map((item) => item.kind)).toEqual([
      "calibration-overdue",
      "calibration-soon",
    ]);
  });

  it("süresi dolmuş ve 7+ gündür bekleyen teklifleri üretir", () => {
    const items = buildNotifications({
      screenings: [],
      equipment: [],
      offers: [
        {
          id: 1,
          title: "Süresi Dolmuş",
          companyName: "Atlas",
          status: "beklemede",
          validUntil: "2026-12-01",
          offerDate: "2026-11-01",
        },
        {
          id: 2,
          title: "Bekleyen",
          companyName: "Atlas",
          status: "beklemede",
          validUntil: "2027-01-15",
          offerDate: "2026-12-01",
        },
        {
          id: 3,
          title: "Yeni Teklif",
          companyName: "Atlas",
          status: "beklemede",
          validUntil: "2027-01-15",
          offerDate: "2026-12-14",
        },
        {
          id: 4,
          title: "Kabul Edilmiş",
          companyName: "Atlas",
          status: "kabul",
          validUntil: "2026-12-01",
          offerDate: "2026-11-01",
        },
      ],
      today,
    });
    expect(items.map((item) => item.kind)).toEqual([
      "offer-expired",
      "offer-waiting",
    ]);
    expect(items[1].subtitle).toContain("14 gündür");
  });

  it("önem sırasına göre sıralar", () => {
    const items = buildNotifications({
      screenings: [
        {
          id: 9,
          title: "Bugünkü",
          companyName: "Atlas",
          date: today,
          status: "planlandi",
        },
      ],
      equipment: [{ id: 5, name: "Cihaz", nextCalibration: "2026-12-01" }],
      offers: [
        {
          id: 7,
          title: "Bekleyen",
          companyName: "Atlas",
          status: "beklemede",
          validUntil: "2027-01-01",
          offerDate: "2026-11-20",
        },
      ],
      today,
    });
    expect(items.map((item) => item.severity)).toEqual([
      "danger",
      "warning",
      "info",
    ]);
  });
});

describe("bildirim durumu kalıcılığı", () => {
  afterEach(() => {
    window.localStorage.removeItem(NOTIFICATIONS_STATE_KEY);
  });

  it("kayıt yoksa boş durum döner", () => {
    expect(loadNotificationsState()).toEqual({
      readKeys: [],
      dismissedKeys: [],
    });
  });

  it("okundu ve kapatılan anahtarlar kalıcıdır", () => {
    saveNotificationsState({
      readKeys: ["a"],
      dismissedKeys: ["b", "c"],
    });
    expect(loadNotificationsState()).toEqual({
      readKeys: ["a"],
      dismissedKeys: ["b", "c"],
    });
  });
});
