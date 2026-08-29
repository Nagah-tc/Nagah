import { db } from '../server/db';
import { adminDb } from '../server/firebaseAdmin';

async function audit() {
  console.log('--- AUDITING FROM FIRESTORE & DB ---');
  let trainees: any[] = [];
  try {
    const snap = await adminDb.collection('trainees').get();
    trainees = snap.docs.map(d => ({ id: d.id, ...d.data() }));
    console.log(`Loaded ${trainees.length} trainees from Firestore`);
  } catch (e: any) {
    console.log('Firestore read fallback to db.data.trainees:', e.message);
    trainees = db.getData().trainees || [];
  }

  let courses: any[] = [];
  try {
    const snap = await adminDb.collection('courses').get();
    courses = snap.docs.map(d => ({ id: d.id, ...d.data() }));
  } catch {
    courses = db.getData().courses || [];
  }

  let groups: any[] = [];
  try {
    const snap = await adminDb.collection('groups').get();
    groups = snap.docs.map(d => ({ id: d.id, ...d.data() }));
  } catch {
    groups = db.getData().groups || [];
  }

  const issues: any[] = [];

  for (const t of trainees) {
    const course = courses.find(c => c.id === t.courseId || (t.courseIds && t.courseIds.includes(c.id)));
    const group = groups.find(g => g.id === t.groupId);
    
    // Check grade vs course
    const grade = t.grade || '';
    const code = t.code || '';
    const courseName = course?.name || '';

    // Check code prefix
    // Grade 4 -> A, Grade 5 -> B, Grade 6 -> C, Prep 1 -> D, Prep 2 -> E, Prep 3 -> F, Sec 1 -> G, Sec 2 -> H, Sec 3 -> I
    let expectedPrefix = '';
    if (grade.includes('رابع') || grade.includes('4') || courseName.includes('ICT4') || courseName.includes('الرابع')) expectedPrefix = 'A';
    else if (grade.includes('خامس') || grade.includes('5') || courseName.includes('ICT5') || courseName.includes('الخامس')) expectedPrefix = 'B';
    else if (grade.includes('سادس') || grade.includes('6') || courseName.includes('ICT6') || courseName.includes('السادس')) expectedPrefix = 'C';
    else if (grade.includes('أول إعدادي') || grade.includes('اول اعدادي') || courseName.includes('ICT-P1') || courseName.includes('P1') || courseName.includes('الأول الإعدادي')) expectedPrefix = 'D';
    else if (grade.includes('ثاني إعدادي') || grade.includes('تاني اعدادي') || courseName.includes('ICT-P2') || courseName.includes('P2') || courseName.includes('الثاني الإعدادي')) expectedPrefix = 'E';
    else if (grade.includes('ثالث إعدادي') || grade.includes('تالت اعدادي') || courseName.includes('ICT-P3') || courseName.includes('P3') || courseName.includes('الثالث الإعدادي')) expectedPrefix = 'F';
    else if (grade.includes('أول ثانوي') || grade.includes('اول ثانوي') || courseName.includes('ICT-S1') || courseName.includes('S1') || courseName.includes('الأول الثانوي')) expectedPrefix = 'G';
    else if (grade.includes('ثاني ثانوي') || grade.includes('تاني ثانوي') || courseName.includes('ICT-S2') || courseName.includes('S2') || courseName.includes('الثاني الثانوي')) expectedPrefix = 'H';
    else if (grade.includes('ثالث ثانوي') || grade.includes('تالت ثانوي') || courseName.includes('ICT-S3') || courseName.includes('S3') || courseName.includes('الثالث الثانوي')) expectedPrefix = 'I';

    const actualPrefix = code ? code.charAt(0).toUpperCase() : '';
    const hasPrefixMismatch = expectedPrefix && actualPrefix !== expectedPrefix;
    const hasCourseMismatch = (grade.includes('سادس') || grade.includes('6')) && (courseName.includes('S2') || courseName.includes('ثانوي'));
    const hasMissingCourse = !course;
    const hasMissingGroup = !group;

    console.log(`[${t.id}] ${code} | ${t.fullName} | Grade: ${grade} | Course: ${courseName} (${t.courseId}) | Group: ${group?.name} (${t.groupId}) | ExpPrefix: ${expectedPrefix} vs Act: ${actualPrefix}`);

    if (hasPrefixMismatch || hasCourseMismatch || hasMissingCourse || hasMissingGroup) {
      issues.push({
        id: t.id,
        code: t.code,
        fullName: t.fullName,
        grade,
        expectedPrefix,
        actualPrefix,
        courseId: t.courseId,
        courseName,
        groupId: t.groupId,
        groupName: group?.name,
        hasPrefixMismatch,
        hasCourseMismatch,
        hasMissingCourse,
        hasMissingGroup
      });
    }
  }

  console.log(`\n=== FOUND ${issues.length} ISSUES ===`);
  console.log(JSON.stringify(issues, null, 2));
}

audit();
