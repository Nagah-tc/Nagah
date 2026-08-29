const fs = require('fs');

let content = fs.readFileSync('server/routes.ts', 'utf-8');

// 1. Imports
content = content.replace(
  "import { TraineeRepo, BranchRepo, CourseRepo, GroupRepo, TrainerRepo } from './data';",
  "import { TraineeRepo, BranchRepo, CourseRepo, GroupRepo, TrainerRepo, AttendanceRepo, PaymentRepo, ExpenseRepo } from './data';"
);

// 2. GET /trainees/:id
const getTraineeByIdOld = `apiRouter.get('/trainees/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const trainee = await TraineeRepo.getById(id);
    if (!trainee) return res.status(404).json({ success: false, error: 'المتدرب غير موجود' });
    
    // Still pull relational data from local JSON for Phase 1 compatibility
    const payments = db.getData().payments.filter(p => p.traineeId === trainee.id);
    const attendance = db.getData().attendance.filter(a => a.traineeId === trainee.id);
    const points = db.getData().pointTransactions.filter(pt => pt.traineeId === trainee.id);
    const exams = db.getData().examResults.filter(er => er.traineeId === trainee.id);

    res.json({ trainee, payments, attendance, points, exams });
  } catch(e: any) { res.status(500).json({ success: false, error: e.message }); }
});`;

const getTraineeByIdNew = `apiRouter.get('/trainees/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const trainee = await TraineeRepo.getById(id);
    if (!trainee) return res.status(404).json({ success: false, error: 'المتدرب غير موجود' });
    
    // Fetch payments & attendance directly from Firestore Repositories
    const payments = await PaymentRepo.getByTraineeId(trainee.id);
    const attendance = await AttendanceRepo.getByTraineeId(trainee.id);
    const points = (db.getData().pointTransactions || []).filter(pt => pt.traineeId === trainee.id);
    const exams = (db.getData().examResults || []).filter(er => er.traineeId === trainee.id);

    res.json({ trainee, payments, attendance, points, exams });
  } catch(e: any) { res.status(500).json({ success: false, error: e.message }); }
});`;

content = content.replace(getTraineeByIdOld, getTraineeByIdNew);

// 3. DELETE /trainees/:id
const deleteTraineeOld = `apiRouter.delete('/trainees/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    await TraineeRepo.delete(id);
    res.json({ success: true });
  } catch(e: any) { res.status(500).json({ success: false, error: e.message }); }
});`;

const deleteTraineeNew = `apiRouter.delete('/trainees/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const trainee = await TraineeRepo.getById(id);
    if (!trainee) return res.status(404).json({ success: false, error: 'المتدرب غير موجود' });

    // Safely archive trainee to preserve historical payments and attendance records
    await TraineeRepo.update(id, { status: 'archived' as any });
    res.json({ success: true, message: 'تم أرشفة المتدرب وحفظ بياناته المالية والتاريخية بنجاح' });
  } catch(e: any) { res.status(500).json({ success: false, error: e.message }); }
});`;

content = content.replace(deleteTraineeOld, deleteTraineeNew);

// 4. GET /attendance
const getAttendanceOld = `apiRouter.get('/attendance', (req: Request, res: Response) => {
  const { date, groupId, branchId } = req.query;
  let list = db.getData().attendance;

  if (date) list = list.filter(a => a.date === date);
  if (groupId) list = list.filter(a => a.groupId === groupId);
  if (branchId) list = list.filter(a => a.branchId === branchId);

  res.json(list);
});`;

const getAttendanceNew = `apiRouter.get('/attendance', async (req: Request, res: Response) => {
  try {
    const date = req.query.date as string;
    const groupId = req.query.groupId as string;
    const branchId = req.query.branchId as string;

    let list = await AttendanceRepo.getAll();

    if (date) list = list.filter(a => a.date === date);
    if (groupId) list = list.filter(a => a.groupId === groupId);
    if (branchId) list = list.filter(a => a.branchId === branchId);

    res.json(list);
  } catch(e: any) { res.status(500).json({ success: false, error: e.message }); }
});`;

content = content.replace(getAttendanceOld, getAttendanceNew);

