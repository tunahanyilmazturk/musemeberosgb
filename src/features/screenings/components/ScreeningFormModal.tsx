import { useState, type ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ModalShell } from "@/components/layout/ModalShell";
import { loadCompanies } from "@/features/companies/data/companies-data";
import { ScreeningExtraSessionsEditor } from "@/features/screenings/components/ScreeningExtraSessionsEditor";
import {
  isScheduleSessionsValid,
  scheduleEnd,
  screeningEnd,
  sessionsDurationMinutes,
  type Screening,
  type ScreeningCondition,
  type ScreeningDiscountType,
  type ScreeningScheduleSession,
  type ScreeningStatus,
  type ScreeningTestItem,
  type ScreeningType,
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

export type ScreeningFormValues = {
  companyName: string;
  title: string;
  type?: ScreeningType;
  tests?: string[];
  testItems?: ScreeningTestItem[];
  teamMembers?: string[];
  equipmentIds?: number[];
  equipmentNames?: string[];
  date: string;
  time: string;
  endDate?: string;
  endTime?: string;
  extraSessions?: ScreeningScheduleSession[];
  unitPrice?: string;
  vatRate?: number;
  discountRate?: number;
  discountType?: ScreeningDiscountType;
  discountAmount?: number;
  coverLetter?: string;
  conditions?: ScreeningCondition[];
  location: string;
  employeeCount: string;
  assignedTeam: string;
  durationMinutes: string;
  status: ScreeningStatus;
  notes: string;
};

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

export function ScreeningFormModal({
  initialScreening,
  defaultDurationMinutes,
  onClose,
  onSave,
}: {
  initialScreening: Screening | null;
  defaultDurationMinutes: number;
  onClose: () => void;
  onSave: (values: ScreeningFormValues) => void;
}) {
  const companies = loadCompanies();
  const teamMembers = loadTeam();

  const initialEnd = initialScreening
    ? screeningEnd(initialScreening)
    : scheduleEnd(todayIso(), "09:00", defaultDurationMinutes);
  const [values, setValues] = useState<ScreeningFormValues>({
    companyName: initialScreening?.companyName ?? companies[0]?.name ?? "",
    title: initialScreening?.title ?? "Periyodik muayene planı",
    type: initialScreening?.type,
    tests: initialScreening?.tests ?? [],
    testItems: initialScreening?.testItems ?? [],
    teamMembers: initialScreening?.teamMembers ?? [],
    equipmentIds: initialScreening?.equipmentIds ?? [],
    equipmentNames: initialScreening?.equipmentNames ?? [],
    date: initialScreening?.date ?? todayIso(),
    time: initialScreening?.time ?? "09:00",
    endDate: initialEnd.endDate,
    endTime: initialEnd.endTime,
    extraSessions:
      initialScreening?.extraSessions?.map((session) => ({ ...session })) ?? [],
    unitPrice: initialScreening?.unitPrice
      ? String(initialScreening.unitPrice)
      : "",
    vatRate: initialScreening?.vatRate ?? 20,
    discountRate: initialScreening?.discountRate ?? 0,
    discountType: initialScreening?.discountType ?? "percent",
    discountAmount: initialScreening?.discountAmount ?? 0,
    coverLetter: initialScreening?.coverLetter ?? "",
    conditions:
      initialScreening?.conditions?.map((condition) => ({
        ...condition,
      })) ?? [],
    location: initialScreening?.location ?? "",
    employeeCount: initialScreening
      ? String(initialScreening.employeeCount)
      : "",
    assignedTeam: initialScreening?.assignedTeam ?? teamMembers[0]?.name ?? "",
    durationMinutes: initialScreening
      ? String(initialScreening.durationMinutes)
      : String(defaultDurationMinutes),
    status: initialScreening?.status ?? "planlandi",
    notes: initialScreening?.notes ?? "",
  });
  const [countError, setCountError] = useState<string | null>(null);
  const [rangeError, setRangeError] = useState<string | null>(null);

  const isEditing = initialScreening !== null;

  function update<K extends keyof ScreeningFormValues>(
    key: K,
    value: ScreeningFormValues[K],
  ) {
    setValues((current) => ({ ...current, [key]: value }));
  }

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();

    const employees = Number.parseInt(values.employeeCount, 10) || 0;
    if (employees <= 0) {
      setCountError("Çalışan sayısı 0'dan büyük olmalıdır.");
      return;
    }
    setCountError(null);

    const end = scheduleEnd(
      values.date || todayIso(),
      values.time || "09:00",
      Number.parseInt(values.durationMinutes, 10) || defaultDurationMinutes,
    );
    const endDate = values.endDate || end.endDate;
    const endTime = values.endTime || end.endTime;
    const extras = (values.extraSessions ?? []).map((session) => ({
      date: session.date,
      time: session.time,
      endDate: session.endDate || session.date,
      endTime: session.endTime || session.time,
    }));
    const sessions: ScreeningScheduleSession[] = [
      {
        date: values.date || todayIso(),
        time: values.time || "09:00",
        endDate,
        endTime,
      },
      ...extras,
    ];
    const durationMinutes = sessionsDurationMinutes(sessions);
    if (!isScheduleSessionsValid(sessions)) {
      setRangeError(
        "Bitiş tarihi ve saati, başlangıçtan sonra olmalı ve aralıklar birbiriyle çakışmamalıdır.",
      );
      return;
    }
    setRangeError(null);

    onSave({
      ...values,
      title: values.title.trim(),
      date: values.date || todayIso(),
      time: values.time || "09:00",
      endDate,
      endTime,
      extraSessions: extras,
      durationMinutes: String(
        durationMinutes > 0 ? durationMinutes : defaultDurationMinutes,
      ),
    });
  }

  return (
    <ModalShell
      title={isEditing ? "Taramayı Düzenle" : "Yeni Tarama"}
      description="Tarama bilgilerini doldurun; takvim ve istatistikler bu veriden beslenir."
      onClose={onClose}
      wide
    >
      <form onSubmit={handleSubmit} noValidate>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Firma" htmlFor="screening-company">
            <select
              id="screening-company"
              value={values.companyName}
              onChange={(event) => update("companyName", event.target.value)}
              className={settingsSelectClass}
            >
              {companies.map((company) => (
                <option key={company.id} value={company.name}>
                  {company.name}
                </option>
              ))}
            </select>
          </Field>

          <Field label="Başlık" htmlFor="screening-title">
            <Input
              id="screening-title"
              value={values.title}
              onChange={(event) => update("title", event.target.value)}
              placeholder="Periyodik muayene planı"
              className={settingsInputClass}
            />
          </Field>

          <Field label="Başlangıç tarihi" htmlFor="screening-date">
            <Input
              id="screening-date"
              type="date"
              value={values.date}
              onChange={(event) => update("date", event.target.value)}
              className={cn(settingsInputClass, "dark:[color-scheme:dark]")}
            />
          </Field>

          <Field label="Başlangıç saati" htmlFor="screening-time">
            <Input
              id="screening-time"
              type="time"
              value={values.time}
              onChange={(event) => update("time", event.target.value)}
              className={cn(settingsInputClass, "dark:[color-scheme:dark]")}
            />
          </Field>

          <Field label="Bitiş tarihi" htmlFor="screening-end-date">
            <Input
              id="screening-end-date"
              type="date"
              value={values.endDate ?? values.date}
              min={values.date || undefined}
              onChange={(event) => update("endDate", event.target.value)}
              className={cn(settingsInputClass, "dark:[color-scheme:dark]")}
            />
          </Field>

          <Field
            label="Bitiş saati"
            htmlFor="screening-end-time"
            error={rangeError ?? undefined}
          >
            <Input
              id="screening-end-time"
              type="time"
              value={values.endTime ?? values.time}
              onChange={(event) => update("endTime", event.target.value)}
              className={cn(settingsInputClass, "dark:[color-scheme:dark]")}
            />
          </Field>

          <div className="sm:col-span-2">
            <ScreeningExtraSessionsEditor
              primary={{
                date: values.date,
                time: values.time,
                endDate: values.endDate ?? values.date,
                endTime: values.endTime ?? values.time,
              }}
              extras={values.extraSessions ?? []}
              fallbackMinutes={
                sessionsDurationMinutes([
                  {
                    date: values.date || todayIso(),
                    time: values.time || "09:00",
                    endDate: values.endDate ?? values.date,
                    endTime: values.endTime ?? values.time,
                  },
                ]) || defaultDurationMinutes
              }
              idPrefix="screening-extra"
              onChange={(next) => update("extraSessions", next)}
            />
          </div>

          <Field label="Birim fiyat (₺)" htmlFor="screening-unit-price">
            <Input
              id="screening-unit-price"
              type="number"
              min={0}
              step="0.01"
              inputMode="decimal"
              value={values.unitPrice ?? ""}
              onChange={(event) => update("unitPrice", event.target.value)}
              placeholder="Örn: 850"
              className={settingsInputClass}
            />
          </Field>

          <Field label="KDV oranı" htmlFor="screening-vat">
            <select
              id="screening-vat"
              value={values.vatRate ?? 20}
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

          <Field label="Konum" htmlFor="screening-location">
            <Input
              id="screening-location"
              value={values.location}
              onChange={(event) => update("location", event.target.value)}
              placeholder="Şehir • Tesis"
              className={settingsInputClass}
            />
          </Field>

          <Field label="Ekip" htmlFor="screening-team">
            <select
              id="screening-team"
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

          <Field
            label="Çalışan sayısı"
            htmlFor="screening-employees"
            error={countError ?? undefined}
          >
            <Input
              id="screening-employees"
              type="number"
              min={0}
              inputMode="numeric"
              value={values.employeeCount}
              onChange={(event) => update("employeeCount", event.target.value)}
              placeholder="0"
              className={settingsInputClass}
            />
          </Field>

          <Field label="Durum" htmlFor="screening-status">
            <select
              id="screening-status"
              value={values.status}
              onChange={(event) =>
                update("status", event.target.value as ScreeningStatus)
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
            htmlFor="screening-notes"
            className="sm:col-span-2"
          >
            <textarea
              id="screening-notes"
              rows={2}
              value={values.notes}
              onChange={(event) => update("notes", event.target.value)}
              placeholder="İsteğe bağlı notlar"
              className={cn(settingsTextareaClass, "resize-none")}
            />
          </Field>
        </div>

        <div className="mt-6 flex justify-end gap-2.5">
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            className="h-10 rounded-xl px-4"
          >
            Vazgeç
          </Button>
          <Button
            type="submit"
            className="h-10 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-5 shadow-lg shadow-blue-600/25 hover:from-blue-500 hover:to-indigo-500"
          >
            {isEditing ? "Değişiklikleri Kaydet" : "Taramayı Kaydet"}
          </Button>
        </div>
      </form>
    </ModalShell>
  );
}
