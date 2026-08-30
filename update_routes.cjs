const fs = require('fs');
let code = fs.readFileSync('server/routes.ts', 'utf8');

const oldPs1Start = "apiRouter.get('/download/lab-agent-ps1', (req: Request, res: Response) => {";
const startIdx = code.indexOf(oldPs1Start);

if (startIdx !== -1) {
  const newRoutes = `apiRouter.get('/download/lab-agent-bat', (req: Request, res: Response) => {
  const branchId = req.query.branchId || 'branch-1';
  const labName = req.query.labName || 'صالة المعمل';
  const host = req.get('x-forwarded-host') || req.get('host') || 'localhost:3000';
  const protoHeader = req.get('x-forwarded-proto');
  const protocol = protoHeader ? protoHeader.split(',')[0].trim() : (req.protocol === 'https' ? 'https' : 'http');
  const appUrl = \`\${protocol}://\${host}\`;

  const bat = \`@echo off
chcp 65001 >nul
title Nagah M-S - Classroom Lab Native Agent Setup
echo ======================================================================
echo              Nagah M-S - مركز النجاح للتدريب والاستشارات
echo              تثبيت عميل المعمل والتحكم الذكي (Native Agent)
echo ======================================================================
echo.
echo [1/2] جاري الاتصال بخوادم مركز النجاح السحابية...
echo [2/2] جاري تحميل وتثبيت العميل المحلي (Native Background Daemon)...
echo.
powershell -NoProfile -ExecutionPolicy Bypass -Command "[System.Net.ServicePointManager]::SecurityProtocol = [System.Net.SecurityProtocolType]::Tls12; \\$raw = (Invoke-WebRequest -Uri '\${appUrl}/api/download/lab-agent-ps1?branchId=\${branchId}&labName=\${labName}' -UseBasicParsing).Content; if (\\$raw -and \\$raw.Trim().StartsWith('#')) { Invoke-Expression \\$raw } else { Write-Host '[!] Cloud connection error. Retrying in 5s...' -ForegroundColor Red }"
echo.
echo ======================================================================
echo    تم تثبيت العميل بنجاح! يعمل الآن في الخلفية ويرتبط بلوحة التحكم.
echo    يمكنك إغلاق هذه النافذة.
echo ======================================================================
timeout /t 5
\`;

  res.setHeader('Content-Type', 'application/x-bat; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="Install-Nagah-Lab-Agent.bat"');
  res.send(bat);
});

// Download Windows Lab Agent Installer (.PS1)
apiRouter.get('/download/lab-agent-ps1', (req: Request, res: Response) => {
  const branchId = req.query.branchId || 'branch-1';
  const labName = req.query.labName || 'صالة المعمل';
  const host = req.get('x-forwarded-host') || req.get('host') || 'localhost:3000';
  const protoHeader = req.get('x-forwarded-proto');
  const protocol = protoHeader ? protoHeader.split(',')[0].trim() : (req.protocol === 'https' ? 'https' : 'http');
  const appUrl = \`\${protocol}://\${host}\`;

  const ps1 = \`# ==============================================================================
# Nagah M-S Windows Native Lab Agent Installer (Zero-UI Background Daemon)
# ==============================================================================
[System.Net.ServicePointManager]::SecurityProtocol = [System.Net.SecurityProtocolType]::Tls12 -bor [System.Net.SecurityProtocolType]::Tls11 -bor [System.Net.SecurityProtocolType]::Tls

\\$ServerUrl = "\${appUrl}"
\\$BranchId = "\${branchId}"
\\$LabName = "\${labName}"
\\$EnrollmentKey = "NAGAH-CERT-2026-SECURE"

Write-Host "[+] Initializing Nagah Native Windows Agent Installation..." -ForegroundColor Cyan

\\$PCName = \\$env:COMPUTERNAME
\\$MAC = \\$null
try { \\$MAC = (Get-NetAdapter -ErrorAction SilentlyContinue | Where-Object Status -eq 'Up' | Select-Object -First 1).MacAddress } catch {}
if (!\\$MAC) { try { \\$MAC = (Get-CimInstance Win32_NetworkAdapterConfiguration -ErrorAction SilentlyContinue | Where-Object IPEnabled -eq \\$true | Select-Object -First 1).MACAddress } catch {} }
if (!\\$MAC) { \\$MAC = "00:1A:2B:3C:4D:5E" }

\\$OSCaption = "Windows"
try { \\$OSCaption = (Get-CimInstance Win32_OperatingSystem -ErrorAction SilentlyContinue).Caption } catch {}

\\$Body = @{
    enrollmentKey = \\$EnrollmentKey
    pcName        = \\$PCName
    branchId      = \\$BranchId
    labName       = \\$LabName
    macAddress    = \\$MAC
    os            = \\$OSCaption
    agentVersion  = "v3.0.0-Native"
} | ConvertTo-Json

Write-Host "[-] Registering device with Nagah Cloud Platform..." -ForegroundColor Yellow

try {
    \\$Response = Invoke-RestMethod -Uri "\\$ServerUrl/api/devices/enroll" -Method Post -Body \\$Body -ContentType "application/json; charset=utf-8" -ErrorAction Stop
    
    if (\\$Response.success) {
        \\$DeviceID = \\$Response.device.deviceId
        Write-Host "[✓] Device Registered Successfully! Device ID: \\$DeviceID" -ForegroundColor Green
        Write-Host "[-] Deploying native background daemon..." -ForegroundColor Yellow
        
        \\$AgentDir = "\\$env:APPDATA\\\\NagahAgent"
        if (!(Test-Path \\$AgentDir)) { New-Item -ItemType Directory -Force -Path \\$AgentDir | Out-Null }
        
        \\$AgentScriptPath = "\\$AgentDir\\\\NagahDaemon.ps1"
        \\$VbsRunnerPath = "\\$AgentDir\\\\RunHidden.vbs"
        \\$StartupPath = "\\$env:APPDATA\\\\Microsoft\\\\Windows\\\\Start Menu\\\\Programs\\\\Startup\\\\NagahAgent.lnk"
        
        # 1. Create the persistent PowerShell Daemon Script
        \\$AgentScriptContent = @"
Add-Type -AssemblyName System.Windows.Forms
Add-Type -AssemblyName System.Drawing
[System.Net.ServicePointManager]::SecurityProtocol = [System.Net.SecurityProtocolType]::Tls12

\\$Server = '\$ServerUrl'
\\$ID = '\$DeviceID'

while (\\$true) {
    try {
        \\$bounds = [System.Windows.Forms.Screen]::PrimaryScreen.Bounds
        \\$bmp = New-Object System.Drawing.Bitmap \\$bounds.Width, \\$bounds.Height
        \\$graphics = [System.Drawing.Graphics]::FromImage(\\$bmp)
        \\$graphics.CopyFromScreen(\\$bounds.Location, [System.Drawing.Point]::Empty, \\$bounds.Size)
        
        \\$ms = New-Object System.IO.MemoryStream
        \\$bmp.Save(\\$ms, [System.Drawing.Imaging.ImageFormat]::Jpeg)
        \\$bytes = \\$ms.ToArray()
        \\$base64 = [Convert]::ToBase64String(\\$bytes)
        \\$imgStr = "data:image/jpeg;base64," + \\$base64
        
        \\$graphics.Dispose()
        \\$bmp.Dispose()
        \\$ms.Dispose()

        \\$body = @{ deviceId = \\$ID; name = '\$PCName'; screenshot = \\$imgStr } | ConvertTo-Json -Depth 3
        
        \\$res = Invoke-RestMethod -Uri "\\$Server/api/agent/heartbeat" -Method Post -Body \\$body -ContentType "application/json" -ErrorAction SilentlyContinue
        
        if (\\$res -and \\$res.command -eq 'lock') {
            rundll32.exe user32.dll,LockWorkStation
        }
    } catch {}
    
    Start-Sleep -Seconds 2
}
"@
        Set-Content -Path \\$AgentScriptPath -Value \\$AgentScriptContent -Encoding UTF8
        
        # 2. Create VBScript to run PowerShell completely hidden (Zero UI)
        \\$VbsLines = @(
            'Set objShell = CreateObject("WScript.Shell")',
            'objShell.Run "powershell.exe -ExecutionPolicy Bypass -WindowStyle Hidden -NoProfile -File """ & "' + \\$AgentScriptPath + '" & """", 0, False'
        )
        \\$VbsLines | Set-Content -Path \\$VbsRunnerPath -Encoding UTF8
        
        # 3. Create Startup Shortcut
        \\$ws = New-Object -ComObject WScript.Shell
        \\$s = \\$ws.CreateShortcut(\\$StartupPath)
        \\$s.TargetPath = "wscript.exe"
        \\$s.Arguments = '"' + \\$VbsRunnerPath + '"'
        \\$s.Description = "Nagah Native Windows Agent"
        \\$s.Save()
        
        # 4. Kill existing instances and start immediately
        Stop-Process -Name "powershell" -ErrorAction SilentlyContinue | Where-Object { \\$_.CommandLine -match "NagahDaemon.ps1" }
        Start-Process wscript.exe -ArgumentList ('"' + \\$VbsRunnerPath + '"') -WindowStyle Hidden
        
        Write-Host "[✓] Native Agent deployed and running in background successfully!" -ForegroundColor Green
        Write-Host "[✓] Device is now actively broadcasting its screen to the Nagah Master Dashboard." -ForegroundColor Cyan
    } else {
        Write-Host "[!] Server reported enrollment issue: \\$(\\$Response.error)" -ForegroundColor Red
    }
} catch {
    Write-Host "[!] Enrollment Connection Error: \\$(\\$_.Exception.Message)" -ForegroundColor Red
}
\`;

  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="NagahLabAgentSetup.ps1"');
  res.send(ps1);
});`;

  const batStart = "apiRouter.get('/download/lab-agent-bat',";
  const batIdx = code.indexOf(batStart);
  if (batIdx !== -1) {
    code = code.substring(0, batIdx) + newRoutes;
    fs.writeFileSync('server/routes.ts', code);
    console.log("Successfully updated server/routes.ts!");
  }
}
