import { parseCellRef } from "../data/formula";
import type { SpreadsheetModel } from "../useSpreadsheet";

export function FormulaBar({ model }: { model: SpreadsheetModel }) {
  function jumpToRef(value: string) {
    const coords = parseCellRef(value.trim().toUpperCase());
    if (coords) {
      model.selectCell(coords.col, coords.row);
    }
  }

  return (
    <div className="flex items-center gap-2 border-b border-neutral-200 px-3 py-2 dark:border-white/10">
      <input
        key={model.selectionRef}
        defaultValue={model.selectionRef}
        aria-label="Hücre adı (gitmek için Enter)"
        onKeyDown={(event) => {
          if (event.key === "Enter") {
            event.preventDefault();
            jumpToRef(event.currentTarget.value);
            event.currentTarget.blur();
          }
        }}
        className="h-9 w-16 shrink-0 rounded-lg border border-neutral-300 bg-white px-1 text-center text-[13px] font-semibold text-neutral-800 uppercase outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20 dark:border-white/10 dark:bg-white/5 dark:text-neutral-100 dark:focus:border-blue-400"
      />
      <span
        aria-hidden="true"
        className="shrink-0 rounded-md bg-neutral-100 px-1.5 py-0.5 text-[12px] font-bold text-neutral-500 italic dark:bg-white/10 dark:text-neutral-400"
      >
        fx
      </span>
      <input
        value={model.activeRaw}
        aria-label="Formül çubuğu"
        placeholder="Değer veya formül yazın (örn. =SUM(A1:A5))"
        onFocus={() => {
          if (!model.isEditingActive) {
            model.startEdit("bar");
          }
        }}
        onChange={(event) => {
          if (model.isEditingActive) {
            model.setEditValue(event.target.value);
          } else {
            model.startEdit("bar", event.target.value);
          }
        }}
        onKeyDown={(event) => {
          if (event.key === "Enter") {
            event.preventDefault();
            model.commitEdit();
          } else if (event.key === "Escape") {
            event.preventDefault();
            model.cancelEdit();
          }
        }}
        onBlur={() => model.commitEdit()}
        className="h-9 min-w-0 flex-1 rounded-lg border border-transparent bg-transparent px-2 text-sm text-neutral-800 outline-none placeholder:text-neutral-400 focus:border-blue-600/40 focus:bg-white focus:ring-2 focus:ring-blue-600/15 dark:text-neutral-100 dark:placeholder:text-neutral-500 dark:focus:bg-white/5 dark:focus:ring-blue-400/20"
      />
    </div>
  );
}
