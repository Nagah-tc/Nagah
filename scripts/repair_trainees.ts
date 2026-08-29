import { adminDb } from '../server/firebaseAdmin';
import * as fs from 'fs';
import * as path from 'path';

export function resolveGradePrefix(gradeOrCourse?: string): string {
  if (!gradeOrCourse) return 'A';
  const clean = String(gradeOrCourse).trim();
  const lower = clean.toLowerCase();

  // 1. Primary 4 -> A
  if (clean.includes('رابع') || lower.includes('ict4') || clean === '4' || clean.includes('الرابع')) return 'A';
  // 2. Primary 5 -> B
  if (clean.includes('خامس') || lower.includes('ict5') || clean === '5' || clean.includes('الخامس')) return 'B';
  // 3. Primary 6 -> C
  if (clean.includes('سادس') || lower.includes('ict6') || clean === '6' || clean.includes('السادس')) return 'C';
  // 4. Prep 1 -> D
  if (clean.includes('أول إعدادي') || clean.includes('اول اعدادي') || clean.includes('الأول الإعدادي') || lower.includes('ict-p1') || lower.includes('ict-p-1') || lower.includes('p1')) return 'D';
  // 5. Prep 2 -> E
  if (clean.includes('ثاني إعدادي') || clean.includes('تاني اعدادي') || clean.includes('الثاني الإعدادي') || lower.includes('ict-p2') || lower.includes('ict-p-2') || lower.includes('p2')) return 'E';
  // 6. Prep 3 -> F
  if (clean.includes('ثالث إعدادي') || clean.includes('تالت اعدادي') || clean.includes('الثالث الإعدادي') || lower.includes('ict-p3') || lower.includes('ict-p-3') || lower.includes('p3')) return 'F';
  // 7. Sec 1 -> G
  if (clean.includes('أول ثانوي') || clean.includes('اول ثانوي') || clean.includes('الأول الثانوي') || lower.includes('sec-1') || lower.includes('ict-s1') || lower.includes('s1')) return 'G';
  // 8. Sec 2 -> H
  if (clean.includes('ثاني ثانوي') || clean.includes('تاني ثانوي') || clean.includes('الثاني الثانوي') || lower.includes('sec-2') || lower.includes('ict-s2') || lower.includes('s2')) return 'H';
  // 9. Sec 3 -> I
  if (clean.includes('ثالث ثانوي') || clean.includes('تالت ثانوي') || clean.includes('الثالث الثانوي') || lower.includes('sec-3') || lower.includes('ict-s3') || lower.includes('s3')) return 'I';

  return 'A';
}

