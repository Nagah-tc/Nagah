const fs = require('fs');
let content = fs.readFileSync('server/routes.ts', 'utf-8');

// Fix string cast in GET /trainees
content = content.replace(/branchId !== 'all'\) list = list\.filter\(t => t\.branchId === branchId\);/g, "branchId !== 'all') list = list.filter(t => t.branchId === String(branchId));");

content = content.replace(/apiRouter\.post\('\/finance\/approve-proof', \(req: Request, res: Response\) => \{/g, "apiRouter.post('/finance/approve-proof', async (req: Request, res: Response) => {");

content = content.replace(/apiRouter\.post\('\/finance\/reject-proof', \(req: Request, res: Response\) => \{/g, "apiRouter.post('/finance/reject-proof', async (req: Request, res: Response) => {");

fs.writeFileSync('server/routes.ts', content, 'utf-8');
console.log("Patched proof routes.");
