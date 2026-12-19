param([Parameter(Mandatory)][string]$List)
# List: "outName|rawName|startSec|endSec;..." Trims a footage-only segment from public/media/raw
# into public/media/clips/<outName>.mp4 (muted, 720p, H.264). Then use clip('<outName>', ...) in the episode.
# Check the finished render too: a 1 s grid of the chosen range catches a presenter the coarse grid missed.
$root = Join-Path (Split-Path $PSScriptRoot) 'public\media'
New-Item -ItemType Directory -Force "$root\clips" | Out-Null
foreach ($line in ($List -split ';')) {
  $o, $r, $a, $b = $line.Split('|')
  $f = Get-ChildItem "$root\raw\$r.*" | Select-Object -First 1
  ffmpeg -v error -y -ss $a -to $b -i $f.FullName -an -c:v libx264 -crf 20 -preset fast -pix_fmt yuv420p -vf "scale=-2:720" "$root\clips\$o.mp4"
  "$o <- $r [$a-$b]"
}
