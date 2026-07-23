import json
import sys
sys.stdout.reconfigure(encoding='utf-8')

with open('data/husn_fr.json', 'r', encoding='utf-8') as f:
    data = json.load(f)

for cat in data['English']:
    if 'matin' in cat['TITLE'].lower() or 'soir' in cat['TITLE'].lower():
        item = cat['TEXT'][0]
        arabic = item.get('ARABIC_TEXT', '')
        # Print each character code of the first 50 chars to see exact encoding
        print("First 60 chars repr:", repr(arabic[:60]))
        break
