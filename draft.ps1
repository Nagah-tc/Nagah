$ServerUrl = "https://server.com"
$DeviceID = "PC-1"

$AgentScript = @"
Add-Type -AssemblyName System.Windows.Forms
Add-Type -AssemblyName System.Drawing

`$Server = '$ServerUrl'
`$ID = '$DeviceID'

while (`$true) {
    try {
        `$bounds = [System.Windows.Forms.Screen]::PrimaryScreen.Bounds
        `$bmp = New-Object System.Drawing.Bitmap `$bounds.Width, `$bounds.Height
        `$graphics = [System.Drawing.Graphics]::FromImage(`$bmp)
        `$graphics.CopyFromScreen(`$bounds.Location, [System.Drawing.Point]::Empty, `$bounds.Size)
        
        `$ms = New-Object System.IO.MemoryStream
        `$bmp.Save(`$ms, [System.Drawing.Imaging.ImageFormat]::Jpeg)
        `$bytes = `$ms.ToArray()
        `$base64 = [Convert]::ToBase64String(`$bytes)
        `$imgStr = "data:image/jpeg;base64,`$base64"
        
        `$graphics.Dispose()
        `$bmp.Dispose()
        `$ms.Dispose()

        `$body = @{ deviceId = `$ID; screenshot = `$imgStr } | ConvertTo-Json -Depth 3
        Invoke-RestMethod -Uri "`$Server/api/agent/heartbeat" -Method Post -Body `$body -ContentType "application/json" -ErrorAction SilentlyContinue
    } catch {}
    
    Start-Sleep -Seconds 2
}
"@
