# Copyright (c) 2026 justttapo (apolololo). All rights reserved. See LICENSE.
param([string[]]$Roots = @(
	"$env:LOCALAPPDATA\Spotify",
	"$env:APPDATA\Spotify",
	"$env:LOCALAPPDATA\Packages\SpotifyAB.SpotifyMusic_zpdnekdrzrea0"
))
$ErrorActionPreference = 'Stop'

$running = Get-Process -Name Spotify -ErrorAction SilentlyContinue
Write-Host 'This script edits the Preferences file of Spotify.'
Write-Host 'It removes ALL stored file-access permissions of Spotify (not only Yearly Rewind) and the blocking counters of xpui.app.spotify.com.'
Write-Host 'A dated backup of each edited file is kept next to it.'
if ($running) {
	Write-Host 'Spotify must be closed first. Unsaved Spotify state may be lost.'
}
if ((Read-Host 'Continue? (y/N)') -notmatch '^(y|yes|o|oui)$') { Write-Host 'Cancelled. Nothing was changed.'; return }

if ($running) {
	$running | ForEach-Object { $null = $_.CloseMainWindow() }
	Start-Sleep -Seconds 5
	if (Get-Process -Name Spotify -ErrorAction SilentlyContinue) {
		if ((Read-Host 'Spotify is still running. Force it to close? (y/N)') -notmatch '^(y|yes|o|oui)$') { Write-Host 'Cancelled. Nothing was changed.'; return }
		Get-Process -Name Spotify -ErrorAction SilentlyContinue | Stop-Process -Force
		Start-Sleep -Seconds 2
	}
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

	Write-Host "File: $($file.FullName)"
	Write-Host "  will remove: $($names -join ', ') $($origins -join ', ')"
	if ((Read-Host '  Edit this file? (y/N)') -notmatch '^(y|yes|o|oui)$') { continue }
	$backup = "$($file.FullName).before-reset-$(Get-Date -Format 'yyyyMMdd-HHmmss')"
	Copy-Item $file.FullName $backup
	Write-Host "  backup: $backup"
	foreach ($name in $names) { $exceptions.PSObject.Properties.Remove($name) }
	foreach ($origin in $origins) { $blocks.PSObject.Properties.Remove($origin) }
	$output = $json | ConvertTo-Json -Depth 100 -Compress
	[IO.File]::WriteAllText($file.FullName, $output, (New-Object Text.UTF8Encoding $false))
	Write-Host "Permissions removed from $($file.FullName)"
	$found++
}

if (-not $found) {
	Write-Host 'No stored file permission was found. Nothing was changed.'
}

if ($running) {
	try { Start-Process 'spotify:' } catch { Write-Host 'Open Spotify again.' }
} else {
	Write-Host 'You can open Spotify again.'
}
