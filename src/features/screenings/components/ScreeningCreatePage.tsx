import { useState } from "react";

import {
  Building2,
  CalendarDays,
  Check,
  ClipboardCheck,
  FlaskConical,
  Users,
} from "lucide-react";

import { WizardShell, type WizardStep } from "@/components/layout/WizardShell";
import {
  coveragePercent,
  loadCompanies,
} from "@/features/companies/data/companies-data";
import {
  loadEquipment,
  type Equipment,
} from "@/features/equipment/data/equipment-data";
import type { ScreeningFormValues } from "@/features/screenings/components/ScreeningFormModal";
import { ScreeningStepCompany } from "@/features/screenings/components/steps/ScreeningStepCompany";
import { ScreeningStepPlanning } from "@/features/screenings/components/steps/ScreeningStepPlanning";
import type { ScreeningSelectedItem } from "@/features/screenings/components/steps/ScreeningSelectedItemRow";
import { ScreeningStepSummary } from "@/features/screenings/components/steps/ScreeningStepSummary";
import { ScreeningStepTeam } from "@/features/screenings/components/steps/ScreeningStepTeam";
import { ScreeningStepTests } from "@/features/screenings/components/steps/ScreeningStepTests";
import {
  buildScreeningTitle,
  isScheduleSessionsValid,
  scheduleEnd,
  sessionsDurationMinutes,
  type ScreeningScheduleSession,
  type ScreeningType,
} from "@/features/screenings/data/screenings-data";
import { loadTeam, type TeamMember } from "@/features/team/data/team-data";
import {
  loadTests,
  type ScreeningTest,
} from "@/features/tests/data/tests-data";
import { todayIso } from "@/lib/format";

