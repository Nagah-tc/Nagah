const fs = require('fs');
const path = require('path');

const routesPath = path.join(__dirname, 'server', 'routes.ts');
let code = fs.readFileSync(routesPath, 'utf8');

// 1. Refactor Export / Backup routes
code = code.replace(
  `apiRouter.get('/backup', (req: Request, res: Response) => {
  try {
    const data = db.getData();
    res.setHeader('Content-Type', 'application/json');
    res.json(data);
  } catch (err: any) {
    res.status(500).json({ error: 'تعذر جلب النسخة الاحتياطية: ' + err.message });
  }
});

apiRouter.get('/system/export-backup', (req: Request, res: Response) => {
  try {
    const data = db.getData();
    const jsonStr = JSON.stringify(data, null, 2);
    const filename = \`nagah_database_backup_\${new Date().toISOString().slice(0, 10)}.json\`;
    
    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Content-Disposition', \`attachment; filename="\${filename}"\`);
    res.send(jsonStr);
  } catch (err: any) {
    res.status(500).json({ error: 'تعذر تصدير النسخة الاحتياطية: ' + err.message });
  }
});

apiRouter.post('/system/export-backup', (req: Request, res: Response) => {
  try {
    const data = db.getData();
    const jsonStr = JSON.stringify(data, null, 2);
    const filename = \`nagah_database_backup_\${new Date().toISOString().slice(0, 10)}.json\`;
    
    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Content-Disposition', \`attachment; filename="\${filename}"\`);
    res.send(jsonStr);
  } catch (err: any) {
    res.status(500).json({ error: 'تعذر تصدير النسخة الاحتياطية: ' + err.message });
  }
});`,
  `apiRouter.get('/backup', async (req: Request, res: Response) => {
  try {
    const data = await exportAllFirestoreData();
    res.setHeader('Content-Type', 'application/json');
    res.json(data);
  } catch (err: any) {
    res.status(500).json({ error: 'تعذر جلب النسخة الاحتياطية: ' + err.message });
  }
});

apiRouter.get('/system/export-backup', async (req: Request, res: Response) => {
  try {
    const data = await exportAllFirestoreData();
    const jsonStr = JSON.stringify(data, null, 2);
    const filename = \`nagah_database_backup_\${new Date().toISOString().slice(0, 10)}.json\`;
    
    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Content-Disposition', \`attachment; filename="\${filename}"\`);
    res.send(jsonStr);
  } catch (err: any) {
    res.status(500).json({ error: 'تعذر تصدير النسخة الاحتياطية: ' + err.message });
  }
});

apiRouter.post('/system/export-backup', async (req: Request, res: Response) => {
  try {
    const data = await exportAllFirestoreData();
    const jsonStr = JSON.stringify(data, null, 2);
    const filename = \`nagah_database_backup_\${new Date().toISOString().slice(0, 10)}.json\`;
    
    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Content-Disposition', \`attachment; filename="\${filename}"\`);
    res.send(jsonStr);
  } catch (err: any) {
    res.status(500).json({ error: 'تعذر تصدير النسخة الاحتياطية: ' + err.message });
  }
});`
);

