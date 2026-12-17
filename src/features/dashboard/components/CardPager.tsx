import { ChevronLeft, ChevronRight } from "lucide-react";
export function CardPager({
  label,
  page,
  pages,
  setCurrent,
}: {
  label: string;
  page: number;
  pages: number;
  setCurrent: (value: number) => void;
}) {
  if (pages <= 1) return null;
  return (
    <div className="card-pager">
      <button
        type="button"
        aria-label={label + " önceki sayfa"}
        disabled={page === 1}
        onClick={() => setCurrent(page - 1)}
      >
        <ChevronLeft size={15} />
      </button>
      <span aria-live="polite">
        {page}/{pages}
      </span>
      <button
        type="button"
        aria-label={label + " sonraki sayfa"}
        disabled={page === pages}
        onClick={() => setCurrent(page + 1)}
      >
        <ChevronRight size={15} />
      </button>
    </div>
  );
}
