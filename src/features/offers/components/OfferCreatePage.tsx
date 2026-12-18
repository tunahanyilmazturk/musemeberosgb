import { isValidTestItem } from "@/features/tests/data/test-item-validation";
import { useCallback, useState } from "react";

import {
  Building2,
  CalendarDays,
  Check,
  ClipboardCheck,
  Package,
  ScrollText,
  Wallet,
} from "lucide-react";

import { ModalShell } from "@/components/layout/ModalShell";
import { WizardShell, type WizardStep } from "@/components/layout/WizardShell";
import {
  coveragePercent,
  loadCompanies,
} from "@/features/companies/data/companies-data";
import { CoverTemplateManager } from "@/features/offers/components/CoverTemplateManager";
import type { OfferFormValues } from "@/features/offers/components/OfferFormModal";
import { OfferStepCompany } from "@/features/offers/components/steps/OfferStepCompany";
import { OfferStepConditions } from "@/features/offers/components/steps/OfferStepConditions";
import { OfferStepCover } from "@/features/offers/components/steps/OfferStepCover";
import { OfferStepPackage } from "@/features/offers/components/steps/OfferStepPackage";
import { OfferStepPricing } from "@/features/offers/components/steps/OfferStepPricing";
import { OfferStepSummary } from "@/features/offers/components/steps/OfferStepSummary";
import {
  loadCoverTemplates,
  renderCoverTemplate,
  saveCoverTemplates,
  type CoverTemplate,
} from "@/features/offers/data/cover-templates-data";
import {
  buildAutoOfferTitle,
  buildOfferConditions,
  offerTotals,
  type DiscountType,
  type OfferCondition,
  type OfferConditionContext,
  type OfferType,
} from "@/features/offers/data/offers-data";
import { formatMoney, addDaysIso, todayIso } from "@/lib/format";
import {
  COMPANIES_SETTINGS_KEY,
  defaultCompaniesSettings,
  loadSettings,
} from "@/features/settings/data/settings-data";
import {
  loadTests,
  type ScreeningTest,
} from "@/features/tests/data/tests-data";
import {
  loadTestPackages,
  type TestPackage,
} from "@/features/tests/data/test-packages-data";

const steps: WizardStep[] = [
  {
    id: "firma",
    label: "Firma Bilgileri",
    description: "Firma ve çalışan sayısı",
    icon: Building2,
  },
  {
    id: "paket",
    label: "Paket Seçimi",
    description: "Test seçimi ve paket içeriği",
    icon: Package,
  },
  {
    id: "fiyat",
    label: "Fiyatlandırma",
    description: "Miktar, fiyat, KDV ve indirim",
    icon: Wallet,
  },
  {
    id: "kosullar",
    label: "Koşullar",
    description: "Durum ve maddeler",
    icon: CalendarDays,
  },
  {
    id: "onyazi",
    label: "Önyazı",
    description: "Teklif ön yazısı ve şablonlar",
    icon: ScrollText,
  },
  {
    id: "ozet",
    label: "Özet ve Onay",
    description: "Kayıt öncesi son kontrol",
    icon: ClipboardCheck,
  },
];

