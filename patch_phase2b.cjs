const fs = require('fs');
const path = require('path');

const routesPath = path.join(__dirname, 'server', 'routes.ts');
let code = fs.readFileSync(routesPath, 'utf8');

// 1. Ensure import of Phase 2B repos and helpers at top of server/routes.ts
if (!code.includes("exportAllFirestoreData")) {
  code = code.replace(
    `import { 
  TraineeRepo, BranchRepo, CourseRepo, GroupRepo, TrainerRepo, 
  AttendanceRepo, PaymentRepo, ExpenseRepo 
} from './data';`,
    `import { 
  TraineeRepo, BranchRepo, CourseRepo, GroupRepo, TrainerRepo, 
  AttendanceRepo, PaymentRepo, ExpenseRepo, ExamRepo, ExamQuestionRepo, 
  ExamResultRepo, PointRuleRepo, PointTransactionRepo, SettingRepo, 
  CertificateRepo, CertificateTemplateRepo, UserRepo, AuditLogRepo 
} from './data';
import { exportAllFirestoreData, previewDatabaseImport, executeDatabaseImport } from './data/phase2b';`
  );
}

// 2. Refactor GET /system/info
code = code.replace(
  `apiRouter.get('/system/info', (req: Request, res: Response) => {
  const localIp = getLocalIp();
  res.json({
    version: 'V7.0',
    systemName: 'Nagah M-S - مركز النجاح للتدريب والاستشارات',
    serverIp: localIp,
    port: 3000,
    serverTime: new Date().toISOString(),
    uptime: Math.round(process.uptime()),
    branchesCount: db.getData().branches.length,
    traineesCount: db.getData().trainees.length,
    activeDevicesCount: db.getData().devices.filter(d => d.isOnline).length
  });
});`,
  `apiRouter.get('/system/info', async (req: Request, res: Response) => {
  try {
    const localIp = getLocalIp();
    const [branches, trainees] = await Promise.all([BranchRepo.getAll(), TraineeRepo.getAll()]);
    res.json({
      version: 'V7.0',
      systemName: 'Nagah M-S - مركز النجاح للتدريب والاستشارات',
      serverIp: localIp,
      port: 3000,
      serverTime: new Date().toISOString(),
      uptime: Math.round(process.uptime()),
      branchesCount: branches.length,
      traineesCount: trainees.length,
      activeDevicesCount: (db.getData().devices || []).filter(d => d.isOnline).length
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});`
);

// 3. Refactor POST /branches/:id/duplicate
code = code.replace(
  `apiRouter.post('/branches/:id/duplicate', (req: Request, res: Response) => {
  const { id } = req.params;
  const data = db.getData();
  const branch = data.branches.find(b => b.id === id);
  if (!branch) return res.status(404).json({ error: 'الفرع غير موجود' });

  const newBranch: Branch = {
    id: 'br-' + Date.now(),
    name: \`\${branch.name} (مقر إضافي)\`,
    code: \`BR-\${data.branches.length + 1}\`,
    address: branch.address,
    phone: branch.phone,
    managerName: branch.managerName,
    status: 'active' as const,
    createdAt: new Date().toISOString()
  };

  data.branches.push(newBranch);
  db.save();

  db.logAudit({
    userId: 'admin',
    userName: 'مدير النظام',
    action: 'تكرار فرع',
    entity: 'الفروع',
    entityId: newBranch.id,
    details: \`تم نسخ وإنشاء فرع جديد: \${newBranch.name} مستنسخاً من \${branch.name}\`
  });

  res.json({ success: true, branch: newBranch });
});`,
  `apiRouter.post('/branches/:id/duplicate', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const branch = await BranchRepo.getById(id);
    if (!branch) return res.status(404).json({ error: 'الفرع غير موجود' });

    const allBranches = await BranchRepo.getAll();
    const newBranch: Branch = {
      id: 'br-' + Date.now(),
      name: \`\${branch.name} (مقر إضافي)\`,
      code: \`BR-\${allBranches.length + 1}\`,
      address: branch.address,
      phone: branch.phone,
      managerName: branch.managerName,
      status: 'active' as const,
      createdAt: new Date().toISOString()
    };

    await BranchRepo.create(newBranch.id, newBranch);

    db.logAudit({
      userId: 'admin',
      userName: 'مدير النظام',
      action: 'تكرار فرع',
      entity: 'الفروع',
      entityId: newBranch.id,
      details: \`تم نسخ وإنشاء فرع جديد: \${newBranch.name} مستنسخاً من \${branch.name}\`
    });

    res.json({ success: true, branch: newBranch });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});`
);

