import json
import sys
sys.stdout.reconfigure(encoding='utf-8')

with open('data/husn_fr.json', 'r', encoding='utf-8') as f:
    data = json.load(f)

for cat in data['English']:
    title = cat.get('TITLE', '')
    if title in ['Invocations du Matin', 'Invocations du Soir']:
        items = cat['TEXT']
        
        # Items at positions 10 and 11 (1-indexed) = indices 9 and 10
        item_10 = items[9]   # ID 82 in Matin / ID 86 in Soir
        item_11 = items[10]  # ID 83 in Matin / ID 87 in Soir
        
        # Remove them from their current positions
        remaining = [item for i, item in enumerate(items) if i not in (9, 10)]
        
        # Put them at the beginning
        cat['TEXT'] = [item_10, item_11] + remaining
        
        print(f"[{title}] Moved items to front:")
        print(f"  [1] ID={item_10.get('ID')} | {item_10.get('TRANSLATED_TEXT','')[:60]}")
        print(f"  [2] ID={item_11.get('ID')} | {item_11.get('TRANSLATED_TEXT','')[:60]}")

with open('data/husn_fr.json', 'w', encoding='utf-8') as f:
    json.dump(data, f, ensure_ascii=False, indent=2)

print("\nSaved husn_fr.json.")
