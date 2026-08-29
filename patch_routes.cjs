const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, 'server', 'migrationRoutes.ts');
let content = fs.readFileSync(filePath, 'utf8');

const exportDeltaCode = `
// 1.5 Export Delta Sync Package ZIP
migrationRouter.get('/export-delta', async (req: Request, res: Response) => {
  try {
    const { zipBuffer, filename } = await MigrationService.buildDeltaSyncZipPackage();
    
    // Log in audit log
    try {
      await AuditLogRepo.create(\`audit-\${Date.now()}\`, {
        id: \`audit-\${Date.now()}\`,
        action: 'DELTA_SYNC_PACKAGE_EXPORT',
        details: \`تم تصدير حزمة المزامنة (Delta Sync) للمنصة الجديدة: \${filename}\`,
        userName: (req as any).user?.name || 'المدير العام',
        timestamp: new Date().toISOString()
      });
    } catch {}

    res.setHeader('Content-Type', 'application/zip');
    res.setHeader('Content-Disposition', \`attachment; filename="\${filename}"\`);
    res.send(zipBuffer);
  } catch (err: any) {
    if (err.message === 'NO_CHANGES_DETECTED') {
      res.status(400).json({ success: false, error: 'NO_CHANGES_DETECTED', message: 'لم يتم رصد أي تغييرات جديدة منذ آخر عملية تصدير (Delta Sync).' });
    } else {
      console.error('[MigrationRouter] Failed to export delta package:', err);
      res.status(500).json({ success: false, error: 'تعذر إنشاء وتصدير حزمة المزامنة: ' + err.message });
    }
  }
});
`;

const insertIndex = content.indexOf('// 2. Get Migration Manifest');
if (insertIndex > -1) {
  content = content.slice(0, insertIndex) + exportDeltaCode + '\n' + content.slice(insertIndex);
  fs.writeFileSync(filePath, content, 'utf8');
  console.log('Successfully patched migrationRoutes.ts');
} else {
  console.error('Could not find insertion point.');
}
