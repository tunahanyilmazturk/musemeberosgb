import { useCallback, useState, type ReactNode } from "react";

import {
  Building2,
  CalendarCheck,
  Calculator,
  CalendarDays,
  Check,
  ClipboardCheck,
  ClipboardList,
  FlaskConical,
  Minus,
  Package,
  Plus,
  RefreshCw,
  ScrollText,
  Settings2,
  Search,
  SlidersHorizontal,
  Trash2,
  UserPlus,
  Wallet,
  X,
} from "lucide-react";

import { SelectionCheckbox } from "@/components/data-list/SelectionCheckbox";
import { ModalShell } from "@/components/layout/ModalShell";
import { WizardShell, type WizardStep } from "@/components/layout/WizardShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CompanyLogo } from "@/features/companies/components/CompanyLogo";
import {
  coveragePercent,
  loadCompanies,
} from "@/features/companies/data/companies-data";
import { CoverTemplateManager } from "@/features/offers/components/CoverTemplateManager";
import type { OfferFormValues } from "@/features/offers/components/OfferFormModal";
import {
  loadCoverTemplates,
  renderCoverTemplate,
  saveCoverTemplates,
  type CoverTemplate,
} from "@/features/offers/data/cover-templates-data";
import {
  offerStatusMeta,
  offerTotals,
  offerTypeLabels,
  type DiscountType,
  type OfferCondition,
  type OfferType,
} from "@/features/offers/data/offers-data";
import {
  SettingsField,
  settingsInputClass,
  settingsSelectClass,
  settingsTextareaClass,
} from "@/features/settings/components/SettingsControls";
import {
  COMPANIES_SETTINGS_KEY,
  defaultCompaniesSettings,
  loadSettings,
} from "@/features/settings/data/settings-data";
import {
  loadTests,
  testCategories,
  type ScreeningTest,
} from "@/features/tests/data/tests-data";
import { addDaysIso, formatDateTr, formatMoney, todayIso } from "@/lib/format";
import { cn } from "@/lib/utils";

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

const discountPresets = [0, 5, 10, 15, 20];
const discountAmountPresets = [0, 100, 250, 500, 1000];

const offerTypeOptions: {
  id: OfferType;
  label: string;
  icon: typeof UserPlus;
}[] = [
  { id: "ise-giris", label: offerTypeLabels["ise-giris"], icon: UserPlus },
  { id: "periyodik", label: offerTypeLabels.periyodik, icon: CalendarCheck },
];

type OfferConditionContext = {
  companyName: string;
  offerType: OfferType;
  employeeCount: number;
  packageName: string;
  tests: string[];
  offerDate: string;
  validUntil: string;
  paymentDays: string;
  unitPrice: number;
  vatRate: number;
  subtotal: number;
  grandTotal: number;
  discountText?: string;
  currency: string;
};

function buildOfferConditions(ctx: OfferConditionContext): OfferCondition[] {
  const company = ctx.companyName.trim() || "İlgili firma";
  const typePhrase =
    ctx.offerType === "ise-giris" ? "İşe Giriş Muayenesi" : "Periyodik Muayene";
  const employeeText =
    ctx.employeeCount > 0
      ? `${ctx.employeeCount.toLocaleString("tr-TR")} çalışan`
      : "çalışanlar";
  const scopeText =
    ctx.tests.length > 0
      ? ctx.tests.length <= 3
        ? ctx.tests.join(", ")
        : `${ctx.tests.slice(0, 3).join(", ")} ve ${ctx.tests.length - 3} ek test`
      : ctx.packageName;
  const offerDateText = formatDateTr(ctx.offerDate) || "teklif tarihi";
  const validUntilText = formatDateTr(ctx.validUntil) || "belirtilecek tarih";

  const conditions: OfferCondition[] = [
    {
      id: "kapsam",
      enabled: true,
      text: `Bu teklif, ${company} bünyesinde ${employeeText} için ${typePhrase} kapsamında ${scopeText} hizmetlerini kapsar.`,
    },
    {
      id: "gecerlilik",
      enabled: true,
      text: `Teklifimiz ${offerDateText} tarihinde düzenlenmiş olup ${validUntilText} tarihine kadar geçerlidir.`,
    },
    {
      id: "odeme",
      enabled: true,
      text: `Ödeme koşulları ${ctx.paymentDays} gün vadeli olup fatura, hizmetin tamamlanmasının ardından düzenlenir.`,
    },
    {
      id: "fiyat",
      enabled: true,
      text:
        ctx.unitPrice > 0
          ? `Birim fiyat ${formatMoney(ctx.unitPrice, ctx.currency)} olup KDV (%${ctx.vatRate}) hariçtir; ara toplam ${formatMoney(ctx.subtotal, ctx.currency)}, KDV dahil genel toplam ${formatMoney(ctx.grandTotal, ctx.currency)} olarak hesaplanmıştır.`
          : `Birim fiyat, seçilen test ve hizmetlere göre hesaplanır; KDV oranı %${ctx.vatRate} olarak uygulanır.`,
    },
  ];

  if (ctx.discountText) {
    conditions.push({
      id: "indirim",
      enabled: true,
      text: `Teklif tutarına ${ctx.discountText} indirim uygulanmış olup fiyatlar indirimli tutarlar üzerinden hesaplanmıştır.`,
    });
  }

  conditions.push(
    {
      id: "planlama",
      enabled: true,
      text: "Tarama tarihi ve vardiya düzeni, taraflarca birlikte belirlenecek programa göre uygulanır; program değişiklikleri önceden bildirilir.",
    },
    {
      id: "raporlama",
      enabled: true,
      text: "Muayene ve test sonuçları yetkili sağlık ekibimizce değerlendirilir; toplu sonuç raporu ve gerekli bilgilendirmeler işveren ile paylaşılır.",
    },
    {
      id: "gizlilik",
      enabled: true,
      text: "Çalışanlara ait kişisel sağlık verileri KVKK ve ilgili mevzuat kapsamında gizli tutulur; sonuçlar yalnızca gerekli kişilerle paylaşılır.",
    },
  );

  return conditions;
}

