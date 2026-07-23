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
            
            # If it starts with Bismillah followed by ' ، '
            prefix = "بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ ، "
            if arabic.startswith(prefix):
                # Restore the double newline instead of comma
                item['ARABIC_TEXT'] = arabic.replace(prefix, "بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ\n\n", 1)
                print(f"Fixed Bismillah spacing for ID {item['ID']}")

with open('data/husn_fr.json', 'w', encoding='utf-8') as f:
    json.dump(data, f, ensure_ascii=False, indent=2)

print("Saved husn_fr.json.")
