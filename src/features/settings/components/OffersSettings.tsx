import { useState } from "react";

import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CoverTemplateManager } from "@/features/offers/components/CoverTemplateManager";
import {
  loadCoverTemplates,
  saveCoverTemplates,
  type CoverTemplate,
} from "@/features/offers/data/cover-templates-data";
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
  const [coverTemplates, setCoverTemplates] = useState(loadCoverTemplates);

  function handleCoverTemplatesChange(next: CoverTemplate[]) {
    setCoverTemplates(next);
    saveCoverTemplates(next);
  }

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
          <SettingsField
            label="Taramaya dönüştürürken"
            htmlFor="transfer-notes"
          >
            <select
              id="transfer-notes"
              className={settingsSelectClass}
              value={form.transferNotes}
              onChange={(event) => update("transferNotes", event.target.value)}
            >
              <option value="yes">Teklif notlarını aktar</option>
              <option value="no">Teklif notlarını aktarma</option>
            </select>
          </SettingsField>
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

        <label className="mt-4 flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            className="accent-blue-600"
            checked={form.pdfNotes === "yes"}
            onChange={(e) =>
              update("pdfNotes", e.target.checked ? "yes" : "no")
            }
          />{" "}
          Teklif ve tarama PDF’lerine kayıt notlarını ekle
        </label>
        <div className="mt-6 flex justify-end">
          <Button
            type="submit"
            className="h-10 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-5 shadow-lg shadow-blue-600/25 hover:from-blue-500 hover:to-indigo-500"
          >
            Kaydet
          </Button>
        </div>
      </form>

      <div className="mt-8 border-t border-neutral-200 pt-6 dark:border-white/10">
        <h3 className="text-base font-semibold">Önyazı Şablonları</h3>
        <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
          Yeni teklif oluştururken kullanılacak önyazı şablonlarını oluşturun,
          düzenleyin veya silin.
        </p>
        <div className="mt-4">
          <CoverTemplateManager
            templates={coverTemplates}
            onChange={handleCoverTemplatesChange}
          />
        </div>
      </div>

      <p className="mt-4 text-xs leading-5 text-neutral-500 dark:text-neutral-400">
        Para birimi ve KDV oranı yeni teklif formunda önceden seçili gelir.
        Teklif geçerlilik süresi Firma Ayarları'ndan alınır.
      </p>
    </div>
  );
}
