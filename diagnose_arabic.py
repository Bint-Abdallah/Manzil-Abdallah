import json
import unicodedata

with open(r'c:\Users\FANTA\Documents\react-native\Quran\data\quran_uthmani_tashkeel.json', 'r', encoding='utf-8') as f:
    data = json.load(f)

sample_verses = data['quran'][:10]

for verse in sample_verses:
    text = verse['text']
    print(f"Verse {verse['chapter']}:{verse['verse']}")
    for char in text:
        name = unicodedata.name(char, 'UNKNOWN')
        print(f"  {char} (U+{ord(char):04X}): {name}")
    print("-" * 20)
