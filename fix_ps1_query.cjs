const fs = require('fs');
let content = fs.readFileSync('server/routes.ts', 'utf8');

content = content.replace(
  "apiRouter.get('/download/lab-agent-ps1', (req: Request, res: Response) => {",
  "apiRouter.get('/download/lab-agent-ps1', (req: Request, res: Response) => {\n  const branchId = req.query.branchId || 'branch-1';\n  const labName = req.query.labName || 'صالة المعمل';"
);

content = content.replace(
  /\$BranchId = "branch-1"/,
  '$BranchId = "${branchId}"'
);

content = content.replace(
  /\$LabName = "صالة المعمل"/,
  '$LabName = "${labName}"'
);

fs.writeFileSync('server/routes.ts', content);
