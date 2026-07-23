import json
import sys
sys.stdout.reconfigure(encoding='utf-8')

# IDs to move to front in Matin only
TARGET_IDS = [86, 87]

with open('data/husn_fr.json', 'r', encoding='utf-8') as f:
    data = json.load(f)

for cat in data['English']:
    if cat.get('TITLE') == 'Invocations du Matin':
        items = cat['TEXT']
        
        # Extract the target items in order
        to_front = [item for item in items if item.get('ID') in TARGET_IDS]
        # Sort them in the order of TARGET_IDS
        to_front.sort(key=lambda x: TARGET_IDS.index(x.get('ID')))
        # Remaining items
        remaining = [item for item in items if item.get('ID') not in TARGET_IDS]
        
        cat['TEXT'] = to_front + remaining
        
        print(f"[Invocations du Matin] New order (first 3):")
        for i, item in enumerate(cat['TEXT'][:5]):
            print(f"  [{i+1}] ID={item.get('ID')} | {item.get('TRANSLATED_TEXT','')[:60]}")
        break

with open('data/husn_fr.json', 'w', encoding='utf-8') as f:
    json.dump(data, f, ensure_ascii=False, indent=2)

print("\nSaved husn_fr.json.")
