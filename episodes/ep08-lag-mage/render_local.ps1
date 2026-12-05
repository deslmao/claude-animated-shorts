# Renders Episode 8 on THIS PC's GPU (Blender 4.0.2, EEVEE) and stitches output with audio.wav.   Run in PowerShell from the repo:
#   .\episodes\ep08-lag-mage\render_local.ps1                      # full film, 1080x1920, 32 samples, 12 chunks (resumable: finished chunks are skipped)
#   .\episodes\ep08-lag-mage\render_local.ps1 -From 1 -To 3        # quick test: frames 1-3 only (no stitch)
#   .\episodes\ep08-lag-mage\render_local.ps1 -Res 480x854 -Samples 12   # fast full pass to watch the motion first (own folder + file)
# A crash or restart loses almost nothing: frames already on disk are skipped on the next run (add -Overwrite to force a re-render).
# Needs: Blender 4.0.2 (set -Blender if it is not in the default path) and ffmpeg on PATH (winget install Gyan.FFmpeg).
param([string]$Blender = "C:\Program Files\Blender Foundation\Blender 4.0\blender.exe", [string]$Res = "1080x1920", [int]$Samples = 32, [int]$Chunks = 12, [int]$Total = 4185, [int]$From = 1, [int]$To = 0, [switch]$Overwrite)
$here = Split-Path -Parent $MyInvocation.MyCommand.Path; $out = Join-Path $here ("out\frames_" + $Res); New-Item -ItemType Directory -Force $out | Out-Null
if ($To -eq 0) { $To = $Total }; $size = [math]::Ceiling($Total / $Chunks)
for ($c = 0; $c -lt $Chunks; $c++) {
  $s = [math]::Max($c * $size + 1, $From); $e = [math]::Min(($c + 1) * $size, [math]::Min($Total, $To)); if ($s -gt $e) { continue }
  $done = @(Get-ChildItem $out -Filter "f_*.png" | Where-Object { $n = [int]($_.BaseName.Substring(2)); $n -ge $s -and $n -le $e }).Count
  if ($done -ge ($e - $s + 1)) { "chunk $c (frames $s-$e) already rendered, skipping"; continue }
  "chunk $c : frames $s-$e"
  & $Blender -b --python (Join-Path $here "ep08.py") -- --start-frame $s --end-frame $e --engine BLENDER_EEVEE_NEXT --res $Res "samples=$Samples" --out $out $(if (-not $Overwrite) { "--resume" })
}
if ($From -eq 1 -and $To -eq $Total) {
  ffmpeg -y -framerate 30 -i (Join-Path $out "f_%04d.png") -i (Join-Path $here "audio.wav") -map 0:v -map 1:a -shortest -c:v libx264 -preset slow -crf 16 -pix_fmt yuv420p -c:a aac -b:a 192k (Join-Path $here ("ep08-final_" + $Res + ".mp4"))
  "wrote episodes\ep08-lag-mage\ep08-final_$Res.mp4"
}
