const fs = require('fs');
let code = fs.readFileSync('server/registerLogic.ts', 'utf8');
const lines = code.split('\n');
lines[93] = "    const regex = new RegExp(`^${p}(\\\\d{3,})$`, 'i');";
fs.writeFileSync('server/registerLogic.ts', lines.join('\n'));