// 5. POST /attendance/batch
const postAttendanceBatchOld = `apiRouter.post('/attendance/batch', async (req: Request, res: Response) => {
  const { records, date, groupId, branchId, courseId, trainerId } = req.body;
  if (!Array.isArray(records)) {
    return res.status(400).json({ error: 'سجلات الحضور غير صالحة' });
  }

  const sessionDate = date || new Date().toISOString().split('T')[0];

  // Remove existing records for this group & date to avoid duplication
  db.getData().attendance = db.getData().attendance.filter(a => !(a.groupId === groupId && a.date === sessionDate));

  for (const r of records) {
    const newRecord: AttendanceRecord = {
      id: 'att-' + Date.now() + '-' + Math.random().toString(36).substr(2, 4),
      date: sessionDate,
      time: new Date().toLocaleTimeString('ar-EG'),
      branchId: branchId || 'branch-1',
      groupId,
      courseId: courseId || '',
      trainerId: trainerId || undefined,
      traineeId: r.traineeId,
      status: r.status || 'present',
      notes: r.notes || ''
    };
    db.getData().attendance.push(newRecord);

    // If present, optionally give attendance points if rule exists
    if (r.status === 'present') {
      const attRule = db.getData().pointRules.find(pr => pr.ruleType === 'attendance' && pr.isActive);
      if (attRule) {
        const student = await TraineeRepo.getById(r.traineeId);
        if (student) {
          student.totalPoints = (student.totalPoints || 0) + attRule.pointValue;
          db.getData().pointTransactions.push({
            id: 'pt-' + Date.now() + '-' + Math.random().toString(36).substr(2, 4),
            traineeId: student.id,
            groupId,
            branchId: student.branchId,
            points: attRule.pointValue,
            reason: \`حضور جلسة تاريخ \${sessionDate}\`,
            ruleId: attRule.id,
            addedByUserId: 'trainer',
            createdAt: new Date().toISOString()
          });
        }
      }
    }
  }

  db.recalculateTraineeRankings();
  db.save();

  res.json({ success: true, count: records.length });
});`;

const postAttendanceBatchNew = `apiRouter.post('/attendance/batch', async (req: Request, res: Response) => {
  try {
    const { records, date, groupId, branchId, courseId, trainerId } = req.body;
    if (!Array.isArray(records)) {
      return res.status(400).json({ error: 'سجلات الحضور غير صالحة' });
    }

    const sessionDate = date || new Date().toISOString().split('T')[0];

    const newRecords: AttendanceRecord[] = records.map(r => ({
      id: 'att-' + Date.now() + '-' + Math.random().toString(36).substr(2, 4),
      date: sessionDate,
      time: new Date().toLocaleTimeString('ar-EG'),
      branchId: branchId || 'branch-1',
      groupId,
      courseId: courseId || '',
      trainerId: trainerId || undefined,
      traineeId: r.traineeId,
      status: r.status || 'present',
      notes: r.notes || ''
    }));

    await AttendanceRepo.saveBatch(groupId, sessionDate, newRecords);

    // Give points if rule exists
    const attRule = (db.getData().pointRules || []).find(pr => pr.ruleType === 'attendance' && pr.isActive);
    if (attRule) {
      for (const r of records) {
        if (r.status === 'present') {
          const student = await TraineeRepo.getById(r.traineeId);
          if (student) {
            const newPts = (student.totalPoints || 0) + attRule.pointValue;
            await TraineeRepo.update(student.id, { totalPoints: newPts, points: newPts });
            db.getData().pointTransactions.push({
              id: 'pt-' + Date.now() + '-' + Math.random().toString(36).substr(2, 4),
              traineeId: student.id,
              groupId,
              branchId: student.branchId,
              points: attRule.pointValue,
              reason: \`حضور جلسة تاريخ \${sessionDate}\`,
              ruleId: attRule.id,
              addedByUserId: 'trainer',
              createdAt: new Date().toISOString()
            });
          }
        }
      }
    }

    res.json({ success: true, count: newRecords.length });
  } catch(e: any) { res.status(500).json({ error: e.message }); }
});`;

content = content.replace(postAttendanceBatchOld, postAttendanceBatchNew);

