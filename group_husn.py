import json
import os

input_file = os.path.join(os.path.dirname(__file__), 'data', 'husn_fr.json')
output_file = os.path.join(os.path.dirname(__file__), 'data', 'husn_grouped_fr.json')

with open(input_file, 'r', encoding='utf-8') as f:
    data = json.load(f)

categories = data.get("English", [])

# Define Macro-Categories and their matching keywords (order matters)
# We will check each category title against these keywords.
MACRO_GROUPS = [
    {
        "ID": 1,
        "TITLE": "Matin",
        "KEYWORDS": ["invocations du matin"]
    },
    {
        "ID": 11,
        "TITLE": "Soir",
        "KEYWORDS": ["invocations du soir"]
    },
    {
        "ID": 2,
        "TITLE": "Nuit",
        "KEYWORDS": ["sommeil", "réveil", "dormir", "nuit", "rêve", "cauchemar", "coucher"]
    },
    {
        "ID": 3,
        "TITLE": "Vêtements",
        "KEYWORDS": ["vêtement", "s'habillant", "habiller", "déshabillant"]
    },
    {
        "ID": 4,
        "TITLE": "Ablutions",
        "KEYWORDS": ["ablution", "wudu"]
    },
    {
        "ID": 41,
        "TITLE": "Toilettes",
        "KEYWORDS": ["toilette"]
    },
    {
        "ID": 5,
        "TITLE": "Maison",
        "KEYWORDS": ["maison", "demeure", "chez soi"]
    },
    {
        "ID": 6,
        "TITLE": "Mosquée",
        "KEYWORDS": ["mosquée"]
    },
    {
        "ID": 61,
        "TITLE": "Adhan",
        "KEYWORDS": ["athan", "appel à la prière"]
    },
    {
        "ID": 7,
        "TITLE": "Prière (Salat)",
        "KEYWORDS": ["prière", "ruki", "soujoud", "prosternation", "tashahhud", "istikharah", "witr"]
    },
    {
        "ID": 8,
        "TITLE": "Hajj & Omra",
        "KEYWORDS": ["hajj", "omra", "pèlerin", "safa", "marwah", "arafat", "muzdalifah", "pierre noire", "mina"]
    },
    {
        "ID": 9,
        "TITLE": "Voyage",
        "KEYWORDS": ["voyage", "véhicule", "monture", "escale", "voyageur", "ville"]
    },
    {
        "ID": 10,
        "TITLE": "Maladie",
        "KEYWORDS": ["malad", "douleur", "terminal"]
    },
    {
        "ID": 11,
        "TITLE": "Décès",
        "KEYWORDS": ["mort", "tombe", "funéraire", "défunt", "mourante", "endeuillées", "enterrement"]
    },
    {
        "ID": 12,
        "TITLE": "Météo",
        "KEYWORDS": ["pluie", "pleut", "vent", "tonnerre", "tonne"]
    },
    {
        "ID": 121,
        "TITLE": "Nature",
        "KEYWORDS": ["lune", "coq", "chien", "animal", "saison", "dates"]
    },
    {
        "ID": 13,
        "TITLE": "Jeûne",
        "KEYWORDS": ["jeûne", "rompre"]
    },
    {
        "ID": 14,
        "TITLE": "Repas",
        "KEYWORDS": ["manger", "mangé", "boire", "nourriture", "repas", "hôte"]
    },
    {
        "ID": 15,
        "TITLE": "Salutations",
        "KEYWORDS": ["salam", "salutations", "éternue"]
    },
    {
        "ID": 16,
        "TITLE": "Relations Sociales",
        "KEYWORDS": ["marié", "noces", "assemblée", "richesse", "prête", "félicite", "parents", "rapport sexuel", "dit du mal", "communautaire", "marché", "amour d'allah", "bénit", "t'aime", "vous fait du bien", "vous bénisse"]
    },
    {
        "ID": 17,
        "TITLE": "Émotions & Difficultés",
        "KEYWORDS": ["tristesse", "souci", "chagrin", "angoisse", "peur", "colère", "surprise", "difficulté", "difficile", "dette", "tragédie", "malheur", "n'aimez", "plaît", "plaise", "réaliser", "devient"]
    },
    {
        "ID": 18,
        "TITLE": "Protection",
        "KEYWORDS": ["protection", "diable", "satan", "ennemi", "mauvais œil", "oppression", "adversaire", "shirk", "messie", "présage", "craignez", "foi", "fassent du mal", "frappé"]
    },
    {
        "ID": 19,
        "TITLE": "Repentir",
        "KEYWORDS": ["repentir", "pardon", "péché"]
    },
    {
        "ID": 20,
        "TITLE": "Coran & Rappels",
        "KEYWORDS": ["coran", "glorifi", "rappel", "louange", "bénédictions", "prophète", "souvenir d", "excellence de"]
    }
]

grouped = { group["TITLE"]: {"ID": group["ID"], "TITLE": group["TITLE"], "TEXT": []} for group in MACRO_GROUPS }
grouped["Invocations Diverses"] = {"ID": 99, "TITLE": "Invocations Diverses", "TEXT": []}

for cat in categories:
    title = cat.get("TITLE", "")
    lower_title = title.lower()
    items = cat.get("TEXT", [])
    
    # Clean title for subtitle
    prefixes = ["ce que l'on doit dire ", "que dire ", "qu'est-ce qu'on dit ", "quand on ", "lorsque l'on ", "lorsqu'on ", "invocations de ", "invocation de ", "invocations ", "invocation ", "celui qui ", "en cas de ", "lors de la ", "lors du ", "lors de ", "pour ", "comment ", "à la vue de ", "au moment de "]
    subtitle = title
    changed = True
    while changed:
        changed = False
        for p in prefixes:
            if subtitle.lower().startswith(p):
                subtitle = subtitle[len(p):].strip()
                changed = True
    if subtitle:
        subtitle = subtitle[0].upper() + subtitle[1:]
    else:
        subtitle = "Général"
        
    # Inject subtitle to items
    for item in items:
        item["SUBTITLE"] = subtitle

    # Find matching group
    matched = False
    for group in MACRO_GROUPS:
        # Use regex to match whole words or prefixes logically, but mostly whole words
        import re
        if any(re.search(rf"\b{kw}", lower_title) for kw in group["KEYWORDS"]):
            grouped[group["TITLE"]]["TEXT"].extend(items)
            matched = True
            break
            
    if not matched:
        print(f"-> DIVERS: {title}")
        grouped["Invocations Diverses"]["TEXT"].extend(items)

# Filter out empty groups and convert to list
final_list = [g for g in grouped.values() if len(g["TEXT"]) > 0]

output_data = {"English": final_list}

with open(output_file, 'w', encoding='utf-8') as f:
    json.dump(output_data, f, ensure_ascii=False, indent=2)

print(f"Grouped 132 categories into {len(final_list)} macro-categories.")
