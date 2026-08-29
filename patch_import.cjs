const fs = require('fs');

let content = fs.readFileSync('server/routes.ts', 'utf-8');

// Patch bulk-import to be async
content = content.replace(
  /apiRouter\.post\('\/trainees\/bulk-import', \(req: Request, res: Response\) => \{/g,
  "apiRouter.post('/trainees/bulk-import', async (req: Request, res: Response) => {"
);

// Replace db.getData().trainees.push(newT); with await TraineeRepo.create(newT.id, newT);
content = content.replace(/db\.getData\(\)\.trainees\.push\(newT\);/g, "await TraineeRepo.create(newT.id, newT);");

fs.writeFileSync('server/routes.ts', content, 'utf-8');
console.log("Patched bulk-import route to write to Firestore.");
