import { formatCurrency } from '../data/adminMockData';
import { armsStore } from '../data/armsStore';
import { asomeLogo } from '../data/asomeAssets';
import { loadAuditLogs, loadLoginActivity } from './audit';
import { User } from '../types';

export interface ReportSection {
  title: string;
  summary?: string;
  headers: string[];
  rows: Array<Array<string | number>>;
}

export interface ReportDateRange {
  from: string;
  to: string;
}

export const defaultReportDateRange = (): ReportDateRange => {
  const to = new Date().toISOString().slice(0, 10);
  return { from: '2026-04-01', to };
};

const inRange = (dateStr: string | undefined, range: ReportDateRange): boolean => {
  if (!dateStr) return true;
  const day = dateStr.slice(0, 10);
  return day >= range.from && day <= range.to;
};

const rangeLabel = (range: ReportDateRange) => `${range.from} to ${range.to}`;

const getStudentName = (studentRef: string) => {
  const students = armsStore.getStudents();
  const student = students.find((entry) => entry.id === studentRef || entry.studentId === studentRef);
  return student ? `${student.firstName} ${student.lastName}` : studentRef;
};

const getResidenceName = (id: string) => armsStore.getResidences().find((r) => r.id === id)?.name ?? id;

export const buildReportSection = (reportId: string, range: ReportDateRange = defaultReportDateRange()): ReportSection => {
  const rooms = armsStore.getRooms();
  const residences = armsStore.getResidences();
  const students = armsStore.getStudents();
  const payments = armsStore.getPayments().filter((p) => inRange(p.dueDate, range) || inRange(p.paidDate, range));
  const maintenance = armsStore.getMaintenance().filter((m) => inRange(m.submittedDate, range));
  const attendance = armsStore.getAttendance().filter((a) => inRange(a.date, range));
  const permissions = armsStore.getPermissions().filter((p) => inRange(p.startDate, range) || inRange(p.endDate, range));
  const sickbay = armsStore.getSickbay().filter((s) => inRange(s.visitDate, range));
  const announcements = armsStore.getAnnouncements().filter((a) => inRange(a.postedDate, range));
  const violations = armsStore.getViolations().filter((v) => inRange(v.date, range));
  const waitingList = armsStore.getWaitingList().filter((w) => inRange(w.addedAt, range));
  const periodNote = `Period: ${rangeLabel(range)}.`;

  switch (reportId) {
    case 'occupancy-summary':
      return {
        title: 'Occupancy Summary',
        summary: `Total rooms: ${rooms.length}. Occupied: ${rooms.filter((r) => r.status === 'occupied').length}.`,
        headers: ['Residence', 'Total Rooms', 'Occupied', 'Available', 'Maintenance', 'Occupancy %'],
        rows: residences.map((res) => {
          const resRooms = rooms.filter((r) => r.residenceId === res.id);
          const occupied = resRooms.filter((r) => r.status === 'occupied').length;
          const available = resRooms.filter((r) => r.status === 'available').length;
          const maint = resRooms.filter((r) => r.status === 'maintenance').length;
          const pct = resRooms.length ? Math.round((occupied / resRooms.length) * 100) : 0;
          return [res.name, resRooms.length, occupied, available, maint, `${pct}%`];
        }),
      };

    case 'room-availability':
      return {
        title: 'Room Availability List',
        headers: ['Residence', 'Room', 'Floor', 'Type', 'Capacity', 'Occupancy', 'Status'],
        rows: rooms.map((room) => [
          getResidenceName(room.residenceId),
          room.roomNumber,
          room.floor,
          room.type,
          room.capacity,
          room.currentOccupancy,
          room.status,
        ]),
      };

    case 'residence-capacity':
      return {
        title: 'Residence Capacity Report',
        headers: ['Residence', 'Code', 'Floors', 'Capacity', 'Current Occupancy', 'Utilization'],
        rows: residences.map((res) => [
          res.name,
          res.code,
          res.totalFloors,
          res.capacity,
          res.currentOccupancy,
          `${Math.round((res.currentOccupancy / res.capacity) * 100)}%`,
        ]),
      };

    case 'student-directory':
      return {
        title: 'Student Directory',
        headers: ['Student ID', 'Name', 'Program', 'Year', 'Email', 'Phone', 'Status'],
        rows: students.map((s) => [s.studentId, `${s.firstName} ${s.lastName}`, s.program, s.year, s.email, s.phone, s.status]),
      };

    case 'student-allocation':
      return {
        title: 'Room Allocation Report',
        headers: ['Student ID', 'Name', 'Residence', 'Room', 'Floor', 'Status'],
        rows: students
          .filter((s) => s.roomAssignment)
          .map((s) => {
            const room = rooms.find((r) => r.id === s.roomAssignment?.roomId);
            return [
              s.studentId,
              `${s.firstName} ${s.lastName}`,
              room ? getResidenceName(room.residenceId) : '—',
              room?.roomNumber ?? s.roomAssignment?.roomId ?? '—',
              room?.floor ?? '—',
              s.status,
            ];
          }),
      };

    case 'waiting-list':
      return {
        title: 'Waiting List Report',
        headers: ['Student ID', 'Name', 'Preferred Residence', 'Priority', 'Added', 'Status'],
        rows: waitingList.map((w) => [
          w.studentId,
          w.studentName,
          getResidenceName(w.preferredResidenceId),
          w.priority,
          w.addedAt,
          w.status,
        ]),
      };

    case 'payment-collection':
      return {
        title: 'Payment Collection Report',
        summary: periodNote,
        headers: ['Student', 'Invoice', 'Category', 'Amount', 'Due Date', 'Status'],
        rows: payments.map((p) => [p.studentName, p.invoiceNo, p.category, formatCurrency(p.amount), p.dueDate, p.status]),
      };

    case 'outstanding-invoices':
      return {
        title: 'Outstanding Invoices',
        summary: `Total outstanding: ${formatCurrency(payments.filter((p) => p.status !== 'paid').reduce((s, p) => s + p.amount, 0))}`,
        headers: ['Student', 'Invoice', 'Amount', 'Due Date', 'Status'],
        rows: payments
          .filter((p) => p.status === 'pending' || p.status === 'overdue')
          .map((p) => [p.studentName, p.invoiceNo, formatCurrency(p.amount), p.dueDate, p.status]),
      };

    case 'revenue-summary': {
      const categories = ['tuition', 'accommodation', 'medical', 'other'] as const;
      return {
        title: 'Revenue Summary',
        headers: ['Category', 'Paid', 'Pending', 'Overdue', 'Total'],
        rows: categories.map((cat) => {
          const catPayments = payments.filter((p) => p.category === cat);
          const paid = catPayments.filter((p) => p.status === 'paid').reduce((s, p) => s + p.amount, 0);
          const pending = catPayments.filter((p) => p.status === 'pending').reduce((s, p) => s + p.amount, 0);
          const overdue = catPayments.filter((p) => p.status === 'overdue').reduce((s, p) => s + p.amount, 0);
          return [cat, formatCurrency(paid), formatCurrency(pending), formatCurrency(overdue), formatCurrency(paid + pending + overdue)];
        }),
      };
    }

    case 'maintenance-requests':
      return {
        title: 'Maintenance Requests',
        summary: periodNote,
        headers: ['Student', 'Room', 'Category', 'Priority', 'Status', 'Submitted'],
        rows: maintenance.map((m) => [
          getStudentName(m.studentId),
          m.roomId,
          m.category,
          m.priority,
          m.status,
          new Date(m.submittedDate).toLocaleDateString(),
        ]),
      };

    case 'maintenance-backlog':
      return {
        title: 'Open Maintenance Backlog',
        headers: ['Student', 'Room', 'Category', 'Priority', 'Status', 'Assigned To'],
        rows: maintenance
          .filter((m) => m.status === 'pending' || m.status === 'in_progress')
          .map((m) => [getStudentName(m.studentId), m.roomId, m.category, m.priority, m.status, m.assignedTo ?? 'Unassigned']),
      };

    case 'attendance-summary': {
      const present = attendance.filter((a) => a.status === 'present' || a.status === 'excused').length;
      const rate = attendance.length ? Math.round((present / attendance.length) * 100) : 0;
      return {
        title: 'Attendance Summary',
        summary: `${periodNote} Attendance rate: ${rate}% across ${attendance.length} records.`,
        headers: ['Student', 'Date', 'Status', 'Marked By', 'Time', 'Notes'],
        rows: attendance.map((a) => [
          getStudentName(a.studentId),
          a.date,
          a.status,
          a.markedBy ?? '—',
          a.markedTime ?? '—',
          a.notes ?? '—',
        ]),
      };
    }

    case 'attendance-absentee':
      return {
        title: 'Absentee Report',
        headers: ['Student', 'Date', 'Status', 'Marked By', 'Notes'],
        rows: attendance
          .filter((a) => a.status === 'absent' || a.status === 'late')
          .map((a) => [getStudentName(a.studentId), a.date, a.status, a.markedBy ?? '—', a.notes ?? '—']),
      };

    case 'permission-requests':
      return {
        title: 'Permission & Leave Requests',
        headers: ['Student', 'Type', 'Start', 'End', 'Reason', 'Status', 'Approved By'],
        rows: permissions.map((p) => [
          getStudentName(p.studentId),
          p.type,
          p.startDate,
          p.endDate,
          p.reason,
          p.status,
          p.approvedBy ?? '—',
        ]),
      };

    case 'sickbay-visits':
      return {
        title: 'Sickbay Visit Register',
        headers: ['Student', 'Visit Date', 'Symptoms', 'Diagnosis', 'Treatment', 'Status', 'Treated By'],
        rows: sickbay.map((s) => [
          getStudentName(s.studentId),
          s.visitDate,
          s.symptoms,
          s.diagnosis ?? '—',
          s.treatment ?? '—',
          s.status,
          s.treatedBy ?? '—',
        ]),
      };

    case 'announcements-log':
      return {
        title: 'Announcements Log',
        headers: ['Title', 'Type', 'Audience', 'Posted By', 'Posted Date', 'Active'],
        rows: announcements.map((a) => [a.title, a.type, a.targetAudience, a.postedBy, a.postedDate, a.isActive ? 'Yes' : 'No']),
      };

    case 'policy-violations':
      return {
        title: 'Policy Violations',
        headers: ['Student', 'Type', 'Description', 'Date', 'Status'],
        rows: violations.map((v) => [getStudentName(v.studentId), v.type, v.description, v.date, v.status]),
      };

    case 'audit-activity': {
      const audits = loadAuditLogs()
        .filter((a) => inRange(a.timestamp, range))
        .slice(0, 50);
      return {
        title: 'Security Audit Activity',
        summary: `${periodNote} ${audits.length} audit events in selected period.`,
        headers: ['Timestamp', 'User', 'Module', 'Action', 'Details', 'Severity'],
        rows: audits.map((a) => [
          new Date(a.timestamp).toLocaleString(),
          a.userName,
          a.module,
          a.action,
          a.details,
          a.severity,
        ]),
      };
    }

    case 'comprehensive': {
      const occ = buildReportSection('occupancy-summary', range);
      const rev = buildReportSection('revenue-summary', range);
      const att = buildReportSection('attendance-summary', range);
      return {
        title: 'Comprehensive Operations Report',
        summary: `Executive summary for ${rangeLabel(range)}.`,
        headers: ['Metric', 'Value'],
        rows: [
          ['Report period', rangeLabel(range)],
          ['Total students', students.length],
          ['Total rooms', rooms.length],
          ['Occupied rooms', rooms.filter((r) => r.status === 'occupied').length],
          ['Open maintenance (period)', maintenance.filter((m) => m.status === 'pending').length],
          ['Outstanding payments (period)', payments.filter((p) => p.status !== 'paid').length],
          ['Sickbay visits (period)', sickbay.length],
          ['Permission requests (period)', permissions.length],
          ['Occupancy highlight', occ.summary ?? '—'],
          ['Revenue categories tracked', rev.rows.length],
          ['Attendance highlight', att.summary ?? '—'],
        ],
      };
    }

    default:
      return { title: 'Report', headers: ['Info'], rows: [['No data available']] };
  }
};

