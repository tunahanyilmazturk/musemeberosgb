import { useState, useLayoutEffect, useRef } from "react";

export function useCardPage<T>(items: T[], rowHeight: number) {
  const ref = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState(3);
  const [current, setCurrent] = useState(1);
  useLayoutEffect(() => {
    const node = ref.current;
    if (!node) return;
    const measure = () => {
      const unit = parseFloat(getComputedStyle(node).fontSize) / 16;
      setSize(Math.max(1, Math.floor(node.clientHeight / (rowHeight * unit))));
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, [rowHeight]);
  const pages = Math.max(1, Math.ceil(items.length / size));
  const page = Math.min(current, pages);
  return {
    ref,
    visible: items.slice((page - 1) * size, page * size),
    page,
    pages,
    setCurrent,
  };
}
