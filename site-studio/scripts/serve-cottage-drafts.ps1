# Короткие локальные URL: http://127.0.0.1:<port>/ (без slug в пути)
$workspace = Join-Path $PSScriptRoot "..\workspace"
$sites = @(
  @{ slug = "kedrovaya-banka-surgut";       port = 8093 },
  @{ slug = "pravilnaya-dacha-tyumen";      port = 8094 },
  @{ slug = "serebryanyy-istochnik-artybash"; port = 8095 },
  @{ slug = "rubin-gesh-sheregesh";         port = 8096 },
  @{ slug = "v-skazke-sheregesh";           port = 8097 },
  @{ slug = "chernyy-brilliant-sheregesh";  port = 8098 },
  @{ slug = "sherlock-home-sheregesh";      port = 8099 },
  @{ slug = "sasha-gesh-sheregesh";         port = 8100 },
  @{ slug = "snegiri-sheregesh";            port = 8101 },
  @{ slug = "medzhik-taym-barnaul";         port = 8102 }
)

foreach ($s in $sites) {
  $dir = Join-Path $workspace $s.slug
  if (-not (Test-Path $dir)) {
    Write-Warning "Skip $($s.slug): folder missing"
    continue
  }
  Get-NetTCPConnection -LocalPort $s.port -ErrorAction SilentlyContinue |
    ForEach-Object { Stop-Process -Id $_.OwningProcess -Force -ErrorAction SilentlyContinue }
}

foreach ($s in $sites) {
  $dir = Join-Path $workspace $s.slug
  if (-not (Test-Path $dir)) { continue }
  $argList = "-m http.server $($s.port) --bind 127.0.0.1"
  Start-Process -FilePath "python" -ArgumentList $argList -WorkingDirectory $dir -WindowStyle Hidden
  Write-Host "http://127.0.0.1:$($s.port)/  ->  $($s.slug)"
}

Write-Host ""
Write-Host "Остановить все: Get-NetTCPConnection -LocalPort 8093..8102 | %% { Stop-Process -Id `$_.OwningProcess -Force }"