// 2. Refactor Restore & System Import Backup
code = code.replace(
  `apiRouter.post('/restore', (req: Request, res: Response) => {
  try {
    let rawData = req.body;
    if (typeof rawData === 'string') {
      try {
        rawData = JSON.parse(rawData);
      } catch (parseErr) {
        throw new Error('ملف الـ JSON تالف أو غير صالح للقراءة.');
      }
    }
    const mapped = mapAndValidateBackupData(rawData);
    db.restore(mapped);
    db.logAudit({
      userId: (req as any).user?.id || 'admin',
      userName: (req as any).user?.fullName || 'مدير النظام',
      action: 'استعادة نسخة احتياطية',
      entity: 'قاعدة البيانات',
      details: \`تمت استعادة النسخة الاحتياطية بنجاح عبر /restore. إجمالي الطلاب: \${mapped.trainees?.length || 0}\`
    });
    res.json({
      success: true,
      message: 'تمت استعادة قاعدة البيانات بنجاح تام!',
      stats: {
        traineesCount: mapped.trainees?.length || 0,
        coursesCount: mapped.courses?.length || 0,
        paymentsCount: mapped.payments?.length || 0,
        trainersCount: mapped.trainers?.length || 0
      }
    });
  } catch (err: any) {
    res.status(400).json({ success: false, error: 'تعذر استعادة النسخة: ' + err.message });
  }
});

apiRouter.post('/system/import-backup', (req: Request, res: Response) => {
  try {
    let rawData = req.body;
    if (typeof rawData === 'string') {
      try {
        rawData = JSON.parse(rawData);
      } catch (parseErr) {
        throw new Error('ملف الـ JSON تالف أو غير صالح للقراءة.');
      }
    }
    const mapped = mapAndValidateBackupData(rawData);
    db.restore(mapped);
    db.logAudit({
      userId: (req as any).user?.id || 'admin',
      userName: (req as any).user?.fullName || 'مدير النظام',
      action: 'استعادة نسخة احتياطية',
      entity: 'قاعدة البيانات',
      details: \`تمت استعادة النسخة الاحتياطية بنجاح. إجمالي الطلاب: \${mapped.trainees?.length || 0}\`
    });
    res.json({
      success: true,
      message: 'تمت استعادة قاعدة البيانات بنجاح تام!',
      stats: {
        traineesCount: mapped.trainees?.length || 0,
        coursesCount: mapped.courses?.length || 0,
        paymentsCount: mapped.payments?.length || 0,
        trainersCount: mapped.trainers?.length || 0
      }
    });
  } catch (err: any) {
    res.status(400).json({ success: false, error: 'تعذر استعادة النسخة: ' + err.message });
  }
});`,
  `apiRouter.post('/restore', async (req: Request, res: Response) => {
  try {
    let rawData = req.body;
    if (typeof rawData === 'string') {
      try {
        rawData = JSON.parse(rawData);
      } catch (parseErr) {
        throw new Error('ملف الـ JSON تالف أو غير صالح للقراءة.');
      }
    }
    const mapped = mapAndValidateBackupData(rawData);
    await executeDatabaseImport(mapped, 'MERGE');

    db.logAudit({
      userId: (req as any).user?.id || 'admin',
      userName: (req as any).user?.fullName || 'مدير النظام',
      action: 'استعادة نسخة احتياطية',
      entity: 'قاعدة البيانات',
      details: \`تمت استعادة النسخة الاحتياطية بنجاح إلى Firestore عبر /restore. إجمالي الطلاب: \${mapped.trainees?.length || 0}\`
    });
    res.json({
      success: true,
      message: 'تمت استعادة قاعدة البيانات بنجاح تام في Firestore!',
      stats: {
        traineesCount: mapped.trainees?.length || 0,
        coursesCount: mapped.courses?.length || 0,
        paymentsCount: mapped.payments?.length || 0,
        trainersCount: mapped.trainers?.length || 0
      }
    });
  } catch (err: any) {
    res.status(400).json({ success: false, error: 'تعذر استعادة النسخة: ' + err.message });
  }
});

apiRouter.post('/system/import-backup', async (req: Request, res: Response) => {
  try {
    let rawData = req.body;
    if (typeof rawData === 'string') {
      try {
        rawData = JSON.parse(rawData);
      } catch (parseErr) {
        throw new Error('ملف الـ JSON تالف أو غير صالح للقراءة.');
      }
    }
    const mapped = mapAndValidateBackupData(rawData);
    await executeDatabaseImport(mapped, 'MERGE');

    db.logAudit({
      userId: (req as any).user?.id || 'admin',
      userName: (req as any).user?.fullName || 'مدير النظام',
      action: 'استعادة نسخة احتياطية',
      entity: 'قاعدة البيانات',
      details: \`تمت استعادة النسخة الاحتياطية بنجاح في Firestore. إجمالي الطلاب: \${mapped.trainees?.length || 0}\`
    });
    res.json({
      success: true,
      message: 'تمت استعادة قاعدة البيانات بنجاح تام في Firestore!',
      stats: {
        traineesCount: mapped.trainees?.length || 0,
        coursesCount: mapped.courses?.length || 0,
        paymentsCount: mapped.payments?.length || 0,
        trainersCount: mapped.trainers?.length || 0
      }
    });
  } catch (err: any) {
    res.status(400).json({ success: false, error: 'تعذر استعادة النسخة: ' + err.message });
  }
});`
);

// 3. Refactor Settings routes
code = code.replace(
  `apiRouter.get('/settings', (req: Request, res: Response) => {
  try {
    const dbData = db.getData();
    res.json(dbData.settings || {});
  } catch (err: any) {
    res.status(500).json({ error: 'تعذر تحميل الإعدادات: ' + err.message });
  }
});

apiRouter.put('/settings', (req: Request, res: Response) => {
  try {
    const dbData = db.getData();
    const newSettings = req.body;
    
    dbData.settings = {
      ...(dbData.settings || {}),
      ...newSettings
    };
    
    db.saveImmediate();
    res.json({ success: true, settings: dbData.settings });
  } catch (err: any) {
    res.status(500).json({ error: 'تعذر حفظ الإعدادات: ' + err.message });
  }
});`,
  `apiRouter.get('/settings', async (req: Request, res: Response) => {
  try {
    const settings = await SettingRepo.getGeneralSettings();
    res.json(settings || {});
  } catch (err: any) {
    res.status(500).json({ error: 'تعذر تحميل الإعدادات: ' + err.message });
  }
});

apiRouter.put('/settings', async (req: Request, res: Response) => {
  try {
    const newSettings = req.body;
    const updated = await SettingRepo.saveGeneralSettings(newSettings);
    res.json({ success: true, settings: updated });
  } catch (err: any) {
    res.status(500).json({ error: 'تعذر حفظ الإعدادات: ' + err.message });
  }
});`
);

fs.writeFileSync(routesPath, code, 'utf8');
console.log('Successfully patched settings and restore routes for Phase 2B');
