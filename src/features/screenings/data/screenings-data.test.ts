import { describe, expect, it } from "vitest";

import {
  allScreeningSessions,
  buildScreeningConditions,
  nextScreeningCode,
  withScreeningCodes,
  type Screening,
  buildScreeningTitle,
  enabledScreeningConditions,
  renderScreeningCoverTemplate,
  screeningPricingTotals,
  formatScreeningDate,
  formatSessionRange,
  formatTimeRange,
  isScheduleSessionsValid,
  scheduleDurationMinutes,
  scheduleEnd,
  scheduleSessionsOverlap,
  screeningCountdown,
  screeningScheduleLabel,
  screeningTestCosts,
  sessionsDurationMinutes,
} from "@/features/screenings/data/screenings-data";

describe("screeningTestCosts", () => {
  it("kalemlerden toplam, kişi başı ve miktar toplamını hesaplar", () => {
    const cost = screeningTestCosts({
      employeeCount: 4,
      tests: ["Albumin", "ALT"],
      testItems: [
        { name: "Albumin", qty: 4, price: 250 },
        { name: "ALT", qty: 2, price: 100 },
      ],
    });
    expect(cost).toEqual({
      testCount: 2,
      totalQty: 6,
      total: 1200,
      unitPrice: 300,
    });
  });

  it("yalnızca test adları varsa maliyeti sıfır sayar", () => {
    const cost = screeningTestCosts({
      employeeCount: 10,
      tests: ["Albumin", "ALT", "AST"],
    });
    expect(cost).toEqual({
      testCount: 3,
      totalQty: 0,
      total: 0,
      unitPrice: 0,
    });
  });

  it("çalışan sayısı sıfırsa kişi başı yerine toplamı döner", () => {
    const cost = screeningTestCosts({
      employeeCount: 0,
      testItems: [{ name: "Albumin", qty: 3, price: 100 }],
    });
    expect(cost.total).toBe(300);
    expect(cost.unitPrice).toBe(300);
  });
});

describe("screeningCountdown", () => {
  const today = new Date("2026-12-15T12:00:00");

  it("tamamlanan ve iptal taramalar için sabit etiket döner", () => {
    expect(screeningCountdown("2026-12-20", "tamamlandi", today)).toEqual({
      tone: "done",
      label: "Tamamlandı",
    });
    expect(screeningCountdown("2026-12-20", "iptal", today)).toEqual({
      tone: "cancelled",
      label: "İptal edildi",
    });
  });

  it("bugün, yarın, yaklaşan ve geciken günleri ayırır", () => {
    expect(screeningCountdown("2026-12-15", "planlandi", today)).toEqual({
      tone: "today",
      label: "Bugün",
    });
    expect(screeningCountdown("2026-12-16", "planlandi", today)).toEqual({
      tone: "upcoming",
      label: "Yarın",
    });
    expect(screeningCountdown("2026-12-20", "devam", today)).toEqual({
      tone: "upcoming",
      label: "5 gün kaldı",
    });
    expect(screeningCountdown("2026-12-10", "planlandi", today)).toEqual({
      tone: "overdue",
      label: "5 gün gecikti",
    });
  });

  it("geçersiz tarihte null döner", () => {
    expect(screeningCountdown("gecersiz", "planlandi", today)).toBeNull();
  });
});

describe("formatScreeningDate", () => {
  it("tarihi gün ay yıl biçiminde biçimlendirir", () => {
    expect(formatScreeningDate("2026-12-05")).toBe("05 Ara 2026");
  });
});

