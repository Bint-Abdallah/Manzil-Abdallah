import urllib.request
import json
import ssl

ctx = ssl.create_default_context()
ctx.check_hostname = False
ctx.verify_mode = ssl.CERT_NONE

req = urllib.request.Request("https://www.mp3quran.net/api/v3/reciters?language=fr")
with urllib.request.urlopen(req, context=ctx) as response:
    data = json.loads(response.read().decode())
    
print(f"Total reciters: {len(data.get('reciters', []))}")
# print first 2
print(json.dumps(data.get('reciters', [])[:2], indent=2, ensure_ascii=False))