async function repair() {
  const dbPath = path.join(process.cwd(), 'data', 'database.json');
  const raw = fs.readFileSync(dbPath, 'utf8');
  const dbData = JSON.parse(raw);

  const courses = dbData.courses || [];
  const groups = dbData.groups || [];
  const trainees = dbData.trainees || [];
  const branches = dbData.branches || [];

  const ict4 = courses.find((c: any) => c.name === 'ICT4' || c.code === 'CRS-472');
  const ict5 = courses.find((c: any) => c.name === 'ICT5' || c.code === 'CRS-695');
  const ict6 = courses.find((c: any) => c.name === 'ICT6' || c.code === 'CRS-182');
  const ictP1 = courses.find((c: any) => c.name === 'ICT-P1' || c.code === 'CRS-892');
  const ictP2 = courses.find((c: any) => c.name === 'ICT-P2' || c.code === 'CRS-573');
  const ictP3 = courses.find((c: any) => c.name === 'ICT-P3' || c.code === 'CRS-644');
  const ictS1 = courses.find((c: any) => c.name === 'ICT-S1' || c.code === 'CRS-220');
  const ictS2 = courses.find((c: any) => c.name === 'ICT-S2' || c.code === 'CRS-796');
  const ictS3 = courses.find((c: any) => c.name === 'ICT-S3' || c.code === 'CRS-131');

  // Prefix counters
  const prefixCounters: Record<string, number> = {
    A: 0, B: 0, C: 0, D: 0, E: 0, F: 0, G: 0, H: 0, I: 0
  };

  // Find max codes
  for (const t of trainees) {
    if (t.code && /^[A-Z]\d{3,}$/i.test(t.code)) {
      const p = t.code.charAt(0).toUpperCase();
      const num = parseInt(t.code.slice(1), 10);
      if (!isNaN(num) && prefixCounters[p] !== undefined) {
        prefixCounters[p] = Math.max(prefixCounters[p], num);
      }
    }
  }

  console.log('Initial prefix counters:', prefixCounters);

  let modifiedCount = 0;

  for (const t of trainees) {
    let changed = false;
    let code = (t.code || '').trim();
    let grade = t.grade || '';
    let course = courses.find((c: any) => c.id === t.courseId || (t.courseIds && t.courseIds.includes(c.id)));
    let group = groups.find((g: any) => g.id === t.groupId);
    const branchId = t.branchId || 'branch-1';

    // 1. Infer grade if missing
    if (!grade) {
      if (code.startsWith('A') || (course && course.name === 'ICT4')) grade = 'الصف الرابع الابتدائي';
      else if (code.startsWith('B') || (course && course.name === 'ICT5')) grade = 'الصف الخامس الابتدائي';
      else if (code.startsWith('C') || (course && course.name === 'ICT6')) grade = 'الصف السادس الابتدائي';
      else if (code.startsWith('D') || (course && (course.name === 'ICT-P1' || course.name.includes('الأول الإعدادي')))) grade = 'الصف الأول الإعدادي';
      else if (code.startsWith('E') || (course && (course.name === 'ICT-P2' || course.name.includes('الثاني الإعدادي')))) grade = 'الصف الثاني الإعدادي';
      else if (code.startsWith('F') || (course && (course.name === 'ICT-P3' || course.name.includes('الثالث الإعدادي')))) grade = 'الصف الثالث الإعدادي';
      else if (code.startsWith('G') || (course && course.name === 'ICT-S1')) grade = 'الصف الأول الثانوي';
      else if (code.startsWith('H') || (course && course.name === 'ICT-S2')) grade = 'الصف الثاني الثانوي';
      else if (code.startsWith('I') || (course && course.name === 'ICT-S3')) grade = 'الصف الثالث الثانوي';
      
      if (grade) {
        t.grade = grade;
        changed = true;
      }
    }

    // 2. Fix 6th grade students who were misassigned to ICT-S2 (Secondary 2)
    const isSixthGrade = grade.includes('سادس') || grade.includes('6') || code.startsWith('C');
    if (isSixthGrade && (course?.name === 'ICT-S2' || t.courseId === ictS2?.id)) {
      console.log(`Fixing Course for 6th Grade: ${t.fullName} (${t.code})`);
      t.courseId = ict6.id;
      t.courseIds = [ict6.id];
      course = ict6;
      t.grade = 'الصف السادس الابتدائي';
      grade = 'الصف السادس الابتدائي';
      changed = true;
    }

    // 3. Fix specific students
    if (t.fullName.includes('رودي محمد شعبان') && (course?.name === 'ICT6' || t.courseId === ict6?.id)) {
      t.grade = 'الصف السادس الابتدائي';
      grade = 'الصف السادس الابتدائي';
      course = ict6;
      t.courseId = ict6.id;
      t.courseIds = [ict6.id];
      changed = true;
    }

    if (t.fullName.includes('مهاب هانى احمد موسى') && (course?.name === 'ICT-P1' || t.courseId === ictP1?.id)) {
      t.grade = 'الصف الأول الإعدادي';
      grade = 'الصف الأول الإعدادي';
      course = ictP1;
      t.courseId = ictP1.id;
      t.courseIds = [ictP1.id];
      changed = true;
    }

    if (t.fullName.includes('آيه محسن محمد فرحات') && course?.name === 'ICT-S1') {
      t.grade = 'الصف الأول الثانوي';
      grade = 'الصف الأول الثانوي';
      changed = true;
    }

    // 4. Ensure courseId / courseIds is set properly
    if (!t.courseId && course) {
      t.courseId = course.id;
      t.courseIds = [course.id];
      changed = true;
    } else if (t.courseId && (!t.courseIds || t.courseIds.length === 0)) {
      t.courseIds = [t.courseId];
      changed = true;
    }

    // 5. Fix Trainee Code Prefix to match Grade
    const expectedPrefix = resolveGradePrefix(grade || course?.name);
    const currentPrefix = code ? code.charAt(0).toUpperCase() : '';

    if (expectedPrefix && currentPrefix !== expectedPrefix && code !== 'X001') {
      prefixCounters[expectedPrefix] = (prefixCounters[expectedPrefix] || 0) + 1;
      const nextNum = prefixCounters[expectedPrefix];
      const newCode = `${expectedPrefix}${nextNum.toString().padStart(3, '0')}`;
      console.log(`Re-coding ${t.fullName}: ${code} -> ${newCode} (${grade})`);
      t.code = newCode;
      code = newCode;
      changed = true;
    }

    // 6. Fix Group linking: Ensure group belongs to trainee's course and branch
    if (course) {
      const currentGroup = groups.find((g: any) => g.id === t.groupId);
      if (!currentGroup || currentGroup.courseId !== course.id) {
        let matchingGroup = groups.find((g: any) => g.courseId === course.id && g.branchId === branchId);
        if (!matchingGroup) {
          matchingGroup = groups.find((g: any) => g.courseId === course.id);
        }
        if (matchingGroup) {
          console.log(`Fixing Group for ${t.fullName}: old=${t.groupId} -> new=${matchingGroup.name} (${matchingGroup.id})`);
          t.groupId = matchingGroup.id;
          changed = true;
        }
      }
    }

    if (changed) {
      modifiedCount++;
    }
  }

  // Write to database.json
  fs.writeFileSync(dbPath, JSON.stringify(dbData, null, 2), 'utf8');
  console.log(`Saved database.json with ${modifiedCount} updated trainees.`);

  // Write batch to Firestore if accessible
  try {
    const batch = adminDb.batch();
    for (const t of trainees) {
      const docRef = adminDb.collection('trainees').doc(t.id);
      batch.set(docRef, t, { merge: true });
    }
    await batch.commit();
    console.log('Successfully committed updates to Firestore in batch.');
  } catch (err: any) {
    console.log('Firestore batch commit note:', err.message);
  }
}

repair();
