import * as fs from 'fs';
import * as path from 'path';
import { adminDb } from '../server/firebaseAdmin';

async function finalAuditAndFix() {
  const dbPath = path.join(process.cwd(), 'data', 'database.json');
  const db = JSON.parse(fs.readFileSync(dbPath, 'utf8'));

  const courses = db.courses || [];
  const groups = db.groups || [];
  const trainees = db.trainees || [];

  const ict4 = courses.find((c: any) => c.name === 'ICT4');
  const ict5 = courses.find((c: any) => c.name === 'ICT5');
  const ict6 = courses.find((c: any) => c.name === 'ICT6');
  const ictP1 = courses.find((c: any) => c.name === 'ICT-P1');
  const ictP2 = courses.find((c: any) => c.name === 'ICT-P2');
  const ictP3 = courses.find((c: any) => c.name === 'ICT-P3');
  const ictS1 = courses.find((c: any) => c.name === 'ICT-S1');
  const ictS2 = courses.find((c: any) => c.name === 'ICT-S2');
  const ictS3 = courses.find((c: any) => c.name === 'ICT-S3');

  // Find ict6 groups
  const ict6GrpB1 = groups.find((g: any) => g.courseId === ict6?.id && g.branchId === 'branch-1') || groups.find((g: any) => g.courseId === ict6?.id);
  const ict6GrpB2 = groups.find((g: any) => g.courseId === ict6?.id && g.branchId === 'branch-2') || ict6GrpB1;

  let fixed = 0;

  for (const t of trainees) {
    let changed = false;

    // 1. If 6th grade but course is ICT-S2 (Secondary 2)
    if (t.grade === 'الصف السادس الابتدائي' || (t.code && t.code.startsWith('C'))) {
      if (t.courseId === ictS2?.id || !t.courseId) {
        t.courseId = ict6.id;
        t.courseIds = [ict6.id];
        t.grade = 'الصف السادس الابتدائي';
        t.groupId = (t.branchId === 'branch-2' ? ict6GrpB2 : ict6GrpB1)?.id || t.groupId;
        changed = true;
      }
    }

    // 2. If student is "انس محمد فتحي مبروك عبدربه" (A018) -> grade was set to 4th primary or 6th primary
    if (t.fullName.includes('انس محمد فتحي')) {
      if (t.courseId === ictS2?.id) {
        t.courseId = ict4.id;
        t.courseIds = [ict4.id];
        t.grade = 'الصف الرابع الابتدائي';
        changed = true;
      }
    }

    if (changed) {
      fixed++;
      console.log(`[FIXED] Trainee: ${t.fullName} (${t.code}) -> Course: ${courses.find((c: any) => c.id === t.courseId)?.name}, Group: ${t.groupId}`);
    }
  }

  fs.writeFileSync(dbPath, JSON.stringify(db, null, 2), 'utf8');
  console.log(`Saved ${fixed} fixes in database.json`);

  try {
    const batch = adminDb.batch();
    for (const t of trainees) {
      batch.set(adminDb.collection('trainees').doc(t.id), t, { merge: true });
    }
    await batch.commit();
    console.log('Committed all trainees to Firestore.');
  } catch (e: any) {
    console.log('Firestore sync note:', e.message);
  }
}

finalAuditAndFix();
