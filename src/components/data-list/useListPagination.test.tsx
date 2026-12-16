import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useListPagination } from "@/components/data-list/useListPagination";
import { useSelection } from "@/components/data-list/useSelection";

const items = Array.from({ length: 14 }, (_, index) => ({ id: index + 1 }));

describe("useListPagination", () => {
  it("varsayılan sayfa boyutuyla ilk sayfayı döner", () => {
    const { result } = renderHook(() => useListPagination(items));
    expect(result.current.pageSize).toBe("auto");
    expect(result.current.page).toBe(1);
    expect(result.current.pageCount).toBe(3);
    expect(result.current.effectivePageSize).toBe(6);
    expect(result.current.pagedItems).toHaveLength(6);
    expect(result.current.pagedItems[0]?.id).toBe(1);
  });

  it("sayfa değiştirince doğru dilimi döner", () => {
    const { result } = renderHook(() => useListPagination(items));
    act(() => result.current.setPage(3));
    expect(result.current.page).toBe(3);
    expect(result.current.pagedItems.map((item) => item.id)).toEqual([13, 14]);
  });

  it("sayfa boyutu değişince ilk sayfaya döner", () => {
    const { result } = renderHook(() => useListPagination(items));
    act(() => result.current.setPage(2));
    act(() => result.current.setPageSize(10));
    expect(result.current.page).toBe(1);
    expect(result.current.pagedItems).toHaveLength(10);
  });

  it("liste kısalınca geçerli sayfaya kırpar", () => {
    const { result, rerender } = renderHook(
      ({ list }) => useListPagination(list),
      { initialProps: { list: items } },
    );
    act(() => result.current.setPage(3));
    rerender({ list: items.slice(0, 3) });
    expect(result.current.pageCount).toBe(1);
    expect(result.current.page).toBe(1);
    expect(result.current.pagedItems).toHaveLength(3);
  });

  it("boş listede tek sayfa döner", () => {
    const { result } = renderHook(() => useListPagination([]));
    expect(result.current.pageCount).toBe(1);
    expect(result.current.pagedItems).toEqual([]);
  });
});

describe("useSelection", () => {
  it("tek öğe seçer ve tekrar tıklayınca kaldırır", () => {
    const { result } = renderHook(() => useSelection(items.slice(0, 3)));
    act(() => result.current.toggleSelect({ id: 1 }));
    expect(result.current.selectedIds.has(1)).toBe(true);
    expect(result.current.allPageSelected).toBe(false);
    act(() => result.current.toggleSelect({ id: 1 }));
    expect(result.current.selectedIds.has(1)).toBe(false);
  });

  it("sayfadaki tüm öğeleri seçer ve temizler", () => {
    const page = items.slice(0, 3);
    const { result } = renderHook(() => useSelection(page));
    act(() => result.current.toggleSelectPage());
    expect(result.current.allPageSelected).toBe(true);
    expect([...result.current.selectedIds].sort()).toEqual([1, 2, 3]);
    act(() => result.current.toggleSelectPage());
    expect(result.current.selectedIds.size).toBe(0);
  });

  it("clearSelection tüm seçimi sıfırlar", () => {
    const { result } = renderHook(() => useSelection(items.slice(0, 3)));
    act(() => result.current.toggleSelect({ id: 2 }));
    act(() => result.current.clearSelection());
    expect(result.current.selectedIds.size).toBe(0);
  });
});