let cachedLogoDataUrl: string | null = null;

const resolveLogoUrl = () => {
  if (typeof window === 'undefined') return asomeLogo;
  if (asomeLogo.startsWith('http') || asomeLogo.startsWith('data:')) return asomeLogo;
  return `${window.location.origin}${asomeLogo}`;
};

/** Embed logo as base64 so PDF print window always renders it (no broken image links). */
export const preloadReportLogo = async (): Promise<string> => {
  if (cachedLogoDataUrl) return cachedLogoDataUrl;
  if (typeof window === 'undefined') return asomeLogo;

  const url = resolveLogoUrl();
  try {
    const response = await fetch(url);
    if (!response.ok) throw new Error('fetch failed');
    const blob = await response.blob();
    const dataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
    cachedLogoDataUrl = dataUrl;
    return dataUrl;
  } catch {
    cachedLogoDataUrl = url;
    return url;
  }
};

const sectionTableHtml = (section: ReportSection) => `
  <div class="report-section">
    <h2 class="section-title">${section.title}</h2>
    ${section.summary ? `<p class="section-summary">${section.summary}</p>` : ''}
    <table>
      <thead><tr>${section.headers.map((h) => `<th>${h}</th>`).join('')}</tr></thead>
      <tbody>
        ${section.rows.length
          ? section.rows.map((row) => `<tr>${row.map((cell) => `<td>${cell}</td>`).join('')}</tr>`).join('')
          : `<tr><td colspan="${section.headers.length}" class="empty">No records found for this period.</td></tr>`}
      </tbody>
    </table>
  </div>
`;

