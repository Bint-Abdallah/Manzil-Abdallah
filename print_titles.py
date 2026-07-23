import json
import os

input_file = os.path.join(os.path.dirname(__file__), 'data', 'husn_fr.json')

with open(input_file, 'r', encoding='utf-8') as f:
    data = json.load(f)

for cat in data.get("English", []):
    print(cat.get("TITLE", ""))