describe("buildScreeningTitle", () => {
  it("firma, tür ve başlangıç tarihini başlığa yazar", () => {
    expect(buildScreeningTitle("Atlas A.Ş.", "ise-giris", "2026-12-15")).toBe(
      "Atlas A.Ş. İşe Giriş Taraması (15 Ara 2026)",
    );
    expect(buildScreeningTitle("Atlas A.Ş.", "periyodik", "2027-01-05")).toBe(
      "Atlas A.Ş. Periyodik Muayene (05 Oca 2027)",
    );
  });

  it("tarih yoksa başlığı tarihsiz kurar", () => {
    expect(buildScreeningTitle("Atlas A.Ş.", "periyodik")).toBe(
      "Atlas A.Ş. Periyodik Muayene",
    );
    expect(buildScreeningTitle("Atlas A.Ş.", "periyodik", "")).toBe(
      "Atlas A.Ş. Periyodik Muayene",
    );
  });

  it("firma yoksa yalnızca tür ve tarihi yazar", () => {
    expect(buildScreeningTitle("", "ise-giris", "2026-12-15")).toBe(
      "İşe Giriş Taraması (15 Ara 2026)",
    );
  });
});

describe("scheduleEnd / scheduleDurationMinutes", () => {
  it("başlangıçtan süre ekleyerek bitişi hesaplar", () => {
    expect(scheduleEnd("2026-12-15", "09:00", 150)).toEqual({
      endDate: "2026-12-15",
      endTime: "11:30",
    });
  });

  it("gece yarısını aşınca bitiş tarihini ertesi güne taşır", () => {
    expect(scheduleEnd("2026-12-15", "22:00", 180)).toEqual({
      endDate: "2026-12-16",
      endTime: "01:00",
    });
  });

  it("tarih ve saatler arasındaki dakika farkını verir", () => {
    expect(
      scheduleDurationMinutes("2026-12-15", "09:00", "2026-12-15", "11:30"),
    ).toBe(150);
    expect(
      scheduleDurationMinutes("2026-12-15", "09:00", "2026-12-16", "09:00"),
    ).toBe(1440);
    expect(
      scheduleDurationMinutes("2026-12-15", "11:00", "2026-12-15", "09:00"),
    ).toBe(0);
  });
});

describe("formatTimeRange", () => {
  it("aynı gün içindeki aralığı saat ve süreyle gösterir", () => {
    expect(formatTimeRange("2026-12-15", "09:00", "2026-12-15", "11:30")).toBe(
      "09:00 – 11:30 • 2 sa 30 dk",
    );
  });

  it("çok günlü aralıkta iki tarihi de yazar", () => {
    expect(formatTimeRange("2026-12-15", "09:00", "2026-12-16", "17:00")).toBe(
      "15 Ara 2026 09:00 – 16 Ara 2026 17:00 • 1 gün 8 sa",
    );
  });
});

describe("screeningScheduleLabel", () => {
  it("tek günlük taramada tarih ve saat aralığı etiketi döner", () => {
    const schedule = screeningScheduleLabel({
      date: "2026-12-15",
      time: "09:00",
      endDate: "2026-12-15",
      endTime: "11:30",
      durationMinutes: 150,
    });
    expect(schedule).toEqual({
      dateLabel: "15 Ara 2026",
      timeLabel: "09:00 – 11:30",
      durationLabel: "2 sa 30 dk",
      multiDay: false,
      endDate: "2026-12-15",
      endTime: "11:30",
      sessionCount: 1,
    });
  });

  it("bitiş alanları yoksa süreden türetir", () => {
    const schedule = screeningScheduleLabel({
      date: "2026-12-15",
      time: "09:00",
      durationMinutes: 120,
    });
    expect(schedule.endDate).toBe("2026-12-15");
    expect(schedule.endTime).toBe("11:00");
    expect(schedule.dateLabel).toBe("15 Ara 2026");
    expect(schedule.timeLabel).toBe("09:00 – 11:00");
  });

  it("çok günlü taramada tarih aralığını ve bitiş gününü gösterir", () => {
    const schedule = screeningScheduleLabel({
      date: "2026-12-15",
      time: "09:00",
      endDate: "2026-12-16",
      endTime: "17:00",
      durationMinutes: 1920,
    });
    expect(schedule.multiDay).toBe(true);
    expect(schedule.dateLabel).toBe("15 Ara 2026 – 16 Ara 2026");
    expect(schedule.timeLabel).toBe("09:00 – 16 Ara 2026 17:00");
    expect(schedule.durationLabel).toBe("1 gün 8 sa");
  });
});

