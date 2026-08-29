const fs = require('fs');
let code = fs.readFileSync('server/routes.ts', 'utf8');

const importReplacement = `import express, { Request, Response } from 'express';
import os from 'os';
import path from 'path';
import crypto from 'crypto';`;

code = code.replace(/import express, \{ Request, Response \} from 'express';\nimport os from 'os';/, importReplacement);

const routeToAdd = `
// Unified File Upload Endpoint (Fallback if Firebase Storage fails)
apiRouter.post('/upload', express.json({ limit: '10mb' }), (req: Request, res: Response) => {
  try {
    const { fileData, fileName } = req.body;
    if (!fileData) return res.status(400).json({ error: 'No file data provided' });
    
    // Extract base64
    const matches = fileData.match(/^data:([A-Za-z-+\/]+);base64,(.+)$/);
    if (!matches || matches.length !== 3) {
      return res.status(400).json({ error: 'Invalid base64 data' });
    }
    
    const buffer = Buffer.from(matches[2], 'base64');
    const safeName = Date.now() + '-' + crypto.randomBytes(4).toString('hex') + path.extname(fileName || '.jpg');
    
    const uploadDir = path.join(process.cwd(), 'public', 'uploads');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    
    fs.writeFileSync(path.join(uploadDir, safeName), buffer);
    
    res.json({ success: true, url: '/uploads/' + safeName });
  } catch(e: any) {
    res.status(500).json({ error: e.message });
  }
});
`;

if (!code.includes("apiRouter.post('/upload'")) {
  code = code.replace(/apiRouter\.post\('\/public\/register', handlePublicRegister\);/, routeToAdd + "\napiRouter.post('/public/register', handlePublicRegister);");
  fs.writeFileSync('server/routes.ts', code);
}