function buildAutoTitle(
  companyName: string,
  offerType: OfferType,
  offerDate: string,
) {
  if (!companyName) {
    return "";
  }
  const datePart = offerDate ? ` (${formatDateTr(offerDate)})` : "";
  return `${companyName} ${offerTypeLabels[offerType]} Teklifi${datePart}`;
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
  compact = false,
}: {
  label: string;
  value: ReactNode;
  bold?: boolean;
  compact?: boolean;
}) {
  return (
    <div
      className={cn(
        "flex items-center justify-between gap-3 text-sm",
        compact ? "py-1" : "py-1.5",
        bold && "text-base",
      )}
    >
      <span className="text-neutral-500 dark:text-neutral-400">{label}</span>
      <span className={bold ? "font-bold" : "font-medium"}>{value}</span>
    </div>
  );
}

export function OfferCreatePage({
  defaultVatRate,
  currency,
  paymentDays,
  onBack,
  onSave,
}: {
  defaultVatRate: number;
  currency: string;
  paymentDays: string;
  onBack: () => void;
  onSave: (values: OfferFormValues) => void;
}) {
  const [companies] = useState(loadCompanies);
  const [allTests] = useState(loadTests);

  const [values, setValues] = useState<OfferFormValues>(() => {
    const companiesPrefs = loadSettings(
      COMPANIES_SETTINGS_KEY,
      defaultCompaniesSettings,
    );
    const validityDays =
      Number.parseInt(companiesPrefs.offerValidityDays, 10) || 30;
    const initialTemplates = loadCoverTemplates();
    return {
      title: buildAutoTitle(companies[0]?.name ?? "", "ise-giris", todayIso()),
      offerType: "ise-giris",
      offerDate: todayIso(),
      coverLetter: renderCoverTemplate(initialTemplates[0]?.body ?? "", {
        companyName: companies[0]?.name ?? "",
        offerType: "ise-giris",
        employeeCount: companies[0]?.employeeCount ?? 0,
        packageName: "Genel Sağlık Taraması",
        tests: [],
        offerDate: todayIso(),
        validUntil: addDaysIso(todayIso(), validityDays),
        paymentDays,
      }),
      conditions: buildOfferConditions({
        companyName: companies[0]?.name ?? "",
        offerType: "ise-giris",
        employeeCount: companies[0]?.employeeCount ?? 0,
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
      companyName: companies[0]?.name ?? "",
      packageName: "Genel Sağlık Taraması",
      employeeCount: companies[0] ? String(companies[0].employeeCount) : "",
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
    companies[0] ? String(companies[0].employeeCount) : "",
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
        : buildAutoTitle(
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
        : buildAutoTitle(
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
        : buildAutoTitle(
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
      unitPrice:
        nextNames.length > 0 ? String(nextUnitPrice) : current.unitPrice,
      packageName:
        nextNames.length === 1
          ? nextNames[0]
          : nextNames.length > 1
            ? `${nextNames[0]} + ${nextNames.length - 1} test daha`
            : current.packageName,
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
    setValues((current) => ({ ...current, tests: [] }));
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
          {formatMoney(qty * price, currency)}
        </span>
        <button
          type="button"
          onClick={() => {
            if (catalogTest) {
              toggleTest(catalogTest);
            }
          }}
          aria-label={`${item.name} testini kaldır`}
          className="flex size-7 shrink-0 items-center justify-center rounded-full text-neutral-400 transition hover:bg-red-600/10 hover:text-red-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500/40 dark:hover:text-red-300"
        >
          <X className="size-4" />
        </button>
      </div>
    );
  }

  const stepValid = [
    employeeNumber > 0 &&
      (values.title ?? "").trim() !== "" &&
      (values.offerDate ?? "") !== "" &&
      values.validUntil !== "",
    values.packageName.trim() !== "",
    unitPriceNumber > 0,
    true,
    true,
    true,
  ];

  function handleNext() {
    if (currentStep === steps.length - 1) {
      onSave({
        ...values,
        companyName: values.companyName.trim(),
        conditions,
        coverLetter: coverEdited ? values.coverLetter : derivedCoverLetter,
      });
      return;
    }
    setCurrentStep((step) => Math.min(step + 1, steps.length - 1));
  }

  return (
    <>
      <WizardShell
        title="Yeni Teklif Oluştur"
        description="Adımları izleyerek teklifinizi detaylı oluşturun; tutar otomatik hesaplanır."
        backLabel="Tekliflere Dön"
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
          <div>
            <h2 className="text-[15px] font-semibold">Firma Bilgileri</h2>
            <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">
              Teklifin verileceği firmayı seçin; çalışan sayısı ve tarama
              kapsamı firmadan otomatik gelir, dilerseniz değiştirebilirsiniz.
            </p>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <Field label="Firma" htmlFor="offer-create-company">
                <select
                  id="offer-create-company"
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
                label="Kişi sayısı"
                htmlFor="offer-create-employees"
                error={
                  employeeNumber <= 0
                    ? "Kişi sayısı 0'dan büyük olmalıdır."
                    : undefined
                }
              >
                <Input
                  id="offer-create-employees"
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
            </div>

            <div className="mt-4">
              <p className="text-xs font-medium text-neutral-600 dark:text-neutral-300">
                Teklif türü
              </p>
              <div
                className="mt-2 grid grid-cols-2 gap-2.5"
                role="group"
                aria-label="Teklif türü"
              >
                {offerTypeOptions.map((option) => {
                  const isActiveOption =
                    (values.offerType ?? "ise-giris") === option.id;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      onClick={() => handleOfferTypeChange(option.id)}
                      aria-pressed={isActiveOption}
                      className={cn(
                        "flex h-11 items-center justify-center gap-2 rounded-xl border px-3 text-[13px] font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40 dark:focus-visible:ring-blue-300/60",
                        isActiveOption
                          ? "border-blue-600 bg-blue-600 text-white shadow-lg shadow-blue-600/25 dark:border-blue-500 dark:bg-blue-500"
                          : "border-neutral-300 bg-white text-neutral-600 hover:border-blue-600/40 hover:text-blue-700 dark:border-white/10 dark:bg-white/5 dark:text-neutral-300 dark:hover:text-blue-300",
                      )}
                    >
                      <option.icon className="size-4" />
                      {option.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <Field label="Teklif tarihi" htmlFor="offer-create-date">
                <Input
                  id="offer-create-date"
                  type="date"
                  value={values.offerDate ?? ""}
                  onChange={(event) =>
                    handleOfferDateChange(event.target.value)
                  }
                  className={cn(settingsInputClass, "dark:[color-scheme:dark]")}
                />
              </Field>
              <Field
                label="Geçerlilik tarihi"
                htmlFor="offer-create-valid-until"
              >
                <Input
                  id="offer-create-valid-until"
                  type="date"
                  value={values.validUntil}
                  onChange={(event) => update("validUntil", event.target.value)}
                  className={cn(settingsInputClass, "dark:[color-scheme:dark]")}
                />
              </Field>
            </div>

            <div className="mt-4">
              <Field
                label="Teklif başlığı"
                htmlFor="offer-create-title"
                error={
                  (values.title ?? "").trim() === ""
                    ? "Teklif başlığı boş olamaz."
                    : undefined
                }
              >
                <Input
                  id="offer-create-title"
                  value={values.title ?? ""}
                  onChange={(event) => {
                    setTitleEdited(true);
                    update("title", event.target.value);
                  }}
                  placeholder="Örn: Atlas İnşaat A.Ş. İşe Giriş Teklifi"
                  className={settingsInputClass}
                />
              </Field>
              <p className="mt-1.5 text-[11px] text-neutral-500 dark:text-neutral-400">
                Başlık; firma, teklif türü ve tarihe göre otomatik oluşur.
                Değiştirirseniz otomatik güncelleme durur.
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
                  <span className="h-1.5 w-28 overflow-hidden rounded-full bg-neutral-200 dark:bg-white/10">
                    <span
                      style={{ width: `${coverage}%` }}
                      className="block h-full rounded-full bg-gradient-to-r from-blue-600 to-indigo-500"
                    />
                  </span>
                  <span className="text-[11px] text-neutral-500 dark:text-neutral-400">
                    Yetkili: {selectedCompany.contactName} • Son tarama:{" "}
                    {selectedCompany.lastScreening}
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
                <h2 className="text-[15px] font-semibold">Paket Seçimi</h2>
                <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">
                  Soldan ekleyin, sağda her testin miktarını ve fiyatını
                  düzenleyin; birim fiyat otomatik hesaplanır.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <label
                  htmlFor="offer-create-bulk-qty"
                  className="text-xs font-medium text-neutral-500 dark:text-neutral-400"
                >
                  Toplu miktar
                </label>
                <Input
                  id="offer-create-bulk-qty"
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

            {/* Test seçimi (sol) ve seçilen testler (sağ) */}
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
                            {test.category} •{" "}
                            {formatMoney(test.price, currency)}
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
                      ? ` • Otomatik birim fiyat: ${formatMoney(selectedUnitPrice, currency)}`
                      : " • Test seçerseniz birim fiyat otomatik dolar"}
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
                  <>
                    <div className="max-h-96 min-h-60 flex-1 divide-y divide-neutral-100 overflow-y-auto lg:max-h-none lg:min-h-0 dark:divide-white/5">
                      {selectedItems.map((item) => renderSelectedItemRow(item))}
                    </div>
                  </>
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
                    Birim fiyat (kişi başı)
                  </p>
                  <p className="text-sm font-bold">
                    {formatMoney(selectedUnitPrice, currency)}
                  </p>
                </div>
              </div>
            </div>

            <p className="mt-3 text-xs text-neutral-500 dark:text-neutral-400">
              KDV, indirim ve detaylı fiyatlandırmayı bir sonraki adımda
              ayarlayabilirsiniz.
            </p>
          </div>
        ) : null}

        {currentStep === 2 ? (
          <div className="flex h-full min-h-0 flex-col">
            <h2 className="text-[15px] font-semibold">Fiyatlandırma</h2>
            <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">
              Seçilen testlerin miktar ve fiyatlarını burada son kez düzenleyin;
              KDV ve indirimi ayarlayın.
            </p>

            <div className="mt-3 grid min-h-0 flex-1 gap-3 md:grid-cols-2">
              <div className="flex min-h-0 flex-col overflow-hidden rounded-2xl border border-neutral-200 dark:border-white/10">
                <div className="flex items-center justify-between gap-2 border-b border-neutral-200 px-4 py-3 dark:border-white/10">
                  <p className="flex items-center gap-2 text-sm font-semibold">
                    <span className="flex size-7 items-center justify-center rounded-lg bg-blue-600/10 text-blue-700 dark:bg-blue-400/15 dark:text-blue-300">
                      <FlaskConical className="size-4" />
                    </span>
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
                  <div className="max-h-80 min-h-60 flex-1 divide-y divide-neutral-100 overflow-y-auto md:max-h-none md:min-h-0 dark:divide-white/5">
                    {selectedItems.map((item) => renderSelectedItemRow(item))}
                  </div>
                ) : (
                  <div className="flex flex-1 flex-col items-center justify-center px-4 py-10 text-center">
                    <p className="text-sm text-neutral-500 dark:text-neutral-400">
                      Henüz test seçilmedi. Birim fiyatı elle girebilir veya
                      paket adımından test seçebilirsiniz.
                    </p>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setCurrentStep(1)}
                      className="mt-3 h-9 rounded-xl"
                    >
                      Paket Seçimine Dön
                    </Button>
                  </div>
                )}

                <div className="flex items-center justify-between gap-3 border-t border-neutral-200 bg-neutral-50/70 px-4 py-2.5 dark:border-white/10 dark:bg-white/[0.03]">
                  <p className="text-xs text-neutral-500 dark:text-neutral-400">
                    {selectedItems.length} test • toplam{" "}
                    {selectedItems
                      .reduce(
                        (sum, item) =>
                          sum + (Number.parseInt(item.qty, 10) || 0),
                        0,
                      )
                      .toLocaleString("tr-TR")}{" "}
                    adet
                  </p>
                  <p className="shrink-0 text-sm font-bold">
                    {formatMoney(selectedUnitPrice, currency)}{" "}
                    <span className="text-[11px] font-medium text-neutral-500 dark:text-neutral-400">
                      / kişi
                    </span>
                  </p>
                </div>
              </div>

              <div className="flex min-h-0 flex-col gap-2.5">
                <div className="rounded-2xl border border-neutral-200 p-3 dark:border-white/10">
                  <h3 className="flex items-center gap-2 text-sm font-semibold">
                    <span className="flex size-6 items-center justify-center rounded-lg bg-blue-600/10 text-blue-700 dark:bg-blue-400/15 dark:text-blue-300">
                      <SlidersHorizontal className="size-3.5" />
                    </span>
                    Fiyat Ayarları
                  </h3>
                  <div className="mt-2.5 grid gap-2.5 sm:grid-cols-2">
                    <Field
                      label={
                        selectedItems.length > 0
                          ? "Birim fiyat (₺) — testlerden otomatik"
                          : "Birim fiyat (₺)"
                      }
                      htmlFor="offer-create-unit-price"
                      className="sm:col-span-2"
                      error={
                        unitPriceNumber <= 0
                          ? "Birim fiyat 0'dan büyük olmalıdır."
                          : undefined
                      }
                    >
                      <Input
                        id="offer-create-unit-price"
                        type="number"
                        min={0}
                        step="0.01"
                        inputMode="decimal"
                        disabled={selectedItems.length > 0}
                        value={values.unitPrice}
                        onChange={(event) =>
                          update("unitPrice", event.target.value)
                        }
                        placeholder="Örn: 850"
                        className={cn(settingsInputClass, "h-9")}
                      />
                    </Field>
                    <Field label="KDV oranı" htmlFor="offer-create-vat">
                      <select
                        id="offer-create-vat"
                        value={values.vatRate}
                        onChange={(event) =>
                          update("vatRate", Number(event.target.value))
                        }
                        className={cn(settingsSelectClass, "h-9")}
                      >
                        <option value={1}>%1</option>
                        <option value={10}>%10</option>
                        <option value={20}>%20</option>
                      </select>
                    </Field>
                    <div>
                      <div className="mb-1.5 flex items-center justify-between gap-2">
                        <label
                          htmlFor="offer-create-discount"
                          className="text-xs font-medium text-neutral-600 dark:text-neutral-300"
                        >
                          İndirim
                        </label>
                        <div
                          className="flex shrink-0 rounded-full border border-neutral-300 bg-white p-0.5 dark:border-white/10 dark:bg-white/5"
                          role="group"
                          aria-label="İndirim türü"
                        >
                          <button
                            type="button"
                            onClick={() =>
                              update("discountType", "percent" as DiscountType)
                            }
                            aria-pressed={discountType === "percent"}
                            className={cn(
                              "h-6 rounded-full px-2.5 text-[11px] font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40 dark:focus-visible:ring-blue-300/60",
                              discountType === "percent"
                                ? "bg-blue-600 text-white shadow"
                                : "text-neutral-500 hover:text-neutral-800 dark:text-neutral-400 dark:hover:text-white",
                            )}
                          >
                            %
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              update("discountType", "amount" as DiscountType)
                            }
                            aria-pressed={discountType === "amount"}
                            className={cn(
                              "h-6 rounded-full px-2.5 text-[11px] font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40 dark:focus-visible:ring-blue-300/60",
                              discountType === "amount"
                                ? "bg-blue-600 text-white shadow"
                                : "text-neutral-500 hover:text-neutral-800 dark:text-neutral-400 dark:hover:text-white",
                            )}
                          >
                            ₺
                          </button>
                        </div>
                      </div>
                      <Input
                        id="offer-create-discount"
                        type="number"
                        min={0}
                        max={discountType === "percent" ? 90 : undefined}
                        step={discountType === "percent" ? "1" : "0.01"}
                        inputMode={
                          discountType === "percent" ? "numeric" : "decimal"
                        }
                        value={
                          discountType === "percent"
                            ? discountRate === 0
                              ? ""
                              : discountRate
                            : discountAmountValue === 0
                              ? ""
                              : discountAmountValue
                        }
                        onChange={(event) => {
                          if (discountType === "percent") {
                            update(
                              "discountRate",
                              Math.min(
                                90,
                                Math.max(
                                  0,
                                  Number.parseInt(event.target.value, 10) || 0,
                                ),
                              ),
                            );
                          } else {
                            update(
                              "discountAmount",
                              Math.max(
                                0,
                                Number.parseFloat(
                                  event.target.value.replace(",", "."),
                                ) || 0,
                              ),
                            );
                          }
                        }}
                        placeholder="0"
                        className={cn(settingsInputClass, "h-9")}
                      />
                      <div className="mt-1.5 grid grid-cols-5 gap-1.5">
                        {(discountType === "percent"
                          ? discountPresets
                          : discountAmountPresets
                        ).map((preset) => {
                          const isActivePreset =
                            discountType === "percent"
                              ? discountRate === preset
                              : discountAmountValue === preset;
                          return (
                            <button
                              key={preset}
                              type="button"
                              onClick={() =>
                                discountType === "percent"
                                  ? update("discountRate", preset)
                                  : update("discountAmount", preset)
                              }
                              aria-pressed={isActivePreset}
                              className={cn(
                                "h-7 w-full whitespace-nowrap rounded-full px-1 text-[11px] font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40 dark:focus-visible:ring-blue-300/60",
                                discountType === "amount" && "text-[10px]",
                                isActivePreset
                                  ? "bg-blue-600 text-white shadow-lg shadow-blue-600/25"
                                  : "border border-neutral-300 bg-white text-neutral-600 hover:border-blue-600/40 hover:text-blue-700 dark:border-white/10 dark:bg-white/5 dark:text-neutral-300 dark:hover:text-blue-300",
                              )}
                            >
                              {discountType === "percent"
                                ? `%${preset}`
                                : formatMoney(preset, currency)}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  <p className="mt-2 text-[11px] leading-4 text-neutral-500 dark:text-neutral-400">
                    Test seçiliyse birim fiyat otomatik hesaplanır; değilse elle
                    girin.
                  </p>
                </div>

                <div className="mt-auto rounded-2xl border border-neutral-200 p-3.5 dark:border-white/10">
                  <h3 className="flex items-center gap-2 text-sm font-semibold">
                    <span className="flex size-6 items-center justify-center rounded-lg bg-blue-600/10 text-blue-700 dark:bg-blue-400/15 dark:text-blue-300">
                      <Calculator className="size-3.5" />
                    </span>
                    Fiyat Özeti
                  </h3>
                  <SummaryRow
                    label={`${employeeNumber} kişi × ${formatMoney(unitPriceNumber, currency)}`}
                    value={formatMoney(totals.subtotal, currency)}
                  />
                  {isDiscountActive ? (
                    <SummaryRow
                      label={
                        discountType === "amount"
                          ? "İndirim"
                          : `İndirim (%${discountRate})`
                      }
                      value={`-${formatMoney(totals.discountAmount, currency)}`}
                    />
                  ) : null}
                  <SummaryRow
                    label={`KDV (%${values.vatRate})`}
                    value={formatMoney(totals.vatAmount, currency)}
                  />
                  <SummaryRow
                    label="Kişi başı toplam (KDV dahil)"
                    value={
                      employeeNumber > 0
                        ? formatMoney(
                            totals.grandTotal / employeeNumber,
                            currency,
                          )
                        : "—"
                    }
                  />
                  <div className="mt-1.5 rounded-xl bg-blue-600/5 px-3 py-2 dark:bg-blue-400/10">
                    <div className="flex items-end justify-between gap-3">
                      <span className="text-sm font-semibold">
                        Genel toplam
                      </span>
                      <span className="text-xl font-bold tracking-tight">
                        {formatMoney(totals.grandTotal, currency)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : null}

        {currentStep === 3 ? (
          <div className="flex h-full min-h-0 flex-col">
            <div className="flex shrink-0 flex-wrap items-center gap-2">
              <div className="w-40">
                <label htmlFor="offer-create-status" className="sr-only">
                  Teklif durumu
                </label>
                <select
                  id="offer-create-status"
                  value={values.status}
                  onChange={(event) =>
                    update(
                      "status",
                      event.target.value as OfferFormValues["status"],
                    )
                  }
                  className={cn(settingsSelectClass, "h-9")}
                >
                  <option value="taslak">Taslak</option>
                  <option value="beklemede">Beklemede</option>
                  <option value="kabul">Kabul Edildi</option>
                  <option value="reddedildi">Reddedildi</option>
                </select>
              </div>
              <span className="flex h-9 items-center gap-1.5 rounded-xl bg-neutral-100 px-3 text-xs text-neutral-600 dark:bg-white/5 dark:text-neutral-300">
                <CalendarDays className="size-3.5" />
                Ödeme vadesi
                <strong className="font-semibold text-neutral-900 dark:text-white">
                  {paymentDays} gün
                </strong>
              </span>
              <span className="text-xs text-neutral-500 dark:text-neutral-400">
                {enabledConditions.length} / {conditions.length} madde seçili
              </span>
              <div className="ml-auto flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setAllConditionsEnabled(true)}
                  className={
                    "flex h-9 items-center gap-1.5 rounded-xl border border-neutral-300 bg-white px-3 text-xs font-medium text-neutral-600 transition hover:border-blue-600/40 hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40 dark:border-white/10 dark:bg-white/5 dark:text-neutral-300 dark:hover:text-blue-300"
                  }
                >
                  <Check className="size-3.5" />
                  Tümünü Seç
                </button>
                <button
                  type="button"
                  onClick={() => setAllConditionsEnabled(false)}
                  className={
                    "flex h-9 items-center gap-1.5 rounded-xl border border-neutral-300 bg-white px-3 text-xs font-medium text-neutral-600 transition hover:border-blue-600/40 hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40 dark:border-white/10 dark:bg-white/5 dark:text-neutral-300 dark:hover:text-blue-300"
                  }
                >
                  <X className="size-3.5" />
                  Seçimi Temizle
                </button>
                <button
                  type="button"
                  onClick={regenerateConditions}
                  className="flex h-9 items-center gap-1.5 rounded-xl border border-blue-600/40 bg-blue-600/5 px-3 text-xs font-medium text-blue-700 transition hover:bg-blue-600/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40 dark:border-blue-400/40 dark:bg-blue-400/10 dark:text-blue-300 dark:hover:bg-blue-400/15"
                >
                  <RefreshCw className="size-3.5" />
                  Otomatik Yenile
                </button>
              </div>
            </div>

            <div className="mt-3 flex min-h-0 flex-1 flex-col overflow-hidden rounded-2xl border border-neutral-200 dark:border-white/10">
              <div className="flex shrink-0 items-center gap-2 border-b border-neutral-200 bg-neutral-50/70 px-4 py-2.5 dark:border-white/10 dark:bg-white/[0.03]">
                <span className="flex size-7 items-center justify-center rounded-lg bg-blue-600/10 text-blue-700 dark:bg-blue-400/15 dark:text-blue-300">
                  <ClipboardList className="size-4" />
                </span>
                <p className="text-sm font-semibold">Teklif Koşulları</p>
                <span className="rounded-full bg-blue-600/10 px-2 py-0.5 text-[10px] font-bold text-blue-700 dark:bg-blue-400/15 dark:text-blue-300">
                  {enabledConditions.length} / {conditions.length}
                </span>
                <span className="ml-auto text-[11px] text-neutral-500 dark:text-neutral-400">
                  {conditionsEdited
                    ? "Manuel olarak düzenlendi"
                    : "Teklife göre otomatik oluşturuldu"}
                </span>
              </div>

              <div className="min-h-0 flex-1 divide-y divide-neutral-100 overflow-y-auto dark:divide-white/5">
                {conditions.length > 0 ? (
                  conditions.map((condition, index) => (
                    <div
                      key={condition.id}
                      className={cn(
                        "flex items-start gap-3 px-4 py-3 transition",
                        !condition.enabled &&
                          "bg-neutral-50/70 dark:bg-white/[0.02]",
                      )}
                    >
                      <span className="mt-2 flex size-6 shrink-0 items-center justify-center rounded-full bg-neutral-600/10 text-[11px] font-bold text-neutral-600 dark:bg-white/10 dark:text-neutral-300">
                        {index + 1}
                      </span>
                      <SelectionCheckbox
                        checked={condition.enabled}
                        onToggle={() => toggleCondition(condition.id)}
                        label={`${index + 1}. koşul maddesini ${condition.enabled ? "kaldır" : "seç"}`}
                        className="mt-2 shrink-0"
                      />
                      <textarea
                        rows={2}
                        value={condition.text}
                        onChange={(event) =>
                          updateConditionText(condition.id, event.target.value)
                        }
                        aria-label={`${index + 1}. koşul maddesi`}
                        placeholder="Koşul maddesi yazın..."
                        className={cn(
                          settingsTextareaClass,
                          "max-h-40 min-h-14 flex-1 resize-none px-3 py-2 text-sm leading-5 [field-sizing:content]",
                          !condition.enabled && "opacity-60",
                        )}
                      />
                      <button
                        type="button"
                        onClick={() => deleteCondition(condition.id)}
                        aria-label={`${index + 1}. maddeyi sil`}
                        title="Maddeyi sil"
                        className="mt-1 flex size-8 shrink-0 items-center justify-center rounded-full text-neutral-400 transition hover:bg-red-600/10 hover:text-red-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500/40 dark:hover:text-red-300"
                      >
                        <Trash2 className="size-4" />
                      </button>
                    </div>
                  ))
                ) : (
                  <div className="flex flex-col items-center justify-center px-4 py-12 text-center">
                    <p className="text-sm font-medium">
                      Henüz koşul maddesi yok
                    </p>
                    <p className="mt-1 max-w-md text-xs leading-5 text-neutral-500 dark:text-neutral-400">
                      Teklif bilgilerinize göre otomatik maddeler oluşturabilir
                      veya aşağıdan kendi maddenizi ekleyebilirsiniz.
                    </p>
                    <button
                      type="button"
                      onClick={regenerateConditions}
                      className="mt-3 flex h-9 items-center gap-1.5 rounded-xl border border-blue-600/40 bg-blue-600/5 px-3 text-xs font-medium text-blue-700 transition hover:bg-blue-600/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40 dark:border-blue-400/40 dark:bg-blue-400/10 dark:text-blue-300"
                    >
                      <RefreshCw className="size-3.5" />
                      Otomatik Maddeleri Oluştur
                    </button>
                  </div>
                )}
              </div>

              <div className="flex shrink-0 items-center gap-2 border-t border-neutral-200 bg-neutral-50/70 p-3 dark:border-white/10 dark:bg-white/[0.03]">
                <Input
                  value={newConditionText}
                  onChange={(event) => setNewConditionText(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") {
                      event.preventDefault();
                      addCondition();
                    }
                  }}
                  placeholder="Yeni koşul maddesi yazın... (Enter ile ekleyin)"
                  aria-label="Yeni koşul maddesi"
                  className={cn(settingsInputClass, "h-9 flex-1")}
                />
                <Button
                  type="button"
                  onClick={addCondition}
                  disabled={!newConditionText.trim()}
                  className="h-9 shrink-0 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-3.5 shadow-lg shadow-blue-600/25 hover:from-blue-500 hover:to-indigo-500 disabled:opacity-50"
                >
                  <Plus className="size-4" />
                  Madde Ekle
                </Button>
              </div>
            </div>
          </div>
        ) : null}

        {currentStep === 4 ? (
          <div className="flex h-full min-h-0 flex-col">
            <div className="flex shrink-0 items-stretch gap-2">
              <div
                className="flex flex-1 gap-2 overflow-x-auto pb-1"
                role="group"
                aria-label="Önyazı şablonu"
              >
                {coverTemplates.map((template) => {
                  const isActiveOption =
                    selectedCoverTemplate?.id === template.id;
                  return (
                    <button
                      key={template.id}
                      type="button"
                      onClick={() => {
                        setCoverTemplateId(template.id);
                        setCoverEdited(false);
                        update(
                          "coverLetter",
                          renderCoverTemplate(
                            template.body,
                            coverContext(values),
                          ),
                        );
                      }}
                      aria-pressed={isActiveOption}
                      className={cn(
                        "min-w-44 flex-1 shrink-0 rounded-xl border px-3 py-2 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40 dark:focus-visible:ring-blue-300/60",
                        isActiveOption
                          ? "border-blue-600 bg-blue-600/5 ring-2 ring-blue-600/25 dark:border-blue-400 dark:bg-blue-400/10 dark:ring-blue-400/25"
                          : "border-neutral-200 bg-white hover:border-blue-600/40 dark:border-white/10 dark:bg-white/5 dark:hover:border-blue-400/40",
                      )}
                    >
                      <span className="block truncate text-[13px] font-semibold">
                        {template.label}
                      </span>
                      <span className="mt-0.5 block truncate text-[11px] leading-4 text-neutral-500 dark:text-neutral-400">
                        {template.description || "—"}
                      </span>
                    </button>
                  );
                })}
              </div>
              <button
                type="button"
                onClick={() => setCoverManagerOpen(true)}
                className="flex w-28 shrink-0 flex-col items-center justify-center gap-1 rounded-xl border border-blue-600/40 bg-blue-600/5 px-3 text-blue-700 transition hover:bg-blue-600/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40 dark:border-blue-400/40 dark:bg-blue-400/10 dark:text-blue-300 dark:hover:bg-blue-400/15"
              >
                <Settings2 className="size-4" />
                <span className="text-center text-[11px] font-semibold leading-4">
                  Şablonları
                  <br />
                  Yönet
                </span>
              </button>
            </div>

            <div className="mt-3 flex min-h-0 flex-1 flex-col">
              <div className="flex min-h-0 flex-1 flex-col">
                <label
                  htmlFor="offer-create-cover-letter"
                  className="mb-1.5 text-[13px] font-medium text-neutral-700 dark:text-neutral-200"
                >
                  Önyazı metni
                </label>
                <textarea
                  id="offer-create-cover-letter"
                  rows={12}
                  value={
                    coverEdited
                      ? (values.coverLetter ?? "")
                      : derivedCoverLetter
                  }
                  onChange={(event) => {
                    setCoverEdited(true);
                    update("coverLetter", event.target.value);
                  }}
                  placeholder="Önyazı metnini buraya yazın..."
                  className={cn(
                    settingsTextareaClass,
                    "min-h-48 flex-1 resize-none leading-6 lg:min-h-0",
                  )}
                />
              </div>
              <div className="mt-2 flex shrink-0 flex-wrap items-center justify-between gap-2 text-[11px] text-neutral-500 dark:text-neutral-400">
                <span>
                  Metni dilediğiniz gibi düzenleyebilirsiniz. Şablon
                  değiştirirseniz metin yeniden oluşur.
                </span>
                <span>
                  {
                    (coverEdited
                      ? (values.coverLetter ?? "")
                      : derivedCoverLetter
                    ).length
                  }{" "}
                  karakter
                </span>
              </div>
            </div>
          </div>
        ) : null}

        {currentStep === 5 ? (
          <div className="flex h-full min-h-0 flex-col">
            <div className="flex shrink-0 flex-wrap items-stretch gap-2">
              <div className="flex min-w-56 flex-1 items-center justify-between gap-3 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 px-4 py-2.5 text-white shadow-lg shadow-blue-600/25">
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-white/80">
                    Genel Toplam
                  </p>
                  <p className="mt-0.5 truncate text-xs text-white/75">
                    {employeeNumber.toLocaleString("tr-TR")} kişi ×{" "}
                    {formatMoney(unitPriceNumber, currency)} • KDV dahil
                  </p>
                </div>
                <p className="shrink-0 text-xl font-bold tracking-tight">
                  {formatMoney(totals.grandTotal, currency)}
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

            <div className="mt-2.5 grid min-h-0 flex-1 gap-3 overflow-y-auto md:grid-cols-2 lg:overflow-visible">
              <div className="flex min-h-0 flex-col gap-3 overflow-y-auto">
                <div className="shrink-0 rounded-2xl border border-neutral-200 p-3.5 dark:border-white/10">
                  <h3 className="flex items-center gap-2 text-sm font-semibold">
                    <span className="flex size-6 items-center justify-center rounded-lg bg-blue-600/10 text-blue-700 dark:bg-blue-400/15 dark:text-blue-300">
                      <Building2 className="size-3.5" />
                    </span>
                    Teklif Bilgileri
                    <span
                      className={cn(
                        "ml-auto whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-semibold",
                        offerStatusMeta[values.status].chipClass,
                      )}
                    >
                      {offerStatusMeta[values.status].label}
                    </span>
                  </h3>
                  <div className="mt-2">
                    <SummaryRow
                      compact
                      label="Teklif başlığı"
                      value={values.title ?? ""}
                    />
                    <SummaryRow
                      compact
                      label="Teklif türü"
                      value={offerTypeLabels[values.offerType ?? "ise-giris"]}
                    />
                    <SummaryRow
                      compact
                      label="Teklif tarihi"
                      value={formatDateTr(values.offerDate ?? "")}
                    />
                    <SummaryRow
                      compact
                      label="Firma"
                      value={values.companyName}
                    />
                    {selectedTestNames.length === 0 ? (
                      <SummaryRow
                        compact
                        label="Paket"
                        value={values.packageName}
                      />
                    ) : null}
                    {selectedTestNames.length > 0 ? (
                      <SummaryRow
                        compact
                        label={`Paket içeriği (${selectedTestNames.length} test)`}
                        value={
                          selectedTestNames.length <= 3
                            ? selectedTestNames.join(", ")
                            : `${selectedTestNames.slice(0, 3).join(", ")} +${selectedTestNames.length - 3} daha`
                        }
                      />
                    ) : null}
                    <SummaryRow
                      compact
                      label="Kişi sayısı"
                      value={employeeNumber.toLocaleString("tr-TR")}
                    />
                    <SummaryRow
                      compact
                      label="Geçerlilik"
                      value={formatDateTr(values.validUntil)}
                    />
                    <SummaryRow
                      compact
                      label="Ödeme vadesi"
                      value={`${paymentDays} gün`}
                    />
                  </div>
                </div>

                <div className="shrink-0 rounded-2xl border border-neutral-200 p-3.5 dark:border-white/10">
                  <h3 className="flex items-center gap-2 text-sm font-semibold">
                    <span className="flex size-6 items-center justify-center rounded-lg bg-blue-600/10 text-blue-700 dark:bg-blue-400/15 dark:text-blue-300">
                      <Calculator className="size-3.5" />
                    </span>
                    Fiyat Özeti
                  </h3>
                  <div className="mt-2">
                    <SummaryRow
                      compact
                      label="Birim fiyat"
                      value={formatMoney(unitPriceNumber, currency)}
                    />
                    <SummaryRow
                      compact
                      label="Ara toplam"
                      value={formatMoney(totals.subtotal, currency)}
                    />
                    {isDiscountActive ? (
                      <SummaryRow
                        compact
                        label={
                          discountType === "amount"
                            ? "İndirim"
                            : `İndirim (%${discountRate})`
                        }
                        value={`-${formatMoney(totals.discountAmount, currency)}`}
                      />
                    ) : null}
                    <SummaryRow
                      compact
                      label={`KDV (%${values.vatRate})`}
                      value={formatMoney(totals.vatAmount, currency)}
                    />
                    <SummaryRow
                      compact
                      label="Kişi başı toplam (KDV dahil)"
                      value={
                        employeeNumber > 0
                          ? formatMoney(
                              totals.grandTotal / employeeNumber,
                              currency,
                            )
                          : "—"
                      }
                    />
                    <div className="mt-1.5 rounded-xl bg-blue-600/5 px-3 py-2 dark:bg-blue-400/10">
                      <div className="flex items-end justify-between gap-3">
                        <span className="text-sm font-semibold">
                          Genel toplam
                        </span>
                        <span className="text-lg font-bold tracking-tight">
                          {formatMoney(totals.grandTotal, currency)}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex min-h-0 flex-col gap-3">
                <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-2xl border border-neutral-200 dark:border-white/10">
                  <div className="flex shrink-0 items-center gap-2 border-b border-neutral-200 bg-neutral-50/70 px-4 py-2.5 dark:border-white/10 dark:bg-white/[0.03]">
                    <span className="flex size-7 items-center justify-center rounded-lg bg-blue-600/10 text-blue-700 dark:bg-blue-400/15 dark:text-blue-300">
                      <ClipboardList className="size-4" />
                    </span>
                    <p className="text-sm font-semibold">Teklif Koşulları</p>
                    <span className="rounded-full bg-blue-600/10 px-2 py-0.5 text-[10px] font-bold text-blue-700 dark:bg-blue-400/15 dark:text-blue-300">
                      {enabledConditions.length} madde
                    </span>
                  </div>
                  {enabledConditions.length > 0 ? (
                    <ol className="min-h-0 flex-1 divide-y divide-neutral-100 overflow-y-auto dark:divide-white/5">
                      {enabledConditions.map((condition, index) => (
                        <li
                          key={condition.id}
                          className="flex items-start gap-2.5 px-4 py-2.5"
                        >
                          <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-blue-600/10 text-[10px] font-bold text-blue-700 dark:bg-blue-400/15 dark:text-blue-300">
                            {index + 1}
                          </span>
                          <p className="flex-1 text-[13px] leading-5 text-neutral-700 dark:text-neutral-200">
                            {condition.text}
                          </p>
                        </li>
                      ))}
                    </ol>
                  ) : (
                    <p className="flex flex-1 items-center justify-center px-4 py-8 text-center text-xs text-neutral-500 dark:text-neutral-400">
                      Seçili koşul maddesi bulunmuyor.
                    </p>
                  )}
                </div>

                <div className="shrink-0 rounded-2xl border border-neutral-200 p-3.5 dark:border-white/10">
                  <h3 className="flex items-center gap-2 text-sm font-semibold">
                    <span className="flex size-6 items-center justify-center rounded-lg bg-blue-600/10 text-blue-700 dark:bg-blue-400/15 dark:text-blue-300">
                      <ScrollText className="size-3.5" />
                    </span>
                    Önyazı
                    <span className="ml-auto text-[11px] font-normal text-neutral-500 dark:text-neutral-400">
                      {
                        (coverEdited
                          ? (values.coverLetter ?? "")
                          : derivedCoverLetter
                        ).trim().length
                      }{" "}
                      karakter
                    </span>
                  </h3>
                  {(coverEdited
                    ? (values.coverLetter ?? "")
                    : derivedCoverLetter
                  ).trim() ? (
                    <div className="mt-2.5 max-h-36 overflow-y-auto whitespace-pre-line rounded-xl bg-neutral-50 p-3 text-[13px] leading-6 text-neutral-700 dark:bg-white/5 dark:text-neutral-200">
                      {coverEdited ? values.coverLetter : derivedCoverLetter}
                    </div>
                  ) : (
                    <p className="mt-2.5 rounded-xl bg-neutral-50 p-3 text-[13px] text-neutral-500 dark:bg-white/5 dark:text-neutral-400">
                      Önyazı metni boş.
                    </p>
                  )}
                </div>

                {values.notes.trim() ? (
                  <div className="shrink-0 rounded-xl bg-neutral-50 p-3.5 dark:bg-white/5">
                    <p className="text-[10px] font-medium uppercase tracking-wide text-neutral-500 dark:text-neutral-400">
                      Notlar
                    </p>
                    <p className="mt-1.5 whitespace-pre-line text-sm leading-6 text-neutral-700 dark:text-neutral-200">
                      {values.notes}
                    </p>
                  </div>
                ) : null}
              </div>
            </div>
          </div>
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
