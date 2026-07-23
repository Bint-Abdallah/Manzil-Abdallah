import json
import sys
sys.stdout.reconfigure(encoding='utf-8')

# Load the French dataset
with open('data/husn_fr.json', 'r', encoding='utf-8') as f:
    data = json.load(f)

# We'll patch the "Mots de souvenir pour le matin et le soir" category
# Item at index 1 contains Al-Ikhlaas (112), Al-Falaq (113) and An-Naas (114) merged.
# We split them into 3 separate items.

BISMILLAH = "بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ"

IKHLAAS_ARABIC = BISMILLAH + "\n\n" + """قُلْ هُوَ ٱللَّهُ أَحَدٌ ۝ ٱللَّهُ ٱلصَّمَدُ ۝ لَمْ يَلِدْ وَلَمْ يُولَدْ ۝ وَلَمْ يَكُن لَّهُۥ كُفُوًا أَحَدٌ"""
IKHLAAS_PHONETIC = "Qul huwa Allahu ahad. Allahu-s-samad. Lam yalid wa lam youlad. Wa lam yakun lahu kufuwan ahad."
IKHLAAS_TRANS = "Dis : Il est Allah, [qui est] Un, Allah, l'Éternel Absolu. Il n'a pas engendré et n'a pas été engendré. Et il n'est pour Lui d'égal en aucun. (Sourate Al-Ikhlaas 112)"

FALAQ_ARABIC = BISMILLAH + "\n\n" + """قُلْ أَعُوذُ بِرَبِّ ٱلْفَلَقِ ۝ مِن شَرِّ مَا خَلَقَ ۝ وَمِن شَرِّ غَاسِقٍ إِذَا وَقَبَ ۝ وَمِن شَرِّ ٱلنَّفَّـٰثَـٰتِ فِى ٱلْعُقَدِ ۝ وَمِن شَرِّ حَاسِدٍ إِذَا حَسَدَ"""
FALAQ_PHONETIC = "Qul a'outhu bi-rabbi-l-falaq. Min sharri ma khalaq. Wa min sharri ghasiqin itha waqab. Wa min sharri-n-naffathati fi-l-'uqad. Wa min sharri hasidin itha hasad."
FALAQ_TRANS = "Dis : Je cherche protection auprès du Seigneur de l'aube naissante, contre le mal de ce qu'Il a créé, contre le mal de l'obscurité quand elle s'étend, contre le mal des souffleuses de nœuds, et contre le mal de l'envieux quand il envier. (Sourate Al-Falaq 113)"

NAAS_ARABIC = BISMILLAH + "\n\n" + """قُلْ أَعُوذُ بِرَبِّ ٱلنَّاسِ ۝ مَلِكِ ٱلنَّاسِ ۝ إِلَـٰهِ ٱلنَّاسِ ۝ مِن شَرِّ ٱلْوَسْوَاسِ ٱلْخَنَّاسِ ۝ ٱلَّذِى يُوَسْوِسُ فِى صُدُورِ ٱلنَّاسِ ۝ مِنَ ٱلْجِنَّةِ وَٱلنَّاسِ"""
NAAS_PHONETIC = "Qul a'outhu bi-rabbi-n-nas. Maliki-n-nas. Ilahi-n-nas. Min sharri-l-waswasi-l-khannnas. Allathi yuwaswisu fi suduri-n-nas. Mina-l-jinnati wa-n-nas."
NAAS_TRANS = "Dis : Je cherche protection auprès du Seigneur des hommes, le Roi des hommes, le Dieu des hommes, contre le mal du tentateur qui se dérobe, qui souffle le mal dans les cœurs des hommes, qu'il soit djinn ou homme. (Sourate An-Naas 114)"

new_items = [
    {"ID": 901, "ARABIC_TEXT": IKHLAAS_ARABIC, "LANGUAGE_ARABIC_TRANSLATED_TEXT": IKHLAAS_PHONETIC, "TRANSLATED_TEXT": IKHLAAS_TRANS, "REPEAT": 3},
    {"ID": 902, "ARABIC_TEXT": FALAQ_ARABIC, "LANGUAGE_ARABIC_TRANSLATED_TEXT": FALAQ_PHONETIC, "TRANSLATED_TEXT": FALAQ_TRANS, "REPEAT": 3},
    {"ID": 903, "ARABIC_TEXT": NAAS_ARABIC, "LANGUAGE_ARABIC_TRANSLATED_TEXT": NAAS_PHONETIC, "TRANSLATED_TEXT": NAAS_TRANS, "REPEAT": 3},
]

for cat in data['English']:
    title = cat.get('TITLE', '')
    if 'matin' in title.lower() or 'soir' in title.lower():
        items = cat['TEXT']
        # Remove the merged item at index 1
        # and replace it with 3 separate ones
        before = items[:1]    # item [0] (Ayat al-Kursi)
        after  = items[2:]    # items [2..end]
        cat['TEXT'] = before + new_items + after
        print(f"Patched! Category now has {len(cat['TEXT'])} items.")
        break

with open('data/husn_fr.json', 'w', encoding='utf-8') as f:
    json.dump(data, f, ensure_ascii=False, indent=2)

print("Saved husn_fr.json")
