import { afterEach, describe, expect, it } from "vitest";

import {
  buildActivitySeries,
  buildRiskDistribution,
  DASHBOARD_LAYOUT_STORAGE_KEY,
  DASHBOARD_TASKS_STORAGE_KEY,
  defaultDashboardSectionOrder,
  getLiveSectionBadges,
  initialTasks,
  loadDashboardSectionOrder,
  loadTasks,
  saveDashboardSectionOrder,
  saveTasks,
} from "@/features/dashboard/data/dashboard-data";
import { OFFERS_STORAGE_KEY } from "@/features/offers/data/offers-data";
import { SCREENINGS_STORAGE_KEY } from "@/features/screenings/data/screenings-data";

afterEach(() => {
  window.localStorage.removeItem(OFFERS_STORAGE_KEY);
  window.localStorage.removeItem(SCREENINGS_STORAGE_KEY);
  window.localStorage.removeItem(DASHBOARD_TASKS_STORAGE_KEY);
  window.localStorage.removeItem(DASHBOARD_LAYOUT_STORAGE_KEY);
});

describe("loadDashboardSectionOrder", () => {
  it("kayıt yoksa varsayılan sırayı döner", () => {
    expect(loadDashboardSectionOrder()).toEqual(defaultDashboardSectionOrder);
  });

  it("kayıtlı sırayı okur, eksikleri varsayılanla tamamlar", () => {
    saveDashboardSectionOrder(["tasks", "kpis", "charts"]);
    expect(loadDashboardSectionOrder()).toEqual(["tasks", "kpis", "charts"]);

    window.localStorage.setItem(
      DASHBOARD_LAYOUT_STORAGE_KEY,
      JSON.stringify(["charts", "charts", "bilinmeyen"]),
    );
    expect(loadDashboardSectionOrder()).toEqual(["charts", "kpis", "tasks"]);
  });
});

describe("dashboard görevleri", () => {
  it("başlıksız eski kaydı ayıklarken diğer görevleri korur", () => {
    window.localStorage.setItem(
      DASHBOARD_TASKS_STORAGE_KEY,
      JSON.stringify([
        initialTasks[1],
        { ...initialTasks[0], title: undefined },
      ]),
    );
    expect(loadTasks()).toEqual([initialTasks[1]]);
    saveTasks([]);
    expect(loadTasks()).toEqual([]);
  });
  it("varsayılan görevleri gösterir ve değişiklikleri saklar", () => {
    expect(loadTasks()).toEqual(initialTasks);

    const updatedTasks = initialTasks.map((task) => ({
      ...task,
      done: !task.done,
    }));
    saveTasks(updatedTasks);

    expect(loadTasks()).toEqual(updatedTasks);
  });

  it("bozuk veya geçersiz kayıtları varsayılanlara döndürür", () => {
    window.localStorage.setItem(DASHBOARD_TASKS_STORAGE_KEY, "{invalid");
    expect(loadTasks()).toEqual(initialTasks);

    window.localStorage.setItem(
      DASHBOARD_TASKS_STORAGE_KEY,
      JSON.stringify([{ id: 1, title: "Eksik görev" }]),
    );
    expect(loadTasks()).toEqual(initialTasks);
  });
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

describe("buildActivitySeries", () => {
  const today = new Date(2026, 11, 15);

  it("son 7 günü gün bazında sayar", () => {
    const series = buildActivitySeries(
      [
        { date: "2026-12-15" },
        { date: "2026-12-15" },
        { date: "2026-12-13" },
        { date: "2026-11-01" },
      ],
      "7G",
      today,
    );
    expect(series.values).toHaveLength(7);
    expect(series.values[6]).toBe(2);
    expect(series.values[4]).toBe(1);
    expect(series.total).toBe(3);
    expect(series.trendPercent).toBeNull();
  });

  it("son 12 ayı ay bazında sayar ve eğilim hesaplar", () => {
    const series = buildActivitySeries(
      [
        { date: "2026-12-01" },
        { date: "2026-12-20" },
        { date: "2026-11-05" },
        { date: "2025-12-10" },
        { date: "2025-12-11" },
        { date: "2025-12-12" },
        { date: "2025-12-13" },
      ],
      "12A",
      today,
    );
    expect(series.values).toHaveLength(12);
    expect(series.total).toBe(3);
    expect(series.trendPercent).toBe(-25);
  });
});

describe("buildRiskDistribution", () => {
  it("kapsama oranına göre risk kovalarını dağıtır", () => {
    const buckets = buildRiskDistribution([
      { employeeCount: 100, screenedEmployees: 90 },
      { employeeCount: 100, screenedEmployees: 60 },
      { employeeCount: 100, screenedEmployees: 40 },
      { employeeCount: 100, screenedEmployees: 10 },
    ]);
    expect(buckets.map((bucket) => bucket.count)).toEqual([1, 1, 1, 1]);
    expect(buckets.map((bucket) => bucket.percent)).toEqual([25, 25, 25, 25]);
  });

  it("boş listede sıfır yüzdeler döner", () => {
    const buckets = buildRiskDistribution([]);
    expect(buckets.every((bucket) => bucket.percent === 0)).toBe(true);
  });
});
