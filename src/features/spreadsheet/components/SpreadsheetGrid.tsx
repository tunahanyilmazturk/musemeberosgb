import { useEffect, useRef } from "react";

import { cn } from "@/lib/utils";
import { formatDisplayValue } from "../data/cell-format";
import { FormulaError, columnLabel, formatCellRef } from "../data/formula";
import type { CellData } from "../data/spreadsheet-data";
import type { SpreadsheetModel } from "../useSpreadsheet";

const COLUMN_WIDTH = 170;
const ROW_NUMBER_WIDTH = 52;

type CellDisplay = {
  text: string;
  isError: boolean;
  isNumber: boolean;
};

function displayFor(
  model: SpreadsheetModel,
  ref: string,
  cell: CellData | undefined,
): CellDisplay {
  if (!cell) {
    return { text: "", isError: false, isNumber: false };
  }
  try {
    const value = model.resolver.resolve(model.activeSheet.id, ref);
    if (value === undefined) {
      return { text: "", isError: false, isNumber: false };
    }
    return {
      text: formatDisplayValue(value, cell.fmt),
      isError: false,
      isNumber: typeof value === "number",
    };
  } catch (error) {
    if (error instanceof FormulaError) {
      return { text: error.code, isError: true, isNumber: false };
    }
    throw error;
  }
}

