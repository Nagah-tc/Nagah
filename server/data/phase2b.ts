import { 
  TraineeRepo, BranchRepo, CourseRepo, GroupRepo, TrainerRepo, 
  AttendanceRepo, PaymentRepo, ExpenseRepo, ExamRepo, ExamQuestionRepo, 
  ExamResultRepo, PointRuleRepo, PointTransactionRepo, SettingRepo, 
  CertificateRepo, CertificateTemplateRepo, UserRepo, AuditLogRepo 
} from './index';
import { adminDb } from '../firebaseAdmin';
import fs from 'fs';
import path from 'path';

export interface ImportPreviewResult {
  valid: boolean;
  mode: 'MERGE' | 'SKIP_DUPLICATES' | 'REPLACE';
  entities: {
    trainees: { total: number; duplicates: number; new: number };
    branches: { total: number; duplicates: number; new: number };
    courses: { total: number; duplicates: number; new: number };
    groups: { total: number; duplicates: number; new: number };
    trainers: { total: number; duplicates: number; new: number };
    attendance: { total: number };
    payments: { total: number };
    expenses: { total: number };
    exams: { total: number };
    examResults: { total: number };
    pointTransactions: { total: number };
    certificates: { total: number };
    settings: { total: number };
    users: { total: number };
  };
  missingReferences: {
    traineeToBranch: number;
    traineeToCourse: number;
    traineeToGroup: number;
    attendanceToTrainee: number;
    paymentToTrainee: number;
    examResultToTrainee: number;
    pointTxToTrainee: number;
    certToTrainee: number;
  };
  conflicts: string[];
  unmappedSheets: string[];
  warnings: string[];
}

export async function exportAllFirestoreData(): Promise<Record<string, any>> {
  const [
    trainees, branches, courses, groups, trainers,
    attendance, payments, expenses, exams, questions,
    examResults, pointRules, pointTransactions, settings,
    certificates, certificateTemplates, users, auditLogs
  ] = await Promise.all([
    TraineeRepo.getAll(),
    BranchRepo.getAll(),
    CourseRepo.getAll(),
    GroupRepo.getAll(),
    TrainerRepo.getAll(),
    AttendanceRepo.getAll(),
    PaymentRepo.getAll(),
    ExpenseRepo.getAll(),
    ExamRepo.getAll(),
    ExamQuestionRepo.getAll(),
    ExamResultRepo.getAll(),
    PointRuleRepo.getAll(),
    PointTransactionRepo.getAll(),
    SettingRepo.getAll(),
    CertificateRepo.getAll(),
    CertificateTemplateRepo.getAll(),
    UserRepo.getAll(),
    AuditLogRepo.getAll()
  ]);

  return {
    version: 'V7.0-FIRESTORE',
    exportedAt: new Date().toISOString(),
    trainees,
    branches,
    courses,
    groups,
    trainers,
    attendance,
    payments,
    expenses,
    exams,
    questions,
    examResults,
    pointRules,
    pointTransactions,
    settings: settings.length > 0 ? settings[0] : null,
    certificates,
    certificateTemplates,
    users,
    auditLogs
  };
}

// Known entity keys in backup export JSON
const KNOWN_ENTITY_KEYS = new Set([
  'version', 'exportedAt', 'exportDate',
  'trainees', 'students', 'Trainees', 'Students',
  'branches', 'Branches', 'locations',
  'courses', 'Courses', 'coursesData', 'CoursesData',
  'groups', 'Groups', 'classes', 'Classes',
  'trainers', 'Trainers', 'teachers', 'Teachers',
  'attendance', 'Attendance', 'attendanceRecords',
  'payments', 'Payments', 'paymentsHistory', 'PaymentsHistory',
  'expenses', 'Expenses', 'transactions',
  'exams', 'Exams', 'tests',
  'questions', 'ExamQuestions',
  'examResults', 'ExamResults', 'grades', 'Grades',
  'pointRules', 'PointRules',
  'pointTransactions', 'PointTransactions', 'points', 'Points',
  'certificates', 'Certificates', 'certs', 'Certs',
  'certificateTemplates', 'CertificateTemplates',
  'settings', 'Settings', 'systemSettings', 'SystemSettings',
  'accounts', 'Accounts', 'users', 'Users', 'systemUsers',
  'auditLogs', 'AuditLogs',
  'registrations', 'Registrations', 'traineeRegistrations'
]);

