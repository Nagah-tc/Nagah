const fs = require('fs');
let code = fs.readFileSync('server/routes.ts', 'utf8');

// Add fs import
if (!code.includes("import fs from 'fs';")) {
  code = code.replace(/import os from 'os';/, "import os from 'os';\nimport fs from 'fs';");
}

// Fix settings initialization
code = code.replace(/if \(\!dbData\.settings\) dbData\.settings \= \{\};/, "if (!dbData.settings) dbData.settings = { centerName: 'مركز النجاح' } as any;");

fs.writeFileSync('server/routes.ts', code);
