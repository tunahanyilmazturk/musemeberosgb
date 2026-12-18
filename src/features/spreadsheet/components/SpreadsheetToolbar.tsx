import { useEffect, useState } from "react";

import {
  Download,
  Eraser,
  FileSpreadsheet,
  Plus,
  Redo2,
  RotateCcw,
  Trash2,
  Undo2,
  Upload,
} from "lucide-react";
import { toast } from "sonner";

import { cn } from "@/lib/utils";
import { cellFormatLabels, type CellFormat } from "../data/spreadsheet-data";
import type { SpreadsheetModel } from "../useSpreadsheet";

const toolButtonClass =
  "inline-flex h-9 items-center gap-1.5 rounded-xl border border-neutral-300 bg-white px-3 text-[13px] font-medium text-neutral-700 transition hover:border-blue-600/40 hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40 disabled:pointer-events-none disabled:opacity-40 dark:border-white/10 dark:bg-white/5 dark:text-neutral-200 dark:hover:border-blue-400/40 dark:hover:text-blue-300";

const iconButtonClass =
  "inline-flex size-9 items-center justify-center rounded-xl border border-neutral-300 bg-white text-neutral-600 transition hover:border-blue-600/40 hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40 disabled:pointer-events-none disabled:opacity-40 dark:border-white/10 dark:bg-white/5 dark:text-neutral-300 dark:hover:border-blue-400/40 dark:hover:text-blue-300";

type Props = {
  model: SpreadsheetModel;
  busy: boolean;
  onImportClick: () => void;
  onExportXlsx: () => void;
  onExportCsv: () => void;
};

export function SpreadsheetToolbar({
  model,
  busy,
  onImportClick,
  onExportXlsx,
  onExportCsv,
}: Props) {
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    if (!confirmReset) {
      return;
    }
    const timer = window.setTimeout(() => setConfirmReset(false), 4000);
    return () => window.clearTimeout(timer);
  }, [confirmReset]);

  function handleReset() {
    if (!confirmReset) {
      setConfirmReset(true);
      return;
    }
    model.resetWorkbook();
    setConfirmReset(false);
    toast.success("Yeni çalışma kitabı oluşturuldu");
  }

  return (
    <div className="flex flex-wrap items-center gap-2 border-b border-neutral-200 px-3 py-2.5 dark:border-white/10">
      <button
        type="button"
        className={iconButtonClass}
        onClick={model.undo}
        disabled={!model.canUndo || busy}
        title="Geri al (Ctrl+Z)"
        aria-label="Geri al"
      >
        <Undo2 className="size-4" />
      </button>
      <button
        type="button"
        className={iconButtonClass}
        onClick={model.redo}
        disabled={!model.canRedo || busy}
        title="Yinele (Ctrl+Shift+Z)"
        aria-label="Yinele"
      >
        <Redo2 className="size-4" />
      </button>

      <span
        aria-hidden="true"
        className="mx-1 hidden h-6 w-px bg-neutral-200 sm:block dark:bg-white/10"
      />

      <label className="flex items-center gap-2 text-[13px] font-medium text-neutral-600 dark:text-neutral-300">
        <span className="hidden sm:inline">Biçim</span>
        <select
          aria-label="Hücre biçimi"
          value={model.activeCell?.fmt ?? "general"}
          onChange={(event) =>
            model.setActiveFormat(event.target.value as CellFormat)
          }
          className="h-9 rounded-xl border border-neutral-300 bg-white px-2 text-[13px] text-neutral-700 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20 dark:border-white/10 dark:bg-neutral-900 dark:text-neutral-200 dark:focus:border-blue-400"
        >
          {Object.entries(cellFormatLabels).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </label>
      <button
        type="button"
        className={iconButtonClass}
        onClick={model.clearActiveCell}
        title="Hücreyi temizle (Delete)"
        aria-label="Hücreyi temizle"
      >
        <Eraser className="size-4" />
      </button>

      <span
        aria-hidden="true"
        className="mx-1 hidden h-6 w-px bg-neutral-200 sm:block dark:bg-white/10"
      />

      <button
        type="button"
        className={toolButtonClass}
        onClick={model.addRow}
        title="Seçili tablonun sonuna bir satır ekler"
      >
        <Plus className="size-4" />
        <span className="hidden sm:inline">Satır Ekle</span>
      </button>
      <button
        type="button"
        className={toolButtonClass}
        onClick={model.addColumn}
        title="Seçili tablonun sonuna bir sütun ekler"
      >
        <Plus className="size-4" />
        <span className="hidden sm:inline">Sütun Ekle</span>
      </button>
      <button
        type="button"
        className={toolButtonClass}
        onClick={() => model.deleteRow(model.selection.row)}
        title={`Seçili satırı (${model.selection.row}) siler; geri alabilirsiniz`}
        aria-label="Seçili satırı sil"
      >
        <Trash2 className="size-4" />
        <span className="hidden sm:inline">Satırı Sil</span>
      </button>
      <button
        type="button"
        className={toolButtonClass}
        onClick={() => model.deleteColumn(model.selection.col)}
        title="Seçili sütunu siler; geri alabilirsiniz"
        aria-label="Seçili sütunu sil"
      >
        <Trash2 className="size-4" />
        <span className="hidden sm:inline">Sütunu Sil</span>
      </button>

      <div className="ml-auto flex flex-wrap items-center gap-2">
        <button
          type="button"
          className={toolButtonClass}
          onClick={onImportClick}
          disabled={busy}
        >
          <Upload className="size-4" />
          <span className="hidden sm:inline">Excel Aç</span>
        </button>
        <button
          type="button"
          className={toolButtonClass}
          onClick={onExportCsv}
          disabled={busy}
        >
          <FileSpreadsheet className="size-4" />
          <span className="hidden sm:inline">CSV İndir</span>
        </button>
        <button
          type="button"
          onClick={onExportXlsx}
          disabled={busy}
          className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-3.5 text-[13px] font-semibold text-white shadow-lg shadow-blue-600/25 transition hover:from-blue-500 hover:to-indigo-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40 disabled:pointer-events-none disabled:opacity-50"
        >
          <Download className="size-4" />
          <span className="hidden sm:inline">Excel İndir</span>
        </button>
        <button
          type="button"
          className={cn(
            toolButtonClass,
            confirmReset &&
              "border-rose-500 bg-rose-600 text-white hover:border-rose-500 hover:text-white dark:border-rose-500 dark:bg-rose-600 dark:hover:text-white",
          )}
          onClick={handleReset}
          disabled={busy}
          title="Örnek içerikli yeni çalışma kitabına döner"
        >
          <RotateCcw className="size-4" />
          <span className="hidden sm:inline">
            {confirmReset ? "Emin misin?" : "Yeni Kitap"}
          </span>
        </button>
      </div>
    </div>
  );
}
