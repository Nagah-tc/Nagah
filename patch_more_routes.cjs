const fs = require('fs');

let content = fs.readFileSync('server/routes.ts', 'utf-8');

// Fix bulk-import loop
content = content.replace(/rows\.forEach\(\(r,\s*idx\)\s*=>\s*\{/g, "for (let idx = 0; idx < rows.length; idx++) { const r = rows[idx];");
content = content.replace(/importedList\.push\(newT\);\s*\}\);/g, "importedList.push(newT);\n  }");

// Fix /parent/submit-payment-proof
content = content.replace(/apiRouter\.post\('\/parent\/submit-payment-proof', \(req: Request, res: Response\) => \{/g, "apiRouter.post('/parent/submit-payment-proof', async (req: Request, res: Response) => {");

// Fix /finance/payments/:id/reject
content = content.replace(/apiRouter\.put\('\/finance\/payments\/:id\/reject', \(req: Request, res: Response\) => \{/g, "apiRouter.put('/finance/payments/:id/reject', async (req: Request, res: Response) => {");

// Fix /points/add
content = content.replace(/apiRouter\.post\('\/points\/add', \(req: Request, res: Response\) => \{/g, "apiRouter.post('/points/add', async (req: Request, res: Response) => {");

// Fix /certificates
content = content.replace(/apiRouter\.post\('\/certificates', \(req: Request, res: Response\) => \{/g, "apiRouter.post('/certificates', async (req: Request, res: Response) => {");

fs.writeFileSync('server/routes.ts', content, 'utf-8');
console.log("Patched more routes.");
