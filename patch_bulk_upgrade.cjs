const fs = require('fs');
let code = fs.readFileSync('server/routes.ts', 'utf8');

const replacement = `apiRouter.post('/trainees/bulk-upgrade', async (req: Request, res: Response) => {
  try {
    const { ids, status } = req.body;
    if (!Array.isArray(ids) || ids.length === 0) {
      return res.status(400).json({ error: 'لا توجد معرفات للترقية' });
    }

    const batch = adminDb.batch();
    for (const id of ids) {
      batch.update(adminDb.collection('trainees').doc(id), { status: status || 'active' });
    }
    await batch.commit();
    TraineeRepo.invalidateCache();
    
    db.logAudit({
      userId: 'admin',
      userName: 'مدير النظام',
      action: 'ترقية وتفعيل المتدربين',
      entity: 'المتدربين',
      details: \`تم تفعيل/ترقية \${ids.length} متدربين دفعة واحدة\`
    });
      
    res.json({ success: true, count: ids.length });
  } catch(e: any) { res.status(500).json({ error: e.message }); }
});`;

code = code.replace(/apiRouter\.post\('\/trainees\/bulk-upgrade'[\s\S]*?res\.json\(\{ success: true, count \}\);\n\}\);/, replacement);
fs.writeFileSync('server/routes.ts', code);
