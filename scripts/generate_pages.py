import json
import urllib.request

url = "https://raw.githubusercontent.com/hamzakat/madani-muhsaf-json/main/madani-muhsaf.json"

try:
    print("Fetching JSON...")
    with urllib.request.urlopen(url) as response:
        data = json.loads(response.read().decode())
    
    print("JSON fetched. Processing...")
    
    pages_mapping = []
    
    # The array is 0-indexed. Index 0 is empty.
    # We expect indices 1 to 604 to correspond to pages 1 to 604.
    
    for i in range(1, len(data)):
        page_obj = data[i]
        page_content = []
        
        # Iterate over keys (Surah IDs)
        # We need to sort keys numerically because JSON keys are unordered strings
        # But we want to maintain the order of Surahs on the page
        
        surah_ids = sorted([int(k) for k in page_obj.keys() if k.isdigit()])
        
        for surah_id in surah_ids:
            surah_data = page_obj[str(surah_id)]
            verses = surah_data.get("text", [])
            
            if not verses:
                continue
                
            start_verse = int(verses[0]["verseNumber"])
            end_verse = int(verses[-1]["verseNumber"])
            
            page_content.append({
                "surah": surah_id,
                "start": start_verse,
                "end": end_verse
            })
            
        if page_content:
            pages_mapping.append({
                "page": i,
                "content": page_content
            })
            
    output_path = "data/quran_pages.json"
    with open(output_path, "w", encoding="utf-8") as f:
        json.dump(pages_mapping, f, separators=(',', ':'))
        
    print(f"Successfully created {output_path} with {len(pages_mapping)} pages.")

except Exception as e:
    print(f"Error: {e}")
