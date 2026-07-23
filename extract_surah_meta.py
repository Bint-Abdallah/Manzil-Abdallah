import json
import sys

sys.stdout.reconfigure(encoding='utf-8')

try:
    with open('data/quran_ar_fr.json', 'r', encoding='utf-8') as f:
        full_quran = json.load(f)
        
    surahs_meta = []
    for surah in full_quran:
        # Some endpoints use french translations. Here we have arabic and transliteration.
        surahs_meta.append({
            "id": surah.get("id"),
            "name_ar": surah.get("name"),
            "name_en": surah.get("transliteration"),
            "type": surah.get("type"),
            "total_verses": surah.get("total_verses")
        })
        
    with open('data/surahs.json', 'w', encoding='utf-8') as f:
        json.dump(surahs_meta, f, ensure_ascii=False, indent=2)
        
    print(f"Successfully generated data/surahs.json with {len(surahs_meta)} surahs.")
except Exception as e:
    print(f"Error: {e}")
