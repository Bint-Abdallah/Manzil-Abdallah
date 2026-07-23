import json
import sys
sys.stdout.reconfigure(encoding='utf-8')

with open('data/husn_fr.json', 'r', encoding='utf-8') as f:
    data = json.load(f)

for cat in data['English']:
    if cat.get('TITLE') == 'Invocations du Matin':
        items = cat['TEXT']
        # Swap positions 4 and 22 (1-indexed) = indices 3 and 21
        i, j = 3, 21
        print(f"Avant permutation:")
        print(f"  [{i+1}] ID={items[i].get('ID')} | {items[i].get('TRANSLATED_TEXT','')[:60]}")
        print(f"  [{j+1}] ID={items[j].get('ID')} | {items[j].get('TRANSLATED_TEXT','')[:60]}")
        items[i], items[j] = items[j], items[i]
        print(f"\nAprès permutation:")
        print(f"  [{i+1}] ID={items[i].get('ID')} | {items[i].get('TRANSLATED_TEXT','')[:60]}")
        print(f"  [{j+1}] ID={items[j].get('ID')} | {items[j].get('TRANSLATED_TEXT','')[:60]}")
        break

with open('data/husn_fr.json', 'w', encoding='utf-8') as f:
    json.dump(data, f, ensure_ascii=False, indent=2)

print("\nSaved.")
