import { useEffect, useState } from "react";

import { Copy, Plus, Trash2 } from "lucide-react";

import { cn } from "@/lib/utils";
import type { SpreadsheetModel } from "../useSpreadsheet";

export function SheetTabs({ model }: { model: SpreadsheetModel }) {
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [draftName, setDraftName] = useState("");
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const { workbook, activeSheet } = model;

  useEffect(() => {
    if (!confirmDeleteId) {
      return;
    }
    const timer = window.setTimeout(() => setConfirmDeleteId(null), 3000);
    return () => window.clearTimeout(timer);
  }, [confirmDeleteId]);

  function startRename(id: string, name: string) {
    setRenamingId(id);
    setDraftName(name);
  }

  function commitRename(id: string) {
    model.renameSheet(id, draftName);
    setRenamingId(null);
  }

  return (
    <div
      className="flex shrink-0 items-end gap-1 overflow-x-auto border-t border-neutral-200 bg-neutral-50 px-2 pt-1.5 dark:border-white/10 dark:bg-white/[0.02]"
      aria-label="Sayfalar"
    >
      {workbook.sheets.map((sheet) => {
        const isActive = sheet.id === activeSheet.id;
        const isRenaming = renamingId === sheet.id;
        const isConfirming = confirmDeleteId === sheet.id;
        return (
          <div
            key={sheet.id}
            className={cn(
              "group flex shrink-0 items-center gap-1 rounded-t-xl border-x border-t border-transparent px-1.5 py-1",
              isActive &&
                "border-neutral-200 bg-white shadow-[inset_0_2px_0_0_#2563eb] dark:border-white/10 dark:bg-neutral-900 dark:shadow-[inset_0_2px_0_0_#60a5fa]",
            )}
          >
            {isRenaming ? (
              <input
                autoFocus
                value={draftName}
                aria-label="Sayfa adı"
                onChange={(event) => setDraftName(event.target.value)}
                onBlur={() => commitRename(sheet.id)}
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    event.preventDefault();
                    commitRename(sheet.id);
                  } else if (event.key === "Escape") {
                    event.preventDefault();
                    setRenamingId(null);
                  }
                }}
                onClick={(event) => event.stopPropagation()}
                className="h-7 w-32 rounded-md border border-blue-600/50 bg-white px-2 text-[13px] font-medium text-neutral-800 outline-none dark:bg-neutral-800 dark:text-neutral-100"
              />
            ) : (
              <button
                type="button"
                onClick={() => model.setActiveSheet(sheet.id)}
                onDoubleClick={() => startRename(sheet.id, sheet.name)}
                title="Açmak için tıkla, yeniden adlandırmak için çift tıkla"
                aria-current={isActive ? "true" : undefined}
                className={cn(
                  "rounded-lg px-2 py-1 text-[13px] font-medium whitespace-nowrap text-neutral-600 transition hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40 dark:text-neutral-300 dark:hover:text-blue-300",
                  isActive && "font-semibold text-blue-700 dark:text-blue-300",
                )}
              >
                {sheet.name}
              </button>
            )}
            {isActive && !isRenaming && (
              <>
                <button
                  type="button"
                  onClick={() => model.duplicateSheet(sheet.id)}
                  title="Sayfayı çoğalt"
                  aria-label={`${sheet.name} sayfasını çoğalt`}
                  className="flex size-6 items-center justify-center rounded-md text-neutral-400 transition hover:bg-neutral-100 hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40 dark:hover:bg-white/10 dark:hover:text-blue-300"
                >
                  <Copy className="size-3.5" />
                </button>
                {isConfirming ? (
                  <button
                    type="button"
                    onClick={() => {
                      model.deleteSheet(sheet.id);
                      setConfirmDeleteId(null);
                    }}
                    className="rounded-md bg-rose-600 px-1.5 py-0.5 text-[11px] font-semibold text-white transition hover:bg-rose-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500/40"
                  >
                    Sil?
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteId(sheet.id)}
                    disabled={workbook.sheets.length <= 1}
                    title="Sayfayı sil"
                    aria-label={`${sheet.name} sayfasını sil`}
                    className="flex size-6 items-center justify-center rounded-md text-neutral-400 transition hover:bg-rose-50 hover:text-rose-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500/40 disabled:opacity-30 dark:hover:bg-rose-500/10 dark:hover:text-rose-400"
                  >
                    <Trash2 className="size-3.5" />
                  </button>
                )}
              </>
            )}
          </div>
        );
      })}

      <button
        type="button"
        onClick={model.addSheet}
        title="Yeni sayfa ekle"
        aria-label="Yeni sayfa ekle"
        className="mb-1 ml-1 flex size-8 shrink-0 items-center justify-center rounded-lg text-neutral-500 transition hover:bg-neutral-200/70 hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40 dark:text-neutral-400 dark:hover:bg-white/10 dark:hover:text-blue-300"
      >
        <Plus className="size-4" />
      </button>

      <p className="ml-auto hidden shrink-0 pb-2 pl-4 text-[12px] text-neutral-400 md:block dark:text-neutral-500">
        {activeSheet.name} · {activeSheet.rows} satır × {activeSheet.cols} sütun
        · {Object.keys(activeSheet.cells).length} dolu hücre
      </p>
    </div>
  );
}
