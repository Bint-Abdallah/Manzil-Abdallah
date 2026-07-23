import json
import sys
sys.stdout.reconfigure(encoding='utf-8')

BISMILLAH = "بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ"

with open('data/husn_fr.json', 'r', encoding='utf-8') as f:
    data = json.load(f)

# Update items 901, 902, 903 (already patched previously) - just prepend Bismillah
updated = 0
for cat in data['English']:
    for item in cat['TEXT']:
        if item.get('ID') in [901, 902, 903]:
            arabic = item.get('ARABIC_TEXT', '')
            # Only prepend if Bismillah not already there
            if not arabic.startswith(BISMILLAH):
                item['ARABIC_TEXT'] = BISMILLAH + "\n\n" + arabic
                updated += 1

print(f"Updated {updated} surahs with Bismillah.")

with open('data/husn_fr.json', 'w', encoding='utf-8') as f:
    json.dump(data, f, ensure_ascii=False, indent=2)

print("Saved husn_fr.json")
