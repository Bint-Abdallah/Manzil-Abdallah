import json
import sys
sys.stdout.reconfigure(encoding='utf-8')

with open('data/husn_grouped_fr.json', 'r', encoding='utf-8') as f:
    data = json.load(f)

for cat in data['English']:
    if cat.get('TITLE') == 'Matin':
        print(f"=== {cat['TITLE']} ===")
        for i, item in enumerate(cat['TEXT']):
            sid = item.get('ID')
            subtitle = item.get('SUBTITLE', 'NONE')
            trans = item.get('TRANSLATED_TEXT', '')[:40]
            print(f"  [{i+1}] ID={sid} | SUBTITLE='{subtitle}' | {trans}")
        break