// 6. GET /finance/payments
const getPaymentsOld = `apiRouter.get('/finance/payments', (req: Request, res: Response) => {
  const { branchId, traineeId, startDate, endDate } = req.query;
  let list = db.getData().payments;

  if (branchId && branchId !== 'all') list = list.filter(p => p.branchId === branchId);
  if (traineeId) list = list.filter(p => p.traineeId === traineeId);
  if (startDate) list = list.filter(p => p.date >= String(startDate));
  if (endDate) list = list.filter(p => p.date <= String(endDate));

  res.json(list);
});`;

const getPaymentsNew = `apiRouter.get('/finance/payments', async (req: Request, res: Response) => {
  try {
    const branchId = req.query.branchId as string;
    const traineeId = req.query.traineeId as string;
    const startDate = req.query.startDate as string;
    const endDate = req.query.endDate as string;

    let list = await PaymentRepo.getAll();

    if (branchId && branchId !== 'all') list = list.filter(p => p.branchId === branchId);
    if (traineeId) list = list.filter(p => p.traineeId === traineeId);
    if (startDate) list = list.filter(p => p.date >= String(startDate));
    if (endDate) list = list.filter(p => p.date <= String(endDate));

    res.json(list);
  } catch(e: any) { res.status(500).json({ success: false, error: e.message }); }
});`;

content = content.replace(getPaymentsOld, getPaymentsNew);

// 7. POST /finance/payments
const postPaymentOld = `apiRouter.post('/finance/payments', async (req: Request, res: Response) => {
  const { traineeId, amount, paymentMethod, notes, receivedByUserId, receivedByUserName, branchId, courseId } = req.body;
  if (!traineeId || !amount || Number(amount) <= 0) {
    return res.status(400).json({ error: 'المتدرب والمبلغ مطلوبان' });
  }

  const trainee = await TraineeRepo.getById(traineeId);
  if (!trainee) return res.status(404).json({ error: 'المتدرب غير موجود' });

  const payAmount = Number(amount);
  const receiptNumber = \`REC-\${Date.now().toString().slice(-7)}\`;

  const payment: Payment = {
    id: 'pay-' + Date.now(),
    receiptNumber,
    date: new Date().toISOString().split('T')[0],
    traineeId: trainee.id,
    courseId: courseId || trainee.courseId,
    branchId: branchId || trainee.branchId,
    amount: payAmount,
    paymentMethod: paymentMethod || 'cash',
    receivedByUserId: receivedByUserId || 'admin',
    receivedByUserName: receivedByUserName || 'موظف الخزينة',
    notes: notes || '',
    createdAt: new Date().toISOString(),
    status: 'approved'
  };

  db.getData().payments.unshift(payment);

  // Update Trainee Balances
  trainee.paidAmount = (trainee.paidAmount || 0) + payAmount;
  trainee.remainingAmount = Math.max(0, (trainee.netAmount || 0) - trainee.paidAmount);

  db.recalculateTrainerFinances();
  db.save();

  db.logAudit({
    userId: payment.receivedByUserId,
    userName: payment.receivedByUserName || 'موظف الخزينة',
    action: 'تسجيل سند قبض',
    entity: 'الخزينة',
    entityId: payment.id,
    branchId: payment.branchId,
    details: \`تم استلام مبلغ \${payAmount} ج.م من المتدرب \${trainee.fullName} برقم إيصال \${receiptNumber}\`
  });

  res.json({ success: true, payment, trainee });
});`;

