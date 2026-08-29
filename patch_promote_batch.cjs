const fs = require('fs');
let code = fs.readFileSync('server/routes.ts', 'utf8');

// Also patch promote-batch just to ensure we don't miss that
const replacement = `apiRouter.post('/trainees/promote-batch', async (req: Request, res: Response) => {
  const { promotions, autoCreateGroups = true, newAcademicYear, updateSettingsYear = true } = req.body;
  if (!Array.isArray(promotions) || promotions.length === 0) {
    return res.status(400).json({ error: 'يرجى تحديد طلاب للتصعيد والترقية' });
  }

  const dbData = db.getData();
  let promotedCount = 0;
  let graduatedCount = 0;
  let createdGroupsCount = 0;
  
  // We will run this via Firestore batch
  const batch = adminDb.batch();

  const ensureCourseExists = (name: string, code: string, branchId: string) => {
    let crs = dbData.courses.find(c => c.code === code || c.name === name);
    if (!crs) {
      crs = {
        id: 'crs-' + Date.now() + '-' + Math.random().toString(36).substring(2, 6),
        name: name || code,
        code: code,
        branchId: branchId || dbData.branches?.[0]?.id || 'branch-1',
        category: 'المدارس',
        hoursCount: 20,
        lecturesCount: 10,
        feeAmount: (branchId || dbData.branches?.[0]?.id || 'branch-1') === 'branch-2' ? 250 : 200,
        status: 'active'
      };
      dbData.courses.push(crs);
    }
    return crs;
  };

  for (const item of promotions) {
    const trainee = dbData.trainees.find(t => t.id === item.traineeId);
    if (!trainee) continue;

    if (item.action === 'graduate') {
      const notes = (trainee.notes ? trainee.notes + ' | ' : '') + \`تخرج وأتم مرحلة الثالث الإعدادي بنهاية العام \${dbData.settings?.academicYear || ''}\`;
      batch.update(adminDb.collection('trainees').doc(trainee.id), { status: 'completed', notes });
      graduatedCount++;
      continue;
    }

    if (item.action === 'promote') {
      let targetCourseId = item.targetCourseId;
      
      if (!targetCourseId && item.nextCourseCode) {
        const crs = ensureCourseExists(item.nextGradeName || item.nextCourseCode, item.nextCourseCode, trainee.branchId);
        targetCourseId = crs.id;
      }

      if (!targetCourseId) continue;

      const currentGroup = trainee.groupId ? dbData.groups.find(g => g.id === trainee.groupId) : null;
      let targetGroupId = item.targetGroupId;

      if (!targetGroupId && autoCreateGroups && currentGroup && item.nextCourseCode) {
        const expectedGroupName = item.suggestedGroupName || currentGroup.name.replace(/ICT4|ICT5|ICT6|ICT-P1|ICT-P2|ICT-P3/i, item.nextCourseCode);
        let matchingGroup = dbData.groups.find(g => g.courseId === targetCourseId && g.branchId === trainee.branchId && g.name === expectedGroupName);
        
        if (!matchingGroup) {
          matchingGroup = {
            id: 'grp-' + Date.now() + '-' + Math.random().toString(36).substring(2, 6),
            name: expectedGroupName,
            branchId: trainee.branchId,
            courseId: targetCourseId,
            trainerId: currentGroup.trainerId,
            days: currentGroup.days || ['الجمعة'],
            timeSlot: currentGroup.timeSlot || '04:00 م - 06:00 م',
            roomName: currentGroup.roomName,
            maxStudents: currentGroup.maxStudents || 12,
            maxCapacity: currentGroup.maxCapacity || 12,
            status: 'active'
          };
          dbData.groups.push(matchingGroup);
          createdGroupsCount++;
        }
        targetGroupId = matchingGroup.id;
      }

      batch.update(adminDb.collection('trainees').doc(trainee.id), {
        courseId: targetCourseId,
        groupId: targetGroupId || trainee.groupId,
        status: 'active'
      });
      promotedCount++;
    }
  }

  try {
    await batch.commit();
    TraineeRepo.invalidateCache();
    db.saveImmediate(); // save courses/groups to local json
  } catch(e) {
    console.error('Promotion error', e);
    return res.status(500).json({error: 'Failed to promote'});
  }

  if (updateSettingsYear && newAcademicYear) {
    if (!dbData.settings) dbData.settings = {};
    dbData.settings.academicYear = newAcademicYear;
    db.saveImmediate();
  }

  db.logAudit({
    userId: 'admin',
    userName: 'مدير النظام',
    action: 'تصعيد وترقية المتدربين',
    entity: 'المتدربين',
    details: \`تمت ترقية وتصعيد \${promotedCount} طالب وتخريج \${graduatedCount} طالب للعام الدراسي \${newAcademicYear || ''} وإنشاء \${createdGroupsCount} مجموعات جديدة\`
  });

  res.json({
    success: true,
    promotedCount,
    graduatedCount,
    createdGroupsCount,
    newAcademicYear: dbData.settings?.academicYear
  });
});`;

code = code.replace(/apiRouter\.post\('\/trainees\/promote-batch', \(req: Request, res: Response\) => \{[\s\S]*?res\.json\(\{\n\s*success: true,\n\s*promotedCount,\n\s*graduatedCount,\n\s*createdGroupsCount,\n\s*newAcademicYear: dbData\.settings\?\.academicYear\n\s*\}\);\n\}\);/, replacement);
fs.writeFileSync('server/routes.ts', code);
