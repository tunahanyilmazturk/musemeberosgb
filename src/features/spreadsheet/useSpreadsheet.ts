import { useEffect, useMemo, useReducer, useRef, useState } from "react";

import { createResolver, formatCellRef, parseCellRef } from "./data/formula";
import {
  MIN_SHEET_COLS,
  MIN_SHEET_ROWS,
  cloneWorkbook,
  createEmptySheet,
  createSeedWorkbook,
  createSheetId,
  loadWorkbook,
  saveWorkbook,
  uniqueSheetName,
  type CellData,
  type CellFormat,
  type SheetData,
  type Workbook,
} from "./data/spreadsheet-data";

export type CellSelection = { col: number; row: number };
export type EditSource = "grid" | "bar";

const HISTORY_LIMIT = 60;

function clampSelection(
  selection: CellSelection,
  sheet: SheetData,
): CellSelection {
  return {
    col: Math.max(0, Math.min(selection.col, sheet.cols - 1)),
    row: Math.max(1, Math.min(selection.row, sheet.rows)),
  };
}

function rebuildCells(
  sheet: SheetData,
  transform: (col: number, row: number) => { col: number; row: number } | null,
): Record<string, CellData> {
  const next: Record<string, CellData> = {};
  Object.entries(sheet.cells).forEach(([ref, cell]) => {
    const coords = parseCellRef(ref);
    if (!coords) {
      return;
    }
    const mapped = transform(coords.col, coords.row);
    if (mapped) {
      next[formatCellRef(mapped.col, mapped.row)] = cell;
    }
  });
  return next;
}

