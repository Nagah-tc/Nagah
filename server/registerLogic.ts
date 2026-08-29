import { adminDb } from './firebaseAdmin';
import { Request, Response } from 'express';

export async function handlePublicRegister(req: Request, res: Response) {
  try {
    const data = req.body;
    if (!data.fullName || !data.phone || !data.grade) {
      return res.status(400).json({ error: 'الاسم ورقم الهاتف والصف حقول إجبارية' });
    }

    const cleanFullName = String(data.fullName).trim();
    const cleanPhone = String(data.phone).trim();
    const phoneDigits = cleanPhone.replace(/\D/g, '').slice(-10);
    const branchId = data.branchId || 'branch-1';
    
    // Check existing by normalized phone or exact full name
    const allTraineesSnap = await adminDb.collection('trainees').get();
    let existingTrainee: any = null;
    
    for (const docSnap of allTraineesSnap.docs) {
      const tData = docSnap.data();
      const tPhoneDigits = String(tData.phone || '').replace(/\D/g, '').slice(-10);
      const tParentPhoneDigits = String(tData.parentPhone || '').replace(/\D/g, '').slice(-10);
      
      if ((phoneDigits && phoneDigits.length >= 8 && (tPhoneDigits === phoneDigits || tParentPhoneDigits === phoneDigits)) ||
          (tData.fullName && tData.fullName.trim().toLowerCase() === cleanFullName.toLowerCase())) {
        existingTrainee = tData;
        break;
      }
    }

    if (existingTrainee) {
      return res.json({
        success: true,
        message: 'أهلاً بك مجدداً! بياناتك مسجلة بالفعل لدينا مسبقاً بنجاح.',
        traineeCode: existingTrainee.code,
        traineeName: existingTrainee.fullName,
        groupName: existingTrainee.groupName || '',
        courseName: existingTrainee.courseName || ''
      });
    }

    const courseId = data.courseId;
    let targetCourse: any = null;
    let targetGroup: any = null;

    if (courseId) {
      const courseDoc = await adminDb.collection('courses').doc(courseId).get();
      targetCourse = courseDoc.data();
    } else {
      // Query all courses in Firestore and match smartly based on grade and track
      const coursesSnap = await adminDb.collection('courses').get();
      const allCourses = coursesSnap.docs.map(d => d.data());
      
      const grade = String(data.grade || '').trim();
      const isLanguages = data.track === 'لغات';
      const normGrade = grade.toLowerCase();

      // Keywords map for grade matching against course names/codes
      const getGradeKeywords = (g: string): string[] => {
        if (g.includes('رابع') || g.includes('4')) return ['4', 'ict4', 'ict-p1', 'رابع'];
        if (g.includes('خامس') || g.includes('5')) return ['5', 'ict5', 'ict-p2', 'خامس'];
        if (g.includes('سادس') || g.includes('6')) return ['6', 'ict6', 'ict-p3', 'سادس'];
        if (g.includes('أول إعدادي') || g.includes('الاول الاعدادي') || g.includes('1 إعدادي')) return ['s1', 'أول إعدادي', 'الأول الإعدادي', '1 إعدادي'];
        if (g.includes('ثاني إعدادي') || g.includes('الثاني الاعدادي') || g.includes('2 إعدادي')) return ['s2', 'ثاني إعدادي', 'الثاني الإعدادي', '2 إعدادي'];
        if (g.includes('ثالث إعدادي') || g.includes('الثالث الاعدادي') || g.includes('3 إعدادي')) return ['s3', 'ثالث إعدادي', 'الثالث الإعدادي', '3 إعدادي'];
        if (g.includes('ثانوي')) return ['ثانوي', 'sec', 'ثانوية'];
        return [g.replace(/[\(\)\s\-]/g, '').toLowerCase()];
      };

      const keywords = getGradeKeywords(normGrade);

      let matches = allCourses.filter(c => {
        const cName = String(c.name || '').toLowerCase();
        const cCode = String(c.code || '').toLowerCase();
        const combined = `${cName} ${cCode}`;
        
        const matchesGrade = keywords.some(kw => combined.includes(kw.toLowerCase()));
        if (!matchesGrade) return false;
        
        if (isLanguages) {
          return cName.includes('لغات') || cName.includes('languages') || cName.includes('ict') || cCode.includes('p') || cCode.includes('s');
        } else {
          return !cName.includes('لغات') || cName.includes('عربي');
        }
      });

      if (matches.length === 0) {
        // Fallback 1: Match grade keywords without track strictness
        matches = allCourses.filter(c => {
          const combined = `${c.name || ''} ${c.code || ''}`.toLowerCase();
          return keywords.some(kw => combined.includes(kw.toLowerCase()));
        });
      }

      if (matches.length === 0 && allCourses.length > 0) {
        // Fallback 2: Pick first active course
        matches = [allCourses[0]];
      }

      if (matches.length > 0) {
        targetCourse = matches[0];
      }
    }

    if (!targetCourse) {
      return res.status(400).json({ error: 'لم يتم العثور على الدورة المطلوبة. يرجى التواصل مع إدارة المركز.' });
    }

    // Find group - First check the specific branch
    const groupsSnap = await adminDb.collection('groups')
      .where('courseId', '==', targetCourse.id)
      .where('branchId', '==', branchId).get();

    for (const doc of groupsSnap.docs) {
      const g = doc.data();
      const enrolledSnap = await adminDb.collection('trainees')
        .where('groupId', '==', g.id).get();
      if (enrolledSnap.size < (g.maxCapacity || 30)) {
        targetGroup = g;
        break;
      }
    }

    // Fallback 1: If no available group in selected branch, check ANY branch for this course
    if (!targetGroup) {
      const allGroupsSnap = await adminDb.collection('groups')
        .where('courseId', '==', targetCourse.id).get();
      
      for (const doc of allGroupsSnap.docs) {
        const g = doc.data();
        const enrolledSnap = await adminDb.collection('trainees')
          .where('groupId', '==', g.id).get();
        if (enrolledSnap.size < (g.maxCapacity || 30)) {
          targetGroup = g;
          break;
        }
      }
    }

    // Fallback 2: If there's still no group, find the first group for this course even if full
    if (!targetGroup) {
      const fallbackSnap = await adminDb.collection('groups')
        .where('courseId', '==', targetCourse.id).get();
      if (!fallbackSnap.empty) {
        targetGroup = fallbackSnap.docs[0].data();
      }
    }

    if (!targetGroup) {
      return res.status(400).json({ error: 'لا توجد مجموعة متاحة مطابقة للبيانات الحالية. جميع المجموعات ممتلئة أو غير معرّفة.' });
    }

    // Generate Code
    let p = 'A';
    const settingsSnap = await adminDb.collection('system').doc('settings').get();
    if (settingsSnap.exists) {
      const prefixes = settingsSnap.data()?.gradePrefixes || {};
      let rawPrefix = prefixes[data.grade] || 'A';
      // اجبار البادئة على أن تكون أول حرف إنجليزي فقط وكبير
      const letterMatch = String(rawPrefix).match(/[a-zA-Z]/);
      p = letterMatch ? letterMatch[0].toUpperCase() : 'A';
    }

    // Find max code for this prefix
    const allTrainees = await adminDb.collection('trainees').get();
    let maxNum = 0;
    const regex = new RegExp(`^${p}(\\d{3,})$`, 'i');
    for (const t of allTrainees.docs) {
      const c = t.data().code;
      if (c) {
        const m = c.match(regex);
        if (m) {
          const num = parseInt(m[1], 10);
          if (num > maxNum) maxNum = num;
        }
      }
    }
    const nextNum = maxNum + 1;
    const newCode = `${p}${nextNum.toString().padStart(3, '0')}`;

    const newTrainee = {
      id: 'trainee-' + Date.now(),
      code: newCode,
      fullName: cleanFullName,
      phone: cleanPhone,
      parentPhone: data.parentPhone || cleanPhone,
      parentName: data.parentName || '',
      nationalId: data.nationalId || '',
      branchId: branchId,
      courseId: targetCourse.id,
      courseIds: [targetCourse.id],
      groupId: targetGroup.id,
      trainerId: targetGroup.trainerId || targetCourse.trainerId || '',
      gender: data.gender || 'male',
      registrationDate: new Date().toISOString().split('T')[0],
      status: 'active',
      feeAmount: targetCourse.price || 500,
      discountAmount: 0,
      netAmount: targetCourse.price || 500,
      paidAmount: 0,
      remainingAmount: targetCourse.price || 500,
      totalPoints: 0,
      points: 0,
      photoUrl: data.photoUrl || '',
      notes: '[طالب حقيقي - تسجيل ذاتي عبر الرابط الخارجي]'
    };

    await adminDb.collection('trainees').doc(newTrainee.id).set(newTrainee);

    return res.json({
      success: true,
      traineeCode: newCode,
      traineeName: newTrainee.fullName,
      groupName: targetGroup.name,
      courseName: targetCourse.name,
      branchName: branchId
    });
  } catch (err: any) {
    console.error(err);
    res.status(500).json({ error: err.message || 'Internal Server Error' });
  }
}