// 4. Refactor Points Endpoints
code = code.replace(
  `apiRouter.get('/points/rules', (req: Request, res: Response) => {
  res.json(db.getData().pointRules);
});

apiRouter.post('/points/rules', (req: Request, res: Response) => {
  const { title, pointValue, ruleType, description } = req.body;
  const newRule: PointRule = {
    id: 'rule-' + Date.now(),
    title: title.trim(),
    pointValue: Number(pointValue) || 10,
    ruleType: ruleType || 'custom',
    description: description || '',
    isActive: true
  };
  db.getData().pointRules.push(newRule);
  db.save();
  res.json({ success: true, rule: newRule });
});

apiRouter.get('/points/transactions', (req: Request, res: Response) => {
  res.json(db.getData().pointTransactions.slice(0, 200));
});`,
  `apiRouter.get('/points/rules', async (req: Request, res: Response) => {
  try {
    const rules = await PointRuleRepo.getAll();
    res.json(rules);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

apiRouter.post('/points/rules', async (req: Request, res: Response) => {
  try {
    const { title, pointValue, ruleType, description } = req.body;
    const newRule: PointRule = {
      id: 'rule-' + Date.now(),
      title: title.trim(),
      pointValue: Number(pointValue) || 10,
      ruleType: ruleType || 'custom',
      description: description || '',
      isActive: true
    };
    await PointRuleRepo.create(newRule.id, newRule);
    res.json({ success: true, rule: newRule });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

apiRouter.get('/points/transactions', async (req: Request, res: Response) => {
  try {
    const list = await PointTransactionRepo.getAll();
    res.json(list.slice(0, 200));
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});`
);

// 5. Refactor Leaderboard
code = code.replace(
  `apiRouter.get('/points/leaderboard', (req: Request, res: Response) => {
  const { branchId, courseId, groupId, limit } = req.query;
  let list = db.getData().trainees;

  if (branchId && branchId !== 'all') list = list.filter(t => t.branchId === String(branchId));
  if (courseId && courseId !== 'all') list = list.filter(t => t.courseId === courseId);
  if (groupId && groupId !== 'all') list = list.filter(t => t.groupId === groupId);

  const sorted = [...list].sort((a, b) => (b.totalPoints || 0) - (a.totalPoints || 0));
  const max = Number(limit) || 50;
  res.json(sorted.slice(0, max));
});`,
  `apiRouter.get('/points/leaderboard', async (req: Request, res: Response) => {
  try {
    const { branchId, courseId, groupId, limit } = req.query;
    let list = await TraineeRepo.getAll();

    if (branchId && branchId !== 'all') list = list.filter(t => t.branchId === String(branchId));
    if (courseId && courseId !== 'all') list = list.filter(t => t.courseId === courseId);
    if (groupId && groupId !== 'all') list = list.filter(t => t.groupId === groupId);

    const sorted = [...list].sort((a, b) => (b.totalPoints || 0) - (a.totalPoints || 0));
    const max = Number(limit) || 50;
    res.json(sorted.slice(0, max));
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});`
);

