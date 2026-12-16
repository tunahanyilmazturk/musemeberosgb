import { useCallback, useEffect, useState } from "react";

import { loadAppearanceSettings } from "@/features/settings/data/settings-data";

export type PageSizeSelection = number | "auto";

const MIN_AUTO_PAGE_SIZE = 1;
const MAX_AUTO_PAGE_SIZE = 100;

export function useListPagination<T>(
  items: T[],
  options?: {
    initialPageSize?: PageSizeSelection;
    containerElement?: HTMLElement | null;
    itemSelector?: string;
  },
) {
  const containerElement = options?.containerElement ?? null;
  const itemSelector = options?.itemSelector ?? "article";

  const [currentPage, setCurrentPage] = useState(1);
  const [pageSizeSelection, setPageSizeSelection] = useState<PageSizeSelection>(
    options?.initialPageSize ?? loadAppearanceSettings().defaultPageSize,
  );
  const [autoPageSize, setAutoPageSize] = useState(6);

  const effectivePageSize =
    pageSizeSelection === "auto" ? autoPageSize : pageSizeSelection;

  const measureAutoPageSize = useCallback(() => {
    const container = containerElement;
    if (!container) {
      return;
    }

    const elements = Array.from(
      container.querySelectorAll<HTMLElement>(itemSelector),
    );
    const first = elements[0];
    if (!first) {
      return;
    }

    const firstRect = first.getBoundingClientRect();
    if (firstRect.height <= 0 || firstRect.width <= 0) {
      return;
    }

    const parent = first.parentElement;
    const parentStyle = parent ? getComputedStyle(parent) : null;
    const columnGap = parentStyle ? parseFloat(parentStyle.columnGap) || 0 : 0;
    const rowGap = parentStyle ? parseFloat(parentStyle.rowGap) || 0 : 0;

    const parentWidth = parent ? parent.clientWidth : container.clientWidth;
    const columns = Math.max(
      1,
      Math.floor((parentWidth + columnGap) / (firstRect.width + columnGap)),
    );

    const rects = elements.map((element) => element.getBoundingClientRect());
    const rowTops = [
      ...new Set(rects.map((rect) => Math.round(rect.top))),
    ].sort((a, b) => a - b);
    const rowSteps = rowTops.slice(1).map((top, index) => top - rowTops[index]);
    const averageRowStep = rowSteps.length
      ? rowSteps.reduce((sum, step) => sum + step, 0) / rowSteps.length
      : firstRect.height + rowGap;
    const averageItemHeight =
      rects.reduce((sum, rect) => sum + rect.height, 0) / rects.length;
    if (averageRowStep <= 0) {
      return;
    }

    // İlk öğenin üstündeki alan (tablo başlığı vb.) satırlar için kullanılamaz
    const containerRect = container.getBoundingClientRect();
    const containerStyle = getComputedStyle(container);
    const availableHeight =
      container.clientHeight -
      (firstRect.top - containerRect.top) -
      (parseFloat(containerStyle.paddingBottom) || 0);
    const rows = Math.max(
      1,
      Math.floor(
        (availableHeight + averageRowStep - averageItemHeight) / averageRowStep,
      ),
    );

    const nextSize = Math.min(
      MAX_AUTO_PAGE_SIZE,
      Math.max(MIN_AUTO_PAGE_SIZE, rows * columns),
    );
    setAutoPageSize((current) => (current === nextSize ? current : nextSize));
  }, [containerElement, itemSelector]);

  useEffect(() => {
    if (pageSizeSelection !== "auto" || !containerElement) {
      return;
    }

    const container = containerElement;
    const frame = requestAnimationFrame(measureAutoPageSize);
    const observer = new ResizeObserver(measureAutoPageSize);
    observer.observe(container);
    window.addEventListener("resize", measureAutoPageSize);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("resize", measureAutoPageSize);
    };
  }, [pageSizeSelection, containerElement, measureAutoPageSize]);

  const pageCount = Math.max(1, Math.ceil(items.length / effectivePageSize));
  const safePage = Math.min(currentPage, pageCount);
  const pagedItems = items.slice(
    (safePage - 1) * effectivePageSize,
    safePage * effectivePageSize,
  );

  function setPageSize(size: PageSizeSelection) {
    setPageSizeSelection(size);
    setCurrentPage(1);
  }

  return {
    page: safePage,
    pageCount,
    pageSize: pageSizeSelection,
    effectivePageSize,
    setPage: setCurrentPage,
    setPageSize,
    pagedItems,
  };
}
