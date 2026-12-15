import { useState } from "react";

export function useSelection<T extends { id: number }>(pagedItems: T[]) {
  const [selectedIds, setSelectedIds] = useState<Set<number>>(() => new Set());

  const allPageSelected =
    pagedItems.length > 0 &&
    pagedItems.every((item) => selectedIds.has(item.id));

  function toggleSelect(item: T) {
    setSelectedIds((current) => {
      const next = new Set(current);
      if (next.has(item.id)) {
        next.delete(item.id);
      } else {
        next.add(item.id);
      }
      return next;
    });
  }

  function toggleSelectPage() {
    setSelectedIds((current) => {
      const next = new Set(current);
      if (allPageSelected) {
        pagedItems.forEach((item) => next.delete(item.id));
      } else {
        pagedItems.forEach((item) => next.add(item.id));
      }
      return next;
    });
  }

  function clearSelection() {
    setSelectedIds(new Set());
  }

  return {
    selectedIds,
    setSelectedIds,
    allPageSelected,
    toggleSelect,
    toggleSelectPage,
    clearSelection,
  };
}
