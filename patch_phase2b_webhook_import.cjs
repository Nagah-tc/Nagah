const fs = require('fs');
const path = require('path');

const routesPath = path.join(__dirname, 'server', 'routes.ts');
let code = fs.readFileSync(routesPath, 'utf8');

// Replace Google Sheets Webhook handler
const oldWebhookSnippet = `apiRouter.post('/public/google-sheets-webhook', (req, res) => {`;
const newWebhookSnippet = `apiRouter.post('/public/google-sheets-webhook', async (req, res) => {
  try {
    console.log('[GoogleSheetsWebhook] Incoming payload:', JSON.stringify(req.body, null, 2));
    const raw = req.body || {};
    
    const fullName = raw.fullName || raw.name || raw['اسم الطالب'] || raw['الاسم'] || raw['اسم المتدرب'] || '';
    const phone = raw.phone || raw.mobile || raw['رقم الهاتف'] || raw['الهاتف'] || raw['الموبايل'] || raw['رقم الموبايل'] || '';
    const parentPhone = raw.parentPhone || raw['هاتف ولي الأمر'] || raw['ولي الأمر'] || phone;
    const parentName = raw.parentName || raw['اسم ولي الأمر'] || '';
    const gradeInput = raw.grade || raw['الصف الدراسي'] || raw['الصف'] || 'الصف الرابع الابتدائي';
    const trackInput = raw.track || raw['الشعبة'] || raw['المسار'] || 'عربي';
    const branchInput = raw.branch || raw['الفرع'] || '';

    if (!fullName || !phone) {
      return res.status(400).json({ success: false, error: 'الاسم ورقم الهاتف حقول أساسية مطلوبة' });
    }

    const cleanFullName = String(fullName).trim();
    const cleanPhone = String(phone).trim();

    const allTrainees = await TraineeRepo.getAll();
    const existingStudent = allTrainees.find(t => 
      t.fullName.trim() === cleanFullName || 
      (cleanPhone && t.phone && t.phone.trim() === cleanPhone)
    );

    if (existingStudent) {
      console.log(\`[GoogleSheetsWebhook] Trainee already exists: \${cleanFullName}. Skipping duplicate insertion.\`);
      return res.json({ 
        success: true, 
        message: 'الطالب مسجل بالفعل مسبقاً في النظام', 
        traineeCode: existingStudent.code, 
        traineeName: existingStudent.fullName 
      });
    }

    const allBranches = await BranchRepo.getAll();
    let targetBranch = allBranches.find(b => b.id === branchInput || b.name.includes(branchInput));
    if (!targetBranch && allBranches.length > 0) {
      targetBranch = allBranches[0];
    }
    const branchId = targetBranch ? targetBranch.id : 'branch-1';

    const actualGrade = gradeInput;
    const trackSuffix = trackInput.includes('لغات') || trackInput.toLowerCase().includes('lang') ? ' لغات' : '';
    const courseName = \`\${actualGrade}\${trackSuffix}\`;

    let courseCode = 'ICT4';
    if (actualGrade.includes('الخامس')) courseCode = 'ICT5';
    else if (actualGrade.includes('السادس')) courseCode = 'ICT6';
    else if (actualGrade.includes('الإعدادي')) courseCode = 'ICT-p1';
    else if (actualGrade.includes('الثانوي')) courseCode = 'ICT-SEC';

    if (trackSuffix) courseCode += '-L';

    const allCourses = await CourseRepo.getAll();
    let targetCourse = allCourses.find(c => c.name === courseName);
    if (!targetCourse) {
      targetCourse = {
        id: 'crs-' + Date.now() + '-' + Math.random().toString(36).substr(2, 4),
        name: courseName,
        code: courseCode,
        branchId: branchId,
        category: 'المدارس',
        hoursCount: 20,
        lecturesCount: 10,
        feeAmount: 500,
        status: 'active'
      };
      await CourseRepo.create(targetCourse.id, targetCourse);
    }

    const maxCapacity = 12;
    const allGroups = await GroupRepo.getAll();
    let targetGroup = undefined;
    const existingGroups = allGroups.filter(g => g.courseId === targetCourse.id && g.branchId === branchId);
    for (const group of existingGroups) {
      const currentEnrolled = allTrainees.filter(t => t.groupId === group.id).length;
      if (currentEnrolled < maxCapacity) {
        targetGroup = group;
        break;
      }
    }

    if (!targetGroup) {
      const groupNumber = existingGroups.length + 1;
      targetGroup = {
        id: 'grp-' + Date.now() + '-' + Math.random().toString(36).substring(2, 6),
        name: \`\${courseCode} - \${groupNumber}\`,
        branchId: branchId,
        courseId: targetCourse.id,
        maxStudents: maxCapacity,
        maxCapacity: maxCapacity,
        status: 'active' as const,
        days: ['الجمعة'],
        timeSlot: '04:00 م - 06:00 م',
      };
      await GroupRepo.create(targetGroup.id, targetGroup);
    }

    const gradeOrCoursePrefix = db.getPrefixForGradeOrCourse(actualGrade || courseName);
    const newCode = await getNextTraineeCodeFromFirestore(gradeOrCoursePrefix);

    const isTestWebhook = fullName.includes('اختبار') || fullName.includes('تجرب') || fullName.includes('test') || fullName.includes('demo');
    const webhookNotePrefix = isTestWebhook ? '[اختبار / تجربة للبرنامج]' : '[طالب حقيقي - مزامنة Google Sheets]';

    const newTrainee: Trainee = {
      id: 'trainee-' + Date.now() + '-' + Math.random().toString(36).substr(2, 4),
      code: newCode,
      fullName: fullName.trim(),
      phone: phone.trim(),
      parentPhone: parentPhone ? parentPhone.trim() : phone.trim(),
      parentName: parentName ? parentName.trim() : '',
      branchId: branchId,
      courseId: targetCourse.id,
      courseIds: [targetCourse.id],
      groupId: targetGroup.id,
      gender: 'male',
      registrationDate: new Date().toISOString().split('T')[0],
      status: 'active' as const,
      feeAmount: targetCourse.feeAmount || 500,
      discountAmount: 0,
      netAmount: targetCourse.feeAmount || 500,
      paidAmount: 0,
      remainingAmount: targetCourse.feeAmount || 500,
      totalPoints: 0,
      points: 0,
      photoUrl: '',
      notes: \`\${webhookNotePrefix} - الصف: (\${actualGrade})\`
    };

    await TraineeRepo.create(newTrainee.id, newTrainee);

    return res.json({
      success: true,
      message: 'تم تسجيل الطالب بنجاح ورش رش في قاعدة البيانات',
      traineeCode: newTrainee.code,
      traineeName: newTrainee.fullName
    });
  } catch (err: any) {
    console.error('[GoogleSheetsWebhook] Error:', err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// Full Database Import Engine Endpoints
apiRouter.post('/api/admin/database-import-preview', async (req: Request, res: Response) => {
  try {
    const preview = await previewDatabaseImport(req.body);
    res.json(preview);
  } catch (err: any) {
    res.status(400).json({ valid: false, error: err.message });
  }
});

apiRouter.post('/api/admin/database-import-execute', async (req: Request, res: Response) => {
  try {
    const { data, mode } = req.body || {};
    const mapped = mapAndValidateBackupData(data || req.body);
    const result = await executeDatabaseImport(mapped, mode || 'MERGE');
    
    db.logAudit({
      userId: (req as any).user?.id || 'admin',
      userName: (req as any).user?.fullName || 'مدير النظام',
      action: 'استيراد بيانات كاملة',
      entity: 'قاعدة البيانات',
      details: \`تمت عملية استيراد البيانات بنجاح في نمط \${mode || 'MERGE'}. إجمالي العناصر المستوردة: \${result.importedCount}\`
    });

    res.json({ success: true, importedCount: result.importedCount, message: 'تم استيراد قاعدة البيانات بنجاح إلى Firestore' });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});
`;

if (code.includes(oldWebhookSnippet)) {
  const webhookStartIndex = code.indexOf(oldWebhookSnippet);
  // Find where the old webhook ends (around line 5900 where db.logAudit is called for webhook)
  const webhookEndIndex = code.indexOf(`apiRouter.get('/labs'`, webhookStartIndex);
  if (webhookEndIndex !== -1) {
    code = code.substring(0, webhookStartIndex) + newWebhookSnippet + '\n\n' + code.substring(webhookEndIndex);
    fs.writeFileSync(routesPath, code, 'utf8');
    console.log('Successfully updated Google Sheets webhook and import endpoints');
  } else {
    console.log('Could not find end of webhook block');
  }
} else {
  console.log('Old webhook snippet not found');
}