const postPaymentNew = `apiRouter.post('/finance/payments', async (req: Request, res: Response) => {
  try {
    const { traineeId, amount, paymentMethod, notes, receivedByUserId, receivedByUserName, branchId, courseId } = req.body;
    if (!traineeId || !amount || Number(amount) <= 0) {
      return res.status(400).json({ error: 'المتدرب والمبلغ مطلوبان' });
    }

    const trainee = await TraineeRepo.getById(traineeId);
    if (!trainee) return res.status(404).json({ error: 'المتدرب غير موجود' });

    const payAmount = Number(amount);
    const receiptNumber = \`REC-\${Date.now().toString().slice(-7)}\`;

    const payment: Payment = {
      id: 'pay-' + Date.now(),
      receiptNumber,
      date: new Date().toISOString().split('T')[0],
      traineeId: trainee.id,
      courseId: courseId || trainee.courseId,
      branchId: branchId || trainee.branchId,
      amount: payAmount,
      paymentMethod: paymentMethod || 'cash',
      receivedByUserId: receivedByUserId || 'admin',
      receivedByUserName: receivedByUserName || 'موظف الخزينة',
      notes: notes || '',
      createdAt: new Date().toISOString(),
      status: 'approved'
    };

    await PaymentRepo.create(payment.id, payment);

    // Update Trainee Balances in Firestore
    const newPaid = (trainee.paidAmount || 0) + payAmount;
    const newRemaining = Math.max(0, (trainee.netAmount || trainee.feeAmount || 0) - newPaid);
    const updatedTrainee = await TraineeRepo.update(trainee.id, { paidAmount: newPaid, remainingAmount: newRemaining });

    db.logAudit({
      userId: payment.receivedByUserId,
      userName: payment.receivedByUserName || 'موظف الخزينة',
      action: 'تسجيل سند قبض',
      entity: 'الخزينة',
      entityId: payment.id,
      branchId: payment.branchId,
      details: \`تم استلام مبلغ \${payAmount} ج.م من المتدرب \${trainee.fullName} برقم إيصال \${receiptNumber}\`
    });

    res.json({ success: true, payment, trainee: updatedTrainee });
  } catch(e: any) { res.status(500).json({ error: e.message }); }
});`;

content = content.replace(postPaymentOld, postPaymentNew);

// 8. POST /parent/submit-payment-proof
const submitProofOld = `apiRouter.post('/parent/submit-payment-proof', async (req: Request, res: Response) => {
  const { traineeId, amount, paymentMethod, targetMonth, notes, proofImageUrl, submittedByParentName } = req.body;
  if (!traineeId || !amount || Number(amount) <= 0) {
    return res.status(400).json({ error: 'المتدرب والمبلغ حقول إجبارية' });
  }

  const trainee = await TraineeRepo.getById(traineeId);
  if (!trainee) return res.status(404).json({ error: 'المتدرب غير موجود' });

  const payAmount = Number(amount);
  const pendingReceiptNumber = \`PEND-\${Date.now().toString().slice(-6)}\`;

  const payment: Payment = {
    id: 'pay-proof-' + Date.now(),
    receiptNumber: pendingReceiptNumber,
    date: new Date().toISOString().split('T')[0],
    traineeId: trainee.id,
    traineeName: trainee.fullName,
    traineeCode: trainee.code,
    courseId: trainee.courseId,
    branchId: trainee.branchId,
    amount: payAmount,
    paymentMethod: (paymentMethod as any) || 'vodafone_cash',
    receivedByUserId: 'parent-portal',
    receivedByUserName: 'ولي الأمر (طلب إلكتروني)',
    notes: notes || '',
    createdAt: new Date().toISOString(),
    targetMonth: targetMonth || 'الشهر الحالي',
    proofImageUrl: proofImageUrl || '',
    status: 'pending',
    submittedByParentName: submittedByParentName || trainee.parentName || 'ولي الأمر',
    submittedAt: new Date().toISOString()
  };

  db.getData().payments.unshift(payment);
  db.save();

  db.logAudit({
    userId: 'parent-portal',
    userName: payment.submittedByParentName || 'ولي الأمر',
    action: 'رفع إيصال سداد إلكتروني',
    entity: 'الخزينة',
    entityId: payment.id,
    branchId: payment.branchId,
    details: \`قام ولي الأمر برفع إيصال سداد بمبلغ \${payAmount} ج.م للطالب \${trainee.fullName} بانتظار التحقق\`
  });

  res.json({ success: true, payment });
});`;