describe("çoklu saat aralıkları (vardiyalar)", () => {
  const morning = {
    date: "2026-12-15",
    time: "08:00",
    endDate: "2026-12-15",
    endTime: "12:00",
  };
  const evening = {
    date: "2026-12-15",
    time: "18:00",
    endDate: "2026-12-15",
    endTime: "22:00",
  };

  it("oturum aralığını gün içi ve çok günlü biçimlendirir", () => {
    expect(formatSessionRange(morning)).toBe("08:00 – 12:00");
    expect(
      formatSessionRange({
        date: "2026-12-15",
        time: "22:00",
        endDate: "2026-12-16",
        endTime: "02:00",
      }),
    ).toBe("15 Ara 2026 22:00 – 16 Ara 2026 02:00");
  });

  it("toplam süreyi tüm aralıkların toplamı olarak hesaplar", () => {
    expect(sessionsDurationMinutes([morning, evening])).toBe(480);
  });

  it("çakışmayan vardiyaları geçerli, çakışanları geçersiz sayar", () => {
    expect(isScheduleSessionsValid([morning, evening])).toBe(true);
    expect(
      isScheduleSessionsValid([
        morning,
        { ...evening, time: "11:00", endTime: "13:00" },
      ]),
    ).toBe(false);
    expect(isScheduleSessionsValid([{ ...morning, endTime: "07:00" }])).toBe(
      false,
    );
    expect(isScheduleSessionsValid([])).toBe(false);
  });

  it("tüm oturumları başlangıç sırasına göre döner", () => {
    const sessions = allScreeningSessions({
      date: "2026-12-15",
      time: "18:00",
      endDate: "2026-12-15",
      endTime: "22:00",
      durationMinutes: 240,
      extraSessions: [morning],
    });
    expect(sessions).toEqual([morning, evening]);
  });

  it("farklı vardiya kümelerinin çakışmasını bulur", () => {
    const nextDay = {
      date: "2026-12-16",
      time: "18:00",
      endDate: "2026-12-16",
      endTime: "22:00",
    };
    expect(scheduleSessionsOverlap([morning], [evening])).toBe(false);
    expect(scheduleSessionsOverlap([morning], [nextDay])).toBe(false);
    expect(
      scheduleSessionsOverlap([morning], [{ ...evening, time: "11:00" }]),
    ).toBe(true);
    expect(
      scheduleSessionsOverlap(
        [morning],
        [
          {
            date: "2026-12-15",
            time: "12:00",
            endDate: "2026-12-15",
            endTime: "13:00",
          },
        ],
      ),
    ).toBe(false);
    expect(scheduleSessionsOverlap([morning], [])).toBe(false);
  });

  it("etikette iki vardiyanın saatlerini ve toplam süreyi gösterir", () => {
    const schedule = screeningScheduleLabel({
      date: "2026-12-15",
      time: "08:00",
      endDate: "2026-12-15",
      endTime: "12:00",
      durationMinutes: 240,
      extraSessions: [evening],
    });
    expect(schedule.sessionCount).toBe(2);
    expect(schedule.timeLabel).toBe("08:00 – 12:00  •  18:00 – 22:00");
    expect(schedule.durationLabel).toBe("8 sa");
    expect(schedule.dateLabel).toBe("15 Ara 2026");
    expect(schedule.multiDay).toBe(false);
    expect(schedule.endTime).toBe("22:00");
  });
});

describe("screeningPricingTotals", () => {
  it("yüzde indirim ve KDV ile genel toplamı hesaplar", () => {
    expect(
      screeningPricingTotals({
        employeeCount: 10,
        unitPrice: 1000,
        vatRate: 20,
        discountRate: 10,
        discountType: "percent",
      }),
    ).toEqual({
      subtotal: 10000,
      discountAmount: 1000,
      netSubtotal: 9000,
      vatAmount: 1800,
      grandTotal: 10800,
    });
  });

  it("tutar indirimi ara toplamı aşamaz", () => {
    const totals = screeningPricingTotals({
      employeeCount: 2,
      unitPrice: 100,
      vatRate: 10,
      discountType: "amount",
      discountAmount: 9999,
    });
    expect(totals.discountAmount).toBe(200);
    expect(totals.grandTotal).toBe(0);
  });
});

