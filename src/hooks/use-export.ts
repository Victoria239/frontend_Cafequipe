import * as XLSX from "xlsx";
import { toast } from "sonner";

export function exportToExcel(data: Record<string, unknown>[], filename: string, sheetName = "Datos") {
  try {
    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, sheetName);

    // Auto-width columns
    const colWidths = Object.keys(data[0] ?? {}).map((key) => ({
      wch: Math.max(key.length, ...data.map((row) => String(row[key] ?? "").length)) + 2,
    }));
    ws["!cols"] = colWidths;

    XLSX.writeFile(wb, `${filename}.xlsx`);
    toast.success("Excel exportado", { description: `${filename}.xlsx descargado correctamente.` });
  } catch {
    toast.error("Error al exportar", { description: "No se pudo generar el archivo Excel." });
  }
}

export function exportToCSV(data: Record<string, unknown>[], filename: string) {
  try {
    const ws = XLSX.utils.json_to_sheet(data);
    const csv = XLSX.utils.sheet_to_csv(ws);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${filename}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("CSV exportado", { description: `${filename}.csv descargado correctamente.` });
  } catch {
    toast.error("Error al exportar", { description: "No se pudo generar el archivo CSV." });
  }
}
