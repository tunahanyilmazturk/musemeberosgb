import { useState, type ReactNode } from "react";

import {
  Building2,
  CalendarCheck,
  CalendarDays,
  Check,
  ClipboardCheck,
  FlaskConical,
  Minus,
  Plus,
  Search,
  Stethoscope,
  UserPlus,
  Users,
  Wallet,
  Wrench,
  X,
  type LucideIcon,
} from "lucide-react";

import { SelectionCheckbox } from "@/components/data-list/SelectionCheckbox";
import { WizardShell, type WizardStep } from "@/components/layout/WizardShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CompanyLogo } from "@/features/companies/components/CompanyLogo";
import {
  companyAvatarGradients,
  companyInitials,
  coveragePercent,
  loadCompanies,
} from "@/features/companies/data/companies-data";
import {
  loadEquipment,
  equipmentStatusMeta,
  type Equipment,
} from "@/features/equipment/data/equipment-data";
import type { ScreeningFormValues } from "@/features/screenings/components/ScreeningFormModal";
import {
  formatScreeningDate,
  screeningStatusMeta,
  screeningTypeLabels,
  type ScreeningType,
} from "@/features/screenings/data/screenings-data";
import {
  SettingsField,
  settingsInputClass,
  settingsSelectClass,
  settingsTextareaClass,
} from "@/features/settings/components/SettingsControls";
import { loadTeam, type TeamMember } from "@/features/team/data/team-data";
import {
  loadTests,
  testCategories,
  type ScreeningTest,
} from "@/features/tests/data/tests-data";
import { formatMoney, todayIso } from "@/lib/format";
import { cn } from "@/lib/utils";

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
    id: "ekip",
    label: "Ekip ve Ekipman",
    description: "Atama ve cihaz seçimi",
    icon: Users,
  },
  {
    id: "planlama",
    label: "Planlama",
    description: "Tarih, saat, konum ve notlar",
    icon: CalendarDays,
  },
  {
    id: "ozet",
    label: "Özet ve Onay",
    description: "Kayıt öncesi son kontrol",
    icon: ClipboardCheck,
  },
];

const screeningTypeOptions: {
  id: ScreeningType;
  label: string;
  icon: LucideIcon;
}[] = [
  { id: "ise-giris", label: "İşe Giriş", icon: UserPlus },
  { id: "periyodik", label: "Periyodik Muayene", icon: CalendarCheck },
  { id: "genel", label: "Genel Sağlık Taraması", icon: Stethoscope },
];

const durationPresets = [60, 120, 180, 240, 300];

function buildScreeningTitle(companyName: string, type: ScreeningType): string {
  const suffix =
    type === "ise-giris"
      ? "İşe Giriş Taraması"
      : type === "periyodik"
        ? "Periyodik Muayene"
        : "Genel Sağlık Taraması";
  return companyName ? `${companyName} ${suffix}` : suffix;
}

function Field({
  label,
  htmlFor,
  error,
  className,
  children,
}: {
  label: string;
  htmlFor: string;
  error?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <SettingsField label={label} htmlFor={htmlFor} className={className}>
      {children}
      {error ? (
        <p
          role="alert"
          className="mt-1.5 text-xs text-red-600 dark:text-red-300"
        >
          {error}
        </p>
      ) : null}
    </SettingsField>
  );
}