describe("buildScreeningConditions", () => {
  const baseContext = {
    companyName: "Atlas A.Ş.",
    screeningType: "ise-giris" as const,
    employeeCount: 25,
    tests: ["ALT", "AST"],
    packageName: "İşe Giriş Taraması",
    date: "2026-12-15",
    scheduleLabel: "08:00 – 12:00",
    location: "İstanbul • Tesis",
    teamCount: 3,
    equipmentCount: 2,
    paymentDays: "30",
    unitPrice: 850,
    vatRate: 20,
    subtotal: 21250,
    grandTotal: 25500,
    currency: "TRY",
  };

  it("tarama kapsamı, program ve fiyat maddelerini üretir", () => {
    const conditions = buildScreeningConditions(baseContext);
    const ids = conditions.map((condition) => condition.id);
    expect(ids).toContain("kapsam");
    expect(ids).toContain("program");
    expect(ids).toContain("fiyat");
    expect(ids).toContain("ekipman");
    expect(ids).not.toContain("indirim");
    expect(conditions[0].text).toContain("Atlas A.Ş.");
    expect(conditions[0].text).toContain("25 çalışan");
    expect(
      conditions.find((condition) => condition.id === "program")?.text,
    ).toContain("08:00 – 12:00");
  });

  it("indirim varsa indirim maddesini ekler", () => {
    const conditions = buildScreeningConditions({
      ...baseContext,
      discountText: "%10",
    });
    expect(conditions.map((condition) => condition.id)).toContain("indirim");
  });

  it("enabledScreeningConditions yalnızca etkin maddeleri döner", () => {
    expect(
      enabledScreeningConditions({
        conditions: [
          { id: "a", text: "Madde A", enabled: true },
          { id: "b", text: "Madde B", enabled: false },
          { id: "c", text: "  ", enabled: true },
        ],
      }).map((condition) => condition.id),
    ).toEqual(["a"]);
  });
});

describe("renderScreeningCoverTemplate", () => {
  it("yer tutucuları tarama bilgisiyle doldurur", () => {
    const text = renderScreeningCoverTemplate(
      "{firma} | {tur} | {tarih} | {gecerlilik} | {kisi} | {birim} | {toplam}",
      {
        companyName: "Atlas A.Ş.",
        screeningType: "periyodik",
        employeeCount: 40,
        packageName: "Periyodik Muayene",
        tests: ["ALT"],
        date: "2026-12-15",
        endDate: "2026-12-16",
        paymentDays: "30",
        currency: "TRY",
        unitPrice: 500,
        grandTotal: 24000,
      },
    );
    expect(text).toContain("Atlas A.Ş.");
    expect(text).toContain("Periyodik Muayene");
    expect(text).toContain("15 Ara 2026");
    expect(text).toContain("16 Ara 2026");
    expect(text).toContain("40");
    expect(text).not.toContain("{firma}");
  });
});

describe("tarama kodu", () => {
  const make = (
    id: number,
    date: string,
    time: string,
    code?: string,
  ): Screening => ({ id, date, time, code }) as Screening;

  it("eksik kodları tarihe göre sırayla doldurur", () => {
    const coded = withScreeningCodes([
      make(2, "2026-02-01", "09:00"),
      make(1, "2026-01-01", "10:00"),
      make(3, "2025-12-01", "09:00", "TRM-2025-007"),
    ]);
    expect(coded.find((item) => item.id === 1)?.code).toBe("TRM-2026-001");
    expect(coded.find((item) => item.id === 2)?.code).toBe("TRM-2026-002");
    expect(coded.find((item) => item.id === 3)?.code).toBe("TRM-2025-007");
  });

  it("sonraki kodu yıl bazında en büyük sıranın üstünden verir", () => {
    expect(
      nextScreeningCode(
        [make(1, "2026-01-01", "09:00", "TRM-2026-002")],
        "2026-03-01",
      ),
    ).toBe("TRM-2026-003");
    expect(nextScreeningCode([], "2027-01-01")).toBe("TRM-2027-001");
  });
});
