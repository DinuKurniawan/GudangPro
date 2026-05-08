'use client';

import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { Download, FileSpreadsheet } from 'lucide-react';
import * as XLSX from 'xlsx';
import { Button } from '@/components/ui/button';

type ExportRow = Record<string, string | number | null | undefined>;

export function ExportButtons({ data, filename, title }: { data: ExportRow[]; filename: string; title: string }) {
  function exportExcel() {
    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, title.slice(0, 30));
    XLSX.writeFile(workbook, `${filename}.xlsx`);
  }

  function exportPdf() {
    const doc = new jsPDF();
    doc.setFontSize(16);
    doc.text(title, 14, 18);
    const headers = data[0] ? Object.keys(data[0]) : [];
    const rows = data.map((row) => headers.map((header) => String(row[header] ?? '-')));
    autoTable(doc, { head: [headers], body: rows, startY: 28, styles: { fontSize: 8 } });
    doc.save(`${filename}.pdf`);
  }

  return (
    <div className="flex flex-wrap gap-2">
      <Button type="button" variant="outline" onClick={exportExcel}>
        <FileSpreadsheet className="h-4 w-4" />
        Excel
      </Button>
      <Button type="button" variant="outline" onClick={exportPdf}>
        <Download className="h-4 w-4" />
        PDF
      </Button>
    </div>
  );
}
