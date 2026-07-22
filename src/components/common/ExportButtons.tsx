import React from 'react';
import { exportToCSV, printPDFReport } from '../../utils/exportUtils';
import { FileText, Download, Printer } from 'lucide-react';

interface ExportButtonsProps {
  title: string;
  data: object[];
  pdfHeaders?: string[];
  pdfRows?: (string | number)[][];
}

export const ExportButtons: React.FC<ExportButtonsProps> = ({
  title,
  data,
  pdfHeaders,
  pdfRows
}) => {
  const handleCSV = () => {
    exportToCSV(title.replace(/[^a-z0-9]/gi, '_').toLowerCase(), data);
  };

  const handlePDF = () => {
    if (pdfHeaders && pdfRows) {
      printPDFReport(title, pdfHeaders, pdfRows);
    } else if (data.length > 0) {
      const keys = Object.keys(data[0]);
      const rows = data.map(item => keys.map(k => String((item as any)[k])));
      printPDFReport(title, keys, rows);
    }
  };

  return (
    <div className="flex items-center space-x-2">
      <button
        onClick={handleCSV}
        className="flex items-center space-x-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg border border-slate-200 dark:border-slate-700 shadow-2xs transition-all"
        title="Export dataset to CSV file"
      >
        <Download className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
        <span>Export CSV</span>
      </button>

      <button
        onClick={handlePDF}
        className="flex items-center space-x-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-emerald-800 hover:bg-emerald-900 rounded-lg shadow-2xs transition-all"
        title="Generate printable TVET PDF report"
      >
        <Printer className="w-3.5 h-3.5 text-amber-300" />
        <span>Print PDF Report</span>
      </button>
    </div>
  );
};
