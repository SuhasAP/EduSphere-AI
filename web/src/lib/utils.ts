import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(dateString: string): string {
  const options: Intl.DateTimeFormatOptions = { year: "numeric", month: "short", day: "numeric" };
  return new Date(dateString).toLocaleDateString(undefined, options);
}

/**
 * Simulates CSV Export.
 */
export function exportToCSV(filename: string, headers: string[], rows: any[][]) {
  const content = [
    headers.join(","),
    ...rows.map(row => row.map(cell => `"${cell?.toString().replace(/"/g, '""') || ''}"`).join(","))
  ].join("\n");

  const blob = new Blob([content], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.setAttribute("href", url);
  link.setAttribute("download", `${filename}.csv`);
  link.style.visibility = "hidden";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

/**
 * Simulates PDF download by converting page styles or printing
 */
export function exportToPDF() {
  if (typeof window !== "undefined") {
    window.print();
  }
}
