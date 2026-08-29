const fs = require('fs');

let content = fs.readFileSync('server/routes.ts', 'utf-8');

// 1. Add DAL imports if not present
if (!content.includes("import { TraineeRepo, BranchRepo, CourseRepo, GroupRepo, TrainerRepo }")) {
  content = content.replace("import { adminDb } from './firebaseAdmin';", "import { adminDb } from './firebaseAdmin';\nimport { TraineeRepo, BranchRepo, CourseRepo, GroupRepo, TrainerRepo } from './data';");
}

function replaceBlock(endpointRegex, replacement) {
  const match = content.match(endpointRegex);
  if (!match) {
    console.log("Could not find " + endpointRegex);
    return;
  }
  const startIndex = match.index;
  let openBraces = 0, started = false, endIndex = -1;
  for (let i = startIndex; i < content.length; i++) {
    if (content[i] === '{') { openBraces++; started = true; }
    else if (content[i] === '}') {
      openBraces--;
      if (started && openBraces === 0) {
        if (content.substring(i + 1, i + 5).startsWith(');')) endIndex = i + 3;
        else if (content.substring(i + 1, i + 5).startsWith(')')) endIndex = i + 2;
        else endIndex = i + 1;
        break;
      }
    }
  }
  if (endIndex !== -1) {
    content = content.substring(0, startIndex) + replacement + content.substring(endIndex);
    console.log("Replaced successfully: " + endpointRegex);
  } else {
    console.log("Could not find end of block for " + endpointRegex);
  }
}

