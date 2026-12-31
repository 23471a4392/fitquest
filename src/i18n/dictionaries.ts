export type SupportedLocale = 'en' | 'te' | 'hi';

export interface TranslationDictionary {
  appTitle: string;
  appTagline: string;
  startRun: string;
  pauseRun: string;
  resumeRun: string;
  nutritionExplorer: string;
  trainingPlanner: string;
  recipePlanner: string;
  metabolicLab: string;
  leaderboard: string;
  settings: string;
  hydrationOptimal: string;
  hydrationDrinkSoon: string;
  scoreLabel: string;
  distanceLabel: string;
  streakCount: string;
  offlineBanner: string;
}

export const TRANSLATION_DICTIONARIES: Record<SupportedLocale, TranslationDictionary> = {
  en: {
    appTitle: 'FitQuest',
    appTagline: 'Eat Smart, Run Strong',
    startRun: 'Start Run',
    pauseRun: 'Pause',
    resumeRun: 'Resume',
    nutritionExplorer: 'Nutrition Explorer',
    trainingPlanner: 'Training Planner',
    recipePlanner: 'Athletic Kitchen',
    metabolicLab: 'Metabolic Lab',
    leaderboard: 'Leaderboard',
    settings: 'Settings',
    hydrationOptimal: 'Hydration Optimal',
    hydrationDrinkSoon: 'Drink Electrolytes Soon',
    scoreLabel: 'Score',
    distanceLabel: 'Distance',
    streakCount: '{count} healthy streak',
    offlineBanner: 'You are offline. Progress will sync when reconnected.',
  },
  te: {
    appTitle: 'ఫిట్‌క్వెస్ట్',
    appTagline: 'స్మార్ట్‌గా తినండి, బలంగా పరిగెత్తండి',
    startRun: 'పరుగు ప్రారంభించండి',
    pauseRun: 'పాజ్',
    resumeRun: 'కొనసాగించండి',
    nutritionExplorer: 'పోషకాహార అన్వేషి',
    trainingPlanner: 'శిక్షణ ప్రణాళిక',
    recipePlanner: 'అథ్లెటిక్ కిచెన్',
    metabolicLab: 'మెటబాలిక్ ల్యాబ్',
    leaderboard: 'లీడర్‌బోర్డ్',
    settings: 'సెట్టింగ్‌లు',
    hydrationOptimal: 'హైడ్రేషన్ బాగుంది',
    hydrationDrinkSoon: 'నీరు/ఎలక్ట్రోలైట్లు తాగండి',
    scoreLabel: 'స్కోర్',
    distanceLabel: 'దూరం',
    streakCount: '{count} ఆరోగ్య స్ట్రీక్',
    offlineBanner: 'మీరు ఆఫ్‌లైన్‌లో ఉన్నారు. కనెక్షన్ వచ్చినప్పుడు సింక్ అవుతుంది.',
  },
  hi: {
    appTitle: 'फिटक्वेस्ट',
    appTagline: 'स्मार्ट खाएं, मजबूत दौड़ें',
    startRun: 'दौड़ शुरू करें',
    pauseRun: 'रोकें',
    resumeRun: 'जारी रखें',
    nutritionExplorer: 'पोषण एक्सप्लोरर',
    trainingPlanner: 'प्रशिक्षण योजना',
    recipePlanner: 'एथलेटिक किचन',
    metabolicLab: 'मेटाबोलिक लैब',
    leaderboard: 'लीडरबोर्ड',
    settings: 'सेटिंग्स',
    hydrationOptimal: 'हाइड्रेशन संतुलित',
    hydrationDrinkSoon: 'जल्द पानी/इलेक्ट्रोलाइट लें',
    scoreLabel: 'स्कोर',
    distanceLabel: 'दूरी',
    streakCount: '{count} स्वस्थ स्ट्रीक',
    offlineBanner: 'आप ऑफ़लाइन हैं। जुड़ते ही प्रगति सिंक हो जाएगी।',
  },
};
