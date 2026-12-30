# ScoreTrack deploy helper — chạy từ thư mục repo:  .\deploy.ps1
# Chỉ sửa ScoreTrack.html; index.html là bản sinh ra.
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $root
$src = Join-Path $root 'ScoreTrack.html'
$dst = Join-Path $root 'index.html'
$sw  = Join-Path $root 'sw.js'
if(-not (Test-Path $src)){ throw "Not found: $src" }
if(-not (Test-Path $sw)) { throw "Not found: $sw" }

$stamp = Get-Date -Format 'yyyyMMddHHmm'
$enc = New-Object System.Text.UTF8Encoding($false)

# 1) Bump CACHE_NAME trong sw.js
$swText = [IO.File]::ReadAllText($sw, $enc)
$swNew = [Regex]::Replace($swText, "const\s+CACHE_NAME\s*=\s*'[^']*';", "const CACHE_NAME='scoretrack-v$stamp';")
if($swNew -eq $swText){ Write-Warning "CACHE_NAME line not found in sw.js" }
[IO.File]::WriteAllText($sw, $swNew, $enc)

# 2) ScoreTrack.html -> index.html + build stamp
$html = [IO.File]::ReadAllText($src, $enc)
$html = [Regex]::Replace($html, "window\.ST_BUILD\s*=\s*'[^']*'", "window.ST_BUILD='v$stamp'")
[IO.File]::WriteAllText($dst, $html, $enc)
Write-Host "[deploy] build v$stamp" -ForegroundColor Green

# 3) Commit + push (chỉ các file của app)
git add ScoreTrack.html index.html sw.js holiday-themes.js manifest.json icon-192.png icon-512.png apple-touch-icon.png README.md deploy.ps1 supabase/schema.sql .gitignore
git commit -m "deploy $stamp"
git push -u origin main
if($LASTEXITCODE -ne 0){ throw "[deploy] git push FAILED" }
Write-Host "[deploy] pushed -> https://ddchuong.github.io/scoretrack/" -ForegroundColor Green
