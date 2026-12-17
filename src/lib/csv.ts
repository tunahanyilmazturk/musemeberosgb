export type CsvCell = string | number;

export function escapeCsvCell(value: CsvCell): string {
  return `"${String(value).replaceAll('"', '""')}"`;
}

export function buildCsv(headers: string[], rows: CsvCell[][]): string {
  return (
    "\uFEFF" +
    [headers, ...rows].map((row) => row.map(escapeCsvCell).join(";")).join("\n")
  );
}

export function downloadCsv(
  filename: string,
  headers: string[],
  rows: CsvCell[][],
): void {
  const csv = buildCsv(headers, rows);
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}