function SummaryRow({
  label,
  value,
  bold = false,
}: {
  label: string;
  value: ReactNode;
  bold?: boolean;
}) {
  return (
    <div
      className={cn(
        "flex items-center justify-between gap-3 py-1.5 text-sm",
        bold && "text-base",
      )}
    >
      <span className="shrink-0 text-neutral-500 dark:text-neutral-400">
        {label}
      </span>
      <span
        className={cn("min-w-0 text-right", bold ? "font-bold" : "font-medium")}
      >
        {value}
      </span>
    </div>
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

  const [values, setValues] = useState<ScreeningFormValues>(() => ({
    companyName: firstCompany?.name ?? "",
    title: buildScreeningTitle(firstCompany?.name ?? "", "ise-giris"),
    type: "ise-giris",
    tests: [],
    testItems: [],
    teamMembers: firstActiveMember ? [firstActiveMember.name] : [],
    equipmentIds: [],
    equipmentNames: [],
    date: todayIso(),
    time: "09:00",
    location: firstCompany ? `${firstCompany.city} • Tesis` : "",
    employeeCount: firstCompany ? String(firstCompany.employeeCount) : "",
    assignedTeam: firstActiveMember?.name ?? "",
    durationMinutes: String(defaultDurationMinutes),
    status: "planlandi",
    notes: "",
  }));
  const [currentStep, setCurrentStep] = useState(0);
  const [titleEdited, setTitleEdited] = useState(false);
  const [testSearch, setTestSearch] = useState("");
  const [testCategory, setTestCategory] = useState("all");
  const [selectedItems, setSelectedItems] = useState<
    { name: string; qty: string; price: string }[]
  >([]);
  const [bulkQty, setBulkQty] = useState(() =>
    firstCompany ? String(firstCompany.employeeCount) : "",
  );

  const selectedCompany = companies.find(
    (company) => company.name === values.companyName,
  );
  const coverage = selectedCompany ? coveragePercent(selectedCompany) : 0;
  const employeeNumber = Number.parseInt(values.employeeCount, 10) || 0;
  const durationNumber = Number.parseInt(values.durationMinutes, 10) || 0;
  const statusMeta = screeningStatusMeta[values.status];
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
        employeeNumber > 0 &&
        durationNumber > 0,
    },
  ];

  function update<K extends keyof ScreeningFormValues>(
    key: K,
    value: ScreeningFormValues[K],
  ) {
    setValues((current) => ({ ...current, [key]: value }));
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
        : buildScreeningTitle(name, current.type ?? "ise-giris"),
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
        : buildScreeningTitle(current.companyName, type),
    }));
  }

  function syncSelection(
    nextItems: { name: string; qty: string; price: string }[],
  ) {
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

  function renderSelectedItemRow(item: {
    name: string;
    qty: string;
    price: string;
  }) {
    const qty = Number.parseInt(item.qty, 10) || 0;
    const price = Number.parseFloat(item.price.replace(",", ".")) || 0;
    const catalogTest = allTests.find((test) => test.name === item.name);

    return (
      <div
        key={item.name}
        className="flex items-center gap-1.5 px-3.5 py-2"
        title={item.name}
      >
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[13px] font-medium">
            {item.name}
          </span>
          <span className="block truncate text-[11px] text-neutral-500 dark:text-neutral-400">
            {catalogTest?.category ?? ""}
          </span>
        </span>
        <span className="flex shrink-0 items-center gap-1" title="Miktar">
          <button
            type="button"
            onClick={() => adjustQty(item.name, -1)}
            disabled={qty <= 1}
            aria-label={`${item.name} miktarını azalt`}
            className="flex size-7 items-center justify-center rounded-full border border-neutral-300 text-neutral-600 transition hover:border-blue-600 hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40 disabled:opacity-40 dark:border-white/10 dark:text-neutral-300 dark:hover:border-blue-400 dark:hover:text-blue-300"
          >
            <Minus className="size-3.5" />
          </button>
          <Input
            type="number"
            min={1}
            max={9999}
            step="1"
            inputMode="numeric"
            value={item.qty}
            onChange={(event) =>
              updateItem(item.name, { qty: event.target.value })
            }
            aria-label={`${item.name} miktarı`}
            className={cn(
              settingsInputClass,
              "h-8 w-10 rounded-lg px-1 text-center text-[13px] [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none",
            )}
          />
          <button
            type="button"
            onClick={() => adjustQty(item.name, 1)}
            disabled={qty >= 9999}
            aria-label={`${item.name} miktarını artır`}
            className="flex size-7 items-center justify-center rounded-full border border-neutral-300 text-neutral-600 transition hover:border-blue-600 hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40 disabled:opacity-40 dark:border-white/10 dark:text-neutral-300 dark:hover:border-blue-400 dark:hover:text-blue-300"
          >
            <Plus className="size-3.5" />
          </button>
        </span>
        <Input
          type="number"
          min={0}
          step="0.01"
          inputMode="decimal"
          value={item.price}
          onChange={(event) =>
            updateItem(item.name, { price: event.target.value })
          }
          aria-label={`${item.name} fiyatı`}
          title="Birim fiyat"
          className={cn(
            settingsInputClass,
            "h-8 w-16 shrink-0 rounded-lg px-1.5 text-right text-[13px] [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none",
          )}
        />
        <span className="w-16 shrink-0 text-right text-[12px] font-semibold">
          {formatMoney(qty * price)}
        </span>
        <button
          type="button"
          onClick={() =>
            syncSelection(
              selectedItems.filter((entry) => entry.name !== item.name),
            )
          }
          aria-label={`${item.name} testini kaldır`}
          className="flex size-7 shrink-0 items-center justify-center rounded-full text-neutral-400 transition hover:bg-red-600/10 hover:text-red-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500/40 dark:hover:text-red-300"
        >
          <X className="size-4" />
        </button>
      </div>
    );
  }

  const stepValid = [
    values.companyName.trim() !== "" && values.title.trim() !== "",
    selectedItems.length > 0,
    selectedTeamNames.length > 0,
    values.date !== "" &&
      values.time !== "" &&
      employeeNumber > 0 &&
      durationNumber > 0,
    true,
  ];

  function handleNext() {
    if (currentStep === steps.length - 1) {
      onSave({
        ...values,
        title: values.title.trim(),
        companyName: values.companyName.trim(),
        assignedTeam: selectedTeamNames[0] ?? values.assignedTeam,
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
        <div>
          <h2 className="text-[15px] font-semibold">Firma Bilgileri</h2>
          <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">
            Taramayı yapacağınız firmayı seçin; çalışan sayısı ve tarama kapsamı
            firmadan otomatik gelir.
          </p>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <Field label="Firma" htmlFor="screening-create-company">
              <select
                id="screening-create-company"
                value={values.companyName}
                onChange={(event) => handleCompanyChange(event.target.value)}
                className={settingsSelectClass}
              >
                {companies.map((company) => (
                  <option key={company.id} value={company.name}>
                    {company.name} (
                    {company.employeeCount.toLocaleString("tr-TR")} çalışan)
                  </option>
                ))}
              </select>
            </Field>
            <Field
              label="Tarama başlığı"
              htmlFor="screening-create-title"
              error={
                values.title.trim() === "" ? "Başlık zorunludur." : undefined
              }
            >
              <Input
                id="screening-create-title"
                value={values.title}
                onChange={(event) => {
                  setTitleEdited(true);
                  update("title", event.target.value);
                }}
                placeholder="Örn: Atlas İnşaat A.Ş. İşe Giriş Taraması"
                className={settingsInputClass}
              />
            </Field>
          </div>

          <div className="mt-4">
            <p className="text-xs font-medium text-neutral-600 dark:text-neutral-300">
              Tarama türü
            </p>
            <div
              className="mt-2 grid grid-cols-3 gap-2.5"
              role="group"
              aria-label="Tarama türü"
            >
              {screeningTypeOptions.map((option) => {
                const isActiveOption =
                  (values.type ?? "ise-giris") === option.id;
                const OptionIcon = option.icon;
                return (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => handleTypeChange(option.id)}
                    aria-pressed={isActiveOption}
                    className={cn(
                      "flex h-11 items-center justify-center gap-2 rounded-xl border px-3 text-sm font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40 dark:focus-visible:ring-blue-300/60",
                      isActiveOption
                        ? "border-blue-600 bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-600/25"
                        : "border-neutral-300 bg-white text-neutral-600 hover:border-blue-600/40 hover:text-blue-700 dark:border-white/10 dark:bg-white/5 dark:text-neutral-300 dark:hover:text-blue-300",
                    )}
                  >
                    <OptionIcon className="size-4 shrink-0" />
                    <span className="truncate">{option.label}</span>
                  </button>
                );
              })}
            </div>
            <p className="mt-1.5 text-[11px] text-neutral-500 dark:text-neutral-400">
              Başlık, firma ve türe göre otomatik oluşur. Değiştirirseniz
              otomatik güncelleme durur.
            </p>
          </div>

          {selectedCompany ? (
            <div className="mt-4 flex items-center gap-3 rounded-2xl border border-neutral-200 p-4 dark:border-white/10">
              <CompanyLogo
                name={selectedCompany.name}
                logo={selectedCompany.logo}
                index={selectedCompany.id}
                className="size-11 rounded-2xl shadow-lg shadow-blue-600/20"
                textClassName="text-sm font-bold"
              />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold">
                  {selectedCompany.name}
                </p>
                <p className="truncate text-xs text-neutral-500 dark:text-neutral-400">
                  {selectedCompany.sector} • {selectedCompany.city} •{" "}
                  {selectedCompany.employeeCount.toLocaleString("tr-TR")}{" "}
                  çalışan
                </p>
              </div>
              <div className="hidden shrink-0 flex-col items-end gap-1 sm:flex">
                <span className="text-sm font-bold">%{coverage} kapsama</span>
                <span className="h-1.5 w-32 overflow-hidden rounded-full bg-neutral-200 dark:bg-white/10">
                  <span
                    style={{ width: `${coverage}%` }}
                    className="block h-full rounded-full bg-gradient-to-r from-blue-600 to-indigo-500"
                  />
                </span>
                <span className="text-[11px] text-neutral-500 dark:text-neutral-400">
                  {selectedCompany.screenedEmployees.toLocaleString("tr-TR")}{" "}
                  çalışan tarandı
                </span>
              </div>
            </div>
          ) : null}
        </div>
      ) : null}

      {currentStep === 1 ? (
        <div>
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-[15px] font-semibold">Test Seçimi</h2>
              <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">
                Soldan ekleyin, sağda her testin miktarını ve fiyatını
                düzenleyin.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <label
                htmlFor="screening-create-bulk-qty"
                className="text-xs font-medium text-neutral-500 dark:text-neutral-400"
              >
                Toplu miktar
              </label>
              <Input
                id="screening-create-bulk-qty"
                type="number"
                min={1}
                max={9999}
                step="1"
                inputMode="numeric"
                value={bulkQty}
                onChange={(event) => setBulkQty(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    applyBulkQty();
                  }
                }}
                aria-label="Toplu miktar"
                className={cn(
                  settingsInputClass,
                  "h-9 w-24 rounded-xl text-center [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none",
                )}
              />
              <Button
                type="button"
                variant="outline"
                onClick={applyBulkQty}
                className="h-9 rounded-xl px-3.5"
              >
                Uygula
              </Button>
            </div>
          </div>

          <div className="mt-4 grid gap-4 lg:h-[calc(100%-1rem)] lg:grid-cols-2">
            <div className="flex min-h-0 flex-col overflow-hidden rounded-2xl border border-neutral-200 dark:border-white/10">
              <div className="flex items-center gap-2 border-b border-neutral-200 p-3 dark:border-white/10">
                <div className="relative min-w-0 flex-1">
                  <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-neutral-400" />
                  <Input
                    type="search"
                    value={testSearch}
                    onChange={(event) => setTestSearch(event.target.value)}
                    placeholder="Test ara..."
                    aria-label="Test ara"
                    className="h-9 rounded-full border-neutral-300 bg-white pl-9 shadow-sm dark:border-white/10 dark:bg-white/5 dark:shadow-none"
                  />
                </div>
                <select
                  aria-label="Test kategori filtresi"
                  value={testCategory}
                  onChange={(event) => setTestCategory(event.target.value)}
                  className="h-9 w-32 shrink-0 rounded-full border border-neutral-300 bg-white px-3 text-xs font-medium text-neutral-700 shadow-sm focus-visible:border-blue-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/25 sm:w-36 dark:border-white/10 dark:bg-neutral-900 dark:text-neutral-200 dark:shadow-none dark:focus-visible:border-blue-400"
                >
                  <option value="all">Tüm kategoriler</option>
                  {testCategories.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={addAllFilteredTests}
                  disabled={filteredTests.length === 0}
                  className="flex h-9 shrink-0 items-center gap-1.5 rounded-full border border-blue-600/40 bg-blue-600/5 px-3 text-xs font-semibold text-blue-700 transition hover:bg-blue-600 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40 disabled:cursor-not-allowed disabled:opacity-40 dark:border-blue-400/40 dark:bg-blue-400/10 dark:text-blue-300 dark:hover:bg-blue-500 dark:hover:text-white dark:focus-visible:ring-blue-300/60"
                >
                  <Plus className="size-3.5" />
                  Tümünü Ekle ({filteredTests.length})
                </button>
              </div>

              <div className="max-h-96 min-h-60 flex-1 divide-y divide-neutral-100 overflow-y-auto lg:max-h-none lg:min-h-0 dark:divide-white/5">
                {filteredTests.length > 0 ? (
                  filteredTests.map((test) => (
                    <div
                      key={test.id}
                      className="flex items-center gap-3 px-3.5 py-2.5"
                    >
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[13px] font-medium">
                          {test.name}
                        </span>
                        <span className="block truncate text-[11px] text-neutral-500 dark:text-neutral-400">
                          {test.category} • {formatMoney(test.price)}
                        </span>
                      </span>
                      <button
                        type="button"
                        onClick={() => toggleTest(test)}
                        aria-label={`${test.name} ekle`}
                        className="flex h-8 shrink-0 items-center gap-1 rounded-full border border-blue-600/40 bg-blue-600/5 px-3 text-xs font-semibold text-blue-700 transition hover:bg-blue-600 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40 dark:border-blue-400/40 dark:bg-blue-400/10 dark:text-blue-300 dark:hover:bg-blue-500 dark:hover:text-white dark:focus-visible:ring-blue-300/60"
                      >
                        <Plus className="size-3.5" />
                        Ekle
                      </button>
                    </div>
                  ))
                ) : (
                  <p className="px-4 py-10 text-center text-sm text-neutral-500 dark:text-neutral-400">
                    {testSearch.trim() !== "" || testCategory !== "all"
                      ? "Aramanıza uygun test bulunamadı."
                      : "Eklenebilecek test kalmadı; hepsi seçildi."}
                  </p>
                )}
              </div>

              <div className="border-t border-neutral-200 px-3.5 py-2.5 dark:border-white/10">
                <p className="text-xs text-neutral-500 dark:text-neutral-400">
                  <span className="font-semibold text-neutral-800 dark:text-neutral-100">
                    {selectedItems.length} test seçili
                  </span>
                  {selectedItems.length > 0
                    ? ` • Kişi başı tahmini: ${formatMoney(estimatedUnitPrice)}`
                    : " • Test seçerseniz tahmini maliyet hesaplanır"}
                </p>
              </div>
            </div>

            <div className="flex min-h-0 flex-col overflow-hidden rounded-2xl border border-neutral-200 dark:border-white/10">
              <div className="flex items-center justify-between gap-2 border-b border-neutral-200 px-3.5 py-3 dark:border-white/10">
                <p className="text-[13px] font-semibold">
                  Seçilen Testler{" "}
                  <span className="ml-1 rounded-full bg-blue-600/10 px-2 py-0.5 text-[10px] font-bold text-blue-700 dark:bg-blue-400/15 dark:text-blue-300">
                    {selectedItems.length}
                  </span>
                </p>
                {selectedItems.length > 0 ? (
                  <button
                    type="button"
                    onClick={clearTests}
                    className="text-xs font-medium text-blue-600 transition hover:text-blue-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40 dark:text-blue-300 dark:hover:text-blue-200"
                  >
                    Seçimi temizle
                  </button>
                ) : null}
              </div>

              {selectedItems.length > 0 ? (
                <div className="max-h-96 min-h-60 flex-1 divide-y divide-neutral-100 overflow-y-auto lg:max-h-none lg:min-h-0 dark:divide-white/5">
                  {selectedItems.map((item) => renderSelectedItemRow(item))}
                </div>
              ) : (
                <div className="flex flex-1 items-center justify-center px-4 py-10">
                  <p className="max-w-56 text-center text-sm leading-6 text-neutral-500 dark:text-neutral-400">
                    Henüz test seçilmedi. Soldaki listeden test seçerseniz
                    burada miktar ve fiyat düzenleyebilirsiniz.
                  </p>
                </div>
              )}

              <div className="flex items-center justify-between border-t border-neutral-200 px-3.5 py-2.5 dark:border-white/10">
                <p className="text-xs font-medium text-neutral-500 dark:text-neutral-400">
                  Tahmini test maliyeti
                </p>
                <p className="text-sm font-bold">
                  {formatMoney(estimatedTotal)}
                </p>
              </div>
            </div>
          </div>

          <p className="mt-3 text-xs text-neutral-500 dark:text-neutral-400">
            Ekip ve ekipman seçimini bir sonraki adımda yapacaksınız.
          </p>
        </div>
      ) : null}

      {currentStep === 2 ? (
        <div className="flex h-full min-h-0 flex-col">
          <h2 className="text-[15px] font-semibold">Ekip ve Ekipman</h2>
          <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">
            Sorumlu ekibi ve taramada kullanılacak cihazları seçin. İlk seçilen
            ekip üyesi sorumlu olarak atanır.
          </p>

          <div className="mt-4 grid min-h-0 flex-1 gap-4 xl:grid-cols-2">
            <div className="flex min-h-0 flex-col overflow-hidden rounded-2xl border border-neutral-200 dark:border-white/10">
              <div className="flex items-center gap-2 border-b border-neutral-200 bg-neutral-50/70 px-4 py-3 dark:border-white/10 dark:bg-white/[0.03]">
                <span className="flex size-7 items-center justify-center rounded-lg bg-blue-600/10 text-blue-700 dark:bg-blue-400/15 dark:text-blue-300">
                  <Users className="size-4" />
                </span>
                <p className="text-sm font-semibold">Ekip Seçimi</p>
                <span className="rounded-full bg-blue-600/10 px-2 py-0.5 text-[10px] font-bold text-blue-700 dark:bg-blue-400/15 dark:text-blue-300">
                  {selectedTeamNames.length} kişi
                </span>
              </div>
              <div className="min-h-0 flex-1 divide-y divide-neutral-100 overflow-y-auto dark:divide-white/5">
                {teamMembers.map((member) => {
                  const isSelected = selectedTeamNames.includes(member.name);
                  const isAvailable = member.status === "aktif";
                  return (
                    <div
                      key={member.id}
                      className={cn(
                        "flex items-center gap-3 px-3.5 py-2.5",
                        !isAvailable && "opacity-55",
                      )}
                    >
                      <SelectionCheckbox
                        checked={isSelected}
                        onToggle={() => toggleTeamMember(member)}
                        label={`${member.name} ekle`}
                        className="shrink-0"
                      />
                      <span
                        className={cn(
                          "flex size-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br text-xs font-bold text-white",
                          companyAvatarGradients[
                            member.id % companyAvatarGradients.length
                          ],
                        )}
                      >
                        {companyInitials(member.name)}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[13px] font-medium">
                          {member.name}
                        </span>
                        <span className="block truncate text-[11px] text-neutral-500 dark:text-neutral-400">
                          {member.role} • {member.branch}
                        </span>
                      </span>
                      {isSelected && selectedTeamNames[0] === member.name ? (
                        <span className="shrink-0 rounded-full bg-blue-600/10 px-2 py-0.5 text-[10px] font-bold text-blue-700 dark:bg-blue-400/15 dark:text-blue-300">
                          Sorumlu
                        </span>
                      ) : null}
                      <span
                        className={cn(
                          "shrink-0 rounded-full px-2 py-1 text-[10px] font-semibold",
                          member.status === "aktif"
                            ? "bg-blue-600/10 text-blue-700 dark:bg-blue-400/15 dark:text-blue-300"
                            : member.status === "izinli"
                              ? "bg-neutral-600/10 text-neutral-500 dark:bg-white/10 dark:text-neutral-400"
                              : "bg-red-600/10 text-red-700 dark:bg-red-400/15 dark:text-red-300",
                        )}
                      >
                        {member.status === "aktif"
                          ? "Aktif"
                          : member.status === "izinli"
                            ? "İzinli"
                            : "Pasif"}
                      </span>
                    </div>
                  );
                })}
              </div>
              <div className="shrink-0 border-t border-neutral-200 px-3.5 py-2.5 text-xs text-neutral-500 dark:border-white/10 dark:text-neutral-400">
                {selectedTeamNames.length > 0
                  ? `Sorumlu: ${selectedTeamNames[0]}`
                  : "Devam etmek için en az bir ekip üyesi seçin."}
              </div>
            </div>

            <div className="flex min-h-0 flex-col overflow-hidden rounded-2xl border border-neutral-200 dark:border-white/10">
              <div className="flex items-center gap-2 border-b border-neutral-200 bg-neutral-50/70 px-4 py-3 dark:border-white/10 dark:bg-white/[0.03]">
                <span className="flex size-7 items-center justify-center rounded-lg bg-blue-600/10 text-blue-700 dark:bg-blue-400/15 dark:text-blue-300">
                  <Wrench className="size-4" />
                </span>
                <p className="text-sm font-semibold">Ekipman Seçimi</p>
                <span className="rounded-full bg-blue-600/10 px-2 py-0.5 text-[10px] font-bold text-blue-700 dark:bg-blue-400/15 dark:text-blue-300">
                  {selectedEquipmentIds.length} cihaz
                </span>
              </div>
              <div className="min-h-0 flex-1 divide-y divide-neutral-100 overflow-y-auto dark:divide-white/5">
                {equipment.map((item) => {
                  const isSelected = selectedEquipmentIds.includes(item.id);
                  const isAvailable = item.status === "calisir";
                  const itemMeta = equipmentStatusMeta[item.status];
                  return (
                    <div
                      key={item.id}
                      className={cn(
                        "flex items-center gap-3 px-3.5 py-2.5",
                        !isAvailable && "opacity-55",
                      )}
                    >
                      <SelectionCheckbox
                        checked={isSelected}
                        onToggle={() => toggleEquipment(item)}
                        label={`${item.name} ekle`}
                        className="shrink-0"
                      />
                      <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-blue-600/10 text-blue-700 dark:bg-blue-400/15 dark:text-blue-300">
                        <Wrench className="size-4" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[13px] font-medium">
                          {item.name}
                        </span>
                        <span className="block truncate text-[11px] text-neutral-500 dark:text-neutral-400">
                          {item.brandModel} • {item.location}
                        </span>
                      </span>
                      <span
                        className={cn(
                          "inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-2 py-1 text-[10px] font-semibold",
                          itemMeta.chipClass,
                        )}
                      >
                        <span
                          className={cn(
                            "size-1.5 rounded-full",
                            itemMeta.dotClass,
                          )}
                        />
                        {itemMeta.label}
                      </span>
                    </div>
                  );
                })}
              </div>
              <div className="shrink-0 border-t border-neutral-200 px-3.5 py-2.5 text-xs text-neutral-500 dark:border-white/10 dark:text-neutral-400">
                {selectedEquipment.length > 0
                  ? `${selectedEquipment.length} cihaz seçildi`
                  : "Cihaz seçimi isteğe bağlıdır; yalnızca çalışır durumdaki cihazlar seçilebilir."}
              </div>
            </div>
          </div>
        </div>
      ) : null}

      {currentStep === 3 ? (
        <div>
          <h2 className="text-[15px] font-semibold">Planlama</h2>
          <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">
            Taramanın tarihini, saatini, süresini, konumunu ve katılımcı
            sayısını belirleyin.
          </p>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <Field label="Tarih" htmlFor="screening-create-date">
              <Input
                id="screening-create-date"
                type="date"
                value={values.date}
                onChange={(event) => update("date", event.target.value)}
                className={cn(settingsInputClass, "dark:[color-scheme:dark]")}
              />
            </Field>
            <Field label="Saat" htmlFor="screening-create-time">
              <Input
                id="screening-create-time"
                type="time"
                value={values.time}
                onChange={(event) => update("time", event.target.value)}
                className={cn(settingsInputClass, "dark:[color-scheme:dark]")}
              />
            </Field>
            <Field
              label="Çalışan sayısı"
              htmlFor="screening-create-employees"
              error={
                employeeNumber <= 0
                  ? "Çalışan sayısı 0'dan büyük olmalıdır."
                  : undefined
              }
            >
              <Input
                id="screening-create-employees"
                type="number"
                min={0}
                inputMode="numeric"
                value={values.employeeCount}
                onChange={(event) =>
                  update("employeeCount", event.target.value)
                }
                placeholder="0"
                className={settingsInputClass}
              />
            </Field>
            <Field
              label="Süre (dk)"
              htmlFor="screening-create-duration"
              error={
                durationNumber <= 0 ? "Süre 0'dan büyük olmalıdır." : undefined
              }
            >
              <Input
                id="screening-create-duration"
                type="number"
                min={0}
                inputMode="numeric"
                value={values.durationMinutes}
                onChange={(event) =>
                  update("durationMinutes", event.target.value)
                }
                placeholder="120"
                className={settingsInputClass}
              />
              <div className="mt-2 flex flex-wrap gap-1.5">
                {durationPresets.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => update("durationMinutes", String(preset))}
                    aria-pressed={values.durationMinutes === String(preset)}
                    className={cn(
                      "h-7 rounded-full px-3 text-[11px] font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40 dark:focus-visible:ring-blue-300/60",
                      values.durationMinutes === String(preset)
                        ? "bg-blue-600 text-white shadow-lg shadow-blue-600/25"
                        : "border border-neutral-300 bg-white text-neutral-600 hover:border-blue-600/40 hover:text-blue-700 dark:border-white/10 dark:bg-white/5 dark:text-neutral-300 dark:hover:text-blue-300",
                    )}
                  >
                    {preset} dk
                  </button>
                ))}
              </div>
            </Field>
            <Field label="Konum" htmlFor="screening-create-location">
              <Input
                id="screening-create-location"
                value={values.location}
                onChange={(event) => update("location", event.target.value)}
                placeholder="Şehir • Tesis"
                className={settingsInputClass}
              />
            </Field>
            <Field label="Durum" htmlFor="screening-create-status">
              <select
                id="screening-create-status"
                value={values.status}
                onChange={(event) =>
                  update(
                    "status",
                    event.target.value as ScreeningFormValues["status"],
                  )
                }
                className={settingsSelectClass}
              >
                <option value="planlandi">Planlandı</option>
                <option value="devam">Devam Ediyor</option>
                <option value="tamamlandi">Tamamlandı</option>
                <option value="iptal">İptal Edildi</option>
              </select>
            </Field>
            <Field
              label="Notlar"
              htmlFor="screening-create-notes"
              className="sm:col-span-2"
            >
              <textarea
                id="screening-create-notes"
                rows={4}
                value={values.notes}
                onChange={(event) => update("notes", event.target.value)}
                placeholder="İsteğe bağlı notlar"
                className={cn(settingsTextareaClass, "resize-none")}
              />
            </Field>
          </div>
        </div>
      ) : null}

      {currentStep === 4 ? (
        <div className="flex h-full min-h-0 flex-col">
          <div className="flex shrink-0 flex-wrap items-stretch gap-2">
            <div className="flex min-w-56 flex-1 items-center justify-between gap-3 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 px-4 py-2.5 text-white shadow-lg shadow-blue-600/25">
              <div className="min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-white/80">
                  Tahmini Test Maliyeti
                </p>
                <p className="mt-0.5 truncate text-xs text-white/75">
                  {employeeNumber.toLocaleString("tr-TR")} kişi •{" "}
                  {selectedItems.length} test kalemi
                </p>
              </div>
              <p className="shrink-0 text-xl font-bold tracking-tight">
                {formatMoney(estimatedTotal)}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              {summaryChecks.map((check) => (
                <span
                  key={check.label}
                  className={cn(
                    "flex h-9 items-center gap-1.5 rounded-full px-3 text-xs font-medium",
                    check.ok
                      ? "bg-blue-600/10 text-blue-700 dark:bg-blue-400/15 dark:text-blue-300"
                      : "border border-dashed border-neutral-300 text-neutral-500 dark:border-white/15 dark:text-neutral-400",
                  )}
                >
                  {check.ok ? (
                    <Check className="size-3.5" />
                  ) : (
                    <X className="size-3.5" />
                  )}
                  {check.label}
                </span>
              ))}
            </div>
          </div>

          <div className="mt-3 grid min-h-0 flex-1 gap-3 overflow-y-auto md:grid-cols-2">
            <div className="flex min-h-0 flex-col gap-3">
              <section className="shrink-0 rounded-2xl border border-neutral-200 p-4 dark:border-white/10">
                <h3 className="flex items-center gap-2 text-sm font-semibold">
                  <span className="flex size-6 items-center justify-center rounded-lg bg-blue-600/10 text-blue-700 dark:bg-blue-400/15 dark:text-blue-300">
                    <Building2 className="size-3.5" />
                  </span>
                  Tarama Bilgileri
                </h3>
                <div className="mt-2">
                  <SummaryRow label="Başlık" value={values.title} />
                  <SummaryRow
                    label="Tarama türü"
                    value={values.type ? screeningTypeLabels[values.type] : "—"}
                  />
                  <SummaryRow
                    label="Tarih"
                    value={`${formatScreeningDate(values.date)} • ${values.time}`}
                  />
                  <SummaryRow
                    label="Çalışan sayısı"
                    value={employeeNumber.toLocaleString("tr-TR")}
                  />
                  <SummaryRow
                    label="Süre"
                    value={`${values.durationMinutes || "—"} dk`}
                  />
                  <SummaryRow label="Konum" value={values.location || "—"} />
                  <SummaryRow
                    label="Durum"
                    value={
                      <span
                        className={cn(
                          "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2 py-1 text-[10px] font-semibold",
                          statusMeta.chipClass,
                        )}
                      >
                        <span
                          className={cn(
                            "size-1.5 rounded-full",
                            statusMeta.dotClass,
                          )}
                        />
                        {statusMeta.label}
                      </span>
                    }
                  />
                </div>
              </section>

              <section className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-2xl border border-neutral-200 dark:border-white/10">
                <div className="flex items-center gap-2 border-b border-neutral-200 bg-neutral-50/70 px-4 py-2.5 dark:border-white/10 dark:bg-white/[0.03]">
                  <span className="flex size-7 items-center justify-center rounded-lg bg-blue-600/10 text-blue-700 dark:bg-blue-400/15 dark:text-blue-300">
                    <FlaskConical className="size-4" />
                  </span>
                  <p className="text-sm font-semibold">Testler</p>
                  <span className="rounded-full bg-blue-600/10 px-2 py-0.5 text-[10px] font-bold text-blue-700 dark:bg-blue-400/15 dark:text-blue-300">
                    {selectedItems.length} kalem
                  </span>
                </div>
                {selectedItems.length > 0 ? (
                  <>
                    <div className="min-h-0 flex-1 divide-y divide-neutral-100 overflow-y-auto dark:divide-white/5">
                      {selectedItems.slice(0, 8).map((item) => {
                        const qty = Number.parseInt(item.qty, 10) || 0;
                        const price =
                          Number.parseFloat(item.price.replace(",", ".")) || 0;
                        return (
                          <div
                            key={item.name}
                            className="flex items-center gap-3 px-4 py-2"
                          >
                            <span className="min-w-0 flex-1 truncate text-[13px] font-medium">
                              {item.name}
                            </span>
                            <span className="shrink-0 text-xs tabular-nums text-neutral-500 dark:text-neutral-400">
                              {qty.toLocaleString("tr-TR")} adet
                            </span>
                            <span className="w-20 shrink-0 text-right text-[13px] font-semibold tabular-nums">
                              {formatMoney(qty * price)}
                            </span>
                          </div>
                        );
                      })}
                      {selectedItems.length > 8 ? (
                        <p className="px-4 py-2 text-[11px] text-neutral-500 dark:text-neutral-400">
                          +{selectedItems.length - 8} kalem daha
                        </p>
                      ) : null}
                    </div>
                    <div className="flex shrink-0 items-center justify-between border-t border-neutral-200 px-4 py-2.5 text-xs dark:border-white/10">
                      <span className="text-neutral-500 dark:text-neutral-400">
                        Toplam {totalTestQty.toLocaleString("tr-TR")} adet
                      </span>
                      <span className="font-bold">
                        {formatMoney(estimatedTotal)}
                      </span>
                    </div>
                  </>
                ) : (
                  <p className="px-4 py-8 text-center text-sm text-neutral-500 dark:text-neutral-400">
                    Test seçilmedi.
                  </p>
                )}
              </section>
            </div>

            <div className="flex min-h-0 flex-col gap-3">
              <section className="shrink-0 rounded-2xl border border-neutral-200 p-4 dark:border-white/10">
                <h3 className="flex items-center gap-2 text-sm font-semibold">
                  <span className="flex size-6 items-center justify-center rounded-lg bg-blue-600/10 text-blue-700 dark:bg-blue-400/15 dark:text-blue-300">
                    <Users className="size-3.5" />
                  </span>
                  Ekip
                  <span className="rounded-full bg-blue-600/10 px-2 py-0.5 text-[10px] font-bold text-blue-700 dark:bg-blue-400/15 dark:text-blue-300">
                    {selectedTeamNames.length} kişi
                  </span>
                </h3>
                {selectedTeamNames.length > 0 ? (
                  <ul className="mt-3 space-y-2">
                    {selectedTeamNames.map((name) => {
                      const member = teamMembers.find(
                        (entry) => entry.name === name,
                      );
                      return (
                        <li key={name} className="flex items-center gap-2.5">
                          <span
                            className={cn(
                              "flex size-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br text-[11px] font-bold text-white",
                              companyAvatarGradients[
                                (member?.id ?? 0) %
                                  companyAvatarGradients.length
                              ],
                            )}
                          >
                            {companyInitials(name)}
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-[13px] font-medium">
                              {name}
                            </span>
                            <span className="block truncate text-[11px] text-neutral-500 dark:text-neutral-400">
                              {member
                                ? `${member.role} • ${member.branch}`
                                : "Ekip üyesi"}
                            </span>
                          </span>
                          {selectedTeamNames[0] === name ? (
                            <span className="shrink-0 rounded-full bg-blue-600/10 px-2 py-0.5 text-[10px] font-bold text-blue-700 dark:bg-blue-400/15 dark:text-blue-300">
                              Sorumlu
                            </span>
                          ) : null}
                        </li>
                      );
                    })}
                  </ul>
                ) : (
                  <p className="mt-3 text-sm text-neutral-500 dark:text-neutral-400">
                    Ekip seçilmedi.
                  </p>
                )}
              </section>

              <section className="shrink-0 rounded-2xl border border-neutral-200 p-4 dark:border-white/10">
                <h3 className="flex items-center gap-2 text-sm font-semibold">
                  <span className="flex size-6 items-center justify-center rounded-lg bg-blue-600/10 text-blue-700 dark:bg-blue-400/15 dark:text-blue-300">
                    <Wrench className="size-3.5" />
                  </span>
                  Ekipman
                  <span className="rounded-full bg-blue-600/10 px-2 py-0.5 text-[10px] font-bold text-blue-700 dark:bg-blue-400/15 dark:text-blue-300">
                    {selectedEquipment.length} cihaz
                  </span>
                </h3>
                {selectedEquipment.length > 0 ? (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {selectedEquipment.map((item) => (
                      <span
                        key={item.id}
                        className="rounded-full bg-neutral-600/10 px-2.5 py-1 text-[11px] font-medium text-neutral-700 dark:bg-white/10 dark:text-neutral-200"
                      >
                        {item.name}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="mt-3 text-sm text-neutral-500 dark:text-neutral-400">
                    Cihaz seçilmedi.
                  </p>
                )}
              </section>

              <section className="shrink-0 rounded-2xl border border-neutral-200 p-4 dark:border-white/10">
                <h3 className="flex items-center gap-2 text-sm font-semibold">
                  <Wallet className="size-4 text-blue-700 dark:text-blue-300" />
                  Notlar
                </h3>
                {values.notes.trim() ? (
                  <p className="mt-2.5 whitespace-pre-line text-sm leading-6 text-neutral-600 dark:text-neutral-300">
                    {values.notes}
                  </p>
                ) : (
                  <p className="mt-2.5 text-sm text-neutral-500 dark:text-neutral-400">
                    Not eklenmedi.
                  </p>
                )}
              </section>
            </div>
          </div>
        </div>
      ) : null}
    </WizardShell>
  );
}
