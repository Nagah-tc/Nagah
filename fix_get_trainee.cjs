const fs = require('fs');

let content = fs.readFileSync('server/routes.ts', 'utf-8');

const regex = /apiRouter\.get\('\/trainees\/:id',\s*(?:async\s*)?\(req[^\{]*\{/;
const match = content.match(regex);
if (match) {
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
    const replacement = `apiRouter.get('/trainees/:id', async (req: Request, res: Response) => {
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
    content = content.substring(0, startIndex) + replacement + content.substring(endIndex);
    fs.writeFileSync('server/routes.ts', content, 'utf-8');
    console.log("Updated GET /trainees/:id successfully.");
  }
}