const submitProofNew = `apiRouter.post('/parent/submit-payment-proof', async (req: Request, res: Response) => {
  try {
    const { traineeId, amount, paymentMethod, targetMonth, notes, proofImageUrl, submittedByParentName } = req.body;
    if (!traineeId || !amount || Number(amount) <= 0) {
      return res.status(400).json({ error: 'المتدرب والمبلغ حقول إجبارية' });
    }

    const trainee = await TraineeRepo.getById(traineeId);
    if (!trainee) return res.status(404).json({ error: 'المتدرب غير موجود' });

    const payAmount = Number(amount);
    const pendingReceiptNumber = \`PEND-\${Date.now().toString().slice(-6)}\`;

    const payment: Payment = {
      id: 'pay-proof-' + Date.now(),
      receiptNumber: pendingReceiptNumber,
      date: new Date().toISOString().split('T')[0],
      traineeId: trainee.id,
      traineeName: trainee.fullName,
      traineeCode: trainee.code,
      courseId: trainee.courseId,
      branchId: trainee.branchId,
      amount: payAmount,
      paymentMethod: (paymentMethod as any) || 'vodafone_cash',
      receivedByUserId: 'parent-portal',
      receivedByUserName: 'ولي الأمر (طلب إلكتروني)',
      notes: notes || '',
      createdAt: new Date().toISOString(),
      targetMonth: targetMonth || 'الشهر الحالي',
      proofImageUrl: proofImageUrl || '',
      status: 'pending',
      submittedByParentName: submittedByParentName || trainee.parentName || 'ولي الأمر',
      submittedAt: new Date().toISOString()
    };

    await PaymentRepo.create(payment.id, payment);

    db.logAudit({
      userId: 'parent-portal',
      userName: payment.submittedByParentName || 'ولي الأمر',
      action: 'رفع إيصال سداد إلكتروني',
      entity: 'الخزينة',
      entityId: payment.id,
      branchId: payment.branchId,
      details: \`قام ولي الأمر برفع إيصال سداد بمبلغ \${payAmount} ج.م للطالب \${trainee.fullName} بانتظار التحقق\`
    });

    res.json({ success: true, payment });
  } catch(e: any) { res.status(500).json({ error: e.message }); }
});`;

content = content.replace(submitProofOld, submitProofNew);

// 9. GET /finance/pending-proofs
const pendingProofsOld = `apiRouter.get('/finance/pending-proofs', (req: Request, res: Response) => {
  const list = (db.getData().payments || []).filter(p => p.status === 'pending');
  res.json(list);
});`;

const pendingProofsNew = `apiRouter.get('/finance/pending-proofs', async (req: Request, res: Response) => {
  try {
    const list = await PaymentRepo.getPendingProofs();
    res.json(list);
  } catch(e: any) { res.status(500).json({ error: e.message }); }
});`;

content = content.replace(pendingProofsOld, pendingProofsNew);

// 10. POST /finance/approve-proof
const approveProofOld = `apiRouter.post('/finance/approve-proof', async (req: Request, res: Response) => {
  const { paymentId, approvedByUserId, approvedByUserName, notes } = req.body;
  if (!paymentId) return res.status(400).json({ error: 'معرف السند مطلوب' });

  const payments = db.getData().payments || [];
  const payment = payments.find(p => p.id === paymentId);
  if (!payment) return res.status(404).json({ error: 'السند غير موجود' });

  if (payment.status === 'approved') {
    return res.status(400).json({ error: 'هذا السند معتمد بالفعل' });
  }

  const trainee = await TraineeRepo.getById(payment.traineeId);
  if (!trainee) return res.status(404).json({ error: 'المتدرب المرتبط بالسند غير موجود' });

  // Promote from pending to approved with official receipt number
  payment.status = 'approved';
  payment.receiptNumber = \`REC-\${Date.now().toString().slice(-7)}\`;
  payment.verifiedAt = new Date().toISOString();
  payment.verifiedByUserName = approvedByUserName || 'المشرف المالي';
  if (notes) payment.notes = (payment.notes ? payment.notes + ' | ' : '') + notes;

  // Update Trainee Balances
  trainee.paidAmount = (trainee.paidAmount || 0) + payment.amount;
  trainee.remainingAmount = Math.max(0, (trainee.netAmount || trainee.feeAmount || 0) - trainee.paidAmount);

  // Send Parent Notification Message
  if (!(db.getData() as any).parentMessages) (db.getData() as any).parentMessages = [];
  (db.getData() as any).parentMessages.unshift({
    id: 'msg-' + Date.now(),
    traineeId: trainee.id,
    senderName: 'إدارة الشؤون المالية 🏛️',
    recipientType: 'parent',
    message: \`✅ تم مراجعة واعتما إيصال السداد بمبلغ \${payment.amount} ج.م لشهر (\${payment.targetMonth || 'الحالي'}) بنجاح! تم إصدار سند القبض الرسمي برقم #\${payment.receiptNumber}. يمكنك الآن معاينة وطباعة الإيصال الرسمي من بوابتك.\`,
    createdAt: new Date().toISOString(),
    isRead: false
  });

  db.recalculateTrainerFinances();
  db.save();

  db.logAudit({
    userId: approvedByUserId || 'admin',
    userName: approvedByUserName || 'المشرف المالي',
    action: 'اعتماد إيصال سداد إلكتروني',
    entity: 'الخزينة',
    entityId: payment.id,
    branchId: payment.branchId,
    details: \`تم اعتماد إيصال السداد بمبلغ \${payment.amount} ج.م للطالب \${trainee.fullName} برقم سند \${payment.receiptNumber}\`
  });

  res.json({ success: true, payment, trainee });
});`;

