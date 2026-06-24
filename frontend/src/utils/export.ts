export const downloadCsv = (filename: string, headers: string[], rows: string[][]) => {
  const escape = (v: string) => `"${String(v).replace(/"/g, '""')}"`;
  const content = [headers.map(escape).join(','), ...rows.map((r) => r.map(escape).join(','))].join('\n');
  const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename.endsWith('.csv') ? filename : `${filename}.csv`;
  link.click();
  URL.revokeObjectURL(url);
};

export const downloadHtmlAsPdf = (filename: string, title: string, bodyHtml: string) => {
  const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>${title}</title>
    <style>body{font-family:Segoe UI,Arial,sans-serif;padding:24px;color:#18324d}h1{color:#0f3f7a}
    table{width:100%;border-collapse:collapse;margin-top:16px}th,td{border:1px solid #dce7f4;padding:8px;text-align:left}
    th{background:#eef4fb}</style></head><body><h1>${title}</h1>${bodyHtml}</body></html>`;
  const blob = new Blob([html], { type: 'text/html' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename.endsWith('.html') ? filename : `${filename}.html`;
  link.click();
  URL.revokeObjectURL(url);
};

export const tableToHtml = (headers: string[], rows: string[][]) =>
  `<table><thead><tr>${headers.map((h) => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows
    .map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join('')}</tr>`)
    .join('')}</tbody></table>`;
