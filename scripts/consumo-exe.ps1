# Consumo do exe no Windows (SPEC-40 E012, parte 3; princípio 9 da spec: abrir em até 3 s e até 300 MB parado).
#
# Abre o exe gerado pelo build, espera a janela principal aparecer (tempo de abrir), deixa parado e mede a memória
# (working set somado do exe e dos processos filhos do WebView2) e a CPU média no período parado. Escreve a tabela no
# resumo do job. Só avisa quando passa do limite; com -Estrito, sai com 1.
#
# Uso: pwsh scripts/consumo-exe.ps1 [-Exe caminho] [-ParadoSeg 15] [-Estrito]
param(
  [string]$Exe = "src-tauri/target/release/nordtool-exe.exe",
  [int]$ParadoSeg = 15,
  [double]$LimiteAbrirSeg = 3,
  [double]$LimiteMemoriaMb = 300,
  [switch]$Estrito
)
$ErrorActionPreference = "Stop"

function Get-Arvore([int]$Raiz) {
  $todos = Get-CimInstance Win32_Process | Select-Object ProcessId, ParentProcessId
  $ids = [System.Collections.Generic.List[int]]::new()
  $ids.Add($Raiz)
  for ($i = 0; $i -lt $ids.Count; $i++) {
    foreach ($p in $todos) { if ($p.ParentProcessId -eq $ids[$i] -and -not $ids.Contains([int]$p.ProcessId)) { $ids.Add([int]$p.ProcessId) } }
  }
  return $ids
}

if (-not (Test-Path $Exe)) { Write-Error "consumo-exe: $Exe não existe; rode o build do exe antes." }

$relogio = [System.Diagnostics.Stopwatch]::StartNew()
$proc = Start-Process -FilePath $Exe -PassThru
$abrirSeg = $null
while ($relogio.Elapsed.TotalSeconds -lt 30) {
  $proc.Refresh()
  if ($proc.HasExited) { Write-Error "consumo-exe: o exe fechou sozinho (código $($proc.ExitCode))." }
  if ($proc.MainWindowHandle -ne [IntPtr]::Zero) { $abrirSeg = [math]::Round($relogio.Elapsed.TotalSeconds, 2); break }
  Start-Sleep -Milliseconds 100
}

# Assenta 5 s depois de abrir, para medir o estado parado e não a carga inicial.
Start-Sleep -Seconds 5
$cpuInicio = (Get-Arvore $proc.Id | ForEach-Object { Get-Process -Id $_ -ErrorAction SilentlyContinue } | Where-Object { $_ } | ForEach-Object { $_.TotalProcessorTime.TotalSeconds } | Measure-Object -Sum).Sum
Start-Sleep -Seconds $ParadoSeg
$procs = Get-Arvore $proc.Id | ForEach-Object { Get-Process -Id $_ -ErrorAction SilentlyContinue } | Where-Object { $_ }
$cpuFim = ($procs | ForEach-Object { $_.TotalProcessorTime.TotalSeconds } | Measure-Object -Sum).Sum
$memoriaMb = [math]::Round((($procs | Measure-Object WorkingSet64 -Sum).Sum) / 1MB, 1)
$nucleos = [Environment]::ProcessorCount
$cpuPct = [math]::Round(100 * ($cpuFim - $cpuInicio) / ($ParadoSeg * $nucleos), 2)
$qtd = @($procs).Count

Get-Arvore $proc.Id | Sort-Object -Descending | ForEach-Object { Stop-Process -Id $_ -Force -ErrorAction SilentlyContinue }

$acima = @()
if ($null -eq $abrirSeg) { $acima += "a janela não apareceu em 30 s" }
elseif ($abrirSeg -gt $LimiteAbrirSeg) { $acima += "abrir levou $abrirSeg s (limite $LimiteAbrirSeg s)" }
if ($memoriaMb -gt $LimiteMemoriaMb) { $acima += "memória parado $memoriaMb MB (limite $LimiteMemoriaMb MB)" }

$abrirTexto = if ($null -eq $abrirSeg) { "não apareceu" } else { "$abrirSeg s" }
$tabela = @"
### Consumo do exe no Windows (SPEC-40 E012)

| Medida | Valor | Limite |
| --- | ---: | ---: |
| Abrir até a janela | $abrirTexto | $LimiteAbrirSeg s |
| Memória parado ($qtd processos, com o WebView2) | $memoriaMb MB | $LimiteMemoriaMb MB |
| CPU média parado ($ParadoSeg s, $nucleos núcleos) | $cpuPct % | quase nada |

"@
Write-Output $tabela
if ($env:GITHUB_STEP_SUMMARY) { Add-Content -Path $env:GITHUB_STEP_SUMMARY -Value $tabela -Encoding utf8 }
$nivel = if ($Estrito) { "error" } else { "warning" }
foreach ($a in $acima) { Write-Output "::${nivel}::consumo do exe: $a" }
if ($Estrito -and $acima.Count) { exit 1 }
exit 0