const approveProofNew = `apiRouter.post('/finance/approve-proof', async (req: Request, res: Response) => {
  try {
    const { paymentId, approvedByUserId, approvedByUserName, notes } = req.body;
    if (!paymentId) return res.status(400).json({ error: 'معرف السند مطلوب' });

    const payment = await PaymentRepo.getById(paymentId);
    if (!payment) return res.status(404).json({ error: 'السند غير موجود' });

    if (payment.status === 'approved') {
      return res.status(400).json({ error: 'هذا السند معتمد بالفعل' });
    }

    const trainee = await TraineeRepo.getById(payment.traineeId);
    if (!trainee) return res.status(404).json({ error: 'المتدرب المرتبط بالسند غير موجود' });

    const receiptNumber = \`REC-\${Date.now().toString().slice(-7)}\`;
    const verifiedAt = new Date().toISOString();
    const verifiedByUserName = approvedByUserName || 'المشرف المالي';

    const updatedPayment = await PaymentRepo.update(paymentId, {
      status: 'approved',
      receiptNumber,
      verifiedAt,
      verifiedByUserName,
      notes: notes ? ((payment.notes ? payment.notes + ' | ' : '') + notes) : payment.notes
    });

    // Update Trainee Balances
    const newPaid = (trainee.paidAmount || 0) + payment.amount;
    const newRemaining = Math.max(0, (trainee.netAmount || trainee.feeAmount || 0) - newPaid);
    const updatedTrainee = await TraineeRepo.update(trainee.id, { paidAmount: newPaid, remainingAmount: newRemaining });

    res.json({ success: true, payment: updatedPayment, trainee: updatedTrainee });
  } catch(e: any) { res.status(500).json({ error: e.message }); }
});`;

content = content.replace(approveProofOld, approveProofNew);

// 11. POST /finance/reject-proof
const rejectProofOld = `apiRouter.post('/finance/reject-proof', async (req: Request, res: Response) => {
  const { paymentId, rejectionReason, rejectedByUserId, rejectedByUserName } = req.body;
  if (!paymentId) return res.status(400).json({ error: 'معرف السند مطلوب' });

  const payments = db.getData().payments || [];
  const payment = payments.find(p => p.id === paymentId);
  if (!payment) return res.status(404).json({ error: 'السند غير موجود' });

  payment.status = 'rejected';
  payment.rejectionReason = rejectionReason || 'صورة الإيصال غير واضحة أو المبلغ غير مطابق';
  payment.verifiedAt = new Date().toISOString();
  payment.verifiedByUserName = rejectedByUserName || 'المشرف المالي';

  // Send Parent Notification Message
  const trainee = await TraineeRepo.getById(payment.traineeId);
  if (trainee) {
    if (!(db.getData() as any).parentMessages) (db.getData() as any).parentMessages = [];
    (db.getData() as any).parentMessages.unshift({
      id: 'msg-' + Date.now(),
      traineeId: trainee.id,
      senderName: 'إدارة الشؤون المالية 🏛️',
      recipientType: 'parent',
      message: \`⚠️ ملاحظة مالية: تعذر اعتماد إيصال السداد المرفوع بمبلغ \${payment.amount} ج.م. السبب: \${payment.rejectionReason}. يرجى إعادة رفع صورة إيصال واضحة أو التواصل مع الخزينة.\`,
      createdAt: new Date().toISOString(),
      isRead: false
    });
  }

  db.save();

  db.logAudit({
    userId: rejectedByUserId || 'admin',
    userName: rejectedByUserName || 'المشرف المالي',
    action: 'رفض إيصال سداد إلكتروني',
    entity: 'الخزينة',
    entityId: payment.id,
    branchId: payment.branchId,
    details: \`تم رفض إيصال السداد المرفوع بمبلغ \${payment.amount} ج.م. السبب: \${payment.rejectionReason}\`
  });

  res.json({ success: true, payment });
});`;

