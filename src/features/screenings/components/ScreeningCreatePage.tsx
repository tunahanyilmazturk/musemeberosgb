import { isValidTestItem } from "@/features/tests/data/test-item-validation";
import type { Offer } from "@/features/offers/data/offers-data";
import { useState } from "react";

import {
  Building2,
  CalendarDays,
  Check,
  ClipboardCheck,
  FileText,
  FlaskConical,
  ScrollText,
  Users,
  Wallet,
  Wrench,
} from "lucide-react";

import { ModalShell } from "@/components/layout/ModalShell";
import { WizardShell, type WizardStep } from "@/components/layout/WizardShell";
import {
  coveragePercent,
  loadCompanies,
} from "@/features/companies/data/companies-data";
import {
  loadEquipment,
  type Equipment,
} from "@/features/equipment/data/equipment-data";
import { CoverTemplateManager } from "@/features/offers/components/CoverTemplateManager";
import type { ScreeningFormValues } from "@/features/screenings/components/ScreeningFormModal";
import { ScreeningStepCompany } from "@/features/screenings/components/steps/ScreeningStepCompany";
import { ScreeningStepPlanning } from "@/features/screenings/components/steps/ScreeningStepPlanning";
import type { ScreeningSelectedItem } from "@/features/screenings/components/steps/ScreeningSelectedItemRow";
import { ScreeningStepSummary } from "@/features/screenings/components/steps/ScreeningStepSummary";
import { ScreeningStepConditions } from "@/features/screenings/components/steps/ScreeningStepConditions";
import { ScreeningStepCover } from "@/features/screenings/components/steps/ScreeningStepCover";
import { ScreeningStepEquipment } from "@/features/screenings/components/steps/ScreeningStepEquipment";
import { ScreeningStepPricing } from "@/features/screenings/components/steps/ScreeningStepPricing";
import { ScreeningStepTeamMembers } from "@/features/screenings/components/steps/ScreeningStepTeamMembers";
import { ScreeningStepTests } from "@/features/screenings/components/steps/ScreeningStepTests";
import {
  allScreeningSessions,
  buildScreeningConditions,
  buildScreeningTitle,
  isScheduleSessionsValid,
  loadScreeningCoverTemplates,
  loadScreenings,
  renderScreeningCoverTemplate,
  saveScreeningCoverTemplates,
  scheduleEnd,
  scheduleSessionsOverlap,
  screeningPricingTotals,
  screeningScheduleLabel,
  sessionsDurationMinutes,
  type ScreeningCondition,
  type ScreeningCoverTemplate,
  type ScreeningScheduleSession,
  type ScreeningType,
} from "@/features/screenings/data/screenings-data";
import { loadTeam, type TeamMember } from "@/features/team/data/team-data";
import {
  loadTests,
  type ScreeningTest,
} from "@/features/tests/data/tests-data";
import {
  loadTestPackages,
  type TestPackage,
} from "@/features/tests/data/test-packages-data";
import { formatMoney, todayIso } from "@/lib/format";

const steps: WizardStep[] = [
  {
    id: "firma",
    label: "Firma Bilgileri",
    description: "Firma ve tarama türü",
    icon: Building2,
  },
  {
    id: "testler",
    label: "Test Seçimi",
    description: "Test kataloğu ve içerik",
    icon: FlaskConical,
  },
  {
    id: "planlama",
    label: "Planlama",
    description: "Tarih aralığı, saat ve konum",
    icon: CalendarDays,
  },
  {
    id: "ekip",
    label: "Ekip Seçimi",
    description: "Sorumlu ekip atanması",
    icon: Users,
  },
  {
    id: "ekipman",
    label: "Ekipman Seçimi",
    description: "Cihaz ve araç seçimi",
    icon: Wrench,
  },
  {
    id: "fiyat",
    label: "Fiyatlandırma",
    description: "Birim fiyat, KDV ve indirim",
    icon: Wallet,
  },
  {
    id: "kosullar",
    label: "Koşullar",
    description: "Tarama şartları ve maddeler",
    icon: FileText,
  },
  {
    id: "onyazi",
    label: "Önyazı",
    description: "Tarama ön yazısı ve şablonlar",
    icon: ScrollText,
  },
  {
    id: "ozet",
    label: "Özet ve Onay",
    description: "Kayıt öncesi son kontrol",
    icon: ClipboardCheck,
  },
];

