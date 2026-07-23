import json
import sys
sys.stdout.reconfigure(encoding='utf-8')

SURAH_IDS = {901, 902, 903}

with open('data/husn_fr.json', 'r', encoding='utf-8') as f:
    data = json.load(f)

for cat in data['English']:
    for item in cat['TEXT']:
        if item.get('ID') in SURAH_IDS:
            arabic = item.get('ARABIC_TEXT', '')
            
            # Replace ayah markers with Arabic comma
            if '\u06dd' in arabic:
                item['ARABIC_TEXT'] = arabic.replace(' \u06dd ', ' ، ')
                print(f"Replaced ayah markers with commas in ID {item['ID']}")

with open('data/husn_fr.json', 'w', encoding='utf-8') as f:
    json.dump(data, f, ensure_ascii=False, indent=2)

print("Saved husn_fr.json.")
