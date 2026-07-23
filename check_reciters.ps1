$r = Invoke-WebRequest -Uri 'https://api.alquran.cloud/v1/edition?format=audio' -UseBasicParsing
$j = $r.Content | ConvertFrom-Json
$j.data | ForEach-Object { Write-Output "$($_.identifier) | $($_.englishName)" }