function valuesSessions(
  values: ScreeningFormValues,
): ScreeningScheduleSession[] {
  return [
    {
      date: values.date,
      time: values.time,
      endDate: values.endDate ?? values.date,
      endTime: values.endTime ?? values.time,
    },
    ...(values.extraSessions ?? []),
  ];
}

function durationMinutesFromValues(values: ScreeningFormValues): number {
  return (
    sessionsDurationMinutes(valuesSessions(values)) ||
    Number.parseInt(values.durationMinutes, 10) ||
    0
  );
}

export function ScreeningCreatePage({
  defaultDurationMinutes,
  defaultVatRate,
  currency,
  paymentDays,
  initialDate,
  sourceOffer,
  onBack,
  onSave,
}: {
  defaultDurationMinutes: number;
  defaultVatRate: number;
  currency: string;
  paymentDays: string;
  initialDate?: string;
  sourceOffer?: Offer;
  onBack: () => void;
  onSave: (values: ScreeningFormValues) => void;
}) {
  const [companies] = useState(loadCompanies);
  const [teamMembers] = useState(loadTeam);
  const [equipment] = useState(loadEquipment);
  const [allTests] = useState(loadTests);
  const [testPackages] = useState(loadTestPackages);

  const firstCompany = sourceOffer
    ? companies.find((company) => company.name === sourceOffer.companyName)
    : companies[0];
  const initialCount = String(
    sourceOffer?.employeeCount ?? firstCompany?.employeeCount ?? "",
  );
  const initialType = sourceOffer?.offerType ?? "ise-giris";
  const firstActiveMember =
    teamMembers.find((member) => member.status === "aktif") ?? teamMembers[0];

  const [values, setValues] = useState<ScreeningFormValues>(() => {
    const startDate =
      initialDate && /^\d{4}-\d{2}-\d{2}$/.test(initialDate)
        ? initialDate
        : todayIso();
    const initialEnd = scheduleEnd(startDate, "09:00", defaultDurationMinutes);
    return {
      companyName: firstCompany?.name ?? "",
      title: buildScreeningTitle(
        firstCompany?.name ?? "",
        initialType,
        startDate,
      ),
      type: initialType,
      tests: sourceOffer?.tests ?? [],
      testItems: sourceOffer?.testItems ?? [],
      teamMembers: firstActiveMember ? [firstActiveMember.name] : [],
      equipmentIds: [],
      equipmentNames: [],
      date: startDate,
      time: "09:00",
      endDate: initialEnd.endDate,
      endTime: initialEnd.endTime,
      extraSessions: [],
      unitPrice: sourceOffer ? String(sourceOffer.unitPrice) : "",
      vatRate: sourceOffer?.vatRate ?? defaultVatRate,
      discountRate: sourceOffer?.discountRate ?? 0,
      discountType: sourceOffer?.discountType ?? "percent",
      discountAmount: sourceOffer?.discountAmount ?? 0,
      coverLetter: "",
      conditions: [],
      location: firstCompany ? `${firstCompany.city} • Tesis` : "",
      employeeCount: initialCount,
      assignedTeam: firstActiveMember?.name ?? "",
      durationMinutes: String(defaultDurationMinutes),
      status: "planlandi",
      notes: sourceOffer?.notes ?? "",
    };
  });
  const [currentStep, setCurrentStep] = useState(0);
  const [titleEdited, setTitleEdited] = useState(false);
  const [testSearch, setTestSearch] = useState("");
  const [testCategory, setTestCategory] = useState("all");
  const [selectedItems, setSelectedItems] = useState<ScreeningSelectedItem[]>(
    () =>
      sourceOffer?.testItems?.length
        ? sourceOffer.testItems.map((item) => ({
            name: item.name,
            qty: String(item.qty),
            price: String(item.price),
          }))
        : (sourceOffer?.tests ?? []).map((name) => ({
            name,
            qty: initialCount,
            price: String(
              allTests.find((test) => test.name === name)?.price ?? "",
            ),
          })),
  );
  const [bulkQty, setBulkQty] = useState(() => initialCount);
  const [conditionsEdited, setConditionsEdited] = useState(false);
  const [newConditionText, setNewConditionText] = useState("");
  const [coverTemplates, setCoverTemplates] = useState(
    loadScreeningCoverTemplates,
  );
  const [coverTemplateId, setCoverTemplateId] = useState(
    () => loadScreeningCoverTemplates()[0]?.id ?? "resmi",
  );
  const [coverManagerOpen, setCoverManagerOpen] = useState(false);
  const [coverEdited, setCoverEdited] = useState(false);
  const selectedCoverTemplate =
    coverTemplates.find((template) => template.id === coverTemplateId) ??
    coverTemplates[0];

  const selectedCompany = companies.find(
    (company) => company.name === values.companyName,
  );
  const coverage = selectedCompany ? coveragePercent(selectedCompany) : 0;
  const employeeNumber = Number.parseInt(values.employeeCount, 10) || 0;
  const durationNumber = durationMinutesFromValues(values);
  const selectedTeamNames = values.teamMembers ?? [];
  const selectedEquipmentIds = values.equipmentIds ?? [];

  const estimatedTotal = selectedItems.reduce((sum, item) => {
    const qty = Number.parseInt(item.qty, 10) || 0;
    const price = Number.parseFloat(item.price.replace(",", ".")) || 0;
    return sum + qty * price;
  }, 0);
  const estimatedUnitPrice =
    employeeNumber > 0
      ? Math.round((estimatedTotal / employeeNumber) * 100) / 100
      : estimatedTotal;
  const totalTestQty = selectedItems.reduce(
    (sum, item) => sum + (Number.parseInt(item.qty, 10) || 0),
    0,
  );

  const unitPriceNumber =
    Number.parseFloat((values.unitPrice ?? "").replace(",", ".")) || 0;
  const discountRate = values.discountRate ?? 0;
  const discountType = values.discountType ?? "percent";
  const discountAmountValue = values.discountAmount ?? 0;
  const isDiscountActive =
    discountType === "amount" ? discountAmountValue > 0 : discountRate > 0;
  const pricingTotals = screeningPricingTotals({
    employeeCount: employeeNumber,
    unitPrice: unitPriceNumber,
    vatRate: values.vatRate ?? defaultVatRate,
    discountRate,
    discountType,
    discountAmount: discountAmountValue,
  });

  function pricingFrom(v: ScreeningFormValues) {
    const emp = Number.parseInt(v.employeeCount, 10) || 0;
    const unit = Number.parseFloat((v.unitPrice ?? "").replace(",", ".")) || 0;
    const dRate = v.discountRate ?? 0;
    const dType = v.discountType ?? "percent";
    const dAmount = v.discountAmount ?? 0;
    const active = dType === "amount" ? dAmount > 0 : dRate > 0;
    return {
      unitPrice: unit,
      totals: screeningPricingTotals({
        employeeCount: emp,
        unitPrice: unit,
        vatRate: v.vatRate ?? defaultVatRate,
        discountRate: dRate,
        discountType: dType,
        discountAmount: dAmount,
      }),
      discountText: active
        ? dType === "amount"
          ? formatMoney(dAmount, currency)
          : `%${dRate}`
        : undefined,
    };
  }

  function packageNameFrom(v: ScreeningFormValues): string {
    const names = v.tests ?? [];
    if (names.length === 1) {
      return names[0];
    }
    if (names.length > 1) {
      return `${names[0]} + ${names.length - 1} test daha`;
    }
    return buildScreeningTitle("", v.type ?? "ise-giris");
  }

  function conditionsContextFrom(v: ScreeningFormValues) {
    const pricing = pricingFrom(v);
    return {
      companyName: v.companyName,
      screeningType: (v.type ?? "ise-giris") as ScreeningType,
      employeeCount: Number.parseInt(v.employeeCount, 10) || 0,
      tests: v.tests ?? [],
      packageName: packageNameFrom(v),
      date: v.date,
      scheduleLabel: screeningScheduleLabel({
        date: v.date,
        time: v.time,
        endDate: v.endDate,
        endTime: v.endTime,
        durationMinutes: durationMinutesFromValues(v),
        extraSessions: v.extraSessions,
      }).timeLabel,
      location: v.location,
      teamCount: (v.teamMembers ?? []).length,
      equipmentCount: (v.equipmentIds ?? []).length,
      paymentDays,
      unitPrice: pricing.unitPrice,
      vatRate: v.vatRate ?? defaultVatRate,
      subtotal: pricing.totals.subtotal,
      grandTotal: pricing.totals.grandTotal,
      discountText: pricing.discountText,
      currency,
    };
  }

  function coverContextFrom(v: ScreeningFormValues) {
    const pricing = pricingFrom(v);
    return {
      companyName: v.companyName,
      screeningType: (v.type ?? "ise-giris") as ScreeningType,
      employeeCount: Number.parseInt(v.employeeCount, 10) || 0,
      packageName: packageNameFrom(v),
      tests: v.tests ?? [],
      date: v.date,
      endDate: v.endDate ?? v.date,
      paymentDays,
      currency,
      unitPrice: pricing.unitPrice,
      grandTotal: pricing.totals.grandTotal,
      discountText: pricing.discountText,
    };
  }

  const conditions: ScreeningCondition[] = conditionsEdited
    ? (values.conditions ?? [])
    : buildScreeningConditions(conditionsContextFrom(values));
  const enabledConditions = conditions.filter(
    (condition) => condition.enabled && condition.text.trim(),
  );

  const derivedCoverLetter = renderScreeningCoverTemplate(
    selectedCoverTemplate?.body ?? "",
    coverContextFrom(values),
  );
  const coverText = coverEdited
    ? (values.coverLetter ?? "")
    : derivedCoverLetter;
  const selectedEquipment = equipment.filter((item) =>
    selectedEquipmentIds.includes(item.id),
  );

  const [existingScreenings] = useState(loadScreenings);
  const teamConflicts: Record<string, string> = {};
  const equipmentConflicts: Record<number, string> = {};
  {
    const currentSessions = valuesSessions(values);
    const overlappingCompany = (
      predicate: (screening: (typeof existingScreenings)[number]) => boolean,
    ) =>
      existingScreenings.find(
        (screening) =>
          (screening.status === "planlandi" || screening.status === "devam") &&
          predicate(screening) &&
          scheduleSessionsOverlap(
            allScreeningSessions(screening),
            currentSessions,
          ),
      )?.companyName;
    teamMembers.forEach((member) => {
      const company = overlappingCompany(
        (screening) =>
          (screening.teamMembers ?? []).includes(member.name) ||
          screening.assignedTeam === member.name,
      );
      if (company) {
        teamConflicts[member.name] = company;
      }
    });
    equipment.forEach((item) => {
      const company = overlappingCompany(
        (screening) =>
          (screening.equipmentIds ?? []).includes(item.id) ||
          (screening.equipmentNames ?? []).includes(item.name),
      );
      if (company) {
        equipmentConflicts[item.id] = company;
      }
    });
  }

  const availableTests = allTests.filter((test) => {
    if (test.status !== "aktif") {
      return false;
    }
    if (selectedItems.some((item) => item.name === test.name)) {
      return false;
    }
    const query = testSearch.trim().toLocaleLowerCase("tr-TR");
    if (!query) {
      return true;
    }
    return `${test.name} ${test.category}`
      .toLocaleLowerCase("tr-TR")
      .includes(query);
  });

  const filteredTests = availableTests.filter(
    (test) => testCategory === "all" || test.category === testCategory,
  );

  const categoryOf = (name: string) =>
    allTests.find((test) => test.name === name)?.category ?? "";

  const summaryChecks = [
    {
      label: "Firma",
      ok: values.companyName.trim() !== "" && values.title.trim() !== "",
      stepIndex: 0,
    },
    {
      label: `Testler (${selectedItems.length})`,
      ok: selectedItems.length > 0,
      stepIndex: 1,
    },
    {
      label: "Planlama",
      ok:
        values.date !== "" &&
        values.time !== "" &&
        (values.endDate ?? "") !== "" &&
        (values.endTime ?? "") !== "" &&
        durationMinutesFromValues(values) > 0 &&
        isScheduleSessionsValid(valuesSessions(values)) &&
        employeeNumber > 0,
      stepIndex: 2,
    },
    {
      label: `Ekip (${selectedTeamNames.length})`,
      ok: selectedTeamNames.length > 0,
      stepIndex: 3,
    },
    {
      label: "Fiyat",
      ok: unitPriceNumber > 0,
      stepIndex: 5,
    },
    {
      label: `Koşullar (${enabledConditions.length})`,
      ok: enabledConditions.length > 0,
      stepIndex: 6,
    },
    {
      label: "Önyazı",
      ok: coverText.trim() !== "",
      stepIndex: 7,
    },
  ];

  function update<K extends keyof ScreeningFormValues>(
    key: K,
    value: ScreeningFormValues[K],
  ) {
    setValues((current) => ({ ...current, [key]: value }));
  }

  function handleFieldChange<K extends keyof ScreeningFormValues>(
    key: K,
    value: ScreeningFormValues[K],
  ) {
    update(key, value);
    if (!sourceOffer && key === "employeeCount" && selectedItems.length > 0) {
      const nextEmployee = Number.parseInt(value as string, 10) || 0;
      if (nextEmployee > 0) {
        const nextUnitPrice =
          Math.round((estimatedTotal / nextEmployee) * 100) / 100;
        setValues((current) => ({
          ...current,
          unitPrice: String(nextUnitPrice),
        }));
      }
    }
    if (key === "date" && !titleEdited) {
      const nextDate = value as string;
      setValues((current) => ({
        ...current,
        title: buildScreeningTitle(
          current.companyName,
          current.type ?? "ise-giris",
          nextDate,
        ),
      }));
    }
  }

  function handleCompanyChange(name: string) {
    const company = companies.find((entry) => entry.name === name);
    const nextEmployeeCount = company ? company.employeeCount : employeeNumber;
    if (company) {
      setBulkQty(String(company.employeeCount));
    }
    setValues((current) => ({
      ...current,
      companyName: name,
      title: titleEdited
        ? current.title
        : buildScreeningTitle(name, current.type ?? "ise-giris", current.date),
      employeeCount: company
        ? String(company.employeeCount)
        : current.employeeCount,
      unitPrice:
        selectedItems.length > 0 && nextEmployeeCount > 0
          ? String(Math.round((estimatedTotal / nextEmployeeCount) * 100) / 100)
          : current.unitPrice,
      location: company ? `${company.city} • Tesis` : current.location,
    }));
  }

  function handleTypeChange(type: ScreeningType) {
    setValues((current) => ({
      ...current,
      type,
      title: titleEdited
        ? current.title
        : buildScreeningTitle(current.companyName, type, current.date),
    }));
  }

  function syncSelection(nextItems: ScreeningSelectedItem[]) {
    setSelectedItems(nextItems);
    const nextTotal = nextItems.reduce((sum, item) => {
      const qty = Number.parseInt(item.qty, 10) || 0;
      const price = Number.parseFloat(item.price.replace(",", ".")) || 0;
      return sum + qty * price;
    }, 0);
    const nextUnitPrice =
      employeeNumber > 0
        ? Math.round((nextTotal / employeeNumber) * 100) / 100
        : nextTotal;
    setValues((current) => ({
      ...current,
      tests: nextItems.map((item) => item.name),
      testItems: nextItems.map((item) => ({
        name: item.name,
        qty: Number.parseInt(item.qty, 10) || 0,
        price: Number.parseFloat(item.price.replace(",", ".")) || 0,
      })),
      unitPrice:
        !sourceOffer && nextItems.length > 0
          ? String(nextUnitPrice)
          : current.unitPrice,
    }));
  }

  function defaultQtyValue() {
    return Math.min(
      9999,
      Math.max(1, Number.parseInt(bulkQty, 10) || employeeNumber || 1),
    );
  }

  function toggleTest(test: ScreeningTest) {
    const exists = selectedItems.some((item) => item.name === test.name);
    const nextItems = exists
      ? selectedItems.filter((item) => item.name !== test.name)
      : [
          ...selectedItems,
          {
            name: test.name,
            qty: String(defaultQtyValue()),
            price: String(test.price),
          },
        ];
    syncSelection(nextItems);
  }

  function removeTest(name: string) {
    syncSelection(selectedItems.filter((item) => item.name !== name));
  }

  function addAllFilteredTests() {
    if (filteredTests.length === 0) {
      return;
    }
    const qty = String(defaultQtyValue());
    syncSelection([
      ...selectedItems,
      ...filteredTests.map((test) => ({
        name: test.name,
        qty,
        price: String(test.price),
      })),
    ]);
  }

  function addPackageTests(pkg: TestPackage) {
    const additions = pkg.items
      .filter(
        (item) =>
          !selectedItems.some((selected) => selected.name === item.name),
      )
      .map((item) => ({
        name: item.name,
        qty: String(item.qty),
        price: String(item.price),
      }));
    if (additions.length === 0) {
      return;
    }
    syncSelection([...selectedItems, ...additions]);
  }

  function applyBulkQty() {
    const value = defaultQtyValue();
    setBulkQty(String(value));
    if (selectedItems.length === 0) {
      return;
    }
    syncSelection(
      selectedItems.map((item) => ({ ...item, qty: String(value) })),
    );
  }

  function updateItem(
    name: string,
    patch: Partial<{ qty: string; price: string }>,
  ) {
    syncSelection(
      selectedItems.map((item) =>
        item.name === name ? { ...item, ...patch } : item,
      ),
    );
  }

  function adjustQty(name: string, delta: number) {
    const item = selectedItems.find((entry) => entry.name === name);
    if (!item) {
      return;
    }
    const currentQty = Number.parseInt(item.qty, 10) || 0;
    const nextQty = Math.min(9999, Math.max(1, currentQty + delta));
    updateItem(name, { qty: String(nextQty) });
  }

  function clearTests() {
    syncSelection([]);
  }

  function toggleTeamMember(member: TeamMember) {
    if (member.status !== "aktif") {
      return;
    }
    const next = selectedTeamNames.includes(member.name)
      ? selectedTeamNames.filter((name) => name !== member.name)
      : [...selectedTeamNames, member.name];
    setValues((current) => ({
      ...current,
      teamMembers: next,
      assignedTeam: next[0] ?? "",
    }));
  }

  function toggleEquipment(item: Equipment) {
    if (item.status !== "calisir") {
      return;
    }
    const nextIds = selectedEquipmentIds.includes(item.id)
      ? selectedEquipmentIds.filter((id) => id !== item.id)
      : [...selectedEquipmentIds, item.id];
    setValues((current) => ({
      ...current,
      equipmentIds: nextIds,
      equipmentNames: equipment
        .filter((entry) => nextIds.includes(entry.id))
        .map((entry) => entry.name),
    }));
  }

  function setResponsibleTeamMember(name: string) {
    setValues((current) => {
      const rest = (current.teamMembers ?? []).filter(
        (entry) => entry !== name,
      );
      const next = [name, ...rest];
      return { ...current, teamMembers: next, assignedTeam: name };
    });
  }

  function selectTeamMembers(members: TeamMember[]) {
    const names = members
      .filter((member) => member.status === "aktif")
      .map((member) => member.name);
    setValues((current) => {
      const next = [...(current.teamMembers ?? [])];
      names.forEach((name) => {
        if (!next.includes(name)) {
          next.push(name);
        }
      });
      return { ...current, teamMembers: next, assignedTeam: next[0] ?? "" };
    });
  }

  function clearTeamSelection() {
    setValues((current) => ({
      ...current,
      teamMembers: [],
      assignedTeam: "",
    }));
  }

  function selectEquipmentItems(items: Equipment[]) {
    const idsToAdd = items
      .filter((item) => item.status === "calisir")
      .map((item) => item.id);
    setValues((current) => {
      const nextIds = [...(current.equipmentIds ?? [])];
      idsToAdd.forEach((id) => {
        if (!nextIds.includes(id)) {
          nextIds.push(id);
        }
      });
      return {
        ...current,
        equipmentIds: nextIds,
        equipmentNames: equipment
          .filter((entry) => nextIds.includes(entry.id))
          .map((entry) => entry.name),
      };
    });
  }

  function clearEquipmentSelection() {
    setValues((current) => ({
      ...current,
      equipmentIds: [],
      equipmentNames: [],
    }));
  }

  function updateConditions(next: ScreeningCondition[]) {
    setConditionsEdited(true);
    update("conditions", next);
  }

  function toggleCondition(id: string) {
    updateConditions(
      conditions.map((condition) =>
        condition.id === id
          ? { ...condition, enabled: !condition.enabled }
          : condition,
      ),
    );
  }

  function updateConditionText(id: string, text: string) {
    updateConditions(
      conditions.map((condition) =>
        condition.id === id ? { ...condition, text } : condition,
      ),
    );
  }

  function deleteCondition(id: string) {
    updateConditions(conditions.filter((condition) => condition.id !== id));
  }

  function addCondition() {
    const text = newConditionText.trim();
    if (!text) {
      return;
    }
    updateConditions([
      ...conditions,
      { id: `condition-${Date.now()}`, text, enabled: true },
    ]);
    setNewConditionText("");
  }

  function setAllConditionsEnabled(enabled: boolean) {
    updateConditions(
      conditions.map((condition) => ({ ...condition, enabled })),
    );
  }

  function regenerateConditions() {
    setConditionsEdited(false);
  }

  function handleCoverTemplatesChange(next: ScreeningCoverTemplate[]) {
    setCoverTemplates(next);
    saveScreeningCoverTemplates(next);
    if (!next.some((template) => template.id === coverTemplateId)) {
      const first = next[0];
      if (first) {
        setCoverTemplateId(first.id);
        setCoverEdited(false);
      }
    }
  }

  function handleCoverTemplateSaved(template: ScreeningCoverTemplate) {
    if (template.id === coverTemplateId) {
      setCoverEdited(false);
    }
  }

  const itemsValid = selectedItems.every(isValidTestItem);
  const hints = [
    "Firma ve başlık seçin",
    "Test seçin, adet ve fiyatları kontrol edin",
    "Kişi sayısını ve seans saatlerini kontrol edin",
    "En az bir kişi atayın",
    "",
    "Kişi başı fiyatı kontrol edin",
  ];
  const stepValid = [
    values.companyName.trim() !== "" && values.title.trim() !== "",
    selectedItems.length > 0 && itemsValid,
    values.date !== "" &&
      values.time !== "" &&
      (values.endDate ?? "") !== "" &&
      (values.endTime ?? "") !== "" &&
      durationMinutesFromValues(values) > 0 &&
      isScheduleSessionsValid(valuesSessions(values)) &&
      employeeNumber > 0,
    selectedTeamNames.length > 0,
    true,
    unitPriceNumber > 0,
    true,
    true,
    true,
  ];

  function handleNext() {
    if (currentStep === steps.length - 1) {
      onSave({
        ...values,
        title: values.title.trim(),
        companyName: values.companyName.trim(),
        assignedTeam: selectedTeamNames[0] ?? values.assignedTeam,
        durationMinutes: String(durationNumber),
        tests: selectedItems.map((item) => item.name),
        testItems: selectedItems.map((item) => ({
          name: item.name,
          qty: Number.parseInt(item.qty, 10) || 0,
          price: Number.parseFloat(item.price.replace(",", ".")) || 0,
        })),
        conditions,
        coverLetter: coverText,
      });
      return;
    }
    setCurrentStep((step) => Math.min(step + 1, steps.length - 1));
  }

  return (
    <>
      <WizardShell
        title="Yeni Tarama Oluştur"
        description={
          sourceOffer
            ? `${sourceOffer.code ?? sourceOffer.packageName} · ${sourceOffer.testItems?.length ? "Teklif bilgileri aktarıldı." : "Kişi başı teklif fiyatı korundu. Eksik kalem fiyatları için katalog tahminlerini ve miktarları kontrol edin."}`
            : `${values.companyName} · ${employeeNumber} kişi · ${selectedItems.length} test · KDV dahil ${formatMoney(pricingTotals.grandTotal, currency)}`
        }
        backLabel="Taramalara Dön"
        steps={steps.map((step, index) => ({
          ...step,
          hint: hints[index],
          valid: stepValid[index] ?? false,
        }))}
        currentStep={currentStep}
        onSelectStep={(index) => setCurrentStep(index)}
        onBack={onBack}
        onCancel={onBack}
        onPrevious={() => setCurrentStep((step) => Math.max(step - 1, 0))}
        onNext={handleNext}
        nextLabel={
          currentStep === steps.length - 1 ? "Taramayı Kaydet" : "Devam Et"
        }
        nextDisabled={
          currentStep === steps.length - 1
            ? !stepValid.every(Boolean)
            : !stepValid[currentStep]
        }
        nextIcon={currentStep === steps.length - 1 ? Check : undefined}
      >
        {currentStep === 0 ? (
          <ScreeningStepCompany
            companies={sourceOffer && firstCompany ? [firstCompany] : companies}
            values={values}
            selectedCompany={selectedCompany}
            coverage={coverage}
            onCompanyChange={handleCompanyChange}
            onTitleChange={(title) => {
              setTitleEdited(true);
              update("title", title);
            }}
            onTypeChange={handleTypeChange}
          />
        ) : null}

        {currentStep === 1 ? (
          <ScreeningStepTests
            currency={currency}
            filteredTests={filteredTests}
            selectedItems={selectedItems}
            categoryOf={categoryOf}
            estimatedUnitPrice={estimatedUnitPrice}
            testSearch={testSearch}
            testCategory={testCategory}
            bulkQty={bulkQty}
            onTestSearchChange={setTestSearch}
            onTestCategoryChange={setTestCategory}
            onBulkQtyChange={setBulkQty}
            onApplyBulkQty={applyBulkQty}
            onToggleTest={toggleTest}
            onRemoveTest={removeTest}
            onAddAllFilteredTests={addAllFilteredTests}
            testPackages={testPackages}
            onApplyTestPackage={addPackageTests}
            onClearTests={clearTests}
            onUpdateItem={updateItem}
            onAdjustQty={adjustQty}
          />
        ) : null}

        {currentStep === 2 ? (
          <ScreeningStepPlanning
            values={values}
            employeeNumber={employeeNumber}
            durationNumber={durationNumber}
            onFieldChange={handleFieldChange}
          />
        ) : null}

        {currentStep === 3 ? (
          <ScreeningStepTeamMembers
            teamMembers={teamMembers}
            selectedTeamNames={selectedTeamNames}
            conflicts={teamConflicts}
            onToggleTeamMember={toggleTeamMember}
            onSetResponsible={setResponsibleTeamMember}
            onSelectMembers={selectTeamMembers}
            onClearSelection={clearTeamSelection}
          />
        ) : null}

        {currentStep === 4 ? (
          <ScreeningStepEquipment
            equipment={equipment}
            selectedEquipmentIds={selectedEquipmentIds}
            conflicts={equipmentConflicts}
            onToggleEquipment={toggleEquipment}
            onSelectItems={selectEquipmentItems}
            onClearSelection={clearEquipmentSelection}
          />
        ) : null}

        {currentStep === 5 ? (
          <ScreeningStepPricing
            currency={currency}
            values={values}
            categoryOf={categoryOf}
            selectedItems={selectedItems}
            selectedUnitPrice={estimatedUnitPrice}
            totalQty={totalTestQty}
            employeeNumber={employeeNumber}
            unitPriceNumber={unitPriceNumber}
            totals={pricingTotals}
            discountRate={discountRate}
            discountType={discountType}
            discountAmountValue={discountAmountValue}
            isDiscountActive={isDiscountActive}
            onFieldChange={update}
            onClearTests={clearTests}
            onBackToTests={() => setCurrentStep(1)}
            onUpdateItem={updateItem}
            onAdjustQty={adjustQty}
            onRemoveTest={removeTest}
          />
        ) : null}

        {currentStep === 6 ? (
          <ScreeningStepConditions
            paymentDays={paymentDays}
            conditions={conditions}
            conditionsEdited={conditionsEdited}
            newConditionText={newConditionText}
            onNewConditionTextChange={setNewConditionText}
            onToggleCondition={toggleCondition}
            onUpdateConditionText={updateConditionText}
            onDeleteCondition={deleteCondition}
            onAddCondition={addCondition}
            onSetAllConditionsEnabled={setAllConditionsEnabled}
            onRegenerateConditions={regenerateConditions}
          />
        ) : null}

        {currentStep === 7 ? (
          <ScreeningStepCover
            coverTemplates={coverTemplates}
            activeTemplateId={selectedCoverTemplate?.id}
            coverText={coverText}
            onSelectTemplate={(template) => {
              setCoverTemplateId(template.id);
              setCoverEdited(false);
            }}
            onCoverTextChange={(text) => {
              setCoverEdited(true);
              update("coverLetter", text);
            }}
            onOpenManager={() => setCoverManagerOpen(true)}
          />
        ) : null}

        {currentStep === 8 ? (
          <ScreeningStepSummary
            values={values}
            employeeNumber={employeeNumber}
            selectedItems={selectedItems}
            estimatedTotal={estimatedTotal}
            totalTestQty={totalTestQty}
            selectedTeamNames={selectedTeamNames}
            teamMembers={teamMembers}
            selectedEquipment={selectedEquipment}
            summaryChecks={summaryChecks}
            teamConflicts={teamConflicts}
            equipmentConflicts={equipmentConflicts}
            onJumpToStep={(index) => setCurrentStep(index)}
          />
        ) : null}
      </WizardShell>

      {coverManagerOpen ? (
        <ModalShell
          title="Önyazı Şablonları"
          description="Şablonlarınızı oluşturun, düzenleyin, kopyalayın veya silin. Yer tutucular tarama bilgisiyle otomatik dolar."
          onClose={() => setCoverManagerOpen(false)}
          wide
          className="max-w-3xl"
        >
          <CoverTemplateManager
            templates={coverTemplates}
            onChange={handleCoverTemplatesChange}
            onSaved={handleCoverTemplateSaved}
          />
        </ModalShell>
      ) : null}
    </>
  );
}
