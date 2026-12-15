import { useState, type ReactNode } from "react";

import {
  Building2,
  CalendarCheck,
  CalendarDays,
  Check,
  ClipboardCheck,
  Minus,
  Package,
  Plus,
  ScrollText,
  Search,
  UserPlus,
  Wallet,
  X,
} from "lucide-react";

import { WizardShell, type WizardStep } from "@/components/layout/WizardShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  companyAvatarGradients,
  companyInitials,
  coveragePercent,
  loadCompanies,
} from "@/features/companies/data/companies-data";
import type { OfferFormValues } from "@/features/offers/components/OfferFormModal";
import {
  offerStatusMeta,
  offerTotals,
  offerTypeLabels,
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
    description: "Miktar, fiyat, KDV ve iskonto",
    icon: Wallet,
  },
  {
    id: "kosullar",
    label: "Koşullar",
    description: "Durum ve notlar",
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

const offerTypeOptions: {
  id: OfferType;
  label: string;
  icon: typeof UserPlus;
}[] = [
  { id: "ise-giris", label: offerTypeLabels["ise-giris"], icon: UserPlus },
  { id: "periyodik", label: offerTypeLabels.periyodik, icon: CalendarCheck },
];

export type CoverTemplateId = "resmi" | "kisa" | "detayli";

const coverTemplateOptions: {
  id: CoverTemplateId;
  label: string;
  description: string;
}[] = [
  {
    id: "resmi",
    label: "Resmi",
    description: "Kurumsal ve detaylı standart metin",
  },
  {
    id: "kisa",
    label: "Kısa ve Net",
    description: "Bir bakışta özetleyen kısa metin",
  },
  {
    id: "detayli",
    label: "Detaylı",
    description: "Kapsam maddeleriyle ayrıntılı metin",
  },
];

function buildCoverLetter(
  template: CoverTemplateId,
  ctx: {
    companyName: string;
    offerType: OfferType;
    employeeCount: number;
    packageName: string;
    tests: string[];
    validUntil: string;
    paymentDays: string;
  },
) {
  const typeLabel = offerTypeLabels[ctx.offerType];
  const typePhrase =
    ctx.offerType === "ise-giris" ? "İşe Giriş Muayenesi" : "Periyodik Muayene";
  const employeeText =
    ctx.employeeCount > 0
      ? `${ctx.employeeCount.toLocaleString("tr-TR")} çalışanı`
      : "çalışanlarınızı";
  const testsText =
    ctx.tests.length > 0
      ? ctx.tests.length <= 4
        ? ctx.tests.join(", ")
        : `${ctx.tests.slice(0, 4).join(", ")} ve ${ctx.tests.length - 4} ek test`
      : ctx.packageName;
  const validText = ctx.validUntil
    ? formatDateTr(ctx.validUntil)
    : "belirtilecek tarihe kadar";

  if (template === "kisa") {
    return `Sayın ${ctx.companyName} Yönetimi,

${ctx.companyName} için hazırladığımız ${typeLabel} teklifi ekte bilgilerinize sunulmuştur. ${employeeText} kapsayan teklifimiz ${validText} tarihine kadar geçerlidir.

Değerlendirmenizi bekler, saygılar sunarız.`;
  }

  if (template === "detayli") {
    return `Sayın ${ctx.companyName} Yönetimi,

Bu ön yazı; ${ctx.companyName} bünyesinde gerçekleştirilecek ${typePhrase} için hazırladığımız teklifimizin kapsamını özetlemek amacıyla hazırlanmıştır.

Teklif Kapsamı:
• Paket içeriği: ${testsText}
• Kapsanan çalışan sayısı: ${ctx.employeeCount > 0 ? ctx.employeeCount.toLocaleString("tr-TR") : "—"}
• Teklif geçerlilik tarihi: ${validText}
• Ödeme koşulları: ${ctx.paymentDays} gün vade

Muayene ve test süreçleri, işyeri hekimlerimiz ve sağlık ekibimizce mevzuata uygun şekilde mobil sağlık tarama araçlarımızla tesisinizde gerçekleştirilecektir.

Teklifimizi değerlendirdiğiniz için teşekkür eder, çalışmalarınızda başarılar dileriz.

Saygılarımızla`;
  }

  return `Sayın ${ctx.companyName} Yönetimi,

${ctx.companyName} bünyesinde gerçekleştirilecek ${typePhrase} kapsamında hazırladığımız teklifimizi bilgilerinize sunarız.

Teklifimiz; ${employeeText} kapsayacak şekilde, ${testsText} içeriğinde planlanmıştır. Teklifimizin geçerlilik tarihi ${validText} olup, ödeme koşulları ${ctx.paymentDays} gün vadedir.

Muayene ve test süreçleri, işyeri hekimlerimiz ve sağlık ekibimizce mevzuata uygun şekilde mobil sağlık tarama araçlarımızla tesisinizde gerçekleştirilecektir.

Teklifimizi değerlendirdiğiniz için teşekkür eder, çalışmalarınızda başarılar dileriz.

Saygılarımızla`;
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
}: {
  label: string;
  value: ReactNode;
  bold?: boolean;
}) {
  return (
    <div
      className={cn(
        "flex items-center justify-between gap-3 py-2 text-sm",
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
    return {
      title: buildAutoTitle(companies[0]?.name ?? "", "ise-giris", todayIso()),
      offerType: "ise-giris",
      offerDate: todayIso(),
      coverLetter: buildCoverLetter("resmi", {
        companyName: companies[0]?.name ?? "",
        offerType: "ise-giris",
        employeeCount: companies[0]?.employeeCount ?? 0,
        packageName: "Genel Sağlık Taraması",
        tests: [],
        validUntil: addDaysIso(todayIso(), validityDays),
        paymentDays,
      }),
      companyName: companies[0]?.name ?? "",
      packageName: "Genel Sağlık Taraması",
      employeeCount: companies[0] ? String(companies[0].employeeCount) : "",
      unitPrice: "",
      vatRate: defaultVatRate,
      discountRate: 0,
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
  const totals = offerTotals({
    employeeCount: employeeNumber,
    unitPrice: unitPriceNumber,
    vatRate: values.vatRate,
    discountRate,
  });

  const [selectedItems, setSelectedItems] = useState<
    { name: string; qty: string; price: string }[]
  >([]);
  const [bulkQty, setBulkQty] = useState(() =>
    companies[0] ? String(companies[0].employeeCount) : "",
  );
  const [titleEdited, setTitleEdited] = useState(false);
  const [coverTemplate, setCoverTemplate] = useState<CoverTemplateId>("resmi");
  const [coverEdited, setCoverEdited] = useState(false);
  const selectedTestNames = selectedItems.map((item) => item.name);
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
    return {
      companyName: v.companyName,
      offerType: v.offerType ?? ("ise-giris" as OfferType),
      employeeCount: Number.parseInt(v.employeeCount, 10) || 0,
      packageName: v.packageName,
      tests: v.tests ?? [],
      validUntil: v.validUntil,
      paymentDays,
    };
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
        : buildCoverLetter(
            coverTemplate,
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
        : buildCoverLetter(
            coverTemplate,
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
      onSave({ ...values, companyName: values.companyName.trim() });
      return;
    }
    setCurrentStep((step) => Math.min(step + 1, steps.length - 1));
  }

  return (
    <WizardShell
      title="Yeni Teklif Oluştur"
      description="Adımları izleyerek teklifinizi detaylı oluşturun; tutar otomatik hesaplanır."
      backLabel="Tekliflere Dön"
      steps={steps}
      currentStep={currentStep}
      onSelectStep={(index) => {
        if (index <= currentStep) {
          setCurrentStep(index);
        }
      }}
      onBack={onBack}
      onCancel={onBack}
      onPrevious={() => setCurrentStep((step) => Math.max(step - 1, 0))}
      onNext={handleNext}
      nextLabel={
        currentStep === steps.length - 1 ? "Teklifi Kaydet" : "Devam Et"
      }
      nextDisabled={!stepValid[currentStep]}
      nextIcon={currentStep === steps.length - 1 ? Check : undefined}
    >
      {currentStep === 0 ? (
        <div>
          <h2 className="text-[15px] font-semibold">Firma Bilgileri</h2>
          <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">
            Teklifin verileceği firmayı seçin; çalışan sayısı ve tarama kapsamı
            firmadan otomatik gelir, dilerseniz değiştirebilirsiniz.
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
                onChange={(event) => handleOfferDateChange(event.target.value)}
                className={cn(settingsInputClass, "dark:[color-scheme:dark]")}
              />
            </Field>
            <Field label="Geçerlilik tarihi" htmlFor="offer-create-valid-until">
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
              <span
                className={cn(
                  "flex size-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br text-sm font-bold text-white shadow-lg shadow-blue-600/20",
                  companyAvatarGradients[
                    selectedCompany.id % companyAvatarGradients.length
                  ],
                )}
              >
                {companyInitials(selectedCompany.name)}
              </span>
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

              <div className="max-h-96 min-h-60 flex-1 divide-y divide-neutral-100 overflow-y-auto [scrollbar-width:none] lg:max-h-none lg:min-h-0 dark:divide-white/5">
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
                          {test.category} • {formatMoney(test.price, currency)}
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
                  <div className="max-h-96 min-h-60 flex-1 divide-y divide-neutral-100 overflow-y-auto [scrollbar-width:none] lg:max-h-none lg:min-h-0 dark:divide-white/5">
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
            KDV, iskonto ve detaylı fiyatlandırmayı bir sonraki adımda
            ayarlayabilirsiniz.
          </p>
        </div>
      ) : null}

      {currentStep === 2 ? (
        <div>
          <h2 className="text-[15px] font-semibold">Fiyatlandırma</h2>
          <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">
            Seçilen testlerin miktar ve fiyatlarını burada son kez düzenleyin;
            KDV ve iskontoyu ayarlayın.
          </p>

          <div className="mt-4 grid items-start gap-4 md:grid-cols-2">
            <div className="flex flex-col overflow-hidden rounded-2xl border border-neutral-200 dark:border-white/10">
              <div className="flex items-center justify-between gap-2 border-b border-neutral-200 px-4 py-3 dark:border-white/10">
                <p className="text-sm font-semibold">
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
                <div className="max-h-80 min-h-60 flex-1 divide-y divide-neutral-100 overflow-y-auto [scrollbar-width:none] lg:max-h-[380px] lg:min-h-0 dark:divide-white/5">
                  {selectedItems.map((item) => renderSelectedItemRow(item))}
                </div>
              ) : (
                <div className="px-4 py-10 text-center">
                  <p className="text-sm text-neutral-500 dark:text-neutral-400">
                    Henüz test seçilmedi. Birim fiyatı elle girebilir veya paket
                    adımından test seçebilirsiniz.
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

              <div className="flex items-center justify-between gap-3 border-t border-neutral-200 px-4 py-2.5 dark:border-white/10">
                <p className="text-xs text-neutral-500 dark:text-neutral-400">
                  {selectedItems.length} test • toplam{" "}
                  {selectedItems
                    .reduce(
                      (sum, item) => sum + (Number.parseInt(item.qty, 10) || 0),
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

            <div className="flex flex-col gap-4">
              <div className="rounded-2xl border border-neutral-200 p-4 dark:border-white/10">
                <h3 className="text-sm font-semibold">Fiyat Ayarları</h3>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field
                    label={
                      selectedItems.length > 0
                        ? "Birim fiyat (₺) — testlerden otomatik"
                        : "Birim fiyat (₺)"
                    }
                    htmlFor="offer-create-unit-price"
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
                      className={settingsInputClass}
                    />
                  </Field>
                  <Field
                    label="Kişi sayısı"
                    htmlFor="offer-create-employees-pricing"
                  >
                    <Input
                      id="offer-create-employees-pricing"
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
                  <Field label="KDV oranı" htmlFor="offer-create-vat">
                    <select
                      id="offer-create-vat"
                      value={values.vatRate}
                      onChange={(event) =>
                        update("vatRate", Number(event.target.value))
                      }
                      className={settingsSelectClass}
                    >
                      <option value={1}>%1</option>
                      <option value={10}>%10</option>
                      <option value={20}>%20</option>
                    </select>
                  </Field>
                  <Field label="İskonto (%)" htmlFor="offer-create-discount">
                    <Input
                      id="offer-create-discount"
                      type="number"
                      min={0}
                      max={90}
                      step="1"
                      inputMode="numeric"
                      value={discountRate === 0 ? "" : discountRate}
                      onChange={(event) =>
                        update(
                          "discountRate",
                          Math.min(
                            90,
                            Math.max(
                              0,
                              Number.parseInt(event.target.value, 10) || 0,
                            ),
                          ),
                        )
                      }
                      placeholder="0"
                      className={settingsInputClass}
                    />
                  </Field>
                  <div className="flex items-end gap-1.5 pb-1 sm:col-span-2">
                    {discountPresets.map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => update("discountRate", preset)}
                        aria-pressed={discountRate === preset}
                        className={cn(
                          "h-8 rounded-full px-3 text-xs font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40 dark:focus-visible:ring-blue-300/60",
                          discountRate === preset
                            ? "bg-blue-600 text-white shadow-lg shadow-blue-600/25"
                            : "border border-neutral-300 bg-white text-neutral-600 hover:border-blue-600/40 hover:text-blue-700 dark:border-white/10 dark:bg-white/5 dark:text-neutral-300 dark:hover:text-blue-300",
                        )}
                      >
                        %{preset}
                      </button>
                    ))}
                  </div>
                </div>
                <p className="mt-3 text-[11px] leading-5 text-neutral-500 dark:text-neutral-400">
                  Birim fiyat, seçilen testlerin miktar × fiyat toplamının kişi
                  sayısına bölümüdür. Test seçilmezse elle girilebilir.
                </p>
              </div>

              <div className="rounded-2xl border border-neutral-200 p-4 dark:border-white/10">
                <h3 className="text-sm font-semibold">Fiyat Özeti</h3>
                <SummaryRow
                  label={`${employeeNumber} kişi × ${formatMoney(unitPriceNumber, currency)}`}
                  value={formatMoney(totals.subtotal, currency)}
                />
                {discountRate > 0 ? (
                  <SummaryRow
                    label={`İskonto (%${discountRate})`}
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
                <div className="border-t border-neutral-200 dark:border-white/10">
                  <div className="flex items-end justify-between gap-3 pt-2">
                    <span className="text-sm font-semibold">Genel toplam</span>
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
        <div>
          <h2 className="text-[15px] font-semibold">Koşullar</h2>
          <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">
            Geçerlilik süresi, teklif durumu ve ödeme koşulları.
          </p>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <Field label="Durum" htmlFor="offer-create-status">
              <select
                id="offer-create-status"
                value={values.status}
                onChange={(event) =>
                  update(
                    "status",
                    event.target.value as OfferFormValues["status"],
                  )
                }
                className={settingsSelectClass}
              >
                <option value="taslak">Taslak</option>
                <option value="beklemede">Beklemede</option>
                <option value="kabul">Kabul Edildi</option>
                <option value="reddedildi">Reddedildi</option>
              </select>
            </Field>
            <div className="rounded-xl bg-neutral-50 p-3 sm:col-span-2 dark:bg-white/5">
              <p className="text-[10px] font-medium uppercase tracking-wide text-neutral-500 dark:text-neutral-400">
                Ödeme vadesi
              </p>
              <p className="mt-1 text-sm font-medium">
                {paymentDays} gün{" "}
                <span className="font-normal text-neutral-500 dark:text-neutral-400">
                  (Ayarlar → Teklifler)
                </span>
              </p>
            </div>
            <Field
              label="Notlar"
              htmlFor="offer-create-notes"
              className="sm:col-span-2"
            >
              <textarea
                id="offer-create-notes"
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
        <div>
          <h2 className="text-[15px] font-semibold">Önyazı</h2>
          <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">
            Teklifinizle birlikte gönderilecek ön yazıyı seçin ve düzenleyin;
            metin firma, teklif türü ve seçimlerinize göre otomatik oluşur.
          </p>

          <div
            className="mt-4 grid gap-2.5 sm:grid-cols-3"
            role="group"
            aria-label="Önyazı şablonu"
          >
            {coverTemplateOptions.map((option) => {
              const isActiveOption = coverTemplate === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => {
                    setCoverTemplate(option.id);
                    setCoverEdited(false);
                    update(
                      "coverLetter",
                      buildCoverLetter(option.id, coverContext(values)),
                    );
                  }}
                  aria-pressed={isActiveOption}
                  className={cn(
                    "rounded-2xl border p-3.5 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40 dark:focus-visible:ring-blue-300/60",
                    isActiveOption
                      ? "border-blue-600 bg-blue-600/5 ring-2 ring-blue-600/25 dark:border-blue-400 dark:bg-blue-400/10 dark:ring-blue-400/25"
                      : "border-neutral-200 bg-white hover:border-blue-600/40 dark:border-white/10 dark:bg-white/5 dark:hover:border-blue-400/40",
                  )}
                >
                  <span className="block text-[13px] font-semibold">
                    {option.label}
                  </span>
                  <span className="mt-1 block text-[11px] leading-4 text-neutral-500 dark:text-neutral-400">
                    {option.description}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="mt-4">
            <Field label="Önyazı metni" htmlFor="offer-create-cover-letter">
              <textarea
                id="offer-create-cover-letter"
                rows={12}
                value={values.coverLetter ?? ""}
                onChange={(event) => {
                  setCoverEdited(true);
                  update("coverLetter", event.target.value);
                }}
                placeholder="Önyazı metnini buraya yazın..."
                className={cn(
                  settingsTextareaClass,
                  "min-h-56 resize-y leading-6",
                )}
              />
            </Field>
            <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[11px] text-neutral-500 dark:text-neutral-400">
              <span>
                Metni dilediğiniz gibi düzenleyebilirsiniz. Şablon
                değiştirirseniz metin yeniden oluşur.
              </span>
              <span>{(values.coverLetter ?? "").length} karakter</span>
            </div>
          </div>
        </div>
      ) : null}

      {currentStep === 5 ? (
        <div>
          <h2 className="text-[15px] font-semibold">Özet ve Onay</h2>
          <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">
            Kaydetmeden önce teklif bilgilerini kontrol edin.
          </p>
          <div className="mt-4 rounded-2xl border border-neutral-200 p-4 dark:border-white/10">
            <SummaryRow label="Teklif başlığı" value={values.title ?? ""} />
            <SummaryRow
              label="Teklif türü"
              value={offerTypeLabels[values.offerType ?? "ise-giris"]}
            />
            <SummaryRow
              label="Teklif tarihi"
              value={formatDateTr(values.offerDate ?? "")}
            />
            <SummaryRow label="Firma" value={values.companyName} />
            <SummaryRow label="Paket" value={values.packageName} />
            {selectedTestNames.length > 0 ? (
              <SummaryRow
                label={`Paket içeriği (${selectedTestNames.length} test)`}
                value={
                  selectedTestNames.length <= 3
                    ? selectedTestNames.join(", ")
                    : `${selectedTestNames.slice(0, 3).join(", ")} +${selectedTestNames.length - 3} daha`
                }
              />
            ) : null}
            <SummaryRow
              label="Kişi sayısı"
              value={employeeNumber.toLocaleString("tr-TR")}
            />
            <SummaryRow
              label="Birim fiyat"
              value={formatMoney(unitPriceNumber, currency)}
            />
            <SummaryRow
              label="Ara toplam"
              value={formatMoney(totals.subtotal, currency)}
            />
            {discountRate > 0 ? (
              <SummaryRow
                label={`İskonto (%${discountRate})`}
                value={`-${formatMoney(totals.discountAmount, currency)}`}
              />
            ) : null}
            <SummaryRow
              label={`KDV (%${values.vatRate})`}
              value={formatMoney(totals.vatAmount, currency)}
            />
            <SummaryRow
              label="Geçerlilik"
              value={formatDateTr(values.validUntil)}
            />
            <SummaryRow label="Ödeme vadesi" value={`${paymentDays} gün`} />
            <SummaryRow
              label="Durum"
              value={offerStatusMeta[values.status].label}
            />
            {(values.coverLetter ?? "").trim() ? (
              <SummaryRow
                label="Önyazı"
                value={`${(values.coverLetter ?? "").trim().length} karakter`}
              />
            ) : null}
            <div className="border-t border-neutral-200 dark:border-white/10">
              <SummaryRow
                label="Genel toplam"
                value={formatMoney(totals.grandTotal, currency)}
                bold
              />
            </div>
          </div>
          {values.notes.trim() ? (
            <div className="mt-4 rounded-xl bg-neutral-50 p-3.5 dark:bg-white/5">
              <p className="text-[10px] font-medium uppercase tracking-wide text-neutral-500 dark:text-neutral-400">
                Notlar
              </p>
              <p className="mt-1.5 whitespace-pre-line text-sm leading-6 text-neutral-700 dark:text-neutral-200">
                {values.notes}
              </p>
            </div>
          ) : null}
        </div>
      ) : null}
    </WizardShell>
  );
}
