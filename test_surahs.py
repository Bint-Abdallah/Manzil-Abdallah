import urllib.request
import json
import ssl

ctx = ssl.create_default_context()
ctx.check_hostname = False
ctx.verify_mode = ssl.CERT_NONE

req = urllib.request.Request("https://www.mp3quran.net/api/v3/suwar?language=fr")
with urllib.request.urlopen(req, context=ctx) as response:
    data = json.loads(response.read().decode())
    
print(f"Total surahs: {len(data.get('suwar', []))}")
print(json.dumps(data.get('suwar', [])[:3], indent=2, ensure_ascii=False))
