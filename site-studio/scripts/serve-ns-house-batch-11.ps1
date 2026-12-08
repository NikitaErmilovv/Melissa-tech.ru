# Локальный просмотр: http://127.0.0.1:<port>/
$workspace = Join-Path $PSScriptRoot "..\workspace"
$repoRoot = (Resolve-Path (Join-Path $PSScriptRoot "..\..")).Path
$sites = @(
  @{ slug = "avanta-sheregesh"; port = 8300 },
  @{ slug = "ski-view-sheregesh"; port = 8301 },
  @{ slug = "lovigesh-sheregesh"; port = 8302 },
  @{ slug = "snezhnaya-sova-sheregesh"; port = 8303 },
  @{ slug = "sherri-house-sheregesh"; port = 8304 },
  @{ slug = "welcome-sheregesh"; port = 8305 },
  @{ slug = "hay-gesh-sheregesh"; port = 8306 },
  @{ slug = "to-samoe-mesto-sheregesh"; port = 8307 },
  @{ slug = "snowhill-sheregesh"; port = 8308 },
  @{ slug = "mita-family-house-tyumen"; port = 8309 },
  @{ slug = "shum-eli-sheregesh"; port = 8310 },
  @{ slug = "sun-village-tyumen"; port = 8311; root = (Join-Path $repoRoot "sun-village-tyumen") }
)

foreach ($s in $sites) {
  Get-NetTCPConnection -LocalPort $s.port -ErrorAction SilentlyContinue |
    ForEach-Object { Stop-Process -Id $_.OwningProcess -Force -ErrorAction SilentlyContinue }
}

foreach ($s in $sites) {
  $dir = if ($s.root) { $s.root } else { Join-Path $workspace $s.slug }
  if (-not (Test-Path $dir)) {
    Write-Warning "Skip $($s.slug): folder missing"
    continue
  }
  Start-Process -FilePath "python" -ArgumentList "-m http.server $($s.port) --bind 127.0.0.1" -WorkingDirectory $dir -WindowStyle Hidden
  Write-Host "http://127.0.0.1:$($s.port)/  ->  $($s.slug)"
}