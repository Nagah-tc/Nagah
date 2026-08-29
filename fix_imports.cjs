const fs = require('fs');

function addApiImport(file) {
  let content = fs.readFileSync(file, 'utf-8');
  if (!content.includes("import { api } from '../services/api';")) {
    content = "import { api } from '../services/api';\n" + content;
    fs.writeFileSync(file, content, 'utf-8');
  }
}

addApiImport('src/views/PublicRegistrationView.tsx');
addApiImport('src/views/PublicStudentPortalView.tsx');