export async function previewDatabaseImport(rawInput: any): Promise<ImportPreviewResult> {
  const warnings: string[] = [];
  const conflicts: string[] = [];
  const unmappedSheets: string[] = [];

  let baseData = rawInput;
  if (typeof rawInput === 'string') {
    try { baseData = JSON.parse(rawInput); } catch (e) { baseData = {}; }
  }

  if (Array.isArray(baseData)) {
    baseData = { trainees: baseData };
  } else if (typeof baseData === 'object' && baseData !== null) {
    // Detect any unknown / unmapped sheets
    Object.keys(baseData).forEach(k => {
      if (!KNOWN_ENTITY_KEYS.has(k)) {
        const val = baseData[k];
        const rowCount = Array.isArray(val) ? val.length : (typeof val === 'object' && val !== null ? 1 : 0);
        unmappedSheets.push(`UNMAPPED SHEET: "${k}" | عدد الصفوف: ${rowCount} | السبب: جدول غير مدرج ضمن الكيانات المعتمدة للمركز`);
      }
    });
  }

  const inputTrainees = Array.isArray(baseData.trainees) ? baseData.trainees : (Array.isArray(baseData.students) ? baseData.students : (Array.isArray(baseData.Students) ? baseData.Students : (Array.isArray(baseData.Trainees) ? baseData.Trainees : [])));
  const inputBranches = Array.isArray(baseData.branches) ? baseData.branches : (Array.isArray(baseData.Branches) ? baseData.Branches : []);
  const inputCourses = Array.isArray(baseData.courses) ? baseData.courses : (Array.isArray(baseData.Courses) ? baseData.Courses : (Array.isArray(baseData.coursesData) ? baseData.coursesData : (Array.isArray(baseData.CoursesData) ? baseData.CoursesData : [])));
  const inputGroups = Array.isArray(baseData.groups) ? baseData.groups : (Array.isArray(baseData.Groups) ? baseData.Groups : (Array.isArray(baseData.classes) ? baseData.classes : (Array.isArray(baseData.Classes) ? baseData.Classes : [])));
  const inputTrainers = Array.isArray(baseData.trainers) ? baseData.trainers : (Array.isArray(baseData.Trainers) ? baseData.Trainers : (Array.isArray(baseData.teachers) ? baseData.teachers : (Array.isArray(baseData.Teachers) ? baseData.Teachers : [])));
  const inputAttendance = Array.isArray(baseData.attendance) ? baseData.attendance : (Array.isArray(baseData.Attendance) ? baseData.Attendance : []);
  const inputPayments = Array.isArray(baseData.payments) ? baseData.payments : (Array.isArray(baseData.Payments) ? baseData.Payments : (Array.isArray(baseData.paymentsHistory) ? baseData.paymentsHistory : (Array.isArray(baseData.PaymentsHistory) ? baseData.PaymentsHistory : [])));
  const inputExpenses = Array.isArray(baseData.expenses) ? baseData.expenses : (Array.isArray(baseData.Expenses) ? baseData.Expenses : []);
  const inputExams = Array.isArray(baseData.exams) ? baseData.exams : (Array.isArray(baseData.Exams) ? baseData.Exams : []);
  const inputExamResults = Array.isArray(baseData.examResults) ? baseData.examResults : (Array.isArray(baseData.ExamResults) ? baseData.ExamResults : (Array.isArray(baseData.grades) ? baseData.grades : (Array.isArray(baseData.Grades) ? baseData.Grades : [])));
  const inputPointTx = Array.isArray(baseData.pointTransactions) ? baseData.pointTransactions : (Array.isArray(baseData.PointTransactions) ? baseData.PointTransactions : (Array.isArray(baseData.points) ? baseData.points : (Array.isArray(baseData.Points) ? baseData.Points : [])));
  const inputCerts = Array.isArray(baseData.certificates) ? baseData.certificates : (Array.isArray(baseData.Certificates) ? baseData.Certificates : (Array.isArray(baseData.certs) ? baseData.certs : (Array.isArray(baseData.Certs) ? baseData.Certs : [])));
  const inputSettings = (baseData.settings || baseData.Settings || baseData.systemSettings || baseData.SystemSettings) ? [baseData.settings || baseData.Settings || baseData.systemSettings || baseData.SystemSettings] : [];
  const inputUsers = Array.isArray(baseData.users) ? baseData.users : (Array.isArray(baseData.Users) ? baseData.Users : (Array.isArray(baseData.accounts) ? baseData.accounts : (Array.isArray(baseData.Accounts) ? baseData.Accounts : [])));

  // Fetch existing items from Firestore with safe fallback
  let existingTrainees: any[] = [];
  let existingBranches: any[] = [];
  let existingCourses: any[] = [];
  let existingGroups: any[] = [];
  let existingTrainers: any[] = [];

  try {
    [existingTrainees, existingBranches, existingCourses, existingGroups, existingTrainers] = await Promise.all([
      TraineeRepo.getAll(),
      BranchRepo.getAll(),
      CourseRepo.getAll(),
      GroupRepo.getAll(),
      TrainerRepo.getAll()
    ]);
  } catch (err: any) {
    warnings.push(`تعذر جلب البيانات الحالية من Firestore مقارنة بالنسخة: ${err.message}`);
  }

  const existingTraineeCodes = new Set(existingTrainees.map(t => t.code));
  const existingTraineeIds = new Set(existingTrainees.map(t => t.id));
  const existingBranchIds = new Set(existingBranches.map(b => b.id));
  const existingCourseIds = new Set(existingCourses.map(c => c.id));
  const existingGroupIds = new Set(existingGroups.map(g => g.id));
  const existingTrainerIds = new Set(existingTrainers.map(t => t.id));

  // Build combined ID sets including input data
  const allTraineeIds = new Set([...existingTraineeIds, ...inputTrainees.map((t: any) => t.id).filter(Boolean)]);
  const allBranchIds = new Set([...existingBranchIds, ...inputBranches.map((b: any) => b.id).filter(Boolean)]);
  const allCourseIds = new Set([...existingCourseIds, ...inputCourses.map((c: any) => c.id).filter(Boolean)]);
  const allGroupIds = new Set([...existingGroupIds, ...inputGroups.map((g: any) => g.id).filter(Boolean)]);

  let traineeDuplicates = 0;
  for (const t of inputTrainees) {
    if (t.code && existingTraineeCodes.has(t.code)) traineeDuplicates++;
  }

  let branchDuplicates = 0;
  for (const b of inputBranches) {
    if (b.id && existingBranchIds.has(b.id)) branchDuplicates++;
  }

  let courseDuplicates = 0;
  for (const c of inputCourses) {
    if (c.id && existingCourseIds.has(c.id)) courseDuplicates++;
  }

  let groupDuplicates = 0;
  for (const g of inputGroups) {
    if (g.id && existingGroupIds.has(g.id)) groupDuplicates++;
  }

  let trainerDuplicates = 0;
  for (const tr of inputTrainers) {
    if (tr.id && existingTrainerIds.has(tr.id)) trainerDuplicates++;
  }

  // Calculate missing references for relationships
  let missingTraineeToBranch = 0;
  let missingTraineeToCourse = 0;
  let missingTraineeToGroup = 0;
  for (const t of inputTrainees) {
    if (t.branchId && !allBranchIds.has(t.branchId)) missingTraineeToBranch++;
    if (t.courseId && !allCourseIds.has(t.courseId)) missingTraineeToCourse++;
    if (t.groupId && !allGroupIds.has(t.groupId)) missingTraineeToGroup++;
  }

  let missingAttendanceToTrainee = 0;
  for (const a of inputAttendance) {
    if (a.traineeId && !allTraineeIds.has(a.traineeId)) missingAttendanceToTrainee++;
  }

  let missingPaymentToTrainee = 0;
  for (const p of inputPayments) {
    if (p.traineeId && !allTraineeIds.has(p.traineeId)) missingPaymentToTrainee++;
  }

  let missingExamResultToTrainee = 0;
  for (const r of inputExamResults) {
    if (r.traineeId && !allTraineeIds.has(r.traineeId)) missingExamResultToTrainee++;
  }

  let missingPointTxToTrainee = 0;
  for (const pt of inputPointTx) {
    if (pt.traineeId && !allTraineeIds.has(pt.traineeId)) missingPointTxToTrainee++;
  }

  let missingCertToTrainee = 0;
  for (const cert of inputCerts) {
    if (cert.traineeId && !allTraineeIds.has(cert.traineeId)) missingCertToTrainee++;
  }

  if (traineeDuplicates > 0) {
    warnings.push(`يوجد ${traineeDuplicates} متدرب بكود مكرر مسجل بالفعل في قاعدة البيانات.`);
  }

  if (unmappedSheets.length > 0) {
    warnings.push(`تم اكتشاف جداول غير معروفة لن يتم استيرادها تلقائياً: ${unmappedSheets.join(', ')} (UNMAPPED SHEET)`);
  }

  return {
    valid: true,
    mode: 'MERGE',
    entities: {
      trainees: { total: inputTrainees.length, duplicates: traineeDuplicates, new: inputTrainees.length - traineeDuplicates },
      branches: { total: inputBranches.length, duplicates: branchDuplicates, new: inputBranches.length - branchDuplicates },
      courses: { total: inputCourses.length, duplicates: courseDuplicates, new: inputCourses.length - courseDuplicates },
      groups: { total: inputGroups.length, duplicates: groupDuplicates, new: inputGroups.length - groupDuplicates },
      trainers: { total: inputTrainers.length, duplicates: trainerDuplicates, new: inputTrainers.length - trainerDuplicates },
      attendance: { total: inputAttendance.length },
      payments: { total: inputPayments.length },
      expenses: { total: inputExpenses.length },
      exams: { total: inputExams.length },
      examResults: { total: inputExamResults.length },
      pointTransactions: { total: inputPointTx.length },
      certificates: { total: inputCerts.length },
      settings: { total: inputSettings.length },
      users: { total: inputUsers.length }
    },
    missingReferences: {
      traineeToBranch: missingTraineeToBranch,
      traineeToCourse: missingTraineeToCourse,
      traineeToGroup: missingTraineeToGroup,
      attendanceToTrainee: missingAttendanceToTrainee,
      paymentToTrainee: missingPaymentToTrainee,
      examResultToTrainee: missingExamResultToTrainee,
      pointTxToTrainee: missingPointTxToTrainee,
      certToTrainee: missingCertToTrainee
    },
    conflicts,
    unmappedSheets,
    warnings
  };
}