export const buildReportDocumentHtml = (
  reportIds: string[],
  user: User,
  logoSrc: string,
  range: ReportDateRange = defaultReportDateRange()
): string => {
  const generatedAt = new Date().toLocaleString();
  const fileDate = new Date().toISOString().slice(0, 10);
  const ownerName = `${user.firstName} ${user.lastName}`.trim();
  const ownerRole = user.role.replace(/_/g, ' ');
  const logo = logoSrc;
  const sections = reportIds.map((id) => buildReportSection(id, range));

  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <title>ARMS Reports ${fileDate}</title>
  <style>
    @page { size: A4; margin: 18mm 14mm; }
    * { box-sizing: border-box; }
    body {
      font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
      color: #0f172a;
      margin: 0;
      padding: 0;
      position: relative;
    }
    body::before {
      content: '';
      position: fixed;
      inset: 0;
      background: url('${logo}') center 45% / 320px no-repeat;
      opacity: 0.06;
      pointer-events: none;
      z-index: 0;
    }
    .page {
      position: relative;
      z-index: 1;
      page-break-after: always;
      min-height: 260mm;
      display: flex;
      flex-direction: column;
    }
    .page:last-child { page-break-after: auto; }
    .report-header {
      border-bottom: 3px solid #0f3f7a;
      padding-bottom: 14px;
      margin-bottom: 20px;
    }
    .org-line {
      text-align: center;
      font-size: 11px;
      letter-spacing: 2px;
      text-transform: uppercase;
      color: #475569;
      font-weight: 700;
      margin-bottom: 8px;
    }
    .header-main {
      display: grid;
      grid-template-columns: 1fr auto 1fr;
      align-items: center;
      gap: 12px;
    }
    .header-side { font-size: 11px; color: #475569; }
    .header-side.right { text-align: right; }
    .logo-wrap { text-align: center; }
    .logo-wrap img {
      width: 88px;
      height: 88px;
      object-fit: contain;
      border-radius: 50%;
      border: 3px solid #0f3f7a;
      padding: 6px;
      background: #fff;
    }
    .report-title {
      text-align: center;
      margin: 14px 0 4px;
      font-size: 22px;
      font-weight: 800;
      color: #0f3f7a;
    }
    .report-subtitle {
      text-align: center;
      font-size: 12px;
      color: #64748b;
      margin: 0;
    }
    .content {
      flex: 1;
      padding: 8px 0 24px;
    }
    .section-title {
      font-size: 15px;
      color: #0f3f7a;
      margin: 0 0 8px;
      border-left: 4px solid #2f6bd8;
      padding-left: 10px;
    }
    .section-summary {
      font-size: 12px;
      color: #475569;
      margin: 0 0 12px;
      font-style: italic;
    }
    .report-section { margin-bottom: 22px; }
    table {
      width: 100%;
      border-collapse: collapse;
      font-size: 11px;
      background: rgba(255,255,255,0.92);
    }
    th, td {
      border: 1px solid #cbd5e1;
      padding: 7px 8px;
      text-align: left;
      vertical-align: top;
    }
    th {
      background: linear-gradient(180deg, #e8eef6 0%, #dbe7f5 100%);
      color: #0f3f7a;
      font-weight: 700;
    }
    tr:nth-child(even) td { background: #f8fafc; }
    .empty { text-align: center; color: #64748b; font-style: italic; }
    .report-footer {
      border-top: 2px solid #0f3f7a;
      padding-top: 16px;
      margin-top: auto;
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 24px;
      align-items: end;
    }
    .signature-block .label {
      font-size: 10px;
      text-transform: uppercase;
      letter-spacing: 1px;
      color: #64748b;
      font-weight: 700;
    }
    .signature-block .name {
      font-size: 14px;
      font-weight: 800;
      color: #0f172a;
      margin: 6px 0 2px;
    }
    .signature-block .role {
      font-size: 11px;
      color: #475569;
      margin-bottom: 18px;
    }
    .signature-line {
      border-top: 1px solid #334155;
      width: 220px;
      padding-top: 6px;
      font-size: 10px;
      color: #64748b;
    }
    .stamp-block { text-align: center; }
    .stamp {
      width: 110px;
      height: 110px;
      border: 3px double #0f3f7a;
      border-radius: 50%;
      margin: 0 auto 8px;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      position: relative;
      background: rgba(255,255,255,0.95);
    }
    .stamp img {
      width: 48px;
      height: 48px;
      object-fit: contain;
      opacity: 0.9;
    }
    .stamp-text {
      font-size: 8px;
      font-weight: 800;
      letter-spacing: 1px;
      color: #0f3f7a;
      text-transform: uppercase;
      margin-top: 4px;
    }
    .footer-note {
      grid-column: 1 / -1;
      text-align: center;
      font-size: 10px;
      color: #64748b;
      margin-top: 8px;
    }
    .print-toolbar {
      position: fixed;
      bottom: 0;
      left: 0;
      right: 0;
      background: #0f3f7a;
      color: #fff;
      padding: 14px 20px;
      text-align: center;
      z-index: 9999;
      box-shadow: 0 -4px 20px rgba(0,0,0,0.15);
    }
    .print-toolbar button {
      background: #fff;
      color: #0f3f7a;
      border: none;
      border-radius: 8px;
      padding: 10px 24px;
      font-size: 14px;
      font-weight: 700;
      cursor: pointer;
      margin: 0 8px;
    }
    .print-toolbar span { font-size: 13px; opacity: 0.9; }
    @media print {
      body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
      .print-toolbar { display: none !important; }
    }
  </style>
</head>
<body>
  <div class="print-toolbar">
    <span>ARMS report ready — </span>
    <button type="button" onclick="window.print()">Save as PDF / Print</button>
  </div>
  ${sections
    .map(
      (section) => `
    <div class="page">
      <header class="report-header">
        <div class="org-line">ASOME Residence Management System · ARMS</div>
        <div class="header-main">
          <div class="header-side">
            <strong>Report ID:</strong> ${reportIds.join(', ')}<br/>
            <strong>Generated by:</strong> ${ownerName}
          </div>
          <div class="logo-wrap">
            <img src="${logo}" alt="ASOME Logo" />
          </div>
          <div class="header-side right">
            <strong>Date retrieved:</strong><br/>
            ${generatedAt}<br/><br/>
            <strong>Data period:</strong><br/>
            ${range.from} → ${range.to}
          </div>
        </div>
        <h1 class="report-title">${section.title}</h1>
        <p class="report-subtitle">Official report · ASOME Health Institute · Confidential</p>
      </header>

      <main class="content">
        ${sectionTableHtml(section)}
      </main>

      <footer class="report-footer">
        <div class="signature-block">
          <div class="label">Report owner / Prepared by</div>
          <div class="name">${ownerName}</div>
          <div class="role">${ownerRole}</div>
          <div class="signature-line">Authorized signature</div>
        </div>
        <div class="stamp-block">
          <div class="stamp">
            <img src="${logo}" alt="Stamp" />
            <div class="stamp-text">Official Stamp</div>
          </div>
          <div style="font-size:10px;color:#64748b;">ASOME Health Institute</div>
        </div>
        <div class="footer-note">
          This document was generated electronically by ARMS. Watermark and stamp use the official ASOME system logo.
        </div>
      </footer>
    </div>`
    )
    .join('')}
  <script>
    function printWhenReady() {
      var images = document.querySelectorAll('img');
      var pending = images.length;
      function triggerPrint() {
        window.focus();
        setTimeout(function() { window.print(); }, 400);
      }
      if (!pending) { triggerPrint(); return; }
      var check = function() {
        pending--;
        if (pending <= 0) triggerPrint();
      };
      images.forEach(function(img) {
        if (img.complete) check();
        else { img.onload = check; img.onerror = check; }
      });
    }
    window.onload = printWhenReady;
  </script>
</body>
</html>`;
};

const LOADING_HTML = `<!DOCTYPE html><html><head><title>Preparing report...</title>
<style>body{font-family:Segoe UI,sans-serif;display:flex;align-items:center;justify-content:center;height:100vh;margin:0;background:#f0f6ff;color:#0f3f7a;}
.box{text-align:center;padding:32px;border-radius:16px;background:#fff;box-shadow:0 8px 32px rgba(15,63,122,0.12);}
h2{margin:0 0 8px;}p{margin:0;color:#64748b;}</style></head>
<body><div class="box"><h2>Preparing ARMS report</h2><p>Loading logo and data for PDF...</p></div></body></html>`;

const writeToPopup = (popup: Window, html: string): boolean => {
  try {
    popup.document.open();
    popup.document.write(html);
    popup.document.close();
    popup.focus();
    return true;
  } catch {
    return false;
  }
};

const openViaIframe = (html: string): boolean => {
  const iframe = document.createElement('iframe');
  iframe.setAttribute('title', 'ARMS Report PDF');
  iframe.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0;';
  document.body.appendChild(iframe);

  const frameWindow = iframe.contentWindow;
  const doc = frameWindow?.document;
  if (!doc || !frameWindow) {
    if (iframe.parentNode) document.body.removeChild(iframe);
    return false;
  }

  doc.open();
  doc.write(html);
  doc.close();

  setTimeout(() => {
    frameWindow.focus();
    frameWindow.print();
    setTimeout(() => {
      if (iframe.parentNode) document.body.removeChild(iframe);
    }, 2000);
  }, 800);

  return true;
};

export const downloadReportsPdf = async (
  reportIds: string[],
  user: User,
  range: ReportDateRange = defaultReportDateRange()
): Promise<'popup' | 'iframe' | false> => {
  if (!reportIds.length) return false;

  // Open window synchronously on user click — avoids pop-up blockers after async work.
  const popup = window.open('', '_blank', 'width=1100,height=900');
  if (popup) {
    writeToPopup(popup, LOADING_HTML);
  }

  const logoSrc = await preloadReportLogo();
  const html = buildReportDocumentHtml(reportIds, user, logoSrc, range);

  if (popup && !popup.closed) {
    if (writeToPopup(popup, html)) return 'popup';
    popup.close();
  }

  return openViaIframe(html) ? 'iframe' : false;
};

export const downloadReportsCsv = (reportIds: string[], user: User, range: ReportDateRange = defaultReportDateRange()) => {
  if (!reportIds.length) return;
  const fileDate = new Date().toISOString().slice(0, 10);
  const lines = [
    `ASOME Residence Management System (ARMS)`,
    `Generated by,${user.firstName} ${user.lastName}`,
    `Date,${new Date().toLocaleString()}`,
    `Period,${range.from} to ${range.to}`,
    '',
  ];
  reportIds.forEach((id) => {
    const section = buildReportSection(id, range);
    lines.push(section.title);
    if (section.summary) lines.push(section.summary);
    lines.push(section.headers.join(','));
    section.rows.forEach((row) => lines.push(row.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',')));
    lines.push('');
  });
  const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8' });
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `ARMS_Reports_${fileDate}.csv`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
};