export function useSpreadsheet() {
  const [workbook, setWorkbook] = useState<Workbook>(loadWorkbook);
  const [selection, setSelection] = useState<CellSelection>({ col: 0, row: 1 });
  const [editingRef, setEditingRef] = useState<string | null>(null);
  const [editValue, setEditValue] = useState("");
  const [editSource, setEditSource] = useState<EditSource>("grid");
  const pastRef = useRef<string[]>([]);
  const futureRef = useRef<string[]>([]);
  const editingRefMirror = useRef<string | null>(null);
  const editValueMirror = useRef("");
  const [, bumpHistory] = useReducer((value: number) => value + 1, 0);

  useEffect(() => {
    saveWorkbook(workbook);
  }, [workbook]);

  const activeSheet =
    workbook.sheets.find((sheet) => sheet.id === workbook.activeSheetId) ??
    workbook.sheets[0];

  const resolver = useMemo(() => createResolver(workbook), [workbook]);

  // Seçim, sayfa küçülürse (satır/sütun silme, geri alma) render anında
  // sınırlara kırpılır; ayrıca state yazmaya gerek yoktur.
  const safeSelection = clampSelection(selection, activeSheet);
  const selectionRef = formatCellRef(safeSelection.col, safeSelection.row);
  const activeCell = activeSheet.cells[selectionRef];
  const isEditingActive = editingRef === selectionRef;
  const activeRaw = isEditingActive ? editValue : (activeCell?.v ?? "");
  const canUndo = pastRef.current.length > 0;
  const canRedo = futureRef.current.length > 0;

  function apply(mutator: (draft: Workbook) => void) {
    const draft = cloneWorkbook(workbook);
    mutator(draft);
    pastRef.current = [
      ...pastRef.current.slice(-(HISTORY_LIMIT - 1)),
      JSON.stringify(workbook),
    ];
    futureRef.current = [];
    bumpHistory();
    setWorkbook(draft);
  }

  function clearEditing() {
    editingRefMirror.current = null;
    editValueMirror.current = "";
    setEditingRef(null);
    setEditValue("");
  }

  function undo() {
    const previous = pastRef.current.pop();
    if (!previous) {
      return;
    }
    futureRef.current = [JSON.stringify(workbook), ...futureRef.current];
    clearEditing();
    setWorkbook(JSON.parse(previous) as Workbook);
    bumpHistory();
  }

  function redo() {
    const next = futureRef.current.shift();
    if (!next) {
      return;
    }
    pastRef.current = [...pastRef.current, JSON.stringify(workbook)];
    clearEditing();
    setWorkbook(JSON.parse(next) as Workbook);
    bumpHistory();
  }

  function writeCell(ref: string, raw: string, format?: CellFormat) {
    const coords = parseCellRef(ref);
    if (!coords) {
      return;
    }
    const sheet =
      workbook.sheets.find((entry) => entry.id === workbook.activeSheetId) ??
      workbook.sheets[0];
    const existing = sheet.cells[ref];
    const fmt = format ?? existing?.fmt;
    const unchanged =
      (existing?.v ?? "") === raw &&
      (existing?.fmt ?? "general") === (fmt ?? "general");
    const needsExpand = coords.row > sheet.rows || coords.col + 1 > sheet.cols;
    if (unchanged && !needsExpand) {
      return;
    }
    apply((draft) => {
      const sheet =
        draft.sheets.find((entry) => entry.id === draft.activeSheetId) ??
        draft.sheets[0];
      sheet.rows = Math.max(sheet.rows, coords.row);
      sheet.cols = Math.max(sheet.cols, coords.col + 1);
      const trimmed = raw.trim();
      const existing = sheet.cells[ref];
      const fmt = format ?? existing?.fmt;
      if (!trimmed && (!fmt || fmt === "general")) {
        delete sheet.cells[ref];
      } else {
        sheet.cells[ref] = { v: raw, ...(fmt ? { fmt } : {}) };
      }
    });
  }

  function selectCell(col: number, row: number) {
    if (editingRefMirror.current) {
      commitEdit();
    }
    setSelection(clampSelection({ col, row }, activeSheet));
  }

  function moveSelection(dCol: number, dRow: number) {
    selectCell(safeSelection.col + dCol, safeSelection.row + dRow);
  }

  function startEdit(source: EditSource, initial?: string) {
    const value = initial ?? activeCell?.v ?? "";
    editingRefMirror.current = selectionRef;
    editValueMirror.current = value;
    setEditSource(source);
    setEditingRef(selectionRef);
    setEditValue(value);
  }

  function cancelEdit() {
    clearEditing();
  }

  function updateEditValue(value: string) {
    editValueMirror.current = value;
    setEditValue(value);
  }

  function commitEdit(move?: { dCol: number; dRow: number }) {
    const ref = editingRefMirror.current;
    if (!ref) {
      return;
    }
    const value = editValueMirror.current;
    clearEditing();
    writeCell(ref, value);
    if (move) {
      const coords = parseCellRef(ref) ?? selection;
      setSelection(
        clampSelection(
          { col: coords.col + move.dCol, row: coords.row + move.dRow },
          activeSheet,
        ),
      );
    }
  }

  function clearActiveCell() {
    if (editingRefMirror.current) {
      cancelEdit();
    }
    writeCell(selectionRef, "");
  }

  function setActiveFormat(format: CellFormat) {
    writeCell(selectionRef, activeCell?.v ?? "", format);
  }

  function addRow() {
    apply((draft) => {
      const sheet = draft.sheets.find((s) => s.id === draft.activeSheetId);
      if (sheet) {
        sheet.rows += 1;
      }
    });
  }

  function addColumn() {
    apply((draft) => {
      const sheet = draft.sheets.find((s) => s.id === draft.activeSheetId);
      if (sheet) {
        sheet.cols += 1;
      }
    });
  }

  function deleteRow(row: number) {
    apply((draft) => {
      const sheet = draft.sheets.find((s) => s.id === draft.activeSheetId);
      if (!sheet) {
        return;
      }
      sheet.rows = Math.max(MIN_SHEET_ROWS, sheet.rows - 1);
      sheet.cells = rebuildCells(sheet, (col, cellRow) => {
        if (cellRow === row) {
          return null;
        }
        return { col, row: cellRow > row ? cellRow - 1 : cellRow };
      });
    });
    setSelection((current) =>
      clampSelection(
        {
          col: current.col,
          row: current.row > row ? current.row - 1 : current.row,
        },
        activeSheet,
      ),
    );
  }

  function deleteColumn(col: number) {
    apply((draft) => {
      const sheet = draft.sheets.find((s) => s.id === draft.activeSheetId);
      if (!sheet) {
        return;
      }
      sheet.cols = Math.max(MIN_SHEET_COLS, sheet.cols - 1);
      sheet.cells = rebuildCells(sheet, (cellCol, cellRow) => {
        if (cellCol === col) {
          return null;
        }
        return { col: cellCol > col ? cellCol - 1 : cellCol, row: cellRow };
      });
    });
    setSelection((current) =>
      clampSelection(
        {
          col: current.col > col ? current.col - 1 : current.col,
          row: current.row,
        },
        activeSheet,
      ),
    );
  }

  function setActiveSheet(id: string) {
    if (editingRef) {
      cancelEdit();
    }
    setWorkbook((current) =>
      current.activeSheetId === id
        ? current
        : { ...current, activeSheetId: id },
    );
    setSelection({ col: 0, row: 1 });
  }

  function addSheet() {
    const name = uniqueSheetName(
      workbook.sheets,
      `Sayfa${workbook.sheets.length + 1}`,
    );
    const sheet = createEmptySheet(name);
    apply((draft) => {
      draft.sheets.push(sheet);
      draft.activeSheetId = sheet.id;
    });
    setSelection({ col: 0, row: 1 });
  }

  function renameSheet(id: string, name: string) {
    const nextName = uniqueSheetName(workbook.sheets, name, id);
    const sheet = workbook.sheets.find((entry) => entry.id === id);
    if (!sheet || sheet.name === nextName) {
      return;
    }
    apply((draft) => {
      const target = draft.sheets.find((entry) => entry.id === id);
      if (target) {
        target.name = nextName;
      }
    });
  }

  function deleteSheet(id: string) {
    if (workbook.sheets.length <= 1) {
      return;
    }
    const index = workbook.sheets.findIndex((entry) => entry.id === id);
    apply((draft) => {
      draft.sheets = draft.sheets.filter((entry) => entry.id !== id);
      if (draft.activeSheetId === id) {
        const neighbor = draft.sheets[Math.min(index, draft.sheets.length - 1)];
        draft.activeSheetId = neighbor.id;
      }
    });
    if (workbook.activeSheetId === id) {
      setSelection({ col: 0, row: 1 });
    }
  }

  function duplicateSheet(id: string) {
    const source = workbook.sheets.find((entry) => entry.id === id);
    if (!source) {
      return;
    }
    const copy: SheetData = {
      ...(JSON.parse(JSON.stringify(source)) as SheetData),
      id: createSheetId(),
      name: uniqueSheetName(workbook.sheets, `${source.name} kopya`),
    };
    apply((draft) => {
      const targetIndex = draft.sheets.findIndex((entry) => entry.id === id);
      draft.sheets.splice(targetIndex + 1, 0, copy);
      draft.activeSheetId = copy.id;
    });
    setSelection({ col: 0, row: 1 });
  }

  function replaceWorkbook(next: Workbook) {
    pastRef.current = [
      ...pastRef.current.slice(-(HISTORY_LIMIT - 1)),
      JSON.stringify(workbook),
    ];
    futureRef.current = [];
    bumpHistory();
    setWorkbook(next);
    setSelection({ col: 0, row: 1 });
    clearEditing();
  }

  function resetWorkbook() {
    const seed = createSeedWorkbook();
    pastRef.current = [
      ...pastRef.current.slice(-(HISTORY_LIMIT - 1)),
      JSON.stringify(workbook),
    ];
    futureRef.current = [];
    bumpHistory();
    setWorkbook(seed);
    setSelection({ col: 0, row: 1 });
    clearEditing();
  }

  return {
    workbook,
    activeSheet,
    resolver,
    selection: safeSelection,
    selectionRef,
    activeCell,
    activeRaw,
    isEditingActive,
    editingRef,
    editValue,
    editSource,
    canUndo,
    canRedo,
    selectCell,
    moveSelection,
    startEdit,
    cancelEdit,
    commitEdit,
    setEditValue: updateEditValue,
    clearActiveCell,
    setActiveFormat,
    addRow,
    addColumn,
    deleteRow,
    deleteColumn,
    setActiveSheet,
    addSheet,
    renameSheet,
    deleteSheet,
    duplicateSheet,
    replaceWorkbook,
    resetWorkbook,
    undo,
    redo,
  };
}

export type SpreadsheetModel = ReturnType<typeof useSpreadsheet>;
