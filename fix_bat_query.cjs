const fs = require('fs');
let content = fs.readFileSync('server/routes.ts', 'utf8');

content = content.replace(
  "apiRouter.get('/download/lab-agent-bat', (req: Request, res: Response) => {",
  "apiRouter.get('/download/lab-agent-bat', (req: Request, res: Response) => {\n  const branchId = req.query.branchId || 'branch-1';\n  const labName = req.query.labName || 'صالة المعمل';"
);

content = content.replace(
  "Invoke-RestMethod -Uri '${appUrl}/api/download/lab-agent-ps1'",
  "Invoke-RestMethod -Uri '${appUrl}/api/download/lab-agent-ps1?branchId=${branchId}&labName=${labName}'"
);

fs.writeFileSync('server/routes.ts', content);
