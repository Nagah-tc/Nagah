const fs = require('fs');

let content = fs.readFileSync('server/routes.ts', 'utf-8');

// Patch 1: POST /finance/payments
content = content.replace(
  /apiRouter\.post\('\/finance\/payments', \(req: Request, res: Response\) => \{/g,
  "apiRouter.post('/finance/payments', async (req: Request, res: Response) => {"
);

// Patch 2: PUT /finance/payments/:id/approve
content = content.replace(
  /apiRouter\.put\('\/finance\/payments\/:id\/approve', \(req: Request, res: Response\) => \{/g,
  "apiRouter.put('/finance/payments/:id/approve', async (req: Request, res: Response) => {"
);

// Patch 3: DELETE /finance/payments/:id
content = content.replace(
  /apiRouter\.delete\('\/finance\/payments\/:id', \(req: Request, res: Response\) => \{/g,
  "apiRouter.delete('/finance/payments/:id', async (req: Request, res: Response) => {"
);

// General replacer for the find
content = content.replace(/const trainee = db\.getData\(\)\.trainees\.find\(t => t\.id === ([a-zA-Z0-9_.]+)\);/g, "const trainee = await TraineeRepo.getById($1);");
content = content.replace(/const student = db\.getData\(\)\.trainees\.find\(t => t\.id === ([a-zA-Z0-9_.]+)\);/g, "const student = await TraineeRepo.getById($1);");

// POST /attendance/batch is also important!
content = content.replace(
  /apiRouter\.post\('\/attendance\/batch', \(req: Request, res: Response\) => \{/g,
  "apiRouter.post('/attendance/batch', async (req: Request, res: Response) => {"
);

// We need to fix the loop in attendance batch if it uses student. Wait! The loop inside attendance has `const student = db.getData().trainees.find...`
// Since it's inside a for...of loop, using await is perfectly valid!

fs.writeFileSync('server/routes.ts', content, 'utf-8');
console.log("Patched sync routes to async and updated lookups");
