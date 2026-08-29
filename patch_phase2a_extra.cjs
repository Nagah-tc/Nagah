const fs = require('fs');

let content = fs.readFileSync('server/routes.ts', 'utf-8');

// 1. Parent login route
const parentLoginOld = `apiRouter.post('/parent/login', (req: Request, res: Response) => {
  const { codeOrPhone, password } = req.body;
  if (!codeOrPhone) return res.status(400).json({ error: 'يرجى إدخال كود الطالب أو رقم الهاتف' });
  const query = codeOrPhone.trim().toLowerCase();
  const dbData = db.getData();
  const trainees = dbData.trainees || [];
  const courses = dbData.courses || [];
  const groups = dbData.groups || [];
  const trainers = dbData.trainers || [];
  const branches = dbData.branches || [];
  const allBadges = dbData.traineeBadges || [];
  const allEvals = dbData.traineeEvaluations || [];
  const allAttendance = dbData.attendance || [];
  const allPayments = dbData.payments || [];
  const parentMsgs = (dbData as any).parentMessages || [];`;

const parentLoginNew = `apiRouter.post('/parent/login', async (req: Request, res: Response) => {
  try {
    const { codeOrPhone, password } = req.body;
    if (!codeOrPhone) return res.status(400).json({ error: 'يرجى إدخال كود الطالب أو رقم الهاتف' });
    const query = codeOrPhone.trim().toLowerCase();
    const dbData = db.getData();
    const trainees = await TraineeRepo.getAll();
    const courses = await CourseRepo.getAll();
    const groups = await GroupRepo.getAll();
    const trainers = await TrainerRepo.getAll();
    const branches = await BranchRepo.getAll();
    const allBadges = dbData.traineeBadges || [];
    const allEvals = dbData.traineeEvaluations || [];
    const allAttendance = await AttendanceRepo.getAll();
    const allPayments = await PaymentRepo.getAll();
    const parentMsgs = (dbData as any).parentMessages || [];`;

content = content.replace(parentLoginOld, parentLoginNew);

// 2. Kiosk login attendance lookup & save
const kioskAttOld = `  // Automatic Attendance Registration for Today
  const today = new Date().toISOString().split('T')[0];
  const currentTime = new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' });
  
  let attRecord = db.getData().attendance.find(
    a => a.traineeId === trainee.id && a.date === today && (a.groupId === trainee.groupId || !trainee.groupId)
  );

  if (!attRecord) {
    attRecord = {
      id: 'att-' + Date.now() + '-' + Math.random().toString(36).substr(2, 4),
      date: today,
      time: currentTime,
      branchId: trainee.branchId,
      groupId: trainee.groupId || 'grp-1',
      courseId: trainee.courseId,
      traineeId: trainee.id,
      status: 'present',
      notes: \`تسجيل حضور تلقائي من جهاز المعمل (\${device.name} - IP: \${device.ipAddress})\`
    };
    db.getData().attendance.unshift(attRecord);

    // Award +5 Attendance Points automatically
    const pointRule = db.getData().pointRules.find(r => r.ruleType === 'attendance' && r.isActive);
    const pts = pointRule ? pointRule.pointValue : 5;
    trainee.points = (trainee.points || 0) + pts;
    trainee.totalPoints = (trainee.totalPoints || 0) + pts;
    
    db.getData().pointTransactions.unshift({
      id: 'pt-' + Date.now(),
      traineeId: trainee.id,
      groupId: trainee.groupId,
      branchId: trainee.branchId,
      points: pts,
      reason: \`حضور المحاضرة عبر جهاز المعمل (\${device.name})\`,
      ruleId: pointRule?.id,
      addedByUserId: 'system',
      addedByUserName: 'النظام الآلي للمعمل',
      createdAt: new Date().toISOString()
    });
  } else if (attRecord.status !== 'present') {
    attRecord.status = 'present';
    attRecord.notes = \`تم تحديث الحضور عند تسجيل الدخول على الجهاز (\${device.name})\`;
  }`;

const kioskAttNew = `  // Automatic Attendance Registration for Today
  const today = new Date().toISOString().split('T')[0];
  const currentTime = new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' });
  
  const existingAtt = await AttendanceRepo.getByTraineeId(trainee.id);
  let attRecord = existingAtt.find(
    a => a.date === today && (a.groupId === trainee.groupId || !trainee.groupId)
  );

  if (!attRecord) {
    const newAtt: AttendanceRecord = {
      id: 'att-' + Date.now() + '-' + Math.random().toString(36).substr(2, 4),
      date: today,
      time: currentTime,
      branchId: trainee.branchId,
      groupId: trainee.groupId || 'grp-1',
      courseId: trainee.courseId,
      traineeId: trainee.id,
      status: 'present',
      notes: \`تسجيل حضور تلقائي من جهاز المعمل (\${device.name} - IP: \${device.ipAddress})\`
    };
    await AttendanceRepo.create(newAtt.id, newAtt);

    // Award +5 Attendance Points automatically
    const pointRule = (db.getData().pointRules || []).find(r => r.ruleType === 'attendance' && r.isActive);
    const pts = pointRule ? pointRule.pointValue : 5;
    const newTotal = (trainee.totalPoints || 0) + pts;
    await TraineeRepo.update(trainee.id, { totalPoints: newTotal, points: newTotal });
    
    db.getData().pointTransactions.unshift({
      id: 'pt-' + Date.now(),
      traineeId: trainee.id,
      groupId: trainee.groupId,
      branchId: trainee.branchId,
      points: pts,
      reason: \`حضور المحاضرة عبر جهاز المعمل (\${device.name})\`,
      ruleId: pointRule?.id,
      addedByUserId: 'system',
      addedByUserName: 'النظام الآلي للمعمل',
      createdAt: new Date().toISOString()
    });
  } else if (attRecord.status !== 'present') {
    await AttendanceRepo.update(attRecord.id, {
      status: 'present',
      notes: \`تم تحديث الحضور عند تسجيل الدخول على الجهاز (\${device.name})\`
    });
  }`;

content = content.replace(kioskAttOld, kioskAttNew);

fs.writeFileSync('server/routes.ts', content, 'utf-8');
console.log("Applied Phase 2A extra replacements successfully.");