export function OfferCreatePage({
  initialCompanyId,
  defaultVatRate,
  currency,
  paymentDays,
  onBack,
  onSave,
}: {
  initialCompanyId?: number | null;
  defaultVatRate: number;
  currency: string;
  paymentDays: string;
  onBack: () => void;
  onSave: (values: OfferFormValues) => void;
}) {
  const [companies] = useState(loadCompanies);
  const firstCompany =
    companies.find((company) => company.id === initialCompanyId) ??
    companies.at(0);
  const [allTests] = useState(loadTests);
  const [testPackages] = useState(loadTestPackages);

  const [values, setValues] = useState<OfferFormValues>(() => {
    const companiesPrefs = loadSettings(
      COMPANIES_SETTINGS_KEY,
      defaultCompaniesSettings,
    );
    const validityDays =
      Number.parseInt(companiesPrefs.offerValidityDays, 10) || 30;
    const initialTemplates = loadCoverTemplates();
    return {
      title: buildAutoOfferTitle(
        firstCompany?.name ?? "",
        "ise-giris",
        todayIso(),
      ),
      offerType: "ise-giris",
      offerDate: todayIso(),
      coverLetter: renderCoverTemplate(initialTemplates[0]?.body ?? "", {
        companyName: firstCompany?.name ?? "",
        offerType: "ise-giris",
        employeeCount: firstCompany?.employeeCount ?? 0,
        packageName: "Genel Sağlık Taraması",
        tests: [],
        offerDate: todayIso(),
        validUntil: addDaysIso(todayIso(), validityDays),
        paymentDays,
      }),
      conditions: buildOfferConditions({
        companyName: firstCompany?.name ?? "",
        offerType: "ise-giris",
        employeeCount: firstCompany?.employeeCount ?? 0,
        packageName: "Genel Sağlık Taraması",
        tests: [],
        offerDate: todayIso(),
        validUntil: addDaysIso(todayIso(), validityDays),
        paymentDays,
        unitPrice: 0,
        vatRate: defaultVatRate,
        subtotal: 0,
        grandTotal: 0,
        currency,
      }),
      companyName: firstCompany?.name ?? "",
      packageName: "Genel Sağlık Taraması",
      employeeCount: firstCompany ? String(firstCompany.employeeCount) : "",
      unitPrice: "",
      vatRate: defaultVatRate,
      discountRate: 0,
      discountType: "percent",
      discountAmount: 0,
      tests: [],
      validUntil: addDaysIso(todayIso(), validityDays),
      status: "taslak",
      notes: "",
    };
  });
  const [currentStep, setCurrentStep] = useState(0);
  const [testSearch, setTestSearch] = useState("");
  const [testCategory, setTestCategory] = useState("all");

  const selectedCompany = companies.find(
    (company) => company.name === values.companyName,
  );
  const coverage = selectedCompany ? coveragePercent(selectedCompany) : 0;
  const employeeNumber = Number.parseInt(values.employeeCount, 10) || 0;
  const unitPriceNumber =
    Number.parseFloat(values.unitPrice.replace(",", ".")) || 0;
  const discountRate = values.discountRate ?? 0;
  const discountType = values.discountType ?? ("percent" as DiscountType);
  const discountAmountValue = values.discountAmount ?? 0;
  const isDiscountActive =
    discountType === "amount" ? discountAmountValue > 0 : discountRate > 0;
  const totals = offerTotals({
    employeeCount: employeeNumber,
    unitPrice: unitPriceNumber,
    vatRate: values.vatRate,
    discountRate,
    discountType,
    discountAmount: discountAmountValue,
  });

  const [selectedItems, setSelectedItems] = useState<
    { name: string; qty: string; price: string }[]
  >([]);
  const [bulkQty, setBulkQty] = useState(() =>
    firstCompany ? String(firstCompany.employeeCount) : "",
  );
  const [titleEdited, setTitleEdited] = useState(false);
  const [coverTemplates, setCoverTemplates] = useState(loadCoverTemplates);
  const [coverTemplateId, setCoverTemplateId] = useState(
    () => loadCoverTemplates()[0]?.id ?? "resmi",
  );
  const [coverManagerOpen, setCoverManagerOpen] = useState(false);
  const [coverEdited, setCoverEdited] = useState(false);
  const selectedCoverTemplate =
    coverTemplates.find((template) => template.id === coverTemplateId) ??
    coverTemplates[0];
  const [conditionsEdited, setConditionsEdited] = useState(false);
  const [newConditionText, setNewConditionText] = useState("");
  const selectedTestNames = selectedItems.map((item) => item.name);
  const conditionsContextFrom = useCallback(
    (v: OfferFormValues): OfferConditionContext => {
      const emp = Number.parseInt(v.employeeCount, 10) || 0;
      const unit =
        Number.parseFloat((v.unitPrice ?? "").replace(",", ".")) || 0;
      const discType = v.discountType ?? ("percent" as DiscountType);
      const discRate = v.discountRate ?? 0;
      const discAmount = v.discountAmount ?? 0;
      const discActive = discType === "amount" ? discAmount > 0 : discRate > 0;
      const t = offerTotals({
        employeeCount: emp,
        unitPrice: unit,
        vatRate: v.vatRate,
        discountRate: discRate,
        discountType: discType,
        discountAmount: discAmount,
      });
      return {
        companyName: v.companyName,
        offerType: v.offerType ?? ("ise-giris" as OfferType),
        employeeCount: emp,
        packageName: v.packageName,
        tests: v.tests ?? [],
        offerDate: v.offerDate ?? "",
        validUntil: v.validUntil,
        paymentDays,
        unitPrice: unit,
        vatRate: v.vatRate,
        subtotal: t.subtotal,
        grandTotal: t.grandTotal,
        discountText: discActive
          ? discType === "amount"
            ? formatMoney(discAmount, currency)
            : `%${discRate}`
          : undefined,
        currency,
      };
    },
    [currency, paymentDays],
  );

  const conditions = conditionsEdited
    ? (values.conditions ?? [])
    : buildOfferConditions(conditionsContextFrom(values));
  const enabledConditions = conditions.filter(
    (condition) => condition.enabled && condition.text.trim(),
  );
  const summaryChecks = [
    { label: "Firma", ok: values.companyName.trim() !== "" },
    {
      label: "Paket içeriği",
      ok: selectedTestNames.length > 0 || values.packageName.trim() !== "",
    },
    { label: "Fiyat", ok: unitPriceNumber > 0 },
    {
      label: `Koşullar (${enabledConditions.length})`,
      ok: enabledConditions.length > 0,
    },
    {
      label: "Önyazı",
      ok: (values.coverLetter ?? "").trim() !== "",
    },
  ];
  const selectedTestsTotal =
    Math.round(
      selectedItems.reduce(
        (sum, item) =>
          sum +
          (Number.parseInt(item.qty, 10) || 0) *
            (Number.parseFloat(item.price.replace(",", ".")) || 0),
        0,
      ) * 100,
    ) / 100;
  const selectedUnitPrice =
    employeeNumber > 0
      ? Math.round((selectedTestsTotal / employeeNumber) * 100) / 100
      : selectedTestsTotal;
  const totalQty = selectedItems.reduce(
    (sum, item) => sum + (Number.parseInt(item.qty, 10) || 0),
    0,
  );

  const filteredTests = allTests.filter((test) => {
    if (test.status !== "aktif") {
      return false;
    }
    if (selectedTestNames.includes(test.name)) {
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

  function update<K extends keyof OfferFormValues>(
    key: K,
    value: OfferFormValues[K],
  ) {
    setValues((current) => ({ ...current, [key]: value }));
  }

  function coverContext(v: OfferFormValues) {
    const emp = Number.parseInt(v.employeeCount, 10) || 0;
    const unit = Number.parseFloat((v.unitPrice ?? "").replace(",", ".")) || 0;
    const discType = v.discountType ?? ("percent" as DiscountType);
    const discRate = v.discountRate ?? 0;
    const discAmount = v.discountAmount ?? 0;
    const discActive = discType === "amount" ? discAmount > 0 : discRate > 0;
    const t = offerTotals({
      employeeCount: emp,
      unitPrice: unit,
      vatRate: v.vatRate,
      discountRate: discRate,
      discountType: discType,
      discountAmount: discAmount,
    });
    return {
      companyName: v.companyName,
      offerType: v.offerType ?? ("ise-giris" as OfferType),
      employeeCount: emp,
      packageName: v.packageName,
      tests: v.tests ?? [],
      offerDate: v.offerDate ?? "",
      validUntil: v.validUntil,
      paymentDays,
      currency,
      unitPrice: unit,
      grandTotal: t.grandTotal,
      discountText: discActive
        ? discType === "amount"
          ? formatMoney(discAmount, currency)
          : `%${discRate}`
        : undefined,
    };
  }

  function updateConditions(next: OfferCondition[]) {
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

  const derivedCoverLetter = renderCoverTemplate(
    selectedCoverTemplate?.body ?? "",
    coverContext(values),
  );
  const coverText = coverEdited
    ? (values.coverLetter ?? "")
    : derivedCoverLetter;

  function handleCoverTemplatesChange(next: CoverTemplate[]) {
    setCoverTemplates(next);
    saveCoverTemplates(next);
    if (!next.some((template) => template.id === coverTemplateId)) {
      const first = next[0];
      if (first) {
        setCoverTemplateId(first.id);
        setCoverEdited(false);
        update(
          "coverLetter",
          renderCoverTemplate(first.body, coverContext(values)),
        );
      }
    }
  }

  function handleCoverTemplateSaved(template: CoverTemplate) {
    if (template.id === coverTemplateId) {
      setCoverEdited(false);
      update(
        "coverLetter",
        renderCoverTemplate(template.body, coverContext(values)),
      );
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
      coverLetter: coverEdited
        ? current.coverLetter
        : renderCoverTemplate(
            selectedCoverTemplate?.body ?? "",
            coverContext({
              ...current,
              companyName: name,
              employeeCount: company
                ? String(company.employeeCount)
                : current.employeeCount,
            }),
          ),
      title: titleEdited
        ? current.title
        : buildAutoOfferTitle(
            name,
            current.offerType ?? "ise-giris",
            current.offerDate ?? todayIso(),
          ),
      companyName: name,
      employeeCount: company
        ? String(company.employeeCount)
        : current.employeeCount,
      unitPrice:
        selectedItems.length > 0 && nextEmployeeCount > 0
          ? String(
              Math.round(
                (selectedItems.reduce(
                  (sum, item) =>
                    sum +
                    (Number.parseInt(item.qty, 10) || 0) *
                      (Number.parseFloat(item.price.replace(",", ".")) || 0),
                  0,
                ) /
                  nextEmployeeCount) *
                  100,
              ) / 100,
            )
          : current.unitPrice,
    }));
  }

  function handleOfferTypeChange(type: OfferType) {
    setValues((current) => ({
      ...current,
      coverLetter: coverEdited
        ? current.coverLetter
        : renderCoverTemplate(
            selectedCoverTemplate?.body ?? "",
            coverContext({ ...current, offerType: type }),
          ),
      offerType: type,
      title: titleEdited
        ? current.title
        : buildAutoOfferTitle(
            current.companyName,
            type,
            current.offerDate ?? todayIso(),
          ),
    }));
  }

  function handleOfferDateChange(date: string) {
    setValues((current) => ({
      ...current,
      offerDate: date,
      title: titleEdited
        ? current.title
        : buildAutoOfferTitle(
            current.companyName,
            current.offerType ?? "ise-giris",
            date,
          ),
    }));
  }

  function syncSelection(
    nextItems: { name: string; qty: string; price: string }[],
  ) {
    const nextNames = nextItems.map((item) => item.name);
    const nextTotal =
      Math.round(
        nextItems.reduce(
          (sum, item) =>
            sum +
            (Number.parseInt(item.qty, 10) || 0) *
              (Number.parseFloat(item.price.replace(",", ".")) || 0),
          0,
        ) * 100,
      ) / 100;
    const nextUnitPrice =
      employeeNumber > 0
        ? Math.round((nextTotal / employeeNumber) * 100) / 100
        : nextTotal;

    setValues((current) => ({
      ...current,
      tests: nextNames,
      unitPrice: nextNames.length > 0 ? String(nextUnitPrice) : "",
      packageName:
        nextNames.length === 1
          ? nextNames[0]
          : nextNames.length > 1
            ? `${nextNames[0]} + ${nextNames.length - 1} test daha`
            : "Genel Sağlık Taraması",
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
    setSelectedItems(nextItems);
    syncSelection(nextItems);
  }

  function removeTest(name: string) {
    const catalogTest = allTests.find((test) => test.name === name);
    if (catalogTest) {
      toggleTest(catalogTest);
    }
  }

  function addAllFilteredTests() {
    if (filteredTests.length === 0) {
      return;
    }
    const qty = String(defaultQtyValue());
    const nextItems = [
      ...selectedItems,
      ...filteredTests.map((test) => ({
        name: test.name,
        qty,
        price: String(test.price),
      })),
    ];
    setSelectedItems(nextItems);
    syncSelection(nextItems);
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
    const nextItems = [...selectedItems, ...additions];
    setSelectedItems(nextItems);
    syncSelection(nextItems);
  }

  function applyBulkQty() {
    const value = defaultQtyValue();
    setBulkQty(String(value));
    if (selectedItems.length === 0) {
      return;
    }
    const nextItems = selectedItems.map((item) => ({
      ...item,
      qty: String(value),
    }));
    setSelectedItems(nextItems);
    syncSelection(nextItems);
  }

  function updateItem(
    name: string,
    patch: Partial<{ qty: string; price: string }>,
  ) {
    const nextItems = selectedItems.map((item) =>
      item.name === name ? { ...item, ...patch } : item,
    );
    setSelectedItems(nextItems);
    syncSelection(nextItems);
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
    setSelectedItems([]);
    syncSelection([]);
  }

  const itemsValid = selectedItems.every(isValidTestItem);
  const hints = [
    values.validUntil < (values.offerDate ?? "")
      ? "Geçerlilik tarihi teklif tarihinden önce olamaz"
      : "Firma, kişi sayısı, başlık ve tarihleri kontrol edin",
    "Paket adını, adet ve fiyatları kontrol edin",
    "Kişi başı fiyatı kontrol edin",
  ];
  const stepValid = [
    values.companyName.trim() !== "" &&
      employeeNumber > 0 &&
      (values.title ?? "").trim() !== "" &&
      (values.offerDate ?? "") !== "" &&
      values.validUntil >= (values.offerDate ?? ""),
    values.packageName.trim() !== "" && itemsValid,
    unitPriceNumber > 0,
    true,
    true,
    true,
  ];

  function handleNext() {
    if (currentStep === steps.length - 1) {
      onSave({
        ...values,
        testItems: selectedItems.map(({ name, qty, price }) => ({
          name,
          qty: Number.parseInt(qty, 10) || 0,
          price: Number.parseFloat(price.replace(",", ".")) || 0,
        })),
        companyName: values.companyName.trim(),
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
        title="Yeni Teklif Oluştur"
        description={`${values.companyName} · ${employeeNumber} kişi · ${selectedItems.length} test · KDV dahil ${formatMoney(totals.grandTotal, currency)}`}
        backLabel="Tekliflere Dön"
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
          currentStep === steps.length - 1 ? "Teklifi Kaydet" : "Devam Et"
        }
        nextDisabled={
          currentStep === steps.length - 1
            ? !stepValid.every(Boolean)
            : !stepValid[currentStep]
        }
        nextIcon={currentStep === steps.length - 1 ? Check : undefined}
      >
        {currentStep === 0 ? (
          <OfferStepCompany
            companies={companies}
            values={values}
            selectedCompany={selectedCompany}
            coverage={coverage}
            employeeNumber={employeeNumber}
            onCompanyChange={handleCompanyChange}
            onOfferTypeChange={handleOfferTypeChange}
            onOfferDateChange={handleOfferDateChange}
            onTitleChange={(title) => {
              setTitleEdited(true);
              update("title", title);
            }}
            onFieldChange={update}
          />
        ) : null}

        {currentStep === 1 ? (
          <OfferStepPackage
            currency={currency}
            filteredTests={filteredTests}
            categoryOf={categoryOf}
            selectedItems={selectedItems}
            selectedUnitPrice={selectedUnitPrice}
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
          <OfferStepPricing
            currency={currency}
            values={values}
            categoryOf={categoryOf}
            selectedItems={selectedItems}
            selectedUnitPrice={selectedUnitPrice}
            totalQty={totalQty}
            employeeNumber={employeeNumber}
            unitPriceNumber={unitPriceNumber}
            totals={totals}
            discountRate={discountRate}
            discountType={discountType}
            discountAmountValue={discountAmountValue}
            isDiscountActive={isDiscountActive}
            onFieldChange={update}
            onClearTests={clearTests}
            onBackToPackage={() => setCurrentStep(1)}
            onUpdateItem={updateItem}
            onAdjustQty={adjustQty}
            onRemoveTest={removeTest}
          />
        ) : null}

        {currentStep === 3 ? (
          <OfferStepConditions
            status={values.status}
            paymentDays={paymentDays}
            conditions={conditions}
            conditionsEdited={conditionsEdited}
            newConditionText={newConditionText}
            onStatusChange={(status) => update("status", status)}
            onNewConditionTextChange={setNewConditionText}
            onToggleCondition={toggleCondition}
            onUpdateConditionText={updateConditionText}
            onDeleteCondition={deleteCondition}
            onAddCondition={addCondition}
            onSetAllConditionsEnabled={setAllConditionsEnabled}
            onRegenerateConditions={regenerateConditions}
          />
        ) : null}

        {currentStep === 4 ? (
          <OfferStepCover
            coverTemplates={coverTemplates}
            activeTemplateId={selectedCoverTemplate?.id}
            coverText={coverText}
            onSelectTemplate={(template) => {
              setCoverTemplateId(template.id);
              setCoverEdited(false);
              update(
                "coverLetter",
                renderCoverTemplate(template.body, coverContext(values)),
              );
            }}
            onCoverTextChange={(text) => {
              setCoverEdited(true);
              update("coverLetter", text);
            }}
            onOpenManager={() => setCoverManagerOpen(true)}
          />
        ) : null}

        {currentStep === 5 ? (
          <OfferStepSummary
            values={values}
            currency={currency}
            paymentDays={paymentDays}
            employeeNumber={employeeNumber}
            unitPriceNumber={unitPriceNumber}
            totals={totals}
            discountType={discountType}
            discountRate={discountRate}
            isDiscountActive={isDiscountActive}
            selectedTestNames={selectedTestNames}
            enabledConditions={enabledConditions}
            coverText={coverText}
            summaryChecks={summaryChecks}
            onJumpToStep={setCurrentStep}
          />
        ) : null}
      </WizardShell>

      {coverManagerOpen ? (
        <ModalShell
          title="Önyazı Şablonları"
          description="Şablonlarınızı oluşturun, düzenleyin, kopyalayın veya silin. Yer tutucular teklif bilgisiyle otomatik dolar."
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
