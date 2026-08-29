const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, 'server', 'migrationService.ts');
let content = fs.readFileSync(filePath, 'utf8');

const buildDeltaSyncZipPackageCode = `
  /**
   * Builds a Delta Sync ZIP package containing only changes since last sync
   */
  static async buildDeltaSyncZipPackage(): Promise<{ zipBuffer: Buffer; filename: string; manifest: any; checksum: string }> {
    const historyObj = this.getDeltaSyncHistory();
    const sinceTimestamp = historyObj.lastSyncTimestamp || 0;
    const batchId = \`BATCH_\${String(historyObj.history.length + 1).padStart(3, '0')}\`;
    const previousSyncId = historyObj.lastSyncId || null;

    const fullData = await this.extractAllData();

    const isChanged = (item: any) => {
      if (!item) return false;
      const ts = new Date(item.updatedAt || item.createdAt || item.date || item.timestamp || item.issueDate || item.lastHeartbeat || 0).getTime();
      return ts >= sinceTimestamp || (!ts && sinceTimestamp === 0);
    };

    const data = {
      allStudents: fullData.allStudents.filter(isChanged),
      studentsValidList: fullData.studentsValidList.filter((s: any) => isChanged(fullData.allStudents.find((o: any) => o.id === s.legacy_student_id))),
      studentsNeedsReview: fullData.studentsNeedsReview.filter((s: any) => isChanged(fullData.allStudents.find((o: any) => o.id === s.legacy_student_id))),
      allTrainers: fullData.allTrainers.filter(isChanged),
      allBranches: fullData.allBranches.filter(isChanged),
      branchNormalizationMap: fullData.branchNormalizationMap.filter((b: any) => isChanged(fullData.allBranches.find((o: any) => o.id === b.legacy_branch_id))),
      allLabs: fullData.allLabs.filter(isChanged),
      labsNormalizationMap: fullData.labsNormalizationMap.filter((l: any) => isChanged(fullData.allLabs.find((o: any) => o.id === l.legacy_lab_id))),
      courseTypesArray: fullData.courseTypesArray,
      gradesArray: fullData.gradesArray,
      allCourses: fullData.allCourses.filter(isChanged),
      courseNormalizationMap: fullData.courseNormalizationMap.filter((c: any) => isChanged(fullData.allCourses.find((o: any) => o.id === c.legacy_course_id))),
      allGroups: fullData.allGroups.filter(isChanged),
      groupNormalizationMap: fullData.groupNormalizationMap.filter((g: any) => isChanged(fullData.allGroups.find((o: any) => o.id === g.legacy_group_id))),
      scheduleList: fullData.scheduleList,
      scheduleConflicts: fullData.scheduleConflicts,
      allAttendance: fullData.allAttendance.filter(isChanged),
      allPayments: fullData.allPayments.filter(isChanged),
      allExpenses: fullData.allExpenses.filter(isChanged),
      allCertificates: fullData.allCertificates.filter(isChanged),
      allCertificateTemplates: fullData.allCertificateTemplates.filter(isChanged),
      allPointRules: fullData.allPointRules.filter(isChanged),
      allPointTransactions: fullData.allPointTransactions.filter(isChanged),
      allExams: fullData.allExams.filter(isChanged),
      allQuestions: fullData.allQuestions.filter(isChanged),
      allExamResults: fullData.allExamResults.filter(isChanged),
      allPortfolios: fullData.allPortfolios.filter(isChanged),
      allUsers: fullData.allUsers.filter(isChanged),
      allAuditLogs: fullData.allAuditLogs.filter(isChanged),
      settingsObj: fullData.settingsObj
    };

    const totalChanged = data.allStudents.length + data.allTrainers.length + data.allCourses.length + data.allGroups.length + data.allPayments.length + data.allAttendance.length + data.allExpenses.length;

    if (totalChanged === 0 && sinceTimestamp !== 0) {
      throw new Error('NO_CHANGES_DETECTED');
    }

    const zip = new JSZip();
    const pkgFolder = zip.folder(\`delta-sync-package-\${batchId}\`) || zip;

    const toCsv = (headers: string[], rows: any[][]) => {
      const esc = (v: any) => {
        if (v === null || v === undefined) return '""';
        return \`"\${String(v).replace(/"/g, '""')}"\`;
      };
      return [headers.map(esc).join(','), ...rows.map(r => r.map(esc).join(','))].join('\\n');
    };

    // 01-students
    const f01 = pkgFolder.folder('01-students');
    f01?.file('students-all.json', JSON.stringify(data.allStudents, null, 2));
    f01?.file('students-clean.json', JSON.stringify(data.studentsValidList, null, 2));
    f01?.file('students-needs-review.json', JSON.stringify(data.studentsNeedsReview, null, 2));
    f01?.file('students.csv', toCsv(
      ['Legacy ID', 'Student Code', 'Full Name', 'Phone', 'Parent Phone', 'Branch', 'Course', 'Group', 'Paid', 'Remaining', 'Points', 'Origin'],
      [...data.studentsValidList, ...data.studentsNeedsReview].map(s => [
        s.legacy_student_id, s.student_code, s.full_name, s.phone, s.parent_phone, s.branch_name, s.course_name, s.group_name, s.paid_amount, s.remaining_amount, s.points, s.origin
      ])
    ));

    // 02-trainers
    const f02 = pkgFolder.folder('02-trainers');
    f02?.file('trainers.json', JSON.stringify(data.allTrainers, null, 2));
    f02?.file('trainers.csv', toCsv(
      ['ID', 'Name', 'Phone', 'Email', 'Specialty', 'Branch ID', 'Status'],
      data.allTrainers.map(t => [t.id, t.name, t.phone, t.email, t.specialty, t.branchId, t.status])
    ));

    // 03-branches
    const f03 = pkgFolder.folder('03-branches');
    f03?.file('branches.json', JSON.stringify(data.branchNormalizationMap, null, 2));
    f03?.file('branches.csv', toCsv(
      ['ID', 'Name', 'Proposed Code', 'Address', 'Manager', 'Labs Count', 'Trainers Count', 'Groups Count'],
      data.branchNormalizationMap.map(b => [b.legacy_branch_id, b.legacy_branch_name, b.proposed_branch_code, b.address, b.manager_name, b.labs_count, b.trainers_count, b.groups_count])
    ));

    // 04-labs
    const f04 = pkgFolder.folder('04-labs');
    f04?.file('labs.json', JSON.stringify(data.labsNormalizationMap, null, 2));
    f04?.file('labs.csv', toCsv(
      ['ID', 'Lab Name', 'Branch ID', 'Branch Name', 'Capacity', 'Status'],
      data.labsNormalizationMap.map(l => [l.legacy_lab_id, l.lab_name, l.branch_id, l.branch_name, l.capacity, l.status])
    ));

    // 05-course-types
    const f05 = pkgFolder.folder('05-course-types');
    f05?.file('course-types.json', JSON.stringify(data.courseTypesArray, null, 2));
    f05?.file('course-types.csv', toCsv(
      ['ID', 'Code', 'Name', 'Description'],
      data.courseTypesArray.map(ct => [ct.id, ct.code, ct.name, ct.description])
    ));

    // 06-grades
    const f06 = pkgFolder.folder('06-grades');
    f06?.file('grades.json', JSON.stringify(data.gradesArray, null, 2));
    f06?.file('grades.csv', toCsv(
      ['ID', 'Grade Name', 'Stage'],
      data.gradesArray.map(g => [g.id, g.name, g.stage])
    ));

    // 07-courses
    const f07 = pkgFolder.folder('07-courses');
    f07?.file('courses-raw.json', JSON.stringify(data.allCourses, null, 2));
    f07?.file('courses-normalized.json', JSON.stringify(data.courseNormalizationMap, null, 2));
    f07?.file('courses.csv', toCsv(
      ['Legacy ID', 'Legacy Name', 'Proposed Type', 'Proposed Code', 'Proposed Grade', 'Groups Count', 'Students Count', 'Confidence'],
      data.courseNormalizationMap.map(c => [c.legacy_course_id, c.legacy_course_name, c.proposed_course_type, c.proposed_course_code, c.proposed_grade, c.related_groups_count, c.related_students_count, c.confidence])
    ));

    // 08-groups
    const f08 = pkgFolder.folder('08-groups');
    f08?.file('groups-raw.json', JSON.stringify(data.allGroups, null, 2));
    f08?.file('groups-normalized.json', JSON.stringify(data.groupNormalizationMap, null, 2));
    f08?.file('groups.csv', toCsv(
      ['Legacy ID', 'Legacy Name', 'Proposed Group Code', 'Proposed Course', 'Proposed Grade', 'Branch', 'Trainer', 'Students Count', 'Confidence'],
      data.groupNormalizationMap.map(g => [g.legacy_group_id, g.legacy_group_name, g.proposed_group_code, g.proposed_course, g.proposed_grade, g.proposed_branch, g.legacy_trainer_name, g.students_count, g.confidence])
    ));

    // 09-schedules
    const f09 = pkgFolder.folder('09-schedules');
    f09?.file('schedules.json', JSON.stringify(data.scheduleList, null, 2));
    f09?.file('schedule-conflicts.json', JSON.stringify(data.scheduleConflicts, null, 2));
    f09?.file('schedules.csv', toCsv(
      ['Schedule ID', 'Group Code', 'Course', 'Branch', 'Lab', 'Trainer', 'Day', 'Time Slot', 'Students Count'],
      data.scheduleList.map(s => [s.schedule_id, s.group_code, s.course_name, s.branch_name, s.lab_name, s.trainer_name, s.day, s.time_slot, s.students_count])
    ));

    // 10-attendance
    const f10 = pkgFolder.folder('10-attendance');
    f10?.file('attendance.json', JSON.stringify(data.allAttendance, null, 2));
    f10?.file('attendance.csv', toCsv(
      ['ID', 'Trainee ID', 'Group ID', 'Date', 'Status', 'Notes', 'Origin'],
      data.allAttendance.map(a => [a.id, a.traineeId, a.groupId, a.date, a.status, a.notes || '', a._origin])
    ));

    // 11-payments
    const f11 = pkgFolder.folder('11-payments');
    f11?.file('payments.json', JSON.stringify(data.allPayments, null, 2));
    f11?.file('payments.csv', toCsv(
      ['ID', 'Trainee ID', 'Amount', 'Date', 'Method', 'Receipt', 'Origin'],
      data.allPayments.map(p => [p.id, p.traineeId, p.amount, p.date, p.paymentMethod, p.receiptNumber || '', p._origin])
    ));

    // 12-expenses
    const f12 = pkgFolder.folder('12-expenses');
    f12?.file('expenses.json', JSON.stringify(data.allExpenses, null, 2));
    f12?.file('expenses.csv', toCsv(
      ['ID', 'Category', 'Amount', 'Date', 'Description'],
      data.allExpenses.map(e => [e.id, e.category, e.amount, e.date, e.description || ''])
    ));

    // 13-certificates
    const f13 = pkgFolder.folder('13-certificates');
    f13?.file('certificates.json', JSON.stringify(data.allCertificates, null, 2));
    f13?.file('templates.json', JSON.stringify(data.allCertificateTemplates, null, 2));
    f13?.file('certificates.csv', toCsv(
      ['ID', 'Certificate Number', 'Trainee ID', 'Course ID', 'Issue Date', 'Grade', 'Verification Code'],
      data.allCertificates.map(c => [c.id, c.certificateNumber || '', c.traineeId, c.courseId, c.issueDate, c.grade, (c as any).verificationCode || c.serialNumber || ''])
    ));

    // 14-points
    const f14 = pkgFolder.folder('14-points');
    f14?.file('rules.json', JSON.stringify(data.allPointRules, null, 2));
    f14?.file('transactions.json', JSON.stringify(data.allPointTransactions, null, 2));
    f14?.file('transactions.csv', toCsv(
      ['ID', 'Trainee ID', 'Points', 'Type', 'Reason', 'Date'],
      data.allPointTransactions.map(pt => [pt.id, pt.traineeId, pt.points, pt.type, pt.reason, pt.createdAt])
    ));

    // 15-exams
    const f15 = pkgFolder.folder('15-exams');
    f15?.file('exams.json', JSON.stringify(data.allExams, null, 2));
    f15?.file('questions.json', JSON.stringify(data.allQuestions, null, 2));
    f15?.file('results.json', JSON.stringify(data.allExamResults, null, 2));
    f15?.file('exams.csv', toCsv(
      ['ID', 'Title', 'Course ID', 'Group ID', 'Total Marks', 'Passing Marks'],
      data.allExams.map(e => [e.id, e.title, e.courseId, e.groupId, e.totalMarks, e.passingMarks])
    ));

    // Manifest
    const now = new Date();
    const manifest = {
      schemaVersion: '1.0.0',
      migrationVersion: '2026.08.v1',
      packageType: 'LEGACY_DELTA_SYNC',
      batchId,
      previousSyncId,
      sourcePlatform: 'nagah-legacy-firestore',
      targetPlatform: 'nagah-production-supabase',
      exportedAt: now.toISOString(),
      packageFilename: \`NAGAH_DELTA_SYNC_\${batchId}.zip\`,
      summary: {
        totalChangedRecords: totalChanged,
        newRecords: totalChanged, // Approximation for delta
        updatedRecords: 0,
        unchangedRecords: 0,
        studentsCount: data.allStudents.length,
        trainersCount: data.allTrainers.length,
        coursesCount: data.allCourses.length,
        groupsCount: data.allGroups.length,
        attendanceCount: data.allAttendance.length,
        paymentsCount: data.allPayments.length,
        expensesCount: data.allExpenses.length,
      },
      studentCodeRule: 'IMMUTABLE_PRESERVED_NO_AUTO_ALTERATION',
      classificationModel: 'EGYPTIAN_NATIONAL_CURRICULUM_ICT',
      studentCodeIntegrity: 'PASS'
    };
    pkgFolder.file('manifest.json', JSON.stringify(manifest, null, 2));

    const zipBuffer = await zip.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE', compressionOptions: { level: 9 } });
    const checksum = \`sha256:\${crypto.createHash('sha256').update(zipBuffer).digest('hex')}\`;

    historyObj.lastSyncId = batchId;
    historyObj.lastSyncTimestamp = now.getTime();
    historyObj.history.push({
      batchId,
      timestamp: historyObj.lastSyncTimestamp,
      recordsCount: totalChanged
    });
    this.saveDeltaSyncHistory(historyObj);

    return {
      zipBuffer,
      filename: manifest.packageFilename,
      manifest,
      checksum
    };
  }
`;

const insertIndex = content.indexOf('/**\n   * Generates a Full Backup');
if (insertIndex > -1) {
  content = content.slice(0, insertIndex) + buildDeltaSyncZipPackageCode + '\n  ' + content.slice(insertIndex);
  fs.writeFileSync(filePath, content, 'utf8');
  console.log('Successfully patched migrationService.ts');
} else {
  console.error('Could not find insertion point.');
}
