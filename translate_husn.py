import json
import os
import time
import requests
from requests.packages.urllib3.exceptions import InsecureRequestWarning

# Disable SSL verification warnings and monkey-patch requests to ignore proxy SSL errors
requests.packages.urllib3.disable_warnings(InsecureRequestWarning)
old_request = requests.Session.request
def new_request(self, method, url, **kwargs):
    kwargs['verify'] = False
    return old_request(self, method, url, **kwargs)
requests.Session.request = new_request

from deep_translator import GoogleTranslator

# Input and output files
input_file = os.path.join(os.path.dirname(__file__), 'data', 'husn_en.json')
output_file = os.path.join(os.path.dirname(__file__), 'data', 'husn_fr.json')

# Initialize translator
translator = GoogleTranslator(source='en', target='fr')

def translate_text(text):
    if not text or not isinstance(text, str):
        return text
    
    # Avoid translating small placeholders or empty strings
    if len(text.strip()) < 2:
        return text

    retries = 3
    for attempt in range(retries):
        try:
            # Add a small delay to avoid rate limiting
            time.sleep(0.3)
            return translator.translate(text)
        except Exception as e:
            if attempt == retries - 1:
                print(f"Failed to translate: {text[:30]}... Error: {e}")
                return text # fallback to english
            time.sleep(2)

def main():
    print("Loading English dataset...")
    with open(input_file, 'r', encoding='utf-8-sig') as f:
        data = json.load(f)

    categories = data.get("English", [])
    total_categories = len(categories)
    
    # Calculate total items
    total_items = sum(len(cat.get("TEXT", [])) for cat in categories)
    print(f"Trouvé {total_categories} catégories et {total_items} invocations à traduire.")
    print("La traduction de tout le fichier prendra environ 10 à 15 minutes. Merci de patienter...\n")
    
    items_translated = 0

    for i, category in enumerate(categories):
        orig_title = category.get("TITLE", "")
        if orig_title:
            category["TITLE"] = translate_text(orig_title)
            
        items = category.get("TEXT", [])
        print(f"[{i+1}/{total_categories}] Traduction de la catégorie : {orig_title[:40]}... ({len(items)} invocations)")
        
        for item in items:
            orig_text = item.get("TRANSLATED_TEXT", "")
            if orig_text:
                item["TRANSLATED_TEXT"] = translate_text(orig_text)
            items_translated += 1
            if items_translated % 10 == 0:
                print(f"  Progression globale : {items_translated}/{total_items} invocations traduites...")

                
    # Save to new file
    print("Saving French dataset...")
    with open(output_file, 'w', encoding='utf-8') as f:
        json.dump(data, f, ensure_ascii=False, indent=2)
        
    print(f"Translation complete! Saved to {output_file}")

if __name__ == "__main__":
    main()
