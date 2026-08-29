const fs = require('fs');
let code = fs.readFileSync('server/routes.ts', 'utf8');

const replacement = `apiRouter.post("/trainees/bulk-assign-group", async (req: Request, res: Response) => {
  try {
    const { traineeIds, groupId } = req.body;
    if (!Array.isArray(traineeIds) || !groupId) return res.status(400).json({ error: "Invalid data" });
    const group = await GroupRepo.getById(groupId);
    if (!group) return res.status(404).json({ error: "Group not found" });
    
    let count = 0;
    const batch = adminDb.batch();
    for (const id of traineeIds) {
      batch.update(adminDb.collection('trainees').doc(id), { 
        groupId: groupId,
        courseId: group.courseId
      });
      count++;
    }
    await batch.commit();
    TraineeRepo.invalidateCache();
    res.json({ success: true, count });
  } catch(e: any) { res.status(500).json({ error: e.message }); }
});`;

code = code.replace(/apiRouter\.post\("\/trainees\/bulk-assign-group"[\s\S]*?res\.json\(\{ success: true, count \}\);\n\}\);/, replacement);

fs.writeFileSync('server/routes.ts', code);
