const fs = require('fs');
const path = require('path');

const pages = [
  { file: 'Attendance.tsx', title: 'Attendance', subtitle: 'Mark and review student presence by floor and date.' },
  { file: 'Announcements.tsx', title: 'Announcements', subtitle: 'Publish residence notices and policy updates.' },
  { file: 'BillingManagement.tsx', title: 'Billing & Payments', subtitle: 'Fees, invoices, payments, and student balances.' },
  { file: 'Maintenance.tsx', title: 'Maintenance', subtitle: 'Submit and manage repair requests and work orders.' },
  { file: 'Permissions.tsx', title: 'Permissions & Leave', subtitle: 'Submit and approve leave, movement, and overnight requests.' },
  { file: 'Settings.tsx', title: 'System Settings', subtitle: 'Configure RBAC, policies, and residence parameters.' },
  { file: 'StudentManagement.tsx', title: 'Student Management', subtitle: 'Directory, records, and residence linkage.' },
  { file: 'Sickbay.tsx', title: 'Sickbay', subtitle: 'Medical visits, treatments, and referrals.' },
];

const pagesDir = path.join(__dirname, '..', 'src', 'pages');

pages.forEach(({ file, title, subtitle }) => {
  const fp = path.join(pagesDir, file);
  if (!fs.existsSync(fp)) return;
  let src = fs.readFileSync(fp, 'utf8');
  if (!src.includes('MedicalHero')) return;

  src = src.replace(/import MedicalHero from ['"]\.\.\/components\/Common\/MedicalHero['"];\n/g, '');
  src = src.replace(/import \{ asomeCampusImage \} from ['"]\.\.\/data\/asomeAssets['"];\n/g, '');
  if (!src.includes('ModuleShell')) {
    src = src.replace(
      /(import React[^\n]*\n)/,
      `$1import ModuleShell from '../components/Common/ModuleShell';\n`
    );
  }

  src = src.replace(/<MedicalHero[\s\S]*?\/>\s*/m, '');
  src = src.replace(
    /<Box sx=\{\{ display: 'flex', justifyContent: 'space-between'[\s\S]*?<\/Box>\s*\n\s*(?=<Grid|<Tabs|<Card|<Table|<Alert)/m,
    ''
  );

  const shellOpen = `<ModuleShell title="${title}" subtitle="${subtitle}" breadcrumbs={[{ label: 'Dashboard', path: '/dashboard' }, { label: '${title}' }]}>\n`;
  src = src.replace(/<RequirePermission([^>]*)>\s*\n\s*<Box>/m, `<RequirePermission$1>\n${shellOpen}`);
  src = src.replace(/<RequirePermission([^>]*)>\s*\n\s*<ModuleShell/m, `<RequirePermission$1>\n<ModuleShell`);
  if (!src.includes('<ModuleShell')) {
    src = src.replace(/return \(\s*\n\s*<Box>/m, `return (\n    ${shellOpen}`);
  }
  src = src.replace(/<\/Box>\s*\n\s*<\/RequirePermission>/m, `</ModuleShell>\n    </RequirePermission>`);
  src = src.replace(/<\/Box>\s*\n\s*\);\s*\n\};\s*\n\nexport default/m, `</ModuleShell>\n  );\n};\n\nexport default`);

  fs.writeFileSync(fp, src);
  console.log('Updated', file);
});
