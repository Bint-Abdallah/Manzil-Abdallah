import json

with open('mp3quran_reciters_eng.json', 'r', encoding='utf-8-sig') as f:
    data = json.load(f)

targets = ['matroud', 'matrood', 'jaber', 'luhaidan', 'kalbani', 'toure', 'turki', 'hudhaify', 'huthaify', 'hafi', 'akhdar']

for r in data.get('reciters', []):
    name = r.get('name', '').lower()
    for t in targets:
        if t in name:
            print(f"ID: {r.get('id')} - {r.get('name')}")
            break
