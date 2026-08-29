const fs = require('fs');
const path = require('path');

const viewsDir = 'src/views';
const files = fs.readdirSync(viewsDir).filter(f => f.endsWith('.tsx'));

for (const file of files) {
  const filePath = path.join(viewsDir, file);
  let content = fs.readFileSync(filePath, 'utf-8');
  
  // Remove cloudDb.sync* calls
  content = content.replace(/await cloudDb\.sync[a-zA-Z]+\([^)]+\);/g, '');
  content = content.replace(/cloudDb\.sync[a-zA-Z]+\([^)]+\)\.catch\(\(\) => \{\}\);/g, '');
  content = content.replace(/await cloudDb\.delete[a-zA-Z]+\([^)]+\);/g, '');
  content = content.replace(/cloudDb\.delete[a-zA-Z]+\([^)]+\)\.catch\(\(\) => \{\}\);/g, '');
  
  // Remove imports if cloudDb is no longer used
  if (!content.includes('cloudDb.')) {
    content = content.replace(/import \{ cloudDb \} from '\.\.\/services\/cloudDatabase';\n?/g, '');
  }
  
  fs.writeFileSync(filePath, content, 'utf-8');
}

console.log("Views cleaned of direct cloudDb writes/deletes for unified architecture.");
