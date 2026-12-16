import { useMemo, useState } from "react";

export type SortDirection = "asc" | "desc";
export type SortValue = string | number;

export type SortState<K extends string> = {
  key: K;
  direction: SortDirection;
};

export type SortColumn<T, K extends string> = {
  key: K;
  label: string;
  value: (item: T) => SortValue;
};

function isEmptyValue(value: SortValue | undefined): boolean {
  return value === undefined || value === null || value === "";
}

function compareValues(a: SortValue, b: SortValue): number {
  if (typeof a === "number" && typeof b === "number") {
    return a - b;
  }
  return String(a).localeCompare(String(b), "tr", {
    numeric: true,
    sensitivity: "base",
  });
}

export function useSort<T, K extends string>(
  items: T[],
  columns: SortColumn<T, K>[],
) {
  const [sortState, setSortState] = useState<SortState<K> | null>(null);

  const sortedItems = useMemo(() => {
    if (!sortState) {
      return items;
    }
    const column = columns.find((entry) => entry.key === sortState.key);
    if (!column) {
      return items;
    }
    const factor = sortState.direction === "asc" ? 1 : -1;
    return [...items].sort((a, b) => {
      const valueA = column.value(a);
      const valueB = column.value(b);
      const emptyA = isEmptyValue(valueA);
      const emptyB = isEmptyValue(valueB);
      // Boş değerler sıralama yönünden bağımsız her zaman sonda kalır.
      if (emptyA && emptyB) return 0;
      if (emptyA) return 1;
      if (emptyB) return -1;
      return compareValues(valueA, valueB) * factor;
    });
  }, [items, columns, sortState]);

  function toggleSort(key: K) {
    setSortState((current) => {
      if (!current || current.key !== key) {
        return { key, direction: "asc" };
      }
      if (current.direction === "asc") {
        return { key, direction: "desc" };
      }
      return null;
    });
  }

  function getSortDirection(key: K): SortDirection | null {
    return sortState?.key === key ? sortState.direction : null;
  }

  return { sortedItems, sortState, toggleSort, getSortDirection };
}
