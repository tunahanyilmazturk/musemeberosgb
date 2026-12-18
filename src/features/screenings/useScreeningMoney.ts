import { useState } from "react";
import { formatMoney } from "@/lib/format";
import {
  defaultOffersSettings,
  loadSettings,
  OFFERS_SETTINGS_KEY,
} from "@/features/settings/data/settings-data";
export function useScreeningMoney() {
  const [currency] = useState(
    () => loadSettings(OFFERS_SETTINGS_KEY, defaultOffersSettings).currency,
  );
  return (amount: number) => formatMoney(amount, currency);
}
