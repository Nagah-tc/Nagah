const fs = require('fs');
let content = fs.readFileSync('src/views/DevicesView.tsx', 'utf8');

// Update generatedPs1Script
content = content.replace(
  'Invoke-RestMethod -Uri "\\${window.location.origin}/api/download/lab-agent-ps1"',
  'Invoke-RestMethod -Uri "\\${window.location.origin}/api/download/lab-agent-ps1?branchId=\\${installerBranchId}&labName=\\${installerLabName}"'
);

// Update href for download buttons
content = content.replace(
  'href="/api/download/lab-agent-bat"',
  'href={`/api/download/lab-agent-bat?branchId=${installerBranchId}&labName=${installerLabName}`}'
);

content = content.replace(
  'const url = URL.createObjectURL(blob);',
  `// Fetch specific url
                      const specificPs1Url = \`/api/download/lab-agent-ps1?branchId=\${installerBranchId}&labName=\${installerLabName}\`;
                      fetch(specificPs1Url).then(r => r.blob()).then(blob => {
                        const url = URL.createObjectURL(blob);
                        const a = document.createElement('a');
                        a.href = url;
                        a.download = 'NagahLabAgentSetup.ps1';
                        a.click();
                        URL.revokeObjectURL(url);
                        showToast('تم تحميل ملف السكريبت NagahLabAgentSetup.ps1 بنجاح 📥', 'success');
                      });
                      return;`
);

fs.writeFileSync('src/views/DevicesView.tsx', content);
