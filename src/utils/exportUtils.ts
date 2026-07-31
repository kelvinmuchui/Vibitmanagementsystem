// Generic Export helper for CSV, Printable PDF, and JSON/Excel data formats

export function exportToCSV(filename: string, rows: object[]) {
  if (!rows || !rows.length) {
    alert("No data available to export");
    return;
  }

  const keys = Object.keys(rows[0]);
  const csvContent = [
    keys.join(","),
    ...rows.map(row =>
      keys
        .map(key => {
          let val = (row as any)[key];
          if (val === null || val === undefined) val = "";
          val = String(val).replace(/"/g, '""');
          if (val.includes(",") || val.includes("\n") || val.includes('"')) {
            val = `"${val}"`;
          }
          return val;
        })
        .join(",")
    )
  ].join("\n");

  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.setAttribute("href", url);
  link.setAttribute("download", `${filename}_${new Date().toISOString().slice(0, 10)}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export function printPDFReport(title: string, headers: string[], rows: (string | number)[][]) {
  const printWindow = window.open("", "_blank");
  if (!printWindow) {
    alert("Please allow popups to generate PDF report.");
    return;
  }

  const htmlContent = `
    <!DOCTYPE html>
    <html>
      <head>
        <title>${title} - Vibit Agricultural Training College (VATC)</title>
        <style>
          body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; padding: 24px; color: #1a1a1a; }
          .header { display: flex; align-items: center; justify-content: space-between; border-bottom: 3px solid #2E7D32; padding-bottom: 12px; margin-bottom: 20px; }
          .title { font-size: 22px; font-weight: bold; color: #2E7D32; margin: 0; }
          .subtitle { font-size: 13px; color: #6F4E37; font-weight: 600; margin-top: 4px; }
          .meta { font-size: 11px; color: #666; text-align: right; }
          table { width: 100%; border-collapse: collapse; margin-top: 16px; font-size: 12px; }
          th { background-color: #2E7D32; color: #ffffff; text-align: left; padding: 8px 12px; font-weight: 600; }
          td { border-bottom: 1px solid #e0e0e0; padding: 8px 12px; }
          tr:nth-child(even) { background-color: #f9fbf9; }
          .footer { margin-top: 30px; font-size: 11px; text-align: center; color: #888; border-top: 1px dashed #ccc; padding-top: 10px; }
        </style>
      </head>
      <body>
        <div class="header">
          <div>
            <div class="title">VIBIT AGRICULTURAL TRAINING COLLEGE (VATC)</div>
            <div class="subtitle">Official TVET Academic & Enterprise Report: ${title}</div>
          </div>
          <div class="meta">
            <div>Date Generated: ${new Date().toLocaleDateString()}</div>
            <div>Time: ${new Date().toLocaleTimeString()}</div>
            <div>Auth: VATC TVET Management System</div>
          </div>
        </div>

        <table>
          <thead>
            <tr>
              ${headers.map(h => `<th>${h}</th>`).join('')}
            </tr>
          </thead>
          <tbody>
            ${rows.map(row => `
              <tr>
                ${row.map(cell => `<td>${cell}</td>`).join('')}
              </tr>
            `).join('')}
          </tbody>
        </table>

        <div class="footer">
          Vibit Agricultural Training College (VATC) • Ministry of Education & TVETA Compliant • Kenya Data Protection Act Certified
        </div>

        <script>
          window.onload = function() { window.print(); }
        </script>
      </body>
    </html>
  `;

  printWindow.document.write(htmlContent);
  printWindow.document.close();
}
