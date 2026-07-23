import json
import sys
sys.stdout.reconfigure(encoding='utf-8')

SURAH_IDS = {901, 902, 903}

with open('data/husn_fr.json', 'r', encoding='utf-8') as f:
    data = json.load(f)

for cat in data['English']:
    for item in cat['TEXT']:
        if item.get('ID') in SURAH_IDS:
            # Replace double spaces with Arabic commas
            arabic = item.get('ARABIC_TEXT', '')
            if '  ' in arabic:
                item['ARABIC_TEXT'] = arabic.replace('  ', ' ، ')
                print(f"Patched Arabic commas for ID {item['ID']}")
            
            # Same for phonetic
            phonetic = item.get('LANGUAGE_ARABIC_TRANSLATED_TEXT', '')
            # phonetic is separated by ". "
            if '. ' in phonetic:
                item['LANGUAGE_ARABIC_TRANSLATED_TEXT'] = phonetic.replace('. ', ' , ')
                print(f"Patched Phonetic commas for ID {item['ID']}")
                
            # Same for translation
            trans = item.get('TRANSLATED_TEXT', '')
            # trans might be separated by ". "
            # wait, translation has ". " but they are normal sentences. 
            # I will just do Arabic and phonetic for now, or just Arabic.

with open('data/husn_fr.json', 'w', encoding='utf-8') as f:
    json.dump(data, f, ensure_ascii=False, indent=2)

print("Saved husn_fr.json.")
