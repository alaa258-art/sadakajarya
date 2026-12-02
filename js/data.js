const quranData = [
  {
    id: 1,
    surah: 'الفاتحة',
    surahEn: 'Al-Fatihah',
    ayah: 1,
    textAr: 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ',
    translation: 'In the name of Allah, the Most Gracious, the Most Merciful.',
    tafsir: 'تبدأ السورة باسم الله، rappel بأن الله رحيم بعباده، ويجب على المسلم أن يبدأ كل عمل باسم الله للحصول على البركة.',
    tafsirEn: 'The surah begins with the name of Allah, reminding us that Allah is Merciful to His servants, and a Muslim should start every work in the name of Allah to gain blessings.'
  },
  {
    id: 2,
    surah: 'البقرة',
    surahEn: 'Al-Baqarah',
    ayah: 255,
    textAr: 'اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ لَا تَأْخُذُهُ سِنَةٌ وَلَا نَوْمٌ لَّهُ مَا فِي السَّمَاوَاتِ وَمَا فِي الْأَرْضِ',
    translation: 'Allah! There is no deity except Him, the Ever-Living, the Sustainer of [all] existence. Neither drowsiness overtakes Him nor sleep.',
    tafsir: 'آية الكرسي، أعظم آية في القرآن، تصف Allah بأنه الحي القيوم الذي لا ينام ولا يسهر، وهو الملاك لكل شيء في السماوات والأرض.',
    tafsirEn: 'Ayat al-Kursi, the greatest verse in the Quran, describing Allah as the Ever-Living Sustainer who neither slumbers nor sleeps, the Owner of all that exists.'
  },
  {
    id: 3,
    surah: 'الإخلاص',
    surahEn: 'Al-Ikhlas',
    ayah: 1,
    textAr: 'قُلْ هُوَ اللَّهُ أَحَدٌ',
    translation: 'Say, "He is Allah, [who is] One."',
    tafsir: 'تعتبر سورة الإخلاص تمثل ثلث القرآن، وتؤكد على توحيد الله وأصانيته.',
    tafsirEn: 'Surah Al-Ikhlas is considered one-third of the Quran, emphasizing the Oneness and Unity of Allah.'
  },
  {
    id: 4,
    surah: 'الملك',
    surahEn: 'Al-Mulk',
    ayah: 1,
    textAr: 'تَبَارَكَ الَّذِي بِيَدِهِ الْمُلْكُ وَهُوَ عَلَىٰ كُلِّ شَيْءٍ قَدِيرٌ',
    translation: 'Blessed is He in whose hand is dominion, and He is over all things competent.',
    tafsir: 'سورة الملك تحمي من عذاب القبر وتقرأ قبل النوم، تذكرنا بأن الملك لله وحده وهو قدير على كل شيء.',
    tafsirEn: 'Surah Al-Mulk protects from the punishment of the grave and is read before sleep, reminding us that the dominion belongs to Allah alone and He is competent over all things.'
  },
  {
    id: 5,
    surah: 'الرحمن',
    surahEn: 'Ar-Rahman',
    ayah: 13,
    textAr: 'فَبِأَيِّ آلَاءِ رَبِّكُمَا تُكَذِّبَانِ',
    translation: 'So which of the favors of your Lord would you deny?',
    tafsir: 'تكرر هذه الآية 31 مرة في سورة الرحمن لتذكر النعم العظيمة التي أنعم بها الله على-humanity.',
    tafsirEn: 'This verse is repeated 31 times in Surah Ar-Rahman to remind us of the great favors Allah has bestowed upon humanity.'
  },
  {
    id: 6,
    surah: 'يونس',
    surahEn: 'Yunus',
    ayah: 57,
    textAr: 'يَا أَيُّهَا النَّاسُ قَدْ جَاءَتْكُمْ مَوْعِظَةٌ مِنْ رَبِّكُمْ وَشِفَاءٌ لِمَا فِي الصُّدُورِ',
    translation: 'O mankind, there has come to you instruction from your Lord and healing for what is in the breasts.',
    tafsir: 'القرآن هو موعظة وشفياء للقلوب والصدور، ويطهر النفوس من الشك والحقد.',
    tafsirEn: 'The Quran is an instruction and healing for the chests, purifying souls from doubt and hatred.'
  },
  {
    id: 7,
    surah: 'الضحو',
    surahEn: 'Ad-Duha',
    ayah: 1,
    textAr: 'وَالضُّحَىٰ',
    translation: 'By the morning brightness',
    tafsir: 'سورة قصيرة وبسيطة، ricordنا بأن بعد الضيق الفرج، وأن الله لم يودع نبيه ولا ي dicembre.',
    tafsirEn: 'A short and simple surah reminding us that after hardship comes ease, and Allah has not forsaken His Prophet.'
  },
  {
    id: 8,
    surah: 'الشمس',
    surahEn: 'Ash-Shams',
    ayah: 7,
    textAr: 'وَنَفْسٍ وَمَا سَوَّاهَا',
    translation: 'By the soul and He who proportioned it',
    tafsir: 'تذكر هذه الآية بأن الله خلق النفس البشرية وسواها، وهداها إلى الفجور والتقوى.',
    tafsirEn: 'This verse reminds us that Allah created and proportioned the human soul, and inspired it with wickedness and righteousness.'
  },
  {
    id: 9,
    surah: 'الأنبياء',
    surahEn: 'Al-Anbiya',
    ayah: 107,
    textAr: 'وَمَا أَرْسَلْنَاكَ إِلَّا رَحْمَةً لِلْعَالَمِينَ',
    translation: 'And We have not sent you, [O Muhammad], except as a mercy to the worlds.',
    tafsir: 'تصف الآية النبي محمد بأنه رحمة للعالمين، وليس لأمة معينة فقط.',
    tafsirEn: 'The verse describes Prophet Muhammad as a mercy to the worlds, not to a specific nation only.'
  },
  {
    id: 10,
    surah: 'الprocesson',
    surahEn: 'At-Taghabun',
    ayah: 16,
    textAr: 'فَاتَّقُوا اللَّهَ مَا اسْتَطَعْتُمْ وَاسْمَعُوا وَأَطِيعُوا وَأَنْفِقُوا خَيْرًا لَأَنْفُسِكُمْ',
    translation: 'So fear Allah as much as you are able and listen and obey and spend [in the way of Allah]; it is better for yourselves.',
    tafsir: 'تدعو الآية إلى تقوى الله حسب الاستطاعة، والطاعة، والإنفاق في سبيل الله الذي يعود بالخير على الإنسان نفسه.',
    tafsirEn: 'The verse calls for fearing Allah as much as one is able, obedience, and spending in the way of Allah which returns good to oneself.'
  }
];

const sadaqaTypes = [
  { id: 'food', labelAr: 'إطعام', labelEn: 'Feeding the hungry', descriptionAr: 'إطعام المساكين والجائعين', descriptionEn: 'Feeding the poor and hungry' },
  { id: 'sponsor', labelAr: 'كفالة', labelEn: 'Sponsorship', descriptionAr: 'كفالة يتيم أو أسرة محتاجة', descriptionEn: 'Sponsoring an orphan or needy family' },
  { id: 'knowledge', labelAr: 'نشر علم', labelEn: 'Spreading knowledge', descriptionAr: 'نشر العلم الشرعي والنافع', descriptionEn: 'Spreading beneficial religious knowledge' },
  { id: 'custom', labelAr: 'مبلغ محدد', labelEn: 'Custom amount', descriptionAr: 'التبرع بمبلغ مالي محدد', descriptionEn: 'Donating a specific monetary amount' }
];
