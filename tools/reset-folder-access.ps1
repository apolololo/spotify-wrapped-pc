# Copyright (c) 2026 justttapo (apolololo). All rights reserved. See LICENSE.
param([string[]]$Roots = @(
	"$env:LOCALAPPDATA\Spotify",
	"$env:APPDATA\Spotify",
	"$env:LOCALAPPDATA\Packages\SpotifyAB.SpotifyMusic_zpdnekdrzrea0"
))
$ErrorActionPreference = 'Stop'
Write-Host 'Resetting the folder permission of Yearly Rewind.'
Write-Host 'Your listening history and your data folder are not touched. A backup of the settings file is kept.'

$running = Get-Process -Name Spotify -ErrorAction SilentlyContinue
if ($running) {
	$running | ForEach-Object { $null = $_.CloseMainWindow() }
	Start-Sleep -Seconds 4
	Get-Process -Name Spotify -ErrorAction SilentlyContinue | Stop-Process -Force
	Start-Sleep -Seconds 2
	if (Get-Process -Name Spotify -ErrorAction SilentlyContinue) {
		Write-Host 'Spotify could not be closed. Quit it from the system tray, then run this again.'
		return
	}
}

$found = 0
$existing = @($Roots | Where-Object { Test-Path $_ })
$files = @()
if ($existing.Count) { $files = @(Get-ChildItem -Path $existing -Recurse -File -Filter 'Preferences' -ErrorAction SilentlyContinue) }

foreach ($file in $files) {
	$text = [IO.File]::ReadAllText($file.FullName)
	if ($text -notmatch '"file_system|xpui\.app\.spotify\.com') { continue }
	$json = $text | ConvertFrom-Json
	$exceptions = $json.profile.content_settings.exceptions
	if (-not $exceptions) { continue }
	$names = @($exceptions.PSObject.Properties.Name | Where-Object { $_ -like 'file_system*' })
	$blocks = $exceptions.permission_autoblocking_data
	$origins = @()
	if ($blocks) { $origins = @($blocks.PSObject.Properties.Name | Where-Object { $_ -like '*xpui.app.spotify.com*' }) }
	if (-not $names.Count -and -not $origins.Count) { continue }
	Copy-Item $file.FullName "$($file.FullName).before-reset-$(Get-Date -Format 'yyyyMMdd-HHmmss')"
	foreach ($name in $names) { $exceptions.PSObject.Properties.Remove($name) }
	foreach ($origin in $origins) { $blocks.PSObject.Properties.Remove($origin) }
	$output = $json | ConvertTo-Json -Depth 100 -Compress
	[IO.File]::WriteAllText($file.FullName, $output, (New-Object Text.UTF8Encoding $false))
	$found++
}

if (-not $found) {
	Write-Host 'Nothing to reset. The permission was already clean.'
} else {
	Write-Host 'Done. Open Yearly Rewind again and click Allow when Spotify asks.'
}

if ($running) {
	try { Start-Process 'spotify:' } catch { Write-Host 'Open Spotify again.' }
}
