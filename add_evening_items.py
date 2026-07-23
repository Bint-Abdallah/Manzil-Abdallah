import json
import sys
sys.stdout.reconfigure(encoding='utf-8')

NEW_EVENING_ITEMS = [
    {
        "ID": 5001,
        "ARABIC_TEXT": "أَمْسَيْنَا وَ أَمْسَى المُلْكُ للهِ رَبِّ العَالَمِينَ، اللَّهُمَّ إِنِّي أَسْأَلُكَ خَيْرَ هَذِهِ اللَّيلَةِ، فَتْحَهَا، وَ نَصْرَهَا، وَ نُورَهَا وَ بَرَكَتَهَا، وَ هُدَاهَا، وَ أَعُوذُ بِكَ مِنْ شَرِّ مَا فِيهَا وَ شَرِّ مَا بَعْدَهَا",
        "LANGUAGE_ARABIC_TRANSLATED_TEXT": "Amsaynâ wa amsâ-l-mulku li-llâhi Rabbi-l-'âlamîn. Allâhumma innî asaluka khayra hâdhihi-l-laylah : fathahâ, wa nasrahâ, wa nûrahâ, wa barakatahâ, wa hudâhâ. Wa a'ûdhu bika min sharri mâ fîhâ wa sharri mâ ba'dahâ.",
        "TRANSLATED_TEXT": "« Nous voilà au soir et la Royauté appartient à Allah, le Seigneur de l'Univers. Ô Allah ! Je Te demande le bien de cette nuit : ce qu'elle contient comme conquêtes, victoires, lumière, bénédiction et guidée. Je cherche refuge auprès de Toi contre le mal qu'elle contient et le mal qui vient après elle ».",
        "REPEAT": 1
    },
    {
        "ID": 5002,
        "ARABIC_TEXT": "أَمْسَيْنَا وَ أَمْسَى المُلْكُ للهِ وَ الحَمْدُ للهِ، لاَ إِلَهَ إِلاَّ اللهُ وَحدَهُ لاَشَرِيكَ لَهُ، لَهُ المُلْكُ وَ لَهُ الحَمْدُ، وَ هُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ، رَبِّ أَسْأَلُكَ خَيْرَ مَا فِي هَذِهِ اللَّيلَةِ وَ خَيرَ مَا بَعْدَهَا، وَ أَعُوذُ بِكَ مِنْ شَرِّ هَذِهِ اللَّيلَةِ وَ شَرِّ مَا بَعْدَهَا، رَبِّ أَعُوذُ بِكَ مِنَ الكَسَلِ وَ سُوءِ الكِبَرِ، رَبِّ أَعُوذُ بِكَ مِنْ عَذَابٍ فِي النَّارِ وَ عَذَابٍ فِي القَبْرِ",
        "LANGUAGE_ARABIC_TRANSLATED_TEXT": "Amsaynâ wa amsa-l-mulku li-llâhi wa-l-hamduli-llâh. Lâ ilâha illâ llâhu wahdahu lâ sharîka lah, lahu-l-mulku wa lahu-l-hamd, wa huwa 'alâ kulli shayin Qadîr. Rabbi, asaluka khayra mâ fî hâdhihi-l-laylah, wa khayra mâ ba'dahâ. Wa a'ûdhu bika min sharri mâ fî hâdihia-l-laylah wa sharri mâ ba'dahâ. Rabbi a'ûdhu bika min al-kasali wa sûi-l-kibar. Rabbi a'ûdhu bika min 'adhâbin fi-n-nâri wa 'adhâbin fi-l-qabr.",
        "TRANSLATED_TEXT": "« Nous voilà au soir et le règne appartient à Allah. Louange à Allah, Il n'y a aucune divinité [digne d'être adorée] en dehors d'Allah, Seul, sans associé. À Lui la royauté, à Lui la louange et Il est capable de toute chose. Seigneur ! Je Te demande le bien que contient cette nuit et le bien qui vient après. Et je cherche refuge auprès de Toi contre le mal que contient cette nuit et le mal qui vient après. Seigneur ! Je cherche refuge auprès de Toi contre la paresse et les maux de la vieillesse. Je cherche refuge auprès de Toi contre le châtiment de l'Enfer et contre les tourments de la tombe. »",
        "REPEAT": 1
    },
    {
        "ID": 5003,
        "ARABIC_TEXT": "اللَّهُمَّ بِكَ أَمْسَيْنَا، وَ بِكَ أَصْبَحْنَا، وَ بِكَ نَحْيَا، وَ بِكَ نَمُوتُ وَ إِلَيْكَ المَصِيرُ",
        "LANGUAGE_ARABIC_TRANSLATED_TEXT": "Allâhumma bika amsaynâ, wa bika asbahnâ, wa bika nahyâ, wa bika namût, wa ilayka-l-masîr.",
        "TRANSLATED_TEXT": "« Ô Allah ! C'est par Toi que nous nous retrouvons au soir et c'est par Toi que nous nous retrouvons au matin. C'est par Toi que nous vivons et c'est par Toi que nous mourons et c'est vers Toi que sera notre destinée. »",
        "REPEAT": 1
    }
]

with open('data/husn_fr.json', 'r', encoding='utf-8') as f:
    data = json.load(f)

for cat in data['English']:
    if cat.get('TITLE') == 'Invocations du Soir':
        items = cat['TEXT']
        total = len(items)
        mid = total // 2
        # Insert the 3 new items at the middle
        cat['TEXT'] = items[:mid] + NEW_EVENING_ITEMS + items[mid:]
        print(f"Inserted 3 evening items at position {mid} in 'Invocations du Soir'.")
        print(f"New total: {len(cat['TEXT'])} items.")
        break

with open('data/husn_fr.json', 'w', encoding='utf-8') as f:
    json.dump(data, f, ensure_ascii=False, indent=2)

print("Saved husn_fr.json.")
