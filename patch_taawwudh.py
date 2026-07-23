import json
import sys
sys.stdout.reconfigure(encoding='utf-8')

with open('data/husn_fr.json', 'r', encoding='utf-8') as f:
    data = json.load(f)

for cat in data['English']:
    if 'matin' in cat['TITLE'].lower() or 'soir' in cat['TITLE'].lower():
        item = cat['TEXT'][0]
        arabic = item.get('ARABIC_TEXT', '')
        
        # The Ta'awwudh ends just before ﴿ (ornamental bracket U+FD3E or just ﴿)
        # Split at the first ﴿ and insert a newline
        BRACKET = '﴿'
        if BRACKET in arabic:
            item['ARABIC_TEXT'] = arabic.replace(BRACKET, '\n\n' + BRACKET, 1)
            print("Patched: added newline before Ayat al-Kursi bracket.")
        else:
            # Fallback: split after the first occurrence of ِيمِ (end of Rajeem)
            marker = 'الرَّجِيمِ'
            if marker in arabic:
                item['ARABIC_TEXT'] = arabic.replace(marker, marker + '\n\n', 1)
                print("Patched via marker.")
            else:
                print("Could not find split point.")
        break

with open('data/husn_fr.json', 'w', encoding='utf-8') as f:
    json.dump(data, f, ensure_ascii=False, indent=2)

print("Saved.")