const rejectProofNew = `apiRouter.post('/finance/reject-proof', async (req: Request, res: Response) => {
  try {
    const { paymentId, rejectionReason, rejectedByUserId, rejectedByUserName } = req.body;
    if (!paymentId) return res.status(400).json({ error: 'معرف السند مطلوب' });

    const payment = await PaymentRepo.getById(paymentId);
    if (!payment) return res.status(404).json({ error: 'السند غير موجود' });

    const updatedPayment = await PaymentRepo.update(paymentId, {
      status: 'rejected',
      rejectionReason: rejectionReason || 'صورة الإيصال غير واضحة أو المبلغ غير مطابق',
      verifiedAt: new Date().toISOString(),
      verifiedByUserName: rejectedByUserName || 'المشرف المالي'
    });

    res.json({ success: true, payment: updatedPayment });
  } catch(e: any) { res.status(500).json({ error: e.message }); }
});`;

content = content.replace(rejectProofOld, rejectProofNew);

// 12. GET /finance/expenses
const getExpensesOld = `apiRouter.get('/finance/expenses', (req: Request, res: Response) => {
  const { branchId, category, startDate, endDate } = req.query;
  let list = db.getData().expenses;

  if (branchId && branchId !== 'all') list = list.filter(e => e.branchId === branchId);
  if (category && category !== 'all') list = list.filter(e => e.category === category);
  if (startDate) list = list.filter(e => e.date >= String(startDate));
  if (endDate) list = list.filter(e => e.date <= String(endDate));

  res.json(list);
});`;

const getExpensesNew = `apiRouter.get('/finance/expenses', async (req: Request, res: Response) => {
  try {
    const branchId = req.query.branchId as string;
    const category = req.query.category as string;
    const startDate = req.query.startDate as string;
    const endDate = req.query.endDate as string;

    let list = await ExpenseRepo.getAll();

    if (branchId && branchId !== 'all') list = list.filter(e => e.branchId === branchId);
    if (category && category !== 'all') list = list.filter(e => e.category === category);
    if (startDate) list = list.filter(e => e.date >= String(startDate));
    if (endDate) list = list.filter(e => e.date <= String(endDate));

    res.json(list);
  } catch(e: any) { res.status(500).json({ success: false, error: e.message }); }
});`;

content = content.replace(getExpensesOld, getExpensesNew);

// 13. POST /finance/expenses
const postExpensesOld = `apiRouter.post('/finance/expenses', (req: Request, res: Response) => {
  const { category, amount, beneficiary, description, branchId, notes, documentNumber } = req.body;
  if (!category || !amount || Number(amount) <= 0 || !branchId) {
    return res.status(400).json({ error: 'التصنيف والمبلغ والفرع حقول إجبارية' });
  }

  const newExpense: Expense = {
    id: 'exp-' + Date.now(),
    documentNumber: documentNumber || \`EXP-\${Date.now().toString().slice(-6)}\`,
    date: new Date().toISOString().split('T')[0],
    category,
    branchId,
    beneficiary: beneficiary?.trim() || 'عام',
    amount: Number(amount),
    description: description?.trim() || '',
    notes: notes || '',
    createdAt: new Date().toISOString()
  };

  db.getData().expenses.unshift(newExpense);
  db.save();

  db.logAudit({
    userId: 'admin',
    userName: 'مسؤول الحسابات',
    action: 'تسجيل مصروف',
    entity: 'المصروفات',
    entityId: newExpense.id,
    branchId: newExpense.branchId,
    details: \`صرف مبلغ \${newExpense.amount} ج.م تصنيف (\${newExpense.category}) - المستفيد: \${newExpense.beneficiary}\`
  });

  res.json({ success: true, expense: newExpense });
});`;

