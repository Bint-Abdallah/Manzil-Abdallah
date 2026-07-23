import json
import sys
sys.stdout.reconfigure(encoding='utf-8')

# IDs exclusively for morning (not to be included in "Soir")
MORNING_ONLY_IDS = {77, 78, 80, 81}

with open('data/husn_fr.json', 'r', encoding='utf-8') as f:
    data = json.load(f)

categories = data['English']

# Find the combined morning/evening category
morning_evening_cat = None
morning_evening_index = None

for i, cat in enumerate(categories):
    title = cat.get('TITLE', '')
    if 'matin' in title.lower() and 'soir' in title.lower():
        morning_evening_cat = cat
        morning_evening_index = i
        break

if not morning_evening_cat:
    print("Could not find the combined Matin & Soir category!")
    exit(1)

all_items = morning_evening_cat['TEXT']

# Matin = all items
matin_items = all_items

# Soir = all items EXCEPT the morning-only ones (IDs 77, 78, 80, 81)
soir_items = [item for item in all_items if item.get('ID') not in MORNING_ONLY_IDS]

print(f"Total items: {len(all_items)}")
print(f"Matin items: {len(matin_items)}")
print(f"Soir items (excluding morning-only): {len(soir_items)}")
print(f"\nExcluded from Soir:")
for item in all_items:
    if item.get('ID') in MORNING_ONLY_IDS:
        trans = item.get('TRANSLATED_TEXT', '')[:80]
        print(f"  ID {item.get('ID')}: {trans}")

# Create two new categories
matin_cat = {
    "ID": morning_evening_cat['ID'],
    "TITLE": "Invocations du Matin",
    "TEXT": matin_items
}

soir_cat = {
    "ID": 999,  # New ID for the evening category
    "TITLE": "Invocations du Soir",
    "TEXT": soir_items
}

# Replace the original combined category with the two new ones
categories[morning_evening_index] = matin_cat
categories.insert(morning_evening_index + 1, soir_cat)

with open('data/husn_fr.json', 'w', encoding='utf-8') as f:
    json.dump(data, f, ensure_ascii=False, indent=2)

print("\nSaved husn_fr.json with separate Matin and Soir categories.")
