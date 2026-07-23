import json
import sys
sys.stdout.reconfigure(encoding='utf-8')

SURAH_IDS = {901, 902, 903}

with open('data/husn_grouped_fr.json', 'r', encoding='utf-8') as f:
    data = json.load(f)

for cat in data['English']:
    if cat.get('TITLE') in ['Matin', 'Soir']:
        items = cat['TEXT']
        
        # Find the SUBTITLE of the item just BEFORE the first surah
        # so they all blend in with the same section
        common_subtitle = None
        for i, item in enumerate(items):
            if item.get('ID') in SURAH_IDS:
                if i > 0:
                    common_subtitle = items[i - 1].get('SUBTITLE', '')
                break

        if common_subtitle:
            changed = 0
            for item in items:
                if item.get('ID') in SURAH_IDS:
                    old = item.get('SUBTITLE', '')
                    if old != common_subtitle:
                        item['SUBTITLE'] = common_subtitle
                        changed += 1
            print(f"[{cat['TITLE']}] Unified {changed} surah subtitles to: '{common_subtitle}'")
        else:
            print(f"[{cat['TITLE']}] Could not find common subtitle.")

with open('data/husn_grouped_fr.json', 'w', encoding='utf-8') as f:
    json.dump(data, f, ensure_ascii=False, indent=2)

print("Saved husn_grouped_fr.json.")
