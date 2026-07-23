import json
import sys
sys.stdout.reconfigure(encoding='utf-8')

with open('data/husn_fr.json', 'r', encoding='utf-8') as f:
    data = json.load(f)

for cat in data['English']:
    if cat.get('TITLE') in ['Invocations du Matin', 'Invocations du Soir']:
        print(f"\n=== {cat['TITLE']} ===")
        for i, item in enumerate(cat['TEXT']):
            trans = item.get('TRANSLATED_TEXT', '')[:70]
            print(f"  [{i+1}] ID={item.get('ID')} | {trans}")