// 6. Refactor Exams endpoints
code = code.replace(
  `apiRouter.get('/exams', (req: Request, res: Response) => {
  const { branchId, courseId } = req.query;
  let list = db.getData().exams;
  if (branchId && branchId !== 'all') list = list.filter(e => e.branchId === branchId);
  if (courseId && courseId !== 'all') list = list.filter(e => e.courseId === courseId);
  res.json(list);
});

apiRouter.post('/exams', (req: Request, res: Response) => {
  const d = req.body;
  if (!d.title || !d.branchId || !d.courseId) {
    return res.status(400).json({ error: 'عنوان الاختبار والفرع والدورة حقول مطلوبة' });
  }

  const newExam: Exam = {
    id: 'exam-' + Date.now(),
    title: d.title.trim(),
    branchId: d.branchId,
    courseId: d.courseId,
    groupId: d.groupId || undefined,
    trainerId: d.trainerId || undefined,
    examDate: d.examDate || new Date().toISOString().split('T')[0],
    totalMarks: Number(d.totalMarks) || 100,
    durationMinutes: Number(d.durationMinutes) || 60,
    status: d.status || 'upcoming',
    instructions: d.instructions || ''
  };

  db.getData().exams.push(newExam);
  db.save();

  db.logAudit({
    userId: 'trainer',
    userName: 'المدرب/الإدارة',
    action: 'إنشاء اختبار',
    entity: 'الاختبارات',
    entityId: newExam.id,
    details: \`تم إنشاء اختبار جديد: \${newExam.title} (الدرجة: \${newExam.totalMarks})\`
  });

  res.json({ success: true, exam: newExam });
});`,
  `apiRouter.get('/exams', async (req: Request, res: Response) => {
  try {
    const { branchId, courseId } = req.query;
    let list = await ExamRepo.getAll();
    if (branchId && branchId !== 'all') list = list.filter(e => e.branchId === branchId);
    if (courseId && courseId !== 'all') list = list.filter(e => e.courseId === courseId);
    res.json(list);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

apiRouter.post('/exams', async (req: Request, res: Response) => {
  try {
    const d = req.body;
    if (!d.title || !d.branchId || !d.courseId) {
      return res.status(400).json({ error: 'عنوان الاختبار والفرع والدورة حقول مطلوبة' });
    }

    const newExam: Exam = {
      id: 'exam-' + Date.now(),
      title: d.title.trim(),
      branchId: d.branchId,
      courseId: d.courseId,
      groupId: d.groupId || undefined,
      trainerId: d.trainerId || undefined,
      examDate: d.examDate || new Date().toISOString().split('T')[0],
      totalMarks: Number(d.totalMarks) || 100,
      durationMinutes: Number(d.durationMinutes) || 60,
      status: d.status || 'upcoming',
      instructions: d.instructions || ''
    };

    await ExamRepo.create(newExam.id, newExam);

    db.logAudit({
      userId: 'trainer',
      userName: 'المدرب/الإدارة',
      action: 'إنشاء اختبار',
      entity: 'الاختبارات',
      entityId: newExam.id,
      details: \`تم إنشاء اختبار جديد: \${newExam.title} (الدرجة: \${newExam.totalMarks})\`
    });

    res.json({ success: true, exam: newExam });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});`
);

// 7. Refactor Exam questions & results
code = code.replace(
  `apiRouter.get('/exams/:id/questions', (req: Request, res: Response) => {
  const questions = db.getData().questions.filter(q => q.examId === req.params.id);
  res.json(questions);
});

apiRouter.post('/exams/:id/questions', (req: Request, res: Response) => {
  const { id } = req.params;
  const { questionType, questionText, options, correctAnswer, marks } = req.body;

  const newQ: ExamQuestion = {
    id: 'q-' + Date.now() + '-' + Math.random().toString(36).substr(2, 4),
    examId: id,
    questionType: questionType || 'mcq',
    questionText: questionText.trim(),
    options: Array.isArray(options) ? options : [],
    correctAnswer: correctAnswer.trim(),
    marks: Number(marks) || 10
  };

  db.getData().questions.push(newQ);
  db.save();
  res.json({ success: true, question: newQ });
});

apiRouter.get('/exams/:id/results', (req: Request, res: Response) => {
  const results = db.getData().examResults.filter(r => r.examId === req.params.id);
  res.json(results);
});`,
  `apiRouter.get('/exams/:id/questions', async (req: Request, res: Response) => {
  try {
    const questions = await ExamQuestionRepo.query([{ field: 'examId', operator: '==', value: req.params.id }]);
    res.json(questions);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

apiRouter.post('/exams/:id/questions', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { questionType, questionText, options, correctAnswer, marks } = req.body;

    const newQ: ExamQuestion = {
      id: 'q-' + Date.now() + '-' + Math.random().toString(36).substr(2, 4),
      examId: id,
      questionType: questionType || 'mcq',
      questionText: questionText.trim(),
      options: Array.isArray(options) ? options : [],
      correctAnswer: correctAnswer.trim(),
      marks: Number(marks) || 10
    };

    await ExamQuestionRepo.create(newQ.id, newQ);
    res.json({ success: true, question: newQ });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

apiRouter.get('/exams/:id/results', async (req: Request, res: Response) => {
  try {
    const results = await ExamResultRepo.getByExamId(req.params.id);
    res.json(results);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});`
);

// 8. Refactor Certificate endpoints
code = code.replace(
  `apiRouter.get('/certificates/templates', (req: Request, res: Response) => {
  res.json(db.getData().certificateTemplates || []);
});`,
  `apiRouter.get('/certificates/templates', async (req: Request, res: Response) => {
  try {
    const templates = await CertificateTemplateRepo.getAll();
    res.json(templates);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});`
);

code = code.replace(
  `apiRouter.get('/certificates', (req: Request, res: Response) => {
  res.json(db.getData().certificates);
});`,
  `apiRouter.get('/certificates', async (req: Request, res: Response) => {
  try {
    const certs = await CertificateRepo.getAll();
    res.json(certs);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});`
);

fs.writeFileSync(routesPath, code, 'utf8');
console.log('Successfully patched server/routes.ts for Phase 2B');
