import { useEffect, useMemo, useState } from "react";

import { Download, X } from "lucide-react";

import {
  SCREENING_PDF_NAME_KEY,
  SCREENING_PDF_PREVIEW_KEY,
} from "@/features/screenings/components/screening-pdf";

function base64ToBlob(base64: string): Blob {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new Blob([bytes], { type: "application/pdf" });
}

export function ScreeningPdfPreview() {
  useEffect(() => {
    document.title = "Tarama PDF | osgbhub";
  }, []);

  const [initial] = useState(() => {
    try {
      const base64 = window.sessionStorage.getItem(SCREENING_PDF_PREVIEW_KEY);
      const storedName =
        window.sessionStorage.getItem(SCREENING_PDF_NAME_KEY) ??
        "osgbhub-tarama.pdf";
      if (!base64) {
        return { blob: null, filename: storedName, missing: true };
      }
      return {
        blob: base64ToBlob(base64),
        filename: storedName,
        missing: false,
      };
    } catch {
      return {
        blob: null,
        filename: "osgbhub-tarama.pdf",
        missing: true,
      };
    }
  });
  const { blob, filename, missing } = initial;

  const pdfUrl = useMemo(
    () => (blob ? URL.createObjectURL(blob) : null),
    [blob],
  );

  function handleDownload() {
    if (!blob) {
      return;
    }
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 5000);
  }

  return (
    <div className="flex h-dvh flex-col bg-neutral-100 dark:bg-neutral-950">
      <div className="flex shrink-0 items-center gap-3 border-b border-neutral-200 bg-white px-4 py-3 dark:border-white/10 dark:bg-neutral-900">
        <p className="text-base font-bold tracking-tight">
          osgb<span className="text-blue-600 dark:text-blue-400">hub</span>
        </p>
        <p className="min-w-0 flex-1 truncate text-sm text-neutral-500 dark:text-neutral-400">
          {filename}
        </p>
        {blob ? (
          <button
            type="button"
            onClick={handleDownload}
            className="flex h-9 shrink-0 items-center gap-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-3.5 text-sm font-medium text-white shadow-lg shadow-blue-600/25 transition hover:from-blue-500 hover:to-indigo-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40"
          >
            <Download className="size-4" />
            PDF İndir
          </button>
        ) : null}
        <button
          type="button"
          onClick={() => window.close()}
          aria-label="Kapat"
          className="flex size-9 shrink-0 items-center justify-center rounded-xl border border-neutral-300 text-neutral-600 transition hover:bg-neutral-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40 dark:border-white/10 dark:text-neutral-300 dark:hover:bg-white/5"
        >
          <X className="size-4" />
        </button>
      </div>
      {missing ? (
        <div className="flex flex-1 items-center justify-center p-6 text-center">
          <div>
            <p className="text-base font-semibold">PDF bulunamadı</p>
            <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
              Bu önizlemenin süresi dolmuş olabilir. Tarama detayından tekrar
              deneyin.
            </p>
          </div>
        </div>
      ) : pdfUrl ? (
        <iframe
          title={filename}
          src={pdfUrl}
          className="min-h-0 flex-1 border-0 bg-white"
        />
      ) : (
        <div className="flex flex-1 items-center justify-center text-sm text-neutral-500 dark:text-neutral-400">
          PDF hazırlanıyor...
        </div>
      )}
    </div>
  );
}
