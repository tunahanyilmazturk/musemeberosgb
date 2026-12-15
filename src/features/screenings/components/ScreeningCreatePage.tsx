import { useState, type ReactNode } from "react";

import {
  Building2,
  CalendarDays,
  Check,
  ClipboardCheck,
  Users,
} from "lucide-react";

import { WizardShell, type WizardStep } from "@/components/layout/WizardShell";
import { Input } from "@/components/ui/input";
import {
  companyAvatarGradients,
  companyInitials,
  loadCompanies,
} from "@/features/companies/data/companies-data";
import type { ScreeningFormValues } from "@/features/screenings/components/ScreeningFormModal";
import {
  formatScreeningDate,
  screeningStatusMeta,
} from "@/features/screenings/data/screenings-data";
import {
  SettingsField,
  settingsInputClass,
  settingsSelectClass,
  settingsTextareaClass,
} from "@/features/settings/components/SettingsControls";
import { loadTeam } from "@/features/team/data/team-data";
import { todayIso } from "@/lib/format";
import { cn } from "@/lib/utils";

const steps: WizardStep[] = [
  {
    id: "firma",
    label: "Firma ve Tarama",
    description: "Firma seçimi ve tarama başlığı",
    icon: Building2,
  },
  {
    id: "planlama",
    label: "Planlama",
    description: "Tarih, saat ve çalışan sayısı",
    icon: CalendarDays,
  },
  {
    id: "ekip",
    label: "Ekip ve Konum",
    description: "Atanan ekip, konum ve durum",
    icon: Users,
  },
  {
    id: "ozet",
    label: "Özet ve Onay",
    description: "Kayıt öncesi son kontrol",
    icon: ClipboardCheck,
  },
];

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

  const [values, setValues] = useState<ScreeningFormValues>(() => ({
    companyName: companies[0]?.name ?? "",
    title: "Genel sağlık taraması",
    date: todayIso(),
    time: "09:00",
    location: "",
    employeeCount: companies[0] ? String(companies[0].employeeCount) : "",
    assignedTeam: teamMembers[0]?.name ?? "",
    durationMinutes: String(defaultDurationMinutes),
    status: "planlandi",
    notes: "",
  }));
  const [currentStep, setCurrentStep] = useState(0);

  const selectedCompany = companies.find(
    (company) => company.name === values.companyName,
  );
  const employeeNumber = Number.parseInt(values.employeeCount, 10) || 0;
  const statusMeta = screeningStatusMeta[values.status];

  function update<K extends keyof ScreeningFormValues>(
    key: K,
    value: ScreeningFormValues[K],
  ) {
    setValues((current) => ({ ...current, [key]: value }));
  }

  function handleCompanyChange(name: string) {
    const company = companies.find((entry) => entry.name === name);
    setValues((current) => ({
      ...current,
      companyName: name,
      employeeCount: company
        ? String(company.employeeCount)
        : current.employeeCount,
      location: company ? company.city : current.location,
    }));
  }

  const stepValid = [
    values.title.trim() !== "",
    values.date !== "" && employeeNumber > 0,
    true,
    true,
  ];

  function handleNext() {
    if (currentStep === steps.length - 1) {
      onSave({ ...values, title: values.title.trim() });
      return;
    }
    setCurrentStep((step) => Math.min(step + 1, steps.length - 1));
  }

  return (
    <WizardShell
      title="Yeni Tarama Oluştur"
      description="Adımları izleyerek taramayı detaylı planlayın; takvim ve istatistikler bu veriden beslenir."
      backLabel="Taramalara Dön"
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
        currentStep === steps.length - 1 ? "Taramayı Kaydet" : "Devam Et"
      }
      nextDisabled={!stepValid[currentStep]}
      nextIcon={currentStep === steps.length - 1 ? Check : undefined}
    >
      {currentStep === 0 ? (
        <div>
          <h2 className="text-[15px] font-semibold">Firma ve Tarama</h2>
          <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">
            Taramayı yapacağınız firmayı seçin ve taramanın başlığını
            belirleyin; çalışan sayısı firmadan otomatik gelir.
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
                    {company.name}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Başlık" htmlFor="screening-create-title">
              <Input
                id="screening-create-title"
                value={values.title}
                onChange={(event) => update("title", event.target.value)}
                placeholder="Genel sağlık taraması"
                className={settingsInputClass}
              />
            </Field>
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
              <span className="hidden shrink-0 text-xs text-neutral-500 sm:block dark:text-neutral-400">
                Son tarama: {selectedCompany.lastScreening}
              </span>
            </div>
          ) : null}
        </div>
      ) : null}

      {currentStep === 1 ? (
        <div>
          <h2 className="text-[15px] font-semibold">Planlama</h2>
          <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">
            Taramanın tarihini, saatini, süresini ve katılımcı sayısını
            belirleyin.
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
            <Field label="Süre (dk)" htmlFor="screening-create-duration">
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
            </Field>
          </div>
        </div>
      ) : null}

      {currentStep === 2 ? (
        <div>
          <h2 className="text-[15px] font-semibold">Ekip ve Konum</h2>
          <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">
            Sorumlu ekibi, tarama konumunu ve başlangıç durumunu seçin.
          </p>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <Field label="Ekip" htmlFor="screening-create-team">
              <select
                id="screening-create-team"
                value={values.assignedTeam}
                onChange={(event) => update("assignedTeam", event.target.value)}
                className={settingsSelectClass}
              >
                {teamMembers.map((member) => (
                  <option key={member.id} value={member.name}>
                    {member.name}
                  </option>
                ))}
              </select>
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

      {currentStep === 3 ? (
        <div>
          <h2 className="text-[15px] font-semibold">Özet ve Onay</h2>
          <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">
            Kaydetmeden önce tarama bilgilerini kontrol edin.
          </p>
          <div className="mt-4 rounded-2xl border border-neutral-200 p-4 dark:border-white/10">
            <SummaryRow label="Firma" value={values.companyName} />
            <SummaryRow label="Başlık" value={values.title} />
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
            <SummaryRow label="Ekip" value={values.assignedTeam || "—"} />
            <SummaryRow label="Konum" value={values.location || "—"} />
            <div className="border-t border-neutral-200 dark:border-white/10">
              <SummaryRow
                label="Durum"
                value={
                  <span
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-full px-2 py-1 text-[10px] font-semibold",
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