// ---------------- BRANCHES ----------------
replaceBlock(/apiRouter\.get\('\/branches',\s*(?:async\s*)?\(req[^\{]*\{/, `apiRouter.get('/branches', async (req: Request, res: Response) => {
  try {
    const list = await BranchRepo.getAll();
    res.json(list);
  } catch(e: any) { res.status(500).json({ success: false, error: e.message }); }
});`);

replaceBlock(/apiRouter\.post\('\/branches',\s*(?:async\s*)?\(req[^\{]*\{/, `apiRouter.post('/branches', async (req: Request, res: Response) => {
  try {
    const { name, code, address, phone, managerName } = req.body;
    if (!name || !code) return res.status(400).json({ success: false, error: 'اسم الفرع والكود مطلوبان' });
    const id = 'branch-' + Date.now();
    const newBranch = {
      name: name.trim(), code: code.trim().toUpperCase(),
      address: address || '', phone: phone || '', managerName: managerName || '',
      status: 'active' as const, createdAt: new Date().toISOString()
    };
    const created = await BranchRepo.create(id, newBranch);
    res.json({ success: true, branch: created });
  } catch(e: any) { res.status(500).json({ success: false, error: e.message }); }
});`);

replaceBlock(/apiRouter\.put\('\/branches\/:id',\s*(?:async\s*)?\(req[^\{]*\{/, `apiRouter.put('/branches/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { name, code, address, phone, managerName, status } = req.body;
    const update: any = {};
    if (name) update.name = name;
    if (code) update.code = code;
    if (address !== undefined) update.address = address;
    if (phone !== undefined) update.phone = phone;
    if (managerName !== undefined) update.managerName = managerName;
    if (status) update.status = status;
    const updated = await BranchRepo.update(id, update);
    res.json({ success: true, branch: updated });
  } catch(e: any) { res.status(500).json({ success: false, error: e.message }); }
});`);

replaceBlock(/apiRouter\.delete\('\/branches\/:id',\s*(?:async\s*)?\(req[^\{]*\{/, `apiRouter.delete('/branches/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    await BranchRepo.delete(id);
    res.json({ success: true });
  } catch(e: any) { res.status(500).json({ success: false, error: e.message }); }
});`);

// ---------------- COURSES ----------------
replaceBlock(/apiRouter\.get\('\/courses',\s*(?:async\s*)?\(req[^\{]*\{/, `apiRouter.get('/courses', async (req: Request, res: Response) => {
  try {
    const list = await CourseRepo.getAll();
    res.json(list);
  } catch(e: any) { res.status(500).json({ success: false, error: e.message }); }
});`);

replaceBlock(/apiRouter\.post\('\/courses',\s*(?:async\s*)?\(req[^\{]*\{/, `apiRouter.post('/courses', async (req: Request, res: Response) => {
  try {
    const data = req.body;
    if (!data.name || !data.code || !data.branchId) return res.status(400).json({ success: false, error: 'الاسم والكود والفرع حقول إجبارية' });
    const id = 'crs-' + Date.now();
    const created = await CourseRepo.create(id, { ...data, status: data.status || 'active' });
    res.json({ success: true, course: created });
  } catch(e: any) { res.status(500).json({ success: false, error: e.message }); }
});`);

replaceBlock(/apiRouter\.put\('\/courses\/:id',\s*(?:async\s*)?\(req[^\{]*\{/, `apiRouter.put('/courses/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const updated = await CourseRepo.update(id, req.body);
    res.json({ success: true, course: updated });
  } catch(e: any) { res.status(500).json({ success: false, error: e.message }); }
});`);

replaceBlock(/apiRouter\.delete\('\/courses\/:id',\s*(?:async\s*)?\(req[^\{]*\{/, `apiRouter.delete('/courses/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    await CourseRepo.delete(id);
    res.json({ success: true });
  } catch(e: any) { res.status(500).json({ success: false, error: e.message }); }
});`);

// ---------------- GROUPS ----------------
replaceBlock(/apiRouter\.get\('\/groups',\s*(?:async\s*)?\(req[^\{]*\{/, `apiRouter.get('/groups', async (req: Request, res: Response) => {
  try {
    const list = await GroupRepo.getAll();
    res.json(list);
  } catch(e: any) { res.status(500).json({ success: false, error: e.message }); }
});`);

replaceBlock(/apiRouter\.post\('\/groups',\s*(?:async\s*)?\(req[^\{]*\{/, `apiRouter.post('/groups', async (req: Request, res: Response) => {
  try {
    const data = req.body;
    if (!data.name || !data.courseId || !data.branchId) return res.status(400).json({ success: false, error: 'الاسم والدورة والفرع حقول إجبارية' });
    const id = 'grp-' + Date.now();
    const created = await GroupRepo.create(id, { ...data, status: data.status || 'active' });
    res.json({ success: true, group: created });
  } catch(e: any) { res.status(500).json({ success: false, error: e.message }); }
});`);

replaceBlock(/apiRouter\.put\('\/groups\/:id',\s*(?:async\s*)?\(req[^\{]*\{/, `apiRouter.put('/groups/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const updated = await GroupRepo.update(id, req.body);
    res.json({ success: true, group: updated });
  } catch(e: any) { res.status(500).json({ success: false, error: e.message }); }
});`);

replaceBlock(/apiRouter\.delete\('\/groups\/:id',\s*(?:async\s*)?\(req[^\{]*\{/, `apiRouter.delete('/groups/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    await GroupRepo.delete(id);
    res.json({ success: true });
  } catch(e: any) { res.status(500).json({ success: false, error: e.message }); }
});`);

// ---------------- TRAINERS ----------------
replaceBlock(/apiRouter\.get\('\/trainers',\s*(?:async\s*)?\(req[^\{]*\{/, `apiRouter.get('/trainers', async (req: Request, res: Response) => {
  try {
    const list = await TrainerRepo.getAll();
    res.json(list);
  } catch(e: any) { res.status(500).json({ success: false, error: e.message }); }
});`);

replaceBlock(/apiRouter\.post\('\/trainers',\s*(?:async\s*)?\(req[^\{]*\{/, `apiRouter.post('/trainers', async (req: Request, res: Response) => {
  try {
    const data = req.body;
    if (!data.name || !data.phone) return res.status(400).json({ success: false, error: 'الاسم ورقم الهاتف مطلوبان' });
    const id = 'trainer-' + Date.now();
    const created = await TrainerRepo.create(id, { ...data, status: data.status || 'active' });
    res.json({ success: true, trainer: created });
  } catch(e: any) { res.status(500).json({ success: false, error: e.message }); }
});`);

replaceBlock(/apiRouter\.put\('\/trainers\/:id',\s*(?:async\s*)?\(req[^\{]*\{/, `apiRouter.put('/trainers/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const updated = await TrainerRepo.update(id, req.body);
    res.json({ success: true, trainer: updated });
  } catch(e: any) { res.status(500).json({ success: false, error: e.message }); }
});`);

// I need to find the DELETE for trainers safely. It failed last time, let's look for it manually in code.
replaceBlock(/apiRouter\.delete\('\/trainers\/:id',\s*(?:async\s*)?\(req[^\{]*\{/, `apiRouter.delete('/trainers/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    await TrainerRepo.delete(id);
    res.json({ success: true });
  } catch(e: any) { res.status(500).json({ success: false, error: e.message }); }
});`);

// ---------------- TRAINEES ----------------
replaceBlock(/apiRouter\.get\('\/trainees',\s*(?:async\s*)?\(req[^\{]*\{/, `apiRouter.get('/trainees', async (req: Request, res: Response) => {
  try {
    let list = await TraineeRepo.getAll();
    
    const { branchId, courseId, groupId, trainerId, status, search } = req.query;
    if (branchId && branchId !== 'all') list = list.filter(t => t.branchId === branchId);
    if (courseId && courseId !== 'all') list = list.filter(t => t.courseId === courseId || (Array.isArray(t.courseIds) && t.courseIds.includes(courseId)));
    if (groupId && groupId !== 'all') list = list.filter(t => t.groupId === groupId);
    if (trainerId && trainerId !== 'all') list = list.filter(t => t.trainerId === trainerId);
    if (status && status !== 'all') list = list.filter(t => t.status === status);
    if (search) {
      const s = String(search).toLowerCase();
      list = list.filter(t => 
        (t.fullName && t.fullName.toLowerCase().includes(s)) ||
        (t.phone && t.phone.includes(s)) ||
        (t.code && String(t.code).toLowerCase().includes(s)) ||
        (t.parentPhone && t.parentPhone.includes(s))
      );
    }
    // Return flat list to match current UI expectations which usually just expects an array.
    res.json(list);
  } catch(e: any) { res.status(500).json({ success: false, error: e.message }); }
});`);

replaceBlock(/apiRouter\.post\('\/trainees',\s*(?:async\s*)?\(req[^\{]*\{/, `apiRouter.post('/trainees', async (req: Request, res: Response) => {
  try {
    const data = req.body;
    if (!data.fullName || !data.branchId) return res.status(400).json({ success: false, error: 'الاسم والفرع مطلوبان' });

    let code = data.code?.trim();
    if (!code) {
      let prefix = 'A';
      try {
        const sys = await adminDb.collection('system').doc('settings').get();
        if (sys.exists) {
          const course = await CourseRepo.getById(data.courseId || '');
          const grade = course ? course.name : '';
          prefix = sys.data()?.gradePrefixes?.[grade] || 'A';
          const match = String(prefix).match(/[a-zA-Z]/);
          prefix = match ? match[0].toUpperCase() : 'A';
        }
      } catch(e) {}
      
      const list = await TraineeRepo.getAll();
      let maxNum = 0;
      const regex = new RegExp('^' + prefix + '(\\\\d{3,})$', 'i');
      list.forEach(t => {
        const c = t.code;
        if (c) {
          const m = c.match(regex);
          if (m) {
            const num = parseInt(m[1], 10);
            if (num > maxNum) maxNum = num;
          }
        }
      });
      code = \`\${prefix}\${(maxNum + 1).toString().padStart(3, '0')}\`;
    }

    const traineeId = 'trainee-' + Date.now() + '-' + Math.random().toString(36).substr(2, 4);
    const feeAmount = Number(data.feeAmount) || 0;
    const discountAmount = Number(data.discountAmount) || 0;
    const netAmount = Math.max(0, feeAmount - discountAmount);
    const paidAmount = Number(data.paidAmount) || 0;
    const remainingAmount = Math.max(0, netAmount - paidAmount);

    const created = await TraineeRepo.create(traineeId, {
      ...data, code,
      feeAmount, discountAmount, netAmount, paidAmount, remainingAmount,
      createdAt: new Date().toISOString()
    });
    res.json({ success: true, trainee: created });
  } catch(e: any) { res.status(500).json({ success: false, error: e.message }); }
});`);

replaceBlock(/apiRouter\.put\('\/trainees\/:id',\s*(?:async\s*)?\(req[^\{]*\{/, `apiRouter.put('/trainees/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const updated = await TraineeRepo.update(id, req.body);
    res.json({ success: true, trainee: updated });
  } catch(e: any) { res.status(500).json({ success: false, error: e.message }); }
});`);

replaceBlock(/apiRouter\.delete\('\/trainees\/:id',\s*(?:async\s*)?\(req[^\{]*\{/, `apiRouter.delete('/trainees/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    await TraineeRepo.delete(id);
    res.json({ success: true });
  } catch(e: any) { res.status(500).json({ success: false, error: e.message }); }
});`);

fs.writeFileSync('server/routes.ts', content, 'utf-8');
console.log("Phase 1 routes updated.");
