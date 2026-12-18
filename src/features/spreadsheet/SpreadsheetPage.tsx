import { useRef, useState } from "react";

import { toast } from "sonner";

import { cardClass } from "@/features/dashboard/dashboard.styles";
import { downloadCsv, type CsvCell } from "@/lib/csv";
import { cn } from "@/lib/utils";
import { FormulaError, formatCellRef } from "./data/formula";
import { downloadWorkbookXlsx, parseXlsxArrayBuffer } from "./data/excel-io";
import { FormulaBar } from "./components/FormulaBar";
import { SheetTabs } from "./components/SheetTabs";
import { SpreadsheetGrid } from "./components/SpreadsheetGrid";
import { SpreadsheetToolbar } from "./components/SpreadsheetToolbar";
import { useSpreadsheet } from "./useSpreadsheet";

export function SpreadsheetPage({ embedded = false }: { embedded?: boolean }) {
  const model = useSpreadsheet();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const { activeSheet } = model;

  async function handleExportXlsx() {
    setBusy(true);
    try {
      await downloadWorkbookXlsx(
        model.workbook,
        model.resolver,
        "hesap-tablosu.xlsx",
      );
      toast.success("Excel dosyası indirildi");
    } catch {
      toast.error("Excel dosyası oluşturulamadı");
    } finally {
      setBusy(false);
    }
  }

  function handleExportCsv() {
    const rows: CsvCell[][] = [];
    for (let row = 1; row <= activeSheet.rows; row += 1) {
      const line: CsvCell[] = [];
      for (let col = 0; col < activeSheet.cols; col += 1) {
        const ref = formatCellRef(col, row);
        if (!activeSheet.cells[ref]) {
          line.push("");
          continue;
        }
        try {
          const value = model.resolver.resolve(activeSheet.id, ref);
          line.push(value === undefined ? "" : (value as CsvCell));
        } catch (error) {
          line.push(error instanceof FormulaError ? error.code : "#DEĞER!");
        }
      }
      rows.push(line);
    }
    while (
      rows.length > 0 &&
      rows[rows.length - 1].every((cell) => cell === "")
    ) {
      rows.pop();
    }
    const filename = `${activeSheet.name || "sayfa"}.csv`;
    if (rows.length === 0) {
      downloadCsv(filename, [""], []);
      return;
    }
    downloadCsv(filename, rows[0].map(String), rows.slice(1));
  }

  async function handleFileSelected(
    event: React.ChangeEvent<HTMLInputElement>,
  ) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) {
      return;
    }
    setBusy(true);
    try {
      const buffer = await file.arrayBuffer();
      const workbook = await parseXlsxArrayBuffer(buffer);
      model.replaceWorkbook(workbook);
      toast.success("Dosya açıldı", {
        description: `${file.name} çalışma kitabına yüklendi.`,
      });
    } catch {
      toast.error("Dosya açılamadı", {
        description: "Geçerli bir .xlsx, .xls veya .csv dosyası seçin.",
      });
    } finally {
      setBusy(false);
    }
  }

  const card = (
    <div
      className={cn(
        cardClass,
        "flex min-h-0 flex-1 flex-col overflow-hidden p-0",
      )}
    >
      <SpreadsheetToolbar
        model={model}
        busy={busy}
        onImportClick={() => fileInputRef.current?.click()}
        onExportXlsx={() => void handleExportXlsx()}
        onExportCsv={handleExportCsv}
      />
      <FormulaBar model={model} />
      <SpreadsheetGrid model={model} />
      <SheetTabs model={model} />
      <input
        ref={fileInputRef}
        type="file"
        accept=".xlsx,.xls,.csv"
        className="hidden"
        aria-label="Excel veya CSV dosyası seç"
        onChange={(event) => void handleFileSelected(event)}
      />
    </div>
  );

  if (embedded) {
    return card;
  }

  return (
    <div className="animate-in fade-in slide-in-from-bottom-3 flex flex-col gap-3 duration-500 lg:min-h-0 lg:flex-1">
      <div className="flex shrink-0 flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold tracking-tight sm:text-2xl">
            Hesap Tablosu
          </h1>
          <p className="mt-1 text-xs text-neutral-500 sm:text-sm dark:text-neutral-400">
            Formüller, biçimlendirme ve Excel aktarımıyla çalışan geniş çalışma
            alanı.
          </p>
        </div>
        <p className="hidden text-xs text-neutral-400 lg:block dark:text-neutral-500">
          İpucu: Enter ile düzenle, ok tuşlarıyla gezin, Ctrl+Z ile geri al.
        </p>
      </div>

      {card}
    </div>
  );
}
