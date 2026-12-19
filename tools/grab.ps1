param([Parameter(Mandatory)][string]$List)
# List: "name|idOrUrl;name2|idOrUrl2". Downloads each whole video (video only, <=720p) into public/media/raw
# and writes a timestamped frame grid to out/grids/<name>.jpg. Look at the grid before cutting:
# keep only footage from the scene; skip anchors, presenters, studio shots and interviews retelling the news.
$root = Split-Path $PSScriptRoot
$raw = Join-Path $root 'public\media\raw'
$grid = Join-Path $root 'out\grids'
New-Item -ItemType Directory -Force $raw, $grid | Out-Null
$font = 'C\:/Windows/Fonts/arial.ttf'
foreach ($line in ($List -split ';')) {
  $name, $src = $line.Split('|', 2)
  $url = if ($src -match '^https?://') { $src } else { "https://www.youtube.com/watch?v=$src" }
  if (-not (Get-ChildItem "$raw\$name.*" -ErrorAction SilentlyContinue)) {
    py -3 -m yt_dlp $url --no-warnings --quiet -f "bv*[height<=720][ext=mp4]/bv*[height<=720]/b[height<=720]/b" -o "$raw\$name.%(ext)s" 2>&1 | Select-Object -Last 1
  }
  $f = Get-ChildItem "$raw\$name.*" -ErrorAction SilentlyContinue | Select-Object -First 1
  if (-not $f) { "$name FAILED"; continue }
  $dur = [double](ffprobe -v error -show_entries format=duration -of csv=p=0 $f.FullName)
  $step = [math]::Max(2, [math]::Ceiling($dur / 48))
  ffmpeg -v error -y -i $f.FullName -vf "fps=1/$step,scale=240:-2,drawtext=fontfile='$font':text='%{pts\:hms}':x=4:y=4:fontsize=18:fontcolor=yellow:box=1:boxcolor=black,tile=8x6" -frames:v 1 "$grid\$name.jpg"
  "$name ok  dur=$([math]::Round($dur))s  grid step=$($step)s  -> out\grids\$name.jpg"
}
