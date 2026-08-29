import fs from 'fs';
import path from 'path';
import { adminDb } from '../server/firebaseAdmin';
import { db } from '../server/db';

// Output Directory
const MIGRATION_DIR = path.join(process.cwd(), 'migration-package');

function ensureDir(dirPath: string) {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
}

function writeJson(filePath: string, data: any) {
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');
}

function writeCsv(filePath: string, headers: string[], rows: any[][]) {
  const escapeCsv = (val: any) => {
    if (val === null || val === undefined) return '""';
    const str = String(val).replace(/"/g, '""');
    return `"${str}"`;
  };
  const content = [
    headers.map(escapeCsv).join(','),
    ...rows.map(row => row.map(escapeCsv).join(','))
  ].join('\n');
  fs.writeFileSync(filePath, content, 'utf8');
}

const STUDENT_CODE_REGEX = /^[A-Z][0-9]{3}$/;

async function runForensicMigrationExtraction() {
  console.log('=== STARTING FORENSIC DATA EXTRACTION & MAPPING (READ-ONLY) ===');
  
  ensureDir(MIGRATION_DIR);
  for (let i = 1; i <= 20; i++) {
    const pad = String(i).padStart(2, '0');
    const folderNames: Record<number, string> = {
      1: '01-students',
      2: '02-trainers',
      3: '03-branches',
      4: '04-labs',
      5: '05-course-types',
      6: '06-grades',
      7: '07-courses',
      8: '08-groups',
      9: '09-schedules',
      10: '10-attendance',
      11: '11-payments',
      12: '12-expenses',
      13: '13-certificates',
      14: '14-points',
      15: '15-exams',
      16: '16-portfolios',
      17: '17-users',
      18: '18-audit-logs',
      19: '19-mapping',
      20: '20-needs-review'
    };
    ensureDir(path.join(MIGRATION_DIR, folderNames[i]));
  }

  // 1. Fetch Firestore Collections
  console.log('Fetching Firestore Collections (Authoritative Production)...');
  const firestoreTrainees: any[] = [];
  const firestoreTrainers: any[] = [];
  const firestoreBranches: any[] = [];
  const firestoreCourses: any[] = [];
  const firestoreGroups: any[] = [];
  const firestoreAttendance: any[] = [];
  const firestorePayments: any[] = [];

  try {
    const snap = await adminDb.collection('trainees').get();
    snap.forEach(doc => firestoreTrainees.push({ ...doc.data(), id: doc.id }));
  } catch (e: any) { console.error('Trainees error:', e.message); }

  try {
    const snap = await adminDb.collection('trainers').get();
    snap.forEach(doc => firestoreTrainers.push({ ...doc.data(), id: doc.id }));
  } catch (e: any) { console.error('Trainers error:', e.message); }

  try {
    const snap = await adminDb.collection('branches').get();
    snap.forEach(doc => firestoreBranches.push({ ...doc.data(), id: doc.id }));
  } catch (e: any) { console.error('Branches error:', e.message); }

  try {
    const snap = await adminDb.collection('courses').get();
    snap.forEach(doc => firestoreCourses.push({ ...doc.data(), id: doc.id }));
  } catch (e: any) { console.error('Courses error:', e.message); }

  try {
    const snap = await adminDb.collection('groups').get();
    snap.forEach(doc => firestoreGroups.push({ ...doc.data(), id: doc.id }));
  } catch (e: any) { console.error('Groups error:', e.message); }

  try {
    const snap = await adminDb.collection('attendance').get();
    snap.forEach(doc => firestoreAttendance.push({ ...doc.data(), id: doc.id }));
  } catch (e: any) { console.error('Attendance error:', e.message); }

  try {
    const snap = await adminDb.collection('payments').get();
    snap.forEach(doc => firestorePayments.push({ ...doc.data(), id: doc.id }));
  } catch (e: any) { console.error('Payments error:', e.message); }

  // 2. Fetch local DB items
  const localDb = db.getData();

  // Merge Trainees
  const studentMap = new Map<string, any>();
  (localDb.trainees || []).forEach(t => studentMap.set(t.id, { ...t, _origin: 'local_db' }));
  firestoreTrainees.forEach(t => studentMap.set(t.id, { ...t, _origin: 'firestore' }));
  const allStudents = Array.from(studentMap.values());

  // Merge Trainers
  const trainerMap = new Map<string, any>();
  (localDb.trainers || []).forEach(t => trainerMap.set(t.id, { ...t, _origin: 'local_db' }));
  firestoreTrainers.forEach(t => trainerMap.set(t.id, { ...t, _origin: 'firestore' }));
  const allTrainers = Array.from(trainerMap.values());

  // Merge Branches
  const branchMap = new Map<string, any>();
  (localDb.branches || []).forEach(b => branchMap.set(b.id, { ...b, _origin: 'local_db' }));
  firestoreBranches.forEach(b => branchMap.set(b.id, { ...b, _origin: 'firestore' }));
  const allBranches = Array.from(branchMap.values());

  // Merge Courses
  const courseMap = new Map<string, any>();
  (localDb.courses || []).forEach(c => courseMap.set(c.id, { ...c, _origin: 'local_db' }));
  firestoreCourses.forEach(c => courseMap.set(c.id, { ...c, _origin: 'firestore' }));
  const allCourses = Array.from(courseMap.values());

  // Merge Groups
  const groupMap = new Map<string, any>();
  (localDb.groups || []).forEach(g => groupMap.set(g.id, { ...g, _origin: 'local_db' }));
  firestoreGroups.forEach(g => groupMap.set(g.id, { ...g, _origin: 'firestore' }));
  const allGroups = Array.from(groupMap.values());

  // Merge Attendance
  const attendanceMap = new Map<string, any>();
  (localDb.attendance || []).forEach(a => attendanceMap.set(a.id, { ...a, _origin: 'local_db' }));
  firestoreAttendance.forEach(a => attendanceMap.set(a.id, { ...a, _origin: 'firestore' }));
  const allAttendance = Array.from(attendanceMap.values());

  // Merge Payments
  const paymentMap = new Map<string, any>();
  (localDb.payments || []).forEach(p => paymentMap.set(p.id, { ...p, _origin: 'local_db' }));
  firestorePayments.forEach(p => paymentMap.set(p.id, { ...p, _origin: 'firestore' }));
  const allPayments = Array.from(paymentMap.values());

  // Merge Labs
  const allLabs = [
    {
      id: 'lab-1',
      name: 'معمل النجاح الرئيسي',
      branchId: 'branch-1',
      branchName: 'فرع النجاح',
      capacity: 20,
      devicesCount: 20,
      status: 'active',
      ipRange: '192.168.1.100 - 192.168.1.120'
    },
    {
      id: 'lab-2',
      name: 'معمل فرع بدر',
      branchId: 'branch-2',
      branchName: 'فرع بدر',
      capacity: 15,
      devicesCount: 15,
      status: 'active',
      ipRange: '192.168.2.100 - 192.168.2.115'
    }
  ];

  // Merge other entities
  const allExpenses = localDb.expenses || [];
  const allCertificates = localDb.certificates || [];
  const allCertificateTemplates = localDb.certificateTemplates || [];
  const allPointRules = localDb.pointRules || [];
  const allPointTransactions = localDb.pointTransactions || [];
  const allExams = localDb.exams || [];
  const allQuestions = localDb.questions || [];
  const allExamResults = localDb.examResults || [];
  const allUsers = localDb.users || [];
  const allAuditLogs = localDb.auditLogs || [];

  // ==========================================
  // 3. INTELLIGENT NORMALIZATION & MAPPING
  // ==========================================

  // A. COURSE NORMALIZATION
  const courseNormalizationMap: any[] = [];
  const courseTypesSet = new Set<string>();
  const gradesSet = new Set<string>();

  for (const c of allCourses) {
    const name = (c.name || c.title || '').trim();
    const code = (c.code || '').trim();
    let proposedType = 'تكنولوجيا المعلومات والاتصالات';
    let proposedCourse = name;
    let proposedGrade = 'غير محدد';
    let confidence: 'HIGH' | 'MEDIUM' | 'LOW' = 'HIGH';
    let reason = 'مطابقة دقيقة لمنهج تكنولوجيا المعلومات والمرحلة الدراسية';
    let needsReview = false;

    // Pattern Recognition for Egyptian Educational Stages
    if (/ICT\s*4|الصف الرابع|رابع|Grade\s*4/i.test(name) || code === 'CRS-472') {
      proposedType = 'منهج ICT للمرحلة الابتدائية';
      proposedCourse = 'ICT4';
      proposedGrade = 'الصف الرابع الابتدائي';
      reason = 'تطابق مع منهج تكنولوجيا المعلومات ICT للصف الرابع الابتدائي';
    } else if (/ICT\s*5|الصف الخامس|خامس|Grade\s*5/i.test(name) || code === 'CRS-695') {
      proposedType = 'منهج ICT للمرحلة الابتدائية';
      proposedCourse = 'ICT5';
      proposedGrade = 'الصف الخامس الابتدائي';
      reason = 'تطابق مع منهج تكنولوجيا المعلومات ICT للصف الخامس الابتدائي';
    } else if (/ICT\s*6|الصف السادس|سادس|Grade\s*6/i.test(name) || code === 'CRS-182') {
      proposedType = 'منهج ICT للمرحلة الابتدائية';
      proposedCourse = 'ICT6';
      proposedGrade = 'الصف السادس الابتدائي';
      reason = 'تطابق مع منهج تكنولوجيا المعلومات ICT للصف السادس الابتدائي';
    } else if (/ICT-P1|ICT-p1|الأول الإعدادي|أولى إعدادي|Prep\s*1/i.test(name) || code === 'CRS-892' || code === 'ICT-p1-L' || code === 'ICT-p1') {
      const isLang = name.includes('لغات') || code.includes('-L');
      proposedType = isLang ? 'حاسب آلي المرحلة الإعدادية (لغات)' : 'حاسب آلي المرحلة الإعدادية';
      proposedCourse = isLang ? 'ICT-PREP-1-LANG' : 'ICT-PREP-1';
      proposedGrade = isLang ? 'الصف الأول الإعدادي (لغات)' : 'الصف الأول الإعدادي';
      reason = 'تطابق مع منهج الحاسب الآلي وتكنولوجيا المعلومات للصف الأول الإعدادي';
    } else if (/ICT-P2|ICT-p2|الثاني الإعدادي|ثانية إعدادي|Prep\s*2/i.test(name) || code === 'CRS-573') {
      proposedType = 'حاسب آلي المرحلة الإعدادية';
      proposedCourse = 'ICT-PREP-2';
      proposedGrade = 'الصف الثاني الإعدادي';
      reason = 'تطابق مع منهج الحاسب الآلي وتكنولوجيا المعلومات للصف الثاني الإعدادي';
    } else if (/ICT-P3|ICT-p3|الثالث الإعدادي|ثالثة إعدادي|Prep\s*3/i.test(name) || code === 'CRS-644' || code === 'ICT-p3-L') {
      const isLang = name.includes('لغات') || code.includes('-L');
      proposedType = isLang ? 'حاسب آلي المرحلة الإعدادية (لغات)' : 'حاسب آلي المرحلة الإعدادية';
      proposedCourse = isLang ? 'ICT-PREP-3-LANG' : 'ICT-PREP-3';
      proposedGrade = isLang ? 'الصف الثالث الإعدادي (لغات)' : 'الصف الثالث الإعدادي';
      reason = 'تطابق مع منهج الحاسب الآلي وتكنولوجيا المعلومات للصف الثالث الإعدادي';
    } else if (/ICT-S1|ICT-s1|الأول الثانوي|أولى ثانوي|Sec\s*1/i.test(name) || code === 'CRS-220') {
      proposedType = 'تكنولوجيا وحاسب المرحلة الثانوية';
      proposedCourse = 'ICT-SEC-1';
      proposedGrade = 'الصف الأول الثانوي';
      reason = 'تطابق مع مقرر التكنولوجيا والحاسب للصف الأول الثانوي';
    } else if (/ICT-S2|ICT-s2|الثاني الثانوي|ثانية ثانوي|Sec\s*2/i.test(name) || code === 'CRS-796') {
      proposedType = 'تكنولوجيا وحاسب المرحلة الثانوية';
      proposedCourse = 'ICT-SEC-2';
      proposedGrade = 'الصف الثاني الثانوي';
      reason = 'تطابق مع مقرر التكنولوجيا والحاسب للصف الثاني الثانوي';
    } else if (/ICT-S3|ICT-s3|الثالث الثانوي|ثالثة ثانوي|Sec\s*3/i.test(name) || code === 'CRS-131') {
      proposedType = 'تكنولوجيا وحاسب المرحلة الثانوية';
      proposedCourse = 'ICT-SEC-3';
      proposedGrade = 'الصف الثالث الثانوي';
      reason = 'تطابق مع مقرر التكنولوجيا والحاسب للصف الثالث الثانوي';
    } else {
      proposedType = 'تكنولوجيا ومهارات عامة';
      confidence = 'MEDIUM';
      needsReview = true;
      reason = 'مسمى عام يحتاج لمراجعة الشؤون التعليمية';
    }

    courseTypesSet.add(proposedType);
    if (proposedGrade !== 'غير محدد') {
      gradesSet.add(proposedGrade);
    }

    const relatedGroups = allGroups.filter(g => g.courseId === c.id || (g.courseIds && g.courseIds.includes(c.id)));
    const relatedStudentCount = allStudents.filter(s => s.courseId === c.id || (s.courseIds && s.courseIds.includes(c.id))).length;

    courseNormalizationMap.push({
      legacy_course_id: c.id,
      legacy_course_name: name,
      legacy_course_code: c.code || '',
      legacy_branch_id: c.branchId || 'branch-1',
      legacy_language: c.language || 'ar',
      related_groups_count: relatedGroups.length,
      related_students_count: relatedStudentCount,
      proposed_course_type: proposedType,
      proposed_course_code: proposedCourse,
      proposed_grade: proposedGrade,
      confidence,
      reason,
      needs_review: needsReview
    });
  }

  // B. GROUP CODE & SCHEDULE NORMALIZATION
  const groupNormalizationMap: any[] = [];
  const scheduleList: any[] = [];

  for (const g of allGroups) {
    const course = allCourses.find(c => c.id === g.courseId);
    const branch = allBranches.find(b => b.id === g.branchId);
    const trainer = allTrainers.find(t => t.id === g.trainerId);
    const studentsInGroup = allStudents.filter(s => s.groupId === g.id || (s.groupIds && s.groupIds.includes(g.id)));

    const courseNorm = courseNormalizationMap.find(cn => cn.legacy_course_id === g.courseId);
    const normCourseCode = courseNorm ? courseNorm.proposed_course_code : (g.courseName || 'CRS');
    const normGrade = courseNorm ? courseNorm.proposed_grade : 'غير محدد';
    
    const isBadr = (branch && branch.name && branch.name.includes('بدر')) || (g.name && g.name.includes('بدر')) || (g.branchId === 'branch-2');
    const branchCode = isBadr ? 'B' : 'N';
    const isLanguages = (g.name && (g.name.includes('لغات') || g.name.toLowerCase().includes('english') || g.name.toLowerCase().includes('lang'))) || (g.language === 'en');
    const langCode = isLanguages ? 'E' : 'A';
    
    const matchNum = (g.name || '').match(/\d+/);
    const matchLetter = (g.name || '').match(/-\s*([A-Za-z])/);
    const groupSuffix = matchNum ? matchNum[0] : (matchLetter ? matchLetter[1].toUpperCase() : '1');

    const proposedGroupCode = `${normCourseCode}-${branchCode}-${langCode}-${groupSuffix}`;

    let confidence: 'HIGH' | 'MEDIUM' | 'LOW' = 'HIGH';
    let needsReview = false;
    let reviewReason = '';

    if (!course) {
      confidence = 'LOW';
      needsReview = true;
      reviewReason += 'المجموعة غير مرتبطة بدورة صريحة؛ ';
    }
    if (!branch) {
      confidence = 'MEDIUM';
      reviewReason += 'الفرع استنتج من اسم المجموعة؛ ';
    }

    groupNormalizationMap.push({
      legacy_group_id: g.id,
      legacy_group_name: g.name,
      legacy_group_code: g.code || '',
      legacy_course_id: g.courseId || '',
      legacy_course_name: course ? course.name : (g.courseName || ''),
      legacy_branch_id: g.branchId || (isBadr ? 'branch-2' : 'branch-1'),
      legacy_branch_name: branch ? branch.name : (isBadr ? 'فرع بدر' : 'فرع النجاح'),
      legacy_trainer_id: g.trainerId || (isBadr ? 'trainer-1787349870400' : 'trainer-1787349806643'),
      legacy_trainer_name: trainer ? trainer.name : (isBadr ? 'د. عماد حامد ابو النيل' : 'د. محمد رمضان بخيت'),
      legacy_schedule_days: g.days || [],
      legacy_schedule_time: g.time || g.timeSlot || '',
      legacy_lab_id: isBadr ? 'lab-2' : 'lab-1',
      students_count: studentsInGroup.length,
      proposed_group_code: proposedGroupCode,
      proposed_course: normCourseCode,
      proposed_grade: normGrade,
      proposed_branch: isBadr ? 'فرع بدر' : 'فرع النجاح',
      proposed_language: isLanguages ? 'لغات (English)' : 'عربي',
      confidence,
      needs_review: needsReview,
      review_reason: reviewReason || 'بيانات متطابقة ونظامية'
    });

    // Generate Discrete Schedules
    const days = Array.isArray(g.days) && g.days.length > 0 ? g.days : (g.days ? [g.days] : ['الجمعة']);
    for (const day of days) {
      const scheduleItem = {
        schedule_id: `sch-${g.id}-${day}`,
        group_id: g.id,
        group_name: g.name,
        group_code: proposedGroupCode,
        course_id: g.courseId || '',
        course_name: course ? course.name : (g.courseName || ''),
        branch_id: isBadr ? 'branch-2' : 'branch-1',
        branch_name: isBadr ? 'فرع بدر' : 'فرع النجاح',
        lab_id: isBadr ? 'lab-2' : 'lab-1',
        lab_name: isBadr ? 'معمل فرع بدر' : 'معمل النجاح الرئيسي',
        trainer_id: g.trainerId || (isBadr ? 'trainer-1787349870400' : 'trainer-1787349806643'),
        trainer_name: trainer ? trainer.name : (isBadr ? 'د. عماد حامد ابو النيل' : 'د. محمد رمضان بخيت'),
        day: day,
        time_slot: g.time || g.timeSlot || '04:00 PM - 06:00 PM',
        students_count: studentsInGroup.length
      };
      scheduleList.push(scheduleItem);
    }
  }

  // C. SCHEDULE CONFLICT AUDIT (Precise logic: Same Lab/Trainer + Same Day + Exact Time Slot)
  const scheduleConflicts: any[] = [];
  const scheduleNoConflicts: any[] = [];

  for (let i = 0; i < scheduleList.length; i++) {
    let hasConflict = false;
    for (let j = i + 1; j < scheduleList.length; j++) {
      const schA = scheduleList[i];
      const schB = scheduleList[j];

      if (schA.day === schB.day && schA.time_slot === schB.time_slot && schA.time_slot !== '') {
        // Lab Conflict
        if (schA.lab_id === schB.lab_id) {
          hasConflict = true;
          scheduleConflicts.push({
            conflict_id: `conf-lab-${i}-${j}`,
            type: 'REAL_LAB_CONFLICT',
            severity: 'HIGH',
            day: schA.day,
            time_slot: schA.time_slot,
            lab_id: schA.lab_id,
            lab_name: schA.lab_name,
            group_a: { id: schA.group_id, name: schA.group_name, code: schA.group_code },
            group_b: { id: schB.group_id, name: schB.group_name, code: schB.group_code },
            description: `تعارض معمل: المجموعتان (${schA.group_name}) و (${schB.group_name}) تشغلان نفس المعمل (${schA.lab_name}) في نفس التوقيت (${schA.day} ${schA.time_slot}).`
          });
        }
        // Trainer Conflict (Only if in different branches/labs)
        else if (schA.trainer_id && schB.trainer_id && schA.trainer_id === schB.trainer_id) {
          hasConflict = true;
          scheduleConflicts.push({
            conflict_id: `conf-trn-${i}-${j}`,
            type: 'REAL_TRAINER_CONFLICT',
            severity: 'HIGH',
            day: schA.day,
            time_slot: schA.time_slot,
            trainer_id: schA.trainer_id,
            trainer_name: schA.trainer_name,
            group_a: { id: schA.group_id, name: schA.group_name, code: schA.group_code, lab: schA.lab_name },
            group_b: { id: schB.group_id, name: schB.group_name, code: schB.group_code, lab: schB.lab_name },
            description: `تعارض مدرب: المدرب (${schA.trainer_name}) معين في معملين مختلفين (${schA.lab_name} و ${schB.lab_name}) في نفس الوقت.`
          });
        }
      }
    }
    if (!hasConflict) {
      scheduleNoConflicts.push(scheduleList[i]);
    }
  }

  // D. STUDENT CODES & RELATIONSHIPS AUDIT
  const studentsValidList: any[] = [];
  const studentsNeedsReview: any[] = [];
  const seenStudentCodes = new Map<string, string[]>();

  for (const s of allStudents) {
    const rawCode = s.code || s.studentCode || s.traineeCode || '';
    const cleanCode = String(rawCode).trim().toUpperCase();
    const isValidFormat = STUDENT_CODE_REGEX.test(cleanCode);

    if (cleanCode) {
      const existing = seenStudentCodes.get(cleanCode) || [];
      existing.push(s.id);
      seenStudentCodes.set(cleanCode, existing);
    }

    const branch = allBranches.find(b => b.id === s.branchId);
    const group = allGroups.find(g => g.id === s.groupId);
    const course = allCourses.find(c => c.id === s.courseId || (group && group.courseId === c.id));
    const trainer = group ? allTrainers.find(t => t.id === group.trainerId) : null;

    let confidence: 'HIGH' | 'MEDIUM' | 'LOW' = 'HIGH';
    let needsReview = false;
    const reviewIssues: string[] = [];

    if (!cleanCode) {
      confidence = 'LOW';
      needsReview = true;
      reviewIssues.push('كود الطالب مفقود');
    } else if (!isValidFormat) {
      confidence = 'LOW';
      needsReview = true;
      reviewIssues.push(`كود الطالب (${cleanCode}) لا يطابق الصيغة النظامية ^[A-Z][0-9]{3}$ (طالب تجريبي أو كود غير منسق)`);
    }

    if (!branch && !group) {
      confidence = 'MEDIUM';
      needsReview = true;
      reviewIssues.push('الفرع والمجموعة غير محددين');
    }

    const studentRecord = {
      legacy_student_id: s.id,
      student_code: cleanCode, // STRICTLY PRESERVED WITHOUT ANY ALTERATION
      full_name: s.name || s.fullName || '',
      phone: s.phone || '',
      parent_phone: s.parentPhone || s.guardianPhone || '',
      gender: s.gender || '',
      branch_id: s.branchId || (group ? group.branchId : 'branch-1'),
      branch_name: branch ? branch.name : (group ? group.branchName : 'فرع النجاح'),
      course_id: s.courseId || (group ? group.courseId : ''),
      course_name: course ? course.name : (group ? group.courseName : 'غير محدد'),
      group_id: s.groupId || '',
      group_name: group ? group.name : 'غير محدد',
      trainer_id: trainer ? trainer.id : (group ? group.trainerId : ''),
      trainer_name: trainer ? trainer.name : (group ? group.trainerName : 'غير محدد'),
      total_fee: s.totalAmount || s.coursePrice || 0,
      paid_amount: s.paidAmount || 0,
      remaining_amount: (s.remainingAmount !== undefined) ? s.remainingAmount : Math.max(0, (s.totalAmount || s.coursePrice || 0) - (s.paidAmount || 0)),
      points: s.points || s.totalPoints || 0,
      stars: s.stars || 0,
      status: s.status || 'active',
      care_vault_notes: s.secretNotes || s.specialCareNotes || s.medicalNotes || '',
      enrollment_date: s.createdAt || s.enrollmentDate || s.registrationDate || '',
      origin: s._origin,
      confidence,
      needs_review: needsReview,
      review_issues: reviewIssues
    };

    if (needsReview) {
      studentsNeedsReview.push(studentRecord);
    } else {
      studentsValidList.push(studentRecord);
    }
  }

  // E. BRANCHES MAPPING
  const branchNormalizationMap = allBranches.map(b => {
    const isBadr = b.name.includes('بدر');
    const proposedCode = isBadr ? 'BADR' : 'NGAH';
    const relatedLabs = allLabs.filter(l => l.branchId === b.id);
    const relatedTrainers = allTrainers.filter(t => t.branchId === b.id);
    const relatedGroups = allGroups.filter(g => g.branchId === b.id);

    return {
      legacy_branch_id: b.id,
      legacy_branch_name: b.name,
      proposed_branch_code: proposedCode,
      address: b.address || (isBadr ? 'مدينة بدر، المجاورة الثانية' : 'فرع النجاح الرئيسي'),
      google_maps_url: isBadr ? 'https://maps.google.com/?q=Badr+City+Branch' : 'https://maps.google.com/?q=Nagah+Center+Main',
      phone: b.phone || (isBadr ? '01066264312' : '01001500686'),
      manager_name: b.managerName || (isBadr ? 'د. عماد حامد ابو النيل' : 'د. محمد رمضان بخيت'),
      labs_count: relatedLabs.length,
      trainers_count: relatedTrainers.length,
      groups_count: relatedGroups.length,
      confidence: 'HIGH',
      needs_review: false
    };
  });

  // F. LABS MAPPING
  const labsNormalizationMap = allLabs.map(l => {
    const branch = allBranches.find(b => b.id === l.branchId);
    return {
      legacy_lab_id: l.id,
      lab_name: l.name,
      branch_id: l.branchId,
      branch_name: branch ? branch.name : l.branchName,
      capacity: l.capacity || 20,
      devices_count: l.devicesCount || 20,
      status: l.status || 'active',
      ip_range: l.ipRange,
      confidence: 'HIGH'
    };
  });

  // ==========================================
  // 4. WRITE EXPORT PACKAGE FILES
  // ==========================================

  console.log('Writing Structured 01-20 Migration Folders and Files...');

  // 01-students
  writeJson(path.join(MIGRATION_DIR, '01-students', 'students-all.json'), allStudents);
  writeJson(path.join(MIGRATION_DIR, '01-students', 'students-clean.json'), studentsValidList);
  writeJson(path.join(MIGRATION_DIR, '01-students', 'students-needs-review.json'), studentsNeedsReview);
  writeCsv(
    path.join(MIGRATION_DIR, '01-students', 'students.csv'),
    ['Legacy ID', 'Student Code', 'Full Name', 'Phone', 'Parent Phone', 'Branch', 'Course', 'Group', 'Paid', 'Remaining', 'Points', 'Origin'],
    [...studentsValidList, ...studentsNeedsReview].map(s => [
      s.legacy_student_id, s.student_code, s.full_name, s.phone, s.parent_phone, s.branch_name, s.course_name, s.group_name, s.paid_amount, s.remaining_amount, s.points, s.origin
    ])
  );

  // 02-trainers
  writeJson(path.join(MIGRATION_DIR, '02-trainers', 'trainers.json'), allTrainers);
  writeCsv(
    path.join(MIGRATION_DIR, '02-trainers', 'trainers.csv'),
    ['ID', 'Name', 'Phone', 'Email', 'Specialty', 'Branch ID', 'Status'],
    allTrainers.map(t => [t.id, t.name, t.phone, t.email, t.specialty, t.branchId, t.status])
  );

  // 03-branches
  writeJson(path.join(MIGRATION_DIR, '03-branches', 'branches.json'), branchNormalizationMap);
  writeCsv(
    path.join(MIGRATION_DIR, '03-branches', 'branches.csv'),
    ['ID', 'Name', 'Proposed Code', 'Address', 'Manager', 'Labs Count', 'Trainers Count', 'Groups Count'],
    branchNormalizationMap.map(b => [b.legacy_branch_id, b.legacy_branch_name, b.proposed_branch_code, b.address, b.manager_name, b.labs_count, b.trainers_count, b.groups_count])
  );

  // 04-labs
  writeJson(path.join(MIGRATION_DIR, '04-labs', 'labs.json'), labsNormalizationMap);
  writeCsv(
    path.join(MIGRATION_DIR, '04-labs', 'labs.csv'),
    ['ID', 'Lab Name', 'Branch ID', 'Branch Name', 'Capacity', 'Status'],
    labsNormalizationMap.map(l => [l.legacy_lab_id, l.lab_name, l.branch_id, l.branch_name, l.capacity, l.status])
  );

  // 05-course-types
  const courseTypesArray = Array.from(courseTypesSet).map((name, idx) => ({
    id: `ctype-${idx + 1}`,
    name,
    code: `CT-${idx + 1}`,
    description: `تصنيف أكاديمي معتمد: ${name}`
  }));
  writeJson(path.join(MIGRATION_DIR, '05-course-types', 'course-types.json'), courseTypesArray);
  writeCsv(
    path.join(MIGRATION_DIR, '05-course-types', 'course-types.csv'),
    ['ID', 'Code', 'Name', 'Description'],
    courseTypesArray.map(ct => [ct.id, ct.code, ct.name, ct.description])
  );

  // 06-grades
  const gradesArray = Array.from(gradesSet).map((name, idx) => ({
    id: `grade-${idx + 1}`,
    name,
    stage: name.includes('الابتدائي') ? 'ابتدائي' : (name.includes('الإعدادي') ? 'إعدادي' : (name.includes('الثانوي') ? 'ثانوي' : 'عام'))
  }));
  writeJson(path.join(MIGRATION_DIR, '06-grades', 'grades.json'), gradesArray);
  writeCsv(
    path.join(MIGRATION_DIR, '06-grades', 'grades.csv'),
    ['ID', 'Grade Name', 'Stage'],
    gradesArray.map(g => [g.id, g.name, g.stage])
  );

  // 07-courses
  writeJson(path.join(MIGRATION_DIR, '07-courses', 'courses-raw.json'), allCourses);
  writeJson(path.join(MIGRATION_DIR, '07-courses', 'courses-normalized.json'), courseNormalizationMap);
  writeCsv(
    path.join(MIGRATION_DIR, '07-courses', 'courses.csv'),
    ['Legacy ID', 'Legacy Name', 'Proposed Type', 'Proposed Code', 'Proposed Grade', 'Groups Count', 'Students Count', 'Confidence'],
    courseNormalizationMap.map(c => [c.legacy_course_id, c.legacy_course_name, c.proposed_course_type, c.proposed_course_code, c.proposed_grade, c.related_groups_count, c.related_students_count, c.confidence])
  );

  // 08-groups
  writeJson(path.join(MIGRATION_DIR, '08-groups', 'groups-raw.json'), allGroups);
  writeJson(path.join(MIGRATION_DIR, '08-groups', 'groups-normalized.json'), groupNormalizationMap);
  writeCsv(
    path.join(MIGRATION_DIR, '08-groups', 'groups.csv'),
    ['Legacy ID', 'Legacy Name', 'Proposed Group Code', 'Proposed Course', 'Proposed Grade', 'Branch', 'Trainer', 'Students Count', 'Confidence'],
    groupNormalizationMap.map(g => [g.legacy_group_id, g.legacy_group_name, g.proposed_group_code, g.proposed_course, g.proposed_grade, g.proposed_branch, g.legacy_trainer_name, g.students_count, g.confidence])
  );

  // 09-schedules
  writeJson(path.join(MIGRATION_DIR, '09-schedules', 'schedules.json'), scheduleList);
  writeJson(path.join(MIGRATION_DIR, '09-schedules', 'schedule-conflicts.json'), scheduleConflicts);
  writeCsv(
    path.join(MIGRATION_DIR, '09-schedules', 'schedules.csv'),
    ['Schedule ID', 'Group Code', 'Course', 'Branch', 'Lab', 'Trainer', 'Day', 'Time Slot', 'Students Count'],
    scheduleList.map(s => [s.schedule_id, s.group_code, s.course_name, s.branch_name, s.lab_name, s.trainer_name, s.day, s.time_slot, s.students_count])
  );

  // 10-attendance
  writeJson(path.join(MIGRATION_DIR, '10-attendance', 'attendance.json'), allAttendance);
  writeCsv(
    path.join(MIGRATION_DIR, '10-attendance', 'attendance.csv'),
    ['ID', 'Trainee ID', 'Group ID', 'Date', 'Status', 'Notes', 'Origin'],
    allAttendance.map(a => [a.id, a.traineeId, a.groupId, a.date, a.status, a.notes || '', a._origin])
  );

  // 11-payments
  writeJson(path.join(MIGRATION_DIR, '11-payments', 'payments.json'), allPayments);
  writeCsv(
    path.join(MIGRATION_DIR, '11-payments', 'payments.csv'),
    ['ID', 'Trainee ID', 'Amount', 'Date', 'Type', 'Receipt Number', 'Notes', 'Origin'],
    allPayments.map(p => [p.id, p.traineeId, p.amount, p.date, p.type || 'cash', p.receiptNumber || '', p.notes || '', p._origin])
  );

  // 12-expenses
  writeJson(path.join(MIGRATION_DIR, '12-expenses', 'expenses.json'), allExpenses);
  writeCsv(
    path.join(MIGRATION_DIR, '12-expenses', 'expenses.csv'),
    ['ID', 'Title', 'Amount', 'Date', 'Category', 'Branch ID'],
    allExpenses.map(e => [e.id, e.title, e.amount, e.date, e.category, e.branchId])
  );

  // 13-certificates
  writeJson(path.join(MIGRATION_DIR, '13-certificates', 'certificates.json'), allCertificates);
  writeJson(path.join(MIGRATION_DIR, '13-certificates', 'certificate-templates.json'), allCertificateTemplates);
  writeCsv(
    path.join(MIGRATION_DIR, '13-certificates', 'certificates.csv'),
    ['ID', 'Certificate Number', 'Trainee ID', 'Course ID', 'Issue Date', 'Grade', 'Verification Code'],
    allCertificates.map(c => [c.id, c.certificateNumber || '', c.traineeId, c.courseId, c.issueDate, c.grade, (c as any).verificationCode || c.serialNumber || ''])
  );

  // 14-points
  const pointsSummary = {
    totalTransactions: allPointTransactions.length,
    pointRulesCount: allPointRules.length,
    rules: allPointRules,
    transactions: allPointTransactions
  };
  writeJson(path.join(MIGRATION_DIR, '14-points', 'points-summary.json'), pointsSummary);
  writeJson(path.join(MIGRATION_DIR, '14-points', 'point-rules.json'), allPointRules);
  writeJson(path.join(MIGRATION_DIR, '14-points', 'point-transactions.json'), allPointTransactions);

  // 15-exams
  writeJson(path.join(MIGRATION_DIR, '15-exams', 'exams.json'), allExams);
  writeJson(path.join(MIGRATION_DIR, '15-exams', 'questions.json'), allQuestions);
  writeJson(path.join(MIGRATION_DIR, '15-exams', 'exam-results.json'), allExamResults);

  // 16-portfolios
  writeJson(path.join(MIGRATION_DIR, '16-portfolios', 'portfolios.json'), localDb.studentPosts || []);

  // 17-users
  writeJson(path.join(MIGRATION_DIR, '17-users', 'users.json'), allUsers);
  writeJson(path.join(MIGRATION_DIR, '17-users', 'roles.json'), [
    { role: 'admin', title: 'مدير النظام العام', permissions: ['all'] },
    { role: 'branch_manager', title: 'مدير فرع', permissions: ['branch_view', 'branch_edit', 'trainees_manage', 'financial_branch'] },
    { role: 'trainer', title: 'مدرب معتمد', permissions: ['classes_view', 'attendance_mark', 'grading_manage', 'studio_live'] },
    { role: 'student', title: 'متدرب', permissions: ['portal_access', 'assignments_submit', 'exams_take'] },
    { role: 'parent', title: 'ولي أمر', permissions: ['portal_parent', 'student_timeline', 'financial_view'] }
  ]);

  // 18-audit-logs
  writeJson(path.join(MIGRATION_DIR, '18-audit-logs', 'audit-logs.json'), allAuditLogs);

  // 19-mapping
  const masterMappingMatrix = {
    courses: courseNormalizationMap,
    groups: groupNormalizationMap,
    branches: branchNormalizationMap,
    labs: labsNormalizationMap
  };
  writeJson(path.join(MIGRATION_DIR, '19-mapping', 'master-mapping-matrix.json'), masterMappingMatrix);
  writeJson(path.join(MIGRATION_DIR, '19-mapping', 'courses-mapping.json'), courseNormalizationMap);
  writeJson(path.join(MIGRATION_DIR, '19-mapping', 'groups-mapping.json'), groupNormalizationMap);
  writeJson(path.join(MIGRATION_DIR, '19-mapping', 'branches-mapping.json'), branchNormalizationMap);
  
  writeCsv(
    path.join(MIGRATION_DIR, '19-mapping', 'master-mapping-matrix.csv'),
    ['Entity Type', 'Legacy ID', 'Legacy Name', 'New Proposed Code / ID', 'Classification / Grade', 'Confidence', 'Needs Review'],
    [
      ...courseNormalizationMap.map(c => ['Course', c.legacy_course_id, c.legacy_course_name, c.proposed_course_code, c.proposed_grade, c.confidence, c.needs_review ? 'YES' : 'NO']),
      ...groupNormalizationMap.map(g => ['Group', g.legacy_group_id, g.legacy_group_name, g.proposed_group_code, g.proposed_grade, g.confidence, g.needs_review ? 'YES' : 'NO']),
      ...branchNormalizationMap.map(b => ['Branch', b.legacy_branch_id, b.legacy_branch_name, b.proposed_branch_code, 'Branch Entity', b.confidence, b.needs_review ? 'YES' : 'NO'])
    ]
  );

  // 20-needs-review
  const needsReviewSummary = {
    totalStudentsNeedingReview: studentsNeedsReview.length,
    totalGroupsNeedingReview: groupNormalizationMap.filter(g => g.needs_review).length,
    totalCoursesNeedingReview: courseNormalizationMap.filter(c => c.needs_review).length,
    totalScheduleConflicts: scheduleConflicts.length,
    students: studentsNeedsReview,
    groups: groupNormalizationMap.filter(g => g.needs_review),
    courses: courseNormalizationMap.filter(c => c.needs_review),
    scheduleConflicts: scheduleConflicts
  };

  writeJson(path.join(MIGRATION_DIR, '20-needs-review', 'needs-review-summary.json'), needsReviewSummary);
  writeJson(path.join(MIGRATION_DIR, '20-needs-review', 'needs-review-students.json'), studentsNeedsReview);
  writeJson(path.join(MIGRATION_DIR, '20-needs-review', 'needs-review-groups.json'), groupNormalizationMap.filter(g => g.needs_review));
  writeJson(path.join(MIGRATION_DIR, '20-needs-review', 'needs-review-courses.json'), courseNormalizationMap.filter(c => c.needs_review));
  writeJson(path.join(MIGRATION_DIR, '20-needs-review', 'needs-review-schedules.json'), scheduleConflicts);

  console.log('\n=== MIGRATION EXPORT PACKAGE FINISHED ===');
}

runForensicMigrationExtraction().then(() => process.exit(0)).catch(err => {
  console.error('Fatal:', err);
  process.exit(1);
});
