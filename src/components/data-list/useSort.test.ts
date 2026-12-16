import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useSort, type SortColumn } from "@/components/data-list/useSort";

type Row = { id: number; name: string; count: number; note: string };

const rows: Row[] = [
  { id: 1, name: "Şube", count: 30, note: "" },
  { id: 2, name: "Merkez", count: 10, note: "b" },
  { id: 3, name: "İzmit", count: 20, note: "a" },
];

const columns: SortColumn<Row, "name" | "count" | "note">[] = [
  { key: "name", label: "Ad", value: (row) => row.name },
  { key: "count", label: "Sayı", value: (row) => row.count },
  { key: "note", label: "Not", value: (row) => row.note },
];

function ids(items: Row[]) {
  return items.map((item) => item.id);
}

describe("useSort", () => {
  it("sıralama yokken özgün sırayı korur", () => {
    const { result } = renderHook(() => useSort(rows, columns));
    expect(ids(result.current.sortedItems)).toEqual([1, 2, 3]);
    expect(result.current.getSortDirection("name")).toBeNull();
  });

  it("Türkçe metinleri artan ve azalan sıralar", () => {
    const { result } = renderHook(() => useSort(rows, columns));
    act(() => result.current.toggleSort("name"));
    expect(ids(result.current.sortedItems)).toEqual([3, 2, 1]);
    expect(result.current.getSortDirection("name")).toBe("asc");

    act(() => result.current.toggleSort("name"));
    expect(ids(result.current.sortedItems)).toEqual([1, 2, 3]);
    expect(result.current.getSortDirection("name")).toBe("desc");
  });

  it("üçüncü tıklamada sıralamayı kaldırır", () => {
    const { result } = renderHook(() => useSort(rows, columns));
    act(() => result.current.toggleSort("count"));
    expect(ids(result.current.sortedItems)).toEqual([2, 3, 1]);

    act(() => result.current.toggleSort("count"));
    act(() => result.current.toggleSort("count"));
    expect(result.current.getSortDirection("count")).toBeNull();
    expect(ids(result.current.sortedItems)).toEqual([1, 2, 3]);
  });

  it("boş değerleri her iki yönde de sonda tutar", () => {
    const { result } = renderHook(() => useSort(rows, columns));
    act(() => result.current.toggleSort("note"));
    expect(ids(result.current.sortedItems)).toEqual([3, 2, 1]);

    act(() => result.current.toggleSort("note"));
    expect(ids(result.current.sortedItems)).toEqual([2, 3, 1]);
  });

  it("başka sütuna geçince artan sıralamadan başlar", () => {
    const { result } = renderHook(() => useSort(rows, columns));
    act(() => result.current.toggleSort("name"));
    act(() => result.current.toggleSort("name"));
    act(() => result.current.toggleSort("count"));
    expect(result.current.getSortDirection("count")).toBe("asc");
    expect(ids(result.current.sortedItems)).toEqual([2, 3, 1]);
  });
});
