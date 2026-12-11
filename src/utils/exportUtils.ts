import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

export function exportToCSV(filename: string, rows: object[]) {
  if (!rows || !rows.length) {
    return;
  }

  const keys = Object.keys(rows[0]);
  const csvContent = [
    keys.join(','),
    ...rows.map((row) =>
      keys
        .map((key) => {
          let val = (row as any)[key];
          if (val === null || val === undefined) val = '';
          val = String(val).replace(/"/g, '""');
          if (val.includes(',') || val.includes('\n') || val.includes('"')) {
            val = `"${val}"`;
          }
          return val;
        })
        .join(',')
    ),
  ].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', `${filename}_${new Date().toISOString().slice(0, 10)}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Generates an official VATC branded PDF report directly using jsPDF + autoTable,
 * eliminating unsafe window.open / document.write HTML interpolation.
 */
export function printPDFReport(
  title: string,
  headers: string[],
  rows: (string | number)[][]
) {
  const doc = new jsPDF({ orientation: headers.length > 6 ? 'landscape' : 'portrait' });

  doc.setFillColor(74, 44, 17); // #4A2C11
  doc.rect(0, 0, doc.internal.pageSize.getWidth(), 26, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text('VIBIT AGRICULTURAL TRAINING COLLEGE (VATC)', 14, 11);

  doc.setFontSize(9.5);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(253, 230, 138);
  doc.text(`Official Institutional Report: ${title}`, 14, 18);
  doc.text(`Generated: ${new Date().toLocaleDateString()}`, 14, 23);

  autoTable(doc, {
    startY: 32,
    head: [headers.map((h) => String(h))],
    body: rows.map((row) => row.map((cell) => String(cell ?? ''))),
    theme: 'striped',
    headStyles: { fillColor: [46, 125, 50], textColor: 255, fontSize: 8.5 },
    bodyStyles: { fontSize: 8, textColor: 30 },
    margin: { left: 14, right: 14 },
  });

  const pageHeight = doc.internal.pageSize.getHeight();
  doc.setFontSize(7.5);
  doc.setTextColor(120);
  doc.text(
    'Vibit Agricultural Training College (VATC) • TVETA & Kenya Data Protection Act 2019 Compliant',
    14,
    pageHeight - 8
  );

  const safeSlug = title.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
  doc.save(`VATC_${safeSlug || 'report'}_${new Date().toISOString().slice(0, 10)}.pdf`);
}
