import planning from "@/assets/site-planning.webp";
import field from "@/assets/mobile-clinic.webp";
import { ArrowLeft, Download, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { ReactNode } from "react";

export function OperationHeader<T extends string>({
  photo,
  summary,
  allCount,
  title,
  filters,
  records,
  value,
  onChange,
  children,
}: {
  photo?: string;
  summary?: string;
  allCount?: number;
  title: string;
  filters: { id: T; label: string }[];
  records: { status: string }[];
  value: T;
  onChange: (id: T) => void;
  children: ReactNode;
}) {
  return (
    <header className="relative isolate flex shrink-0 flex-wrap items-center justify-between gap-3 overflow-hidden rounded-3xl bg-neutral-950 px-5 py-3 text-white">
      <img
        src={photo ?? (title === "Teklifler" ? planning : field)}
        alt=""
        className="absolute inset-y-0 right-0 -z-20 h-full w-full object-cover object-[center_43%] sm:w-2/3"
      />
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-neutral-950 via-neutral-950/85 to-blue-950/25" />
      <div className="min-w-0 max-w-full">
        <h1 className="mb-2 text-2xl font-extrabold tracking-tight">{title}</h1>
        <div className="flex flex-wrap gap-1.5">
          {summary ? (
            <span className="text-sm font-medium text-blue-100">{summary}</span>
          ) : (
            filters.map(({ id, label }) => (
              <button
                type="button"
                key={id}
                aria-pressed={id === value}
                onClick={() => onChange(id)}
                className="flex items-center gap-2 rounded-lg bg-white/10 px-2.5 py-1.5 text-xs font-semibold backdrop-blur-sm transition hover:bg-white/20 aria-pressed:bg-blue-600"
              >
                {label}
                <span className="font-bold tabular-nums text-blue-100">
                  {id === "all"
                    ? (allCount ?? records.length)
                    : records.filter((r) => r.status === id).length}
                </span>
              </button>
            ))
          )}
        </div>
      </div>
      {children}
    </header>
  );
}

export function DocumentToolbar({
  onBack,
  label,
  code,
  busy,
  preview,
  download,
}: {
  onBack: () => void;
  label: string;
  code?: string;
  busy: boolean;
  preview: () => void;
  download: () => void;
}) {
  return (
    <header className="mb-3 flex shrink-0 flex-wrap items-center gap-2">
      <Button variant="outline" onClick={onBack} className="rounded-xl">
        <ArrowLeft />
        {label}
      </Button>
      <span className="hidden text-xs font-bold tracking-wider text-neutral-500 sm:ml-2 sm:inline dark:text-neutral-400">
        {code}
      </span>
      <Button
        variant="outline"
        className="ml-auto rounded-xl"
        onClick={preview}
        disabled={busy}
        aria-label="PDF Gör"
      >
        <Eye />
        <span className="hidden sm:inline">PDF Önizle</span>
      </Button>
      <Button
        className="rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white"
        onClick={download}
        disabled={busy}
      >
        <Download />
        {busy ? "Hazırlanıyor" : "PDF İndir"}
      </Button>
    </header>
  );
}
