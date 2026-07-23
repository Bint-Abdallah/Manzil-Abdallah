import json
import sys
import re
sys.stdout.reconfigure(encoding='utf-8')

SURAH_IDS = {901, 902, 903}

with open('data/husn_fr.json', 'r', encoding='utf-8') as f:
    data = json.load(f)

for cat in data['English']:
    for item in cat['TEXT']:
        if item.get('ID') in SURAH_IDS:
            arabic = item.get('ARABIC_TEXT', '')
            
            # Use regex to find 2 or more spaces (including non-breaking) and replace with ' ، '
            # except at the beginning or end
            new_arabic = re.sub(r'\s{2,}', ' ، ', arabic)
            
            # Check if there were changes
            if new_arabic != arabic:
                item['ARABIC_TEXT'] = new_arabic
                print(f"Patched Arabic spaces for ID {item['ID']}")
                print(f"Before: {repr(arabic[:50])}")
                print(f"After : {repr(new_arabic[:50])}")

with open('data/husn_fr.json', 'w', encoding='utf-8') as f:
    json.dump(data, f, ensure_ascii=False, indent=2)

print("Saved husn_fr.json.")
