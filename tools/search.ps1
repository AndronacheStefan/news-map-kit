param([Parameter(Mandatory)][string[]]$Query, [int]$Count = 8)
# Lists YouTube results: upload date | duration | channel | id | title.
# Use several queries aimed at footage from the scene ("aftermath video", "drone footage", "exterior footage"), not at news shows.
foreach ($q in $Query) {
  "=== $q"
  py -3 -m yt_dlp "ytsearch$($Count):$q" --skip-download --no-warnings --print "%(upload_date)s | %(duration)ss | %(channel)s | %(id)s | %(title)s" 2>$null
}
