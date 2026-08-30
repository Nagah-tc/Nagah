const fs = require('fs');
let content = fs.readFileSync('src/views/DevicesView.tsx', 'utf8');

// We need to replace the generatedPs1Script block.
const startIdx = content.indexOf('const generatedPs1Script = `');
if (startIdx !== -1) {
    const endIdx = content.indexOf('`;\n', startIdx);
    if (endIdx !== -1) {
        const newScript = `const generatedPs1Script = \`# ==============================================================================
# Nagah M-S Windows Native Lab Agent Installer (Zero-UI Background Daemon)
# ==============================================================================
[System.Net.ServicePointManager]::SecurityProtocol = [System.Net.SecurityProtocolType]::Tls12;
Invoke-RestMethod -Uri "\${window.location.origin}/api/download/lab-agent-ps1" -UseBasicParsing | Invoke-Expression
\`;
`;
        content = content.substring(0, startIdx) + newScript + content.substring(endIdx + 3);
        fs.writeFileSync('src/views/DevicesView.tsx', content);
        console.log("Updated generatedPs1Script in DevicesView.tsx");
    }
}
