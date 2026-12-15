import { useState } from "react";

import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  SettingsField,
  settingsInputClass,
  settingsSelectClass,
} from "@/features/settings/components/SettingsControls";
import {
  OFFERS_SETTINGS_KEY,
  defaultOffersSettings,
  loadSettings,
  saveSettings,
  type OffersSettings as OffersSettingsType,
} from "@/features/settings/data/settings-data";

export function OffersSettings() {
  const [form, setForm] = useState<OffersSettingsType>(() =>
    loadSettings(OFFERS_SETTINGS_KEY, defaultOffersSettings),
  );

  function update(key: keyof OffersSettingsType, value: string) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function handleSave() {
    saveSettings(OFFERS_SETTINGS_KEY, form);
    toast.success("Teklif ayarları kaydedildi");
  }

  return (
    <div>
      <h2 className="text-lg font-semibold">Teklif Ayarları</h2>
      <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
        Tekliflerde kullanılacak para birimi ve vergi varsayılanlarını yönetin.
      </p>

      <form
        onSubmit={(event) => {
          event.preventDefault();
          handleSave();
        }}
        className="mt-6"
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <SettingsField label="Para birimi" htmlFor="settings-offer-currency">
            <select
              id="settings-offer-currency"
              value={form.currency}
              onChange={(event) => update("currency", event.target.value)}
              className={settingsSelectClass}
            >
              <option value="TRY">Türk Lirası (₺)</option>
              <option value="USD">Dolar ($)</option>
              <option value="EUR">Euro (€)</option>
            </select>
          </SettingsField>

          <SettingsField
            label="Varsayılan KDV oranı"
            htmlFor="settings-offer-vat"
          >
            <select
              id="settings-offer-vat"
              value={form.vatRate}
              onChange={(event) => update("vatRate", event.target.value)}
              className={settingsSelectClass}
            >
              <option value="1">%1</option>
              <option value="10">%10</option>
              <option value="20">%20</option>
            </select>
          </SettingsField>

          <SettingsField
            label="Ödeme vadesi (gün)"
            htmlFor="settings-offer-payment-days"
          >
            <Input
              id="settings-offer-payment-days"
              inputMode="numeric"
              value={form.paymentDays}
              onChange={(event) => update("paymentDays", event.target.value)}
              placeholder="30"
              className={settingsInputClass}
            />
          </SettingsField>
        </div>

        <div className="mt-6 flex justify-end">
          <Button
            type="submit"
            className="h-10 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-5 shadow-lg shadow-blue-600/25 hover:from-blue-500 hover:to-indigo-500"
          >
            Kaydet
          </Button>
        </div>
      </form>

      <p className="mt-4 text-xs leading-5 text-neutral-500 dark:text-neutral-400">
        Para birimi ve KDV oranı yeni teklif formunda önceden seçili gelir.
        Teklif geçerlilik süresi Firma Ayarları'ndan alınır.
      </p>
    </div>
  );
}