const postExpensesNew = `apiRouter.post('/finance/expenses', async (req: Request, res: Response) => {
  try {
    const { category, amount, beneficiary, description, branchId, notes, documentNumber } = req.body;
    if (!category || !amount || Number(amount) <= 0 || !branchId) {
      return res.status(400).json({ error: 'التصنيف والمبلغ والفرع حقول إجبارية' });
    }

    const newExpense: Expense = {
      id: 'exp-' + Date.now(),
      documentNumber: documentNumber || \`EXP-\${Date.now().toString().slice(-6)}\`,
      date: new Date().toISOString().split('T')[0],
      category,
      branchId,
      beneficiary: beneficiary?.trim() || 'عام',
      amount: Number(amount),
      description: description?.trim() || '',
      notes: notes || '',
      createdAt: new Date().toISOString()
    };

    const createdExpense = await ExpenseRepo.create(newExpense.id, newExpense);

    db.logAudit({
      userId: 'admin',
      userName: 'مسؤول الحسابات',
      action: 'تسجيل مصروف',
      entity: 'المصروفات',
      entityId: createdExpense.id,
      branchId: createdExpense.branchId,
      details: \`صرف مبلغ \${createdExpense.amount} ج.م تصنيف (\${createdExpense.category}) - المستفيد: \${createdExpense.beneficiary}\`
    });

    res.json({ success: true, expense: createdExpense });
  } catch(e: any) { res.status(500).json({ error: e.message }); }
});`;

content = content.replace(postExpensesOld, postExpensesNew);

// 14. Trainer Portal Attendance
const trainerAttendanceOld = `apiRouter.post('/trainer-portal/attendance', (req: Request, res: Response) => {
  try {
    const { trainerId, groupId, date, records } = req.body;
    if (!trainerId || !groupId || !Array.isArray(records)) {
      return res.status(400).json({ error: 'البيانات غير مكتملة لتسجيل الحضور' });
    }

    const data = db.getData();
    const targetDate = date || new Date().toISOString().split('T')[0];

    // Remove existing records for this group & date
    data.attendance = (data.attendance || []).filter(a => !(a.groupId === groupId && a.date === targetDate));

    // Add new attendance records
    records.forEach((rec: any) => {
      data.attendance.push({
        id: 'att-' + Date.now() + '-' + Math.random().toString(36).substr(2, 4),
        traineeId: rec.traineeId,
        groupId,
        date: targetDate,
        status: rec.status || 'present', // 'present' | 'absent' | 'late' | 'excused'
        notes: rec.notes || '',
        recordedBy: trainerId,
        createdAt: new Date().toISOString()
      });
    });

    db.saveImmediate();
    res.json({ success: true, count: records.length, message: 'تم حفظ سجل الحضور بنجاح' });
  } catch (err: any) {
    res.status(500).json({ error: 'فشل حفظ الحضور: ' + err.message });
  }
});`;

const trainerAttendanceNew = `apiRouter.post('/trainer-portal/attendance', async (req: Request, res: Response) => {
  try {
    const { trainerId, groupId, date, records } = req.body;
    if (!trainerId || !groupId || !Array.isArray(records)) {
      return res.status(400).json({ error: 'البيانات غير مكتملة لتسجيل الحضور' });
    }

    const targetDate = date || new Date().toISOString().split('T')[0];

    const newRecords: AttendanceRecord[] = records.map((rec: any) => ({
      id: 'att-' + Date.now() + '-' + Math.random().toString(36).substr(2, 4),
      traineeId: rec.traineeId,
      groupId,
      date: targetDate,
      status: rec.status || 'present',
      notes: rec.notes || '',
      recordedBy: trainerId,
      createdAt: new Date().toISOString()
    }));

    await AttendanceRepo.saveBatch(groupId, targetDate, newRecords);
    res.json({ success: true, count: records.length, message: 'تم حفظ سجل الحضور بنجاح' });
  } catch (err: any) {
    res.status(500).json({ error: 'فشل حفظ الحضور: ' + err.message });
  }
});`;

content = content.replace(trainerAttendanceOld, trainerAttendanceNew);

fs.writeFileSync('server/routes.ts', content, 'utf-8');
console.log("Applied Phase 2A route replacements to server/routes.ts successfully.");
