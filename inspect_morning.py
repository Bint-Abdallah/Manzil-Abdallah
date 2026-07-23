import json
import sys
sys.stdout.reconfigure(encoding='utf-8')

with open('data/husn_fr.json', 'r', encoding='utf-8') as f:
    data = json.load(f)

for cat in data['English']:
    title = cat.get('TITLE', '')
    if 'matin' in title.lower() or 'soir' in title.lower():
        print(f"=== {title} ===")
        for i, item in enumerate(cat['TEXT']):
            arabic_len = len(item.get('ARABIC_TEXT', ''))
            trans = item.get('TRANSLATED_TEXT', '')[:100]
            print(f"  [{i}] arabic_len={arabic_len} | TRANS: {trans}")
            print()
        break
