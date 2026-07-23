$r = Invoke-WebRequest -Uri 'https://www.mp3quran.net/api/v3/reciters?language=ar' -UseBasicParsing
$j = $r.Content | ConvertFrom-Json
$j.reciters | Where-Object { $_.name -match 'لحيدان|كلباني|مطرود|جابر|توري|تركي|حذيفي|عفاسي|محيسني|حافي' } | Select-Object id, name | Format-Table -AutoSize
