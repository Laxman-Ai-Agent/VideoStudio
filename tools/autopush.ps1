# Pushes local commits that a failed (offline) push left behind. Task Scheduler runs it at logon and every 10 min.
# Install once: powershell -ExecutionPolicy Bypass -File tools\autopush.ps1 -Install
# Log: work\autopush.log (gitignored). Uncommitted work is never committed here; only existing commits are pushed.
param([switch]$Install)
$repo = Split-Path $PSScriptRoot -Parent
if ($Install) {
    $a = New-ScheduledTaskAction -Execute "powershell.exe" -Argument "-NoProfile -WindowStyle Hidden -ExecutionPolicy Bypass -File `"$PSCommandPath`""
    $t1 = New-ScheduledTaskTrigger -AtLogOn -User $env:USERNAME
    $t2 = New-ScheduledTaskTrigger -Once -At (Get-Date) -RepetitionInterval (New-TimeSpan -Minutes 10)
    $s = New-ScheduledTaskSettingsSet -StartWhenAvailable -RunOnlyIfNetworkAvailable -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries -ExecutionTimeLimit (New-TimeSpan -Minutes 5)
    Register-ScheduledTask -TaskName "VideoStudio autopush" -Action $a -Trigger $t1, $t2 -Settings $s -Force | Out-Null
    "installed"; exit 0
}
Set-Location $repo
New-Item -ItemType Directory -Force work | Out-Null
function Write-Log($m) { "$(Get-Date -Format s) $m" | Add-Content work\autopush.log }
if ((Test-Path .git\rebase-merge) -or (Test-Path .git\rebase-apply) -or (Test-Path .git\MERGE_HEAD)) { Write-Log "skip: rebase/merge in progress"; exit 0 }
$b = (git rev-parse --abbrev-ref HEAD).Trim()
git fetch -q origin 2>$null
if ($LASTEXITCODE -ne 0) { exit 0 }  # offline: try again next run
$ahead = [int](git rev-list --count "origin/$b..$b" 2>$null)
if ($ahead -eq 0) { exit 0 }
for ($i = 1; $i -le 3; $i++) {
    git pull -q --rebase --autostash origin $b 2>$null
    if ($LASTEXITCODE -ne 0) { git rebase --abort 2>$null; Write-Log "conflict on $b, left for Claude/user"; exit 1 }
    git push -q origin $b 2>$null
    if ($LASTEXITCODE -eq 0) { Write-Log "pushed $ahead commit(s) on $b"; exit 0 }
    Start-Sleep 20
}
Write-Log "push failed 3 times on $b"; exit 1