const steps: WizardStep[] = [
  {
    id: "firma",
    label: "Firma Bilgileri",
    description: "Firma, tür ve tarama zamanı",
    icon: Building2,
  },
  {
    id: "testler",
    label: "Test Seçimi",
    description: "Test kataloğu ve içerik",
    icon: FlaskConical,
  },
  {
    id: "ekip",
    label: "Ekip ve Ekipman",
    description: "Atama ve cihaz seçimi",
    icon: Users,
  },
  {
    id: "planlama",
    label: "Planlama",
    description: "Tarih aralığı, saat ve konum",
    icon: CalendarDays,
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
  onBack,
  onSave,
}: {
  defaultDurationMinutes: number;
  onBack: () => void;
  onSave: (values: ScreeningFormValues) => void;
}) {
  const [companies] = useState(loadCompanies);
  const [teamMembers] = useState(loadTeam);
  const [equipment] = useState(loadEquipment);
  const [allTests] = useState(loadTests);

  const firstCompany = companies[0];
  const firstActiveMember =
    teamMembers.find((member) => member.status === "aktif") ?? teamMembers[0];

  const [values, setValues] = useState<ScreeningFormValues>(() => {
    const initialEnd = scheduleEnd(todayIso(), "09:00", defaultDurationMinutes);
    return {
      companyName: firstCompany?.name ?? "",
      title: buildScreeningTitle(
        firstCompany?.name ?? "",
        "ise-giris",
        todayIso(),
      ),
      type: "ise-giris",
      tests: [],
      testItems: [],
      teamMembers: firstActiveMember ? [firstActiveMember.name] : [],
      equipmentIds: [],
      equipmentNames: [],
      date: todayIso(),
      time: "09:00",
      endDate: initialEnd.endDate,
      endTime: initialEnd.endTime,
      extraSessions: [],
      location: firstCompany ? `${firstCompany.city} • Tesis` : "",
      employeeCount: firstCompany ? String(firstCompany.employeeCount) : "",
      assignedTeam: firstActiveMember?.name ?? "",
      durationMinutes: String(defaultDurationMinutes),
      status: "planlandi",
      notes: "",
    };
  });
  const [currentStep, setCurrentStep] = useState(0);
  const [titleEdited, setTitleEdited] = useState(false);
  const [testSearch, setTestSearch] = useState("");
  const [testCategory, setTestCategory] = useState("all");
  const [selectedItems, setSelectedItems] = useState<ScreeningSelectedItem[]>(
    [],
  );
  const [bulkQty, setBulkQty] = useState(() =>
    firstCompany ? String(firstCompany.employeeCount) : "",
  );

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
  const selectedEquipment = equipment.filter((item) =>
    selectedEquipmentIds.includes(item.id),
  );

  const filteredTests = allTests.filter((test) => {
    if (test.status !== "aktif") {
      return false;
    }
    if (selectedItems.some((item) => item.name === test.name)) {
      return false;
    }
    if (testCategory !== "all" && test.category !== testCategory) {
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

  const categoryOf = (name: string) =>
    allTests.find((test) => test.name === name)?.category ?? "";

  const summaryChecks = [
    {
      label: "Firma",
      ok: values.companyName.trim() !== "" && values.title.trim() !== "",
    },
    {
      label: `Testler (${selectedItems.length})`,
      ok: selectedItems.length > 0,
    },
    {
      label: `Ekip (${selectedTeamNames.length})`,
      ok: selectedTeamNames.length > 0,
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
    setValues((current) => ({
      ...current,
      tests: nextItems.map((item) => item.name),
      testItems: nextItems.map((item) => ({
        name: item.name,
        qty: Number.parseInt(item.qty, 10) || 0,
        price: Number.parseFloat(item.price.replace(",", ".")) || 0,
      })),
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

  const stepValid = [
    values.companyName.trim() !== "" &&
      values.title.trim() !== "" &&
      values.date !== "" &&
      values.time !== "" &&
      (values.endDate ?? "") !== "" &&
      (values.endTime ?? "") !== "" &&
      durationMinutesFromValues(values) > 0 &&
      isScheduleSessionsValid(valuesSessions(values)),
    selectedItems.length > 0,
    selectedTeamNames.length > 0,
    values.date !== "" &&
      values.time !== "" &&
      (values.endDate ?? "") !== "" &&
      (values.endTime ?? "") !== "" &&
      durationMinutesFromValues(values) > 0 &&
      isScheduleSessionsValid(valuesSessions(values)) &&
      employeeNumber > 0,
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
      });
      return;
    }
    setCurrentStep((step) => Math.min(step + 1, steps.length - 1));
  }

  return (
    <WizardShell
      title="Yeni Tarama Oluştur"
      description="Adımları izleyerek taramayı detaylı planlayın; takvim ve istatistikler bu veriden beslenir."
      backLabel="Taramalara Dön"
      steps={steps.map((step, index) => ({
        ...step,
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
          companies={companies}
          values={values}
          selectedCompany={selectedCompany}
          coverage={coverage}
          durationNumber={durationNumber}
          onCompanyChange={handleCompanyChange}
          onTitleChange={(title) => {
            setTitleEdited(true);
            update("title", title);
          }}
          onTypeChange={handleTypeChange}
          onFieldChange={handleFieldChange}
        />
      ) : null}

      {currentStep === 1 ? (
        <ScreeningStepTests
          filteredTests={filteredTests}
          selectedItems={selectedItems}
          categoryOf={categoryOf}
          estimatedTotal={estimatedTotal}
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
          onClearTests={clearTests}
          onUpdateItem={updateItem}
          onAdjustQty={adjustQty}
        />
      ) : null}

      {currentStep === 2 ? (
        <ScreeningStepTeam
          teamMembers={teamMembers}
          equipment={equipment}
          selectedTeamNames={selectedTeamNames}
          selectedEquipmentIds={selectedEquipmentIds}
          selectedEquipmentCount={selectedEquipment.length}
          onToggleTeamMember={toggleTeamMember}
          onToggleEquipment={toggleEquipment}
        />
      ) : null}

      {currentStep === 3 ? (
        <ScreeningStepPlanning
          values={values}
          employeeNumber={employeeNumber}
          durationNumber={durationNumber}
          onFieldChange={handleFieldChange}
        />
      ) : null}

      {currentStep === 4 ? (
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
        />
      ) : null}
    </WizardShell>
  );
}