export function SpreadsheetGrid({ model }: { model: SpreadsheetModel }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const { activeSheet, selection } = model;

  useEffect(() => {
    if (model.isEditingActive && model.editSource === "grid") {
      inputRef.current?.focus();
      inputRef.current?.select();
    }
  }, [model.isEditingActive, model.editSource, model.selectionRef]);

  useEffect(() => {
    const element = containerRef.current?.querySelector(
      `[data-cell="${model.selectionRef}"]`,
    );
    element?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }, [model.selectionRef, activeSheet.id]);

  function focusContainer() {
    containerRef.current?.focus({ preventScroll: true });
  }

  function handleContainerKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    if (model.isEditingActive) {
      return;
    }
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "z") {
      event.preventDefault();
      if (event.shiftKey) {
        model.redo();
      } else {
        model.undo();
      }
      return;
    }
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "y") {
      event.preventDefault();
      model.redo();
      return;
    }
    switch (event.key) {
      case "ArrowLeft":
        event.preventDefault();
        model.moveSelection(-1, 0);
        return;
      case "ArrowRight":
        event.preventDefault();
        model.moveSelection(1, 0);
        return;
      case "ArrowUp":
        event.preventDefault();
        model.moveSelection(0, -1);
        return;
      case "ArrowDown":
        event.preventDefault();
        model.moveSelection(0, 1);
        return;
      case "Tab":
        event.preventDefault();
        model.moveSelection(event.shiftKey ? -1 : 1, 0);
        return;
      case "Enter":
      case "F2":
        event.preventDefault();
        model.startEdit("grid");
        return;
      case "Delete":
      case "Backspace":
        event.preventDefault();
        model.clearActiveCell();
        return;
      default:
        if (
          event.key.length === 1 &&
          !event.ctrlKey &&
          !event.metaKey &&
          !event.altKey
        ) {
          model.startEdit("grid", event.key);
        }
    }
  }

  function handleInputKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Enter") {
      event.preventDefault();
      model.commitEdit({ dCol: 0, dRow: 1 });
      focusContainer();
    } else if (event.key === "Tab") {
      event.preventDefault();
      model.commitEdit({ dCol: event.shiftKey ? -1 : 1, dRow: 0 });
      focusContainer();
    } else if (event.key === "Escape") {
      event.preventDefault();
      model.cancelEdit();
      focusContainer();
    }
  }

  const letters = Array.from({ length: activeSheet.cols }, (_, index) =>
    columnLabel(index),
  );
  const rowNumbers = Array.from(
    { length: activeSheet.rows },
    (_, index) => index + 1,
  );

  return (
    <div
      ref={containerRef}
      tabIndex={0}
      role="grid"
      aria-label="Hesap tablosu"
      onKeyDown={handleContainerKeyDown}
      className="min-h-0 flex-1 overflow-auto outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-600/40 dark:focus-visible:ring-blue-400/40"
    >
      <table
        className="table-fixed border-collapse"
        style={{
          width: ROW_NUMBER_WIDTH + activeSheet.cols * COLUMN_WIDTH,
        }}
      >
        <colgroup>
          <col style={{ width: ROW_NUMBER_WIDTH }} />
          {letters.map((letter) => (
            <col key={letter} style={{ width: COLUMN_WIDTH }} />
          ))}
        </colgroup>
        <thead>
          <tr>
            <th
              aria-hidden="true"
              className="sticky top-0 left-0 z-20 h-10 border-r border-b border-neutral-200 bg-neutral-50 dark:border-white/10 dark:bg-neutral-900"
            />
            {letters.map((letter, colIndex) => (
              <th
                key={letter}
                scope="col"
                className={cn(
                  "sticky top-0 z-10 h-10 border-r border-b border-neutral-200 text-[12px] font-semibold text-neutral-500 dark:border-white/10 dark:bg-neutral-900 dark:text-neutral-400",
                  colIndex === selection.col &&
                    "bg-blue-600/10 text-blue-700 dark:bg-blue-400/10 dark:text-blue-300",
                )}
              >
                {letter}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rowNumbers.map((rowNumber) => (
            <tr key={rowNumber}>
              <th
                scope="row"
                className={cn(
                  "sticky left-0 z-10 h-11 border-r border-b border-neutral-200 bg-neutral-50 text-[12px] font-medium text-neutral-500 dark:border-white/10 dark:bg-neutral-900 dark:text-neutral-400",
                  rowNumber === selection.row &&
                    "bg-blue-600/10 font-semibold text-blue-700 dark:bg-blue-400/10 dark:text-blue-300",
                )}
              >
                {rowNumber}
              </th>
              {letters.map((_, colIndex) => {
                const ref = formatCellRef(colIndex, rowNumber);
                const cell = activeSheet.cells[ref];
                const isSelected =
                  colIndex === selection.col && rowNumber === selection.row;
                const isEditing = model.editingRef === ref;
                const display = displayFor(model, ref, cell);
                return (
                  <td
                    key={ref}
                    data-cell={ref}
                    title={cell?.v}
                    onMouseDown={(event) => {
                      if ((event.target as HTMLElement).closest("input")) {
                        return;
                      }
                      focusContainer();
                      model.selectCell(colIndex, rowNumber);
                    }}
                    onDoubleClick={() => {
                      model.selectCell(colIndex, rowNumber);
                      model.startEdit("grid");
                    }}
                    className={cn(
                      "h-11 cursor-cell overflow-hidden border-r border-b border-neutral-200/80 px-3 text-sm whitespace-nowrap dark:border-white/[0.06]",
                      display.isNumber && "text-right tabular-nums",
                      display.isError &&
                        "font-medium text-rose-600 dark:text-rose-400",
                      isSelected &&
                        "bg-blue-600/[0.05] shadow-[inset_0_0_0_2px_#2563eb] dark:bg-blue-400/[0.06] dark:shadow-[inset_0_0_0_2px_#60a5fa]",
                    )}
                  >
                    {isEditing ? (
                      <input
                        ref={inputRef}
                        value={model.editValue}
                        autoFocus={model.editSource === "grid"}
                        onChange={(event) =>
                          model.setEditValue(event.target.value)
                        }
                        onKeyDown={handleInputKeyDown}
                        onBlur={() => model.commitEdit()}
                        aria-label={`${ref} hücresini düzenle`}
                        className="h-full w-full bg-transparent text-sm outline-none"
                      />
                    ) : (
                      <span className="block truncate">{display.text}</span>
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