export async function executeDatabaseImport(
  mappedData: any, 
  mode: 'MERGE' | 'SKIP_DUPLICATES' | 'REPLACE' = 'MERGE',
  options?: { confirmReplace?: boolean; confirmToken?: string }
): Promise<{ success: boolean; importedCount: number; backupFile?: string }> {
  
  // Guard REPLACE mode with mandatory confirmation token & automatic pre-wipe backup
  let backupFile: string | undefined = undefined;

  if (mode === 'REPLACE') {
    const isConfirmed = options?.confirmReplace === true || options?.confirmToken === 'CONFIRM_REPLACE';
    if (!isConfirmed) {
      throw new Error('نمط الإبدال (REPLACE) خطير ويتطلب تأكيداً صريحاً (confirmReplace: true أو confirmToken: "CONFIRM_REPLACE") لمنع مسح البيانات بشكل غير مقصود');
    }

    // Perform automatic pre-replacement backup
    console.log('[ImportEngine] Creating automatic pre-REPLACE backup...');
    const backupData = await exportAllFirestoreData();
    try {
      const backupDir = path.join(process.cwd(), 'data', 'backups');
      if (!fs.existsSync(backupDir)) {
        fs.mkdirSync(backupDir, { recursive: true });
      }
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
      backupFile = `auto_backup_before_replace_${timestamp}.json`;
      const fullBackupPath = path.join(backupDir, backupFile);
      fs.writeFileSync(fullBackupPath, JSON.stringify(backupData, null, 2), 'utf8');
      console.log(`[ImportEngine] Pre-REPLACE backup saved successfully to ${fullBackupPath}`);
    } catch (err) {
      console.warn('[ImportEngine] Pre-REPLACE backup file write notice (read-only filesystem):', err);
    }

    // Wipe existing records before REPLACE
    console.log('[ImportEngine] Wiping existing database records for REPLACE mode...');
    await Promise.all([
      BranchRepo.deleteAll(),
      CourseRepo.deleteAll(),
      GroupRepo.deleteAll(),
      TrainerRepo.deleteAll(),
      TraineeRepo.deleteAll(),
      AttendanceRepo.deleteAll(),
      PaymentRepo.deleteAll(),
      ExpenseRepo.deleteAll(),
      ExamRepo.deleteAll(),
      ExamQuestionRepo.deleteAll(),
      ExamResultRepo.deleteAll(),
      PointRuleRepo.deleteAll(),
      PointTransactionRepo.deleteAll(),
      CertificateRepo.deleteAll(),
      CertificateTemplateRepo.deleteAll(),
      UserRepo.deleteAll()
    ]);
  }

  let totalImported = 0;

  // Preserve existing student codes; only assign grade-based codes if code is missing
  if (mappedData.trainees && Array.isArray(mappedData.trainees)) {
    const coursesMap = new Map((mappedData.courses || []).map((c: any) => [c.id, c]));
    const groupsMap = new Map((mappedData.groups || []).map((g: any) => [g.id, g]));
    
    const prefixCounters: Record<string, number> = { A: 100, B: 100, C: 100, D: 100, E: 100, F: 100, S: 100, T: 100, U: 100, X: 100 };

    mappedData.trainees = mappedData.trainees.map((t: any) => {
      const existingCode = t.code || t.studentCode || t.traineeCode;
      if (existingCode && existingCode.trim() !== '') {
        return {
          ...t,
          code: existingCode,
          studentCode: existingCode,
          traineeCode: existingCode
        };
      }

      let text = `${t.grade || ''} ${t.courseName || ''} ${t.groupName || ''} ${t.notes || ''} ${t.fullName || t.name || ''}`;
      if (t.courseId && coursesMap.has(t.courseId)) {
        const c = coursesMap.get(t.courseId) as any;
        text += ` ${c?.name || ''} ${c?.code || ''}`;
      }
      if (t.groupId && groupsMap.has(t.groupId)) {
        const g = groupsMap.get(t.groupId) as any;
        text += ` ${g?.name || ''} ${g?.code || ''}`;
      }

      let prefix = 'X';
      if (/4|رابع|الرابع|ICT\s*4/i.test(text)) prefix = 'A';
      else if (/5|خامس|الخامس|ICT\s*5/i.test(text)) prefix = 'B';
      else if (/6|سادس|السادس|ICT\s*6/i.test(text)) prefix = 'C';
      else if (/أولى إعدادي|الأول الإعدادي|Prep\s*1|P1|P-1/i.test(text)) prefix = 'D';
      else if (/ثانية إعدادي|الثاني الإعدادي|Prep\s*2|P2|P-2/i.test(text)) prefix = 'E';
      else if (/ثالثة إعدادي|الثالث الإعدادي|Prep\s*3|P3|P-3/i.test(text)) prefix = 'F';
      else if (/أولى ثانوي|الأول الثانوي|Sec\s*1|S1/i.test(text)) prefix = 'S';
      else if (/ثانية ثانوي|الثاني الثانوي|Sec\s*2|S2/i.test(text)) prefix = 'T';
      else if (/ثالثة ثانوي|الثالث الثانوي|Sec\s*3|S3/i.test(text)) prefix = 'U';

      prefixCounters[prefix] = (prefixCounters[prefix] || 100) + 1;
      const numStr = String(prefixCounters[prefix]);
      const newCode = `${prefix}${numStr}`;

      return {
        ...t,
        code: newCode,
        studentCode: newCode,
        traineeCode: newCode
      };
    });
  }

  const repoSave = async <T extends { id: string }>(repo: any, items: T[], keyCheckField?: string) => {
    if (!Array.isArray(items) || items.length === 0) return 0;
    
    let count = 0;
    for (const item of items) {
      if (!item.id) {
        item.id = 'restored-' + Date.now() + '-' + Math.random().toString(36).substring(2, 6);
      }

      if (mode === 'SKIP_DUPLICATES' && keyCheckField) {
        const existing = await repo.query([{ field: keyCheckField as string, operator: '==', value: item[keyCheckField] }]);
        if (existing.length > 0) continue;
      }

      await repo.create(item.id, item);
      count++;
    }
    return count;
  };

  if (mappedData.branches) totalImported += await repoSave(BranchRepo, mappedData.branches);
  if (mappedData.courses) totalImported += await repoSave(CourseRepo, mappedData.courses);
  if (mappedData.groups) totalImported += await repoSave(GroupRepo, mappedData.groups);
  if (mappedData.trainers) totalImported += await repoSave(TrainerRepo, mappedData.trainers);
  if (mappedData.trainees) totalImported += await repoSave(TraineeRepo, mappedData.trainees, 'code');
  if (mappedData.attendance) totalImported += await repoSave(AttendanceRepo, mappedData.attendance);
  if (mappedData.payments) totalImported += await repoSave(PaymentRepo, mappedData.payments);
  if (mappedData.expenses) totalImported += await repoSave(ExpenseRepo, mappedData.expenses);
  if (mappedData.exams) totalImported += await repoSave(ExamRepo, mappedData.exams);
  if (mappedData.questions) totalImported += await repoSave(ExamQuestionRepo, mappedData.questions);
  if (mappedData.examResults) totalImported += await repoSave(ExamResultRepo, mappedData.examResults);
  if (mappedData.pointRules) totalImported += await repoSave(PointRuleRepo, mappedData.pointRules);
  if (mappedData.pointTransactions) totalImported += await repoSave(PointTransactionRepo, mappedData.pointTransactions);
  if (mappedData.certificates) totalImported += await repoSave(CertificateRepo, mappedData.certificates);
  if (mappedData.certificateTemplates) totalImported += await repoSave(CertificateTemplateRepo, mappedData.certificateTemplates);
  if (mappedData.users) totalImported += await repoSave(UserRepo, mappedData.users);

  if (mappedData.settings) {
    await SettingRepo.saveGeneralSettings(mappedData.settings);
  }

  return { success: true, importedCount: totalImported, backupFile };
}
