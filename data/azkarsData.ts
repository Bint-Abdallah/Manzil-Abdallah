export interface AzkarItem {
  id: string;
  title: string;
  arabic: string;
  transliteration: string;
  translation: string;
  source: string;
  repetitions: number;
}

export interface AzkarCategory {
  id: string;
  title: string;
  icon: string;
  color: string;
  items: AzkarItem[];
}

export const AZKARS_DATA: AzkarCategory[] = [
  {
    id: 'morning',
    title: 'Invocations du Matin',
    icon: 'sunny-outline',
    color: '#F59E0B', // Amber
    items: [
      {
        id: 'm1',
        title: 'Le Verset du Trône (Ayat Al-Kursi)',
        arabic: 'اللَّهُ لاَ إِلَهَ إِلاَّ هُوَ الْحَيُّ الْقَيُّومُ...',
        transliteration: 'Allâhu lâ ilâha illâ huwa-l-hayyu-l-qayyûm...',
        translation: 'Allah ! Point de divinité à part Lui, le Vivant, Celui qui subsiste par lui-même "Al-Qayyum"...',
        source: 'Sourate Al-Baqarah, Verset 255 (Al-Hakim)',
        repetitions: 1
      },
      {
        id: 'm2',
        title: 'Le Chef des Demandes de Pardon (Sayyid al-Istighfar)',
        arabic: 'اللَّهُمَّ أَنْتَ رَبِّي لا إِلَهَ إِلا أَنْتَ ، خَلَقْتَنِي وَأَنَا عَبْدُكَ ، وَأَنَا عَلَى عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ ، أَعُوذُ بِكَ مِنْ شَرِّ مَا صَنَعْتُ ، أَبُوءُ لَكَ بِنِعْمَتِكَ عَلَيَّ ، وَأَبُوءُ بِذَنْبِي فَاغْفِرْ لِي فَإِنَّهُ لا يَغْفِرُ الذُّنُوبَ إِلا أَنْتَ',
        transliteration: 'Allâhumma anta rabbî, lâ ilâha illâ anta, khalaqtanî wa anâ ‘abduka, wa anâ ‘alâ ‘ahdika wa wa‘dika ma-stata‘tu. A‘ûdhu bika min sharri mâ sana‘tu, abû’u laka bi-ni‘matika ‘alayya wa abû’u bi-dhanbî, fa-ghfir lî fa-innahu lâ yaghfiru-dh-dhunûba illâ anta.',
        translation: 'Ô Allah, Tu es mon Seigneur, il n\'y a de divinité digne d\'adoration que Toi. Tu m\'as créé et je suis Ton serviteur. Je me conforme autant que je peux à mon engagement et à ma promesse vis-à-vis de Toi. Je me réfugie auprès de Toi contre le mal de ce que j\'ai fait. Je reconnais Tes bienfaits à mon égard et je reconnais mon péché. Pardonne-moi, car nul autre que Toi ne pardonne les péchés.',
        source: 'Al-Bukhari',
        repetitions: 1
      },
      {
        id: 'm3',
        title: 'Bénédictions et protection',
        arabic: 'بِسْمِ اللَّهِ الَّذِي لاَ يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الْأَرْضِ وَلاَ فِي السَّمَاءِ وَهُوَ السَّمِيعُ الْعَلِيمُ',
        transliteration: 'Bismi-llâhi-lladhî lâ yadurru ma‘a-smihi shay’un fi-l-ardi wa lâ fi-s-samâ’i wa huwa-s-samî‘u-l-‘alîm.',
        translation: 'Au nom d\'Allah, tel qu\'en compagnie de Son Nom rien sur terre ni au ciel ne peut nuire, et Il est l\'Audient, l\'Omniscient.',
        source: 'Abu Dawud, At-Tirmidhi',
        repetitions: 3
      }
    ]
  },
  {
    id: 'evening',
    title: 'Invocations du Soir',
    icon: 'moon-outline',
    color: '#3B82F6', // Blue
    items: [
      {
        id: 'e1',
        title: 'Début de soirée',
        arabic: 'أَمْسَيْنَا وَأَمْسَى الْمُلْكُ لِلَّهِ وَالْحَمْدُ لِلَّهِ، لاَ إِلَهَ إِلاَّ اللَّهُ وَحْدَهُ لاَ شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ',
        transliteration: 'Amsaynâ wa amsa-l-mulku li-llâhi, wa-l-hamdu li-llâhi, lâ ilâha illâ-llâhu wahdahu lâ sharîka lahu, lahu-l-mulku wa lahu-l-hamdu, wa huwa ‘alâ kulli shay’in qadîr...',
        translation: 'Nous voici au soir et la royauté appartient à Allah. Louange à Allah. Il n\'y a de divinité digne d\'adoration qu\'Allah, Seul, sans associé. À Lui la royauté et à Lui la louange. Il est Omnipotent...',
        source: 'Muslim',
        repetitions: 1
      },
      {
        id: 'e2',
        title: 'Le Chef des Demandes de Pardon (Sayyid al-Istighfar)',
        arabic: 'اللَّهُمَّ أَنْتَ رَبِّي لا إِلَهَ إِلا أَنْتَ ، خَلَقْتَنِي وَأَنَا عَبْدُكَ ، وَأَنَا عَلَى عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ ، أَعُوذُ بِكَ مِنْ شَرِّ مَا صَنَعْتُ ، أَبُوءُ لَكَ بِنِعْمَتِكَ عَلَيَّ ، وَأَبُوءُ بِذَنْبِي فَاغْفِرْ لِي فَإِنَّهُ لا يَغْفِرُ الذُّنُوبَ إِلا أَنْتَ',
        transliteration: 'Allâhumma anta rabbî, lâ ilâha illâ anta, khalaqtanî wa anâ ‘abduka, wa anâ ‘alâ ‘ahdika wa wa‘dika ma-stata‘tu. A‘ûdhu bika min sharri mâ sana‘tu, abû’u laka bi-ni‘matika ‘alayya wa abû’u bi-dhanbî, fa-ghfir lî fa-innahu lâ yaghfiru-dh-dhunûba illâ anta.',
        translation: 'Ô Allah, Tu es mon Seigneur, il n\'y a de divinité digne d\'adoration que Toi. Tu m\'as créé et je suis Ton serviteur. Je me conforme autant que je peux à mon engagement et à ma promesse vis-à-vis de Toi. Je me réfugie auprès de Toi contre le mal de ce que j\'ai fait. Je reconnais Tes bienfaits à mon égard et je reconnais mon péché. Pardonne-moi, car nul autre que Toi ne pardonne les péchés.',
        source: 'Al-Bukhari',
        repetitions: 1
      }
    ]
  },
  {
    id: 'after_prayer',
    title: 'Après la Prière',
    icon: 'time-outline',
    color: '#10B981', // Emerald
    items: [
      {
        id: 'ap1',
        title: 'Istighfar (Demande de pardon)',
        arabic: 'أَسْتَغْفِرُ اللَّهَ (ثَلاثاً). اللَّهُمَّ أَنْتَ السَّلاَمُ وَمِنْكَ السَّلاَمُ، تَبَارَكْتَ يَا ذَا الْجَلاَلِ وَالْإِكْرَامِ',
        transliteration: 'Astaghfiru-llâha (3 fois). Allâhumma anta-s-salâmu wa minka-s-salâmu, tabârakta yâ dhâ-l-jalâli wa-l-ikrâm.',
        translation: 'Je demande pardon à Allah (3 fois). Ô Allah, Tu es la Paix et de Toi provient la Paix. Béni sois-Tu, ô Plein de Majesté et de Magnificence.',
        source: 'Muslim',
        repetitions: 1
      },
      {
        id: 'ap2',
        title: 'Tasbih, Tahmid et Takbir',
        arabic: 'سُبْحَانَ اللَّهِ، وَالْحَمْدُ لِلَّهِ، وَاللَّهُ أَكْبَرُ (٣٣ مرة). لاَ إِلَهَ إِلاَّ اللَّهُ وَحْدَهُ لاَ شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ',
        transliteration: 'Subhâna-llâhi, wa-l-hamdu li-llâhi, wa-llâhu akbar (33 fois). Lâ ilâha illâ-llâhu wahdahu lâ sharîka lahu, lahu-l-mulku wa lahu-l-hamdu wa huwa ‘alâ kulli shay’in qadîr.',
        translation: 'Gloire à Allah, louange à Allah, Allah est le Plus Grand (33 fois). Il n\'y a de divinité digne d\'adoration qu\'Allah, Seul, sans associé. À Lui la royauté et à Lui la louange, et Il est Omnipotent.',
        source: 'Muslim',
        repetitions: 33
      }
    ]
  },
  {
    id: 'sleep',
    title: 'Sommeil',
    icon: 'bed-outline',
    color: '#8B5CF6', // Violet
    items: [
      {
        id: 'sl1',
        title: 'En se couchant',
        arabic: 'بِاسْمِكَ اللَّهُمَّ أَمُوتُ وَأَحْيَا',
        transliteration: 'Bismika-llâhumma amûtu wa ahyâ.',
        translation: 'En Ton Nom, ô Allah, je meurs et je vis.',
        source: 'Al-Bukhari',
        repetitions: 1
      },
      {
        id: 'sl2',
        title: 'Les deux protectrices',
        arabic: 'قُلْ هُوَ اللَّهُ أَحَدٌ... قُلْ أَعُوذُ بِرَبِّ الْفَلَقِ... قُلْ أَعُوذُ بِرَبِّ النَّاسِ...',
        transliteration: 'Lire les sourates Al-Ikhlas, Al-Falaq et An-Nas.',
        translation: 'Souffler dans ses paumes puis lire les 3 dernières sourates du Coran et passer ses mains sur son corps (tête, visage, puis reste du corps).',
        source: 'Al-Bukhari',
        repetitions: 3
      }
    ]
  },
  {
    id: 'mosque',
    title: 'Mosquée',
    icon: 'home-outline', // Since it's a building, or map-outline
    color: '#059669', // Dark Emerald
    items: [
      {
        id: 'mo1',
        title: 'En entrant à la mosquée',
        arabic: 'اللَّهُمَّ افْتَحْ لِي أَبْوَابَ رَحْمَتِكَ',
        transliteration: 'Allâhumma ftah lî abwâba rahmatik.',
        translation: 'Ô Allah, ouvre-moi les portes de Ta miséricorde.',
        source: 'Muslim',
        repetitions: 1
      },
      {
        id: 'mo2',
        title: 'En sortant de la mosquée',
        arabic: 'اللَّهُمَّ إِنِّي أَسْأَلُكَ مِنْ فَضْلِكَ',
        transliteration: 'Allâhumma innî as’aluka min fadlik.',
        translation: 'Ô Allah, je Te demande de Ta grâce.',
        source: 'Muslim',
        repetitions: 1
      }
    ]
  },
  {
    id: 'travel',
    title: 'Voyage',
    icon: 'airplane-outline',
    color: '#0EA5E9', // Sky Blue
    items: [
      {
        id: 't1',
        title: 'En montant un moyen de transport',
        arabic: 'بِسْمِ اللَّهِ، الْحَمْدُ لِلَّهِ. سُبْحَانَ الَّذِي سَخَّرَ لَنَا هَذَا وَمَا كُنَّا لَهُ مُقْرِنِينَ، وَإِنَّا إِلَى رَبِّنَا لَمُنْقَلِبُونَ',
        transliteration: 'Bismillâh, Alhamdulillâh. Subhâna-lladhî sakhkhara lanâ hadhâ wa mâ kunnâ lahu muqrinîn. Wa innâ ilâ rabbinâ lamunqalibûn.',
        translation: 'Au nom d\'Allah. Louange à Allah. Gloire à Celui qui a mis ceci à notre disposition alors que nous n\'étions pas capables de le dominer. Et c\'est vers notre Seigneur que nous retournerons.',
        source: 'Abu Dawud, At-Tirmidhi',
        repetitions: 1
      }
    ]
  },
  {
    id: 'sadness',
    title: 'Tristesse & Souci',
    icon: 'water-outline',
    color: '#64748B', // Slate
    items: [
      {
        id: 'sa1',
        title: 'En cas de détresse',
        arabic: 'لَا إِلَهَ إِلَّا أَنْتَ سُبْحَانَكَ إِنِّي كُنْتُ مِنَ الظَّالِمِينَ',
        transliteration: 'Lâ ilâha illâ anta subhânaka innî kuntu mina-z-zâlimîn.',
        translation: 'Il n\'y a de divinité digne d\'adoration que Toi. Gloire à Toi ! J\'étais vraiment du nombre des injustes.',
        source: 'At-Tirmidhi (Invocation de Yunus/Jonas)',
        repetitions: 1
      },
      {
        id: 'sa2',
        title: 'Pour dissiper les soucis',
        arabic: 'اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الْهَمِّ وَالْحَزَنِ، وَالْعَجْزِ وَالْكَسَلِ، وَالْبُخْلِ وَالْجُبْنِ، وَضَلَعِ الدَّيْنِ وَغَلَبَةِ الرِّجَالِ',
        transliteration: 'Allâhumma innî a‘ûdhu bika mina-l-hammi wa-l-hazani, wa-l-‘ajzi wa-l-kasali, wa-l-bukhli wa-l-jubni, wa dala‘i-d-dayni wa ghalabati-r-rijâl.',
        translation: 'Ô Allah, je cherche refuge auprès de Toi contre les soucis et la tristesse, l\'impuissance et la paresse, l\'avarice et la lâcheté, le fardeau des dettes et la domination des hommes.',
        source: 'Al-Bukhari',
        repetitions: 1
      }
    ]
  },
  {
    id: 'repentance',
    title: 'Repentir',
    icon: 'heart-half-outline',
    color: '#EF4444', // Red
    items: [
      {
        id: 'r1',
        title: 'Demande de pardon (Istighfar)',
        arabic: 'أَسْتَغْفِرُ اللَّهَ وَأَتُوبُ إِلَيْهِ',
        transliteration: 'Astaghfiru-llâha wa atûbu ilayhi.',
        translation: 'Je demande pardon à Allah et je me repens à Lui.',
        source: 'Al-Bukhari, Muslim',
        repetitions: 100
      }
    ]
  }
];
