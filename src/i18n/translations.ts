import { SupportedLanguage } from '../types';

export interface LanguageMeta {
  code: SupportedLanguage;
  label: string;
  nativeLabel: string;
  bcp47: string;
  spokenAnnouncement: string;
}

export const LANGUAGES: LanguageMeta[] = [
  {
    code: 'en',
    label: 'English',
    nativeLabel: 'English',
    bcp47: 'en-IN',
    spokenAnnouncement: 'English language selected. Ready to describe your surroundings.',
  },
  {
    code: 'hi',
    label: 'Hindi',
    nativeLabel: 'हिन्दी',
    bcp47: 'hi-IN',
    spokenAnnouncement: 'हिन्दी भाषा चुनी गई है। आपके आस-पास का विवरण बताने के लिए तैयार हूँ।',
  },
  {
    code: 'kn',
    label: 'Kannada',
    nativeLabel: 'ಕನ್ನಡ',
    bcp47: 'kn-IN',
    spokenAnnouncement: 'ಕನ್ನಡ ಭಾಷೆ ಆಯ್ಕೆಯಾಗಿದೆ. ನಿಮ್ಮ ಸುತ್ತಮುತ್ತಲಿನ ವಿವರಣೆ ನೀಡಲು ಸಿದ್ಧವಾಗಿದೆ.',
  },
  {
    code: 'ta',
    label: 'Tamil',
    nativeLabel: 'தமிழ்',
    bcp47: 'ta-IN',
    spokenAnnouncement: 'தமிழ் மொழி தேர்ந்தெடுக்கப்பட்டது. உங்கள் சுற்றுப்புறத்தை விவரிக்கத் தயாராக உள்ளேன்.',
  },
];

export interface UIStrings {
  appName: string;
  navLive: string;
  navHistory: string;
  navOffline: string;
  navSettings: string;
  describeNow: string;
  analyzing: string;
  autoNarrateOn: string;
  autoNarrateOff: string;
  stopSpeaking: string;
  repeatLast: string;
  voiceAsk: string;
  listening: string;
  focusEverything: string;
  focusSafety: string;
  focusText: string;
  focusAsk: string;
  askPlaceholder: string;
  askSubmit: string;
  cameraSource: string;
  uploadPhoto: string;
  flipCamera: string;
  torchOn: string;
  torchOff: string;
  sampleScenesLabel: string;
  sampleStreet: string;
  sampleDesk: string;
  sampleCafe: string;
  languageHeading: string;
  engineHeading: string;
  modeAuto: string;
  modeCloud: string;
  modeOffline: string;
  engineCloudLabel: string;
  engineOfflineLabel: string;
  onlineStatus: string;
  offlineStatus: string;
  cautionAhead: string;
  pathClearNote: string;
  detectedItemsHeading: string;
  readableTextHeading: string;
  noNarrationYetTitle: string;
  noNarrationYetBody: string;
  historyEmpty: string;
  clearHistory: string;
  playEntry: string;
  offlinePackTitle: string;
  offlinePackBody: string;
  downloadOfflineModel: string;
  downloadingModel: string;
  modelReadyLabel: string;
  modelNotLoadedLabel: string;
  offlineCapabilitiesTitle: string;
  installAppTitle: string;
  installAppBody: string;
  installButton: string;
  installedLabel: string;
  settingsTitle: string;
  speechRateLabel: string;
  voiceEngineLabel: string;
  voiceStudio: string;
  voiceDevice: string;
  voicePersonaLabel: string;
  autoIntervalLabel: string;
  soundCuesLabel: string;
  hapticsLabel: string;
  textSizeLabel: string;
  themeLabel: string;
  themeDark: string;
  themeLight: string;
  shortcutsHeading: string;
  cameraPermissionError: string;
  switchedToOfflineSpeech: string;
  switchedToOnlineSpeech: string;
  autoNarrateStartedSpeech: string;
  autoNarrateStoppedSpeech: string;
  offlineModelReadySpeech: string;
  noSpeechRecognition: string;
  handsFreeHeading: string;
  handsFreeListening: string;
  handsFreePausedSpeaking: string;
  handsFreeOff: string;
  handsFreeEnablePrompt: string;
  handsFreeStartButton: string;
  handsFreePauseButton: string;
  handsFreeHeardPrefix: string;
  handsFreeHint: string;
  handsFreeActivatedSpeech: string;
  handsFreePausedSpeech: string;
  handsFreeSettingLabel: string;
  voiceCommandsHeading: string;
  sosButtonLabel: string;
  sosModalTitle: string;
  sosCountdownSpeech: string;
  sosCancelledSpeech: string;
  sosCallingNow: string;
  sosCallNowButton: string;
  sosSendSmsButton: string;
  sosCancelButton: string;
  sosSirenOn: string;
  sosSirenOff: string;
  sosContactHeading: string;
  sosContactNameLabel: string;
  sosContactPhoneLabel: string;
  sosLocationLabel: string;
  sosLocationFetching: string;
  sosLocationUnavailable: string;
  sosVoiceHint: string;
}

export const UI_STRINGS: Record<SupportedLanguage, UIStrings> = {
  en: {
    appName: 'Drishti',
    navLive: 'Live View',
    navHistory: 'History',
    navOffline: 'Offline Pack',
    navSettings: 'Settings',
    describeNow: 'Describe Surroundings',
    analyzing: 'Observing scene...',
    autoNarrateOn: 'Stop Auto-Narrate',
    autoNarrateOff: 'Start Auto-Narrate',
    stopSpeaking: 'Stop Audio',
    repeatLast: 'Repeat',
    voiceAsk: 'Voice Ask',
    listening: 'Listening...',
    focusEverything: 'Everything',
    focusSafety: 'Safety & Path',
    focusText: 'Read Text',
    focusAsk: 'Ask View',
    askPlaceholder: 'Ask anything about what is ahead (e.g., Is the path clear?)',
    askSubmit: 'Ask',
    cameraSource: 'Live Camera',
    uploadPhoto: 'Upload Photo',
    flipCamera: 'Flip Camera',
    torchOn: 'Light On',
    torchOff: 'Light Off',
    sampleScenesLabel: 'Test Scenes',
    sampleStreet: 'Street Crosswalk',
    sampleDesk: 'Study Desk',
    sampleCafe: 'Cafe Counter',
    languageHeading: 'Spoken Language',
    engineHeading: 'Recognition Mode',
    modeAuto: 'Smart Auto',
    modeCloud: 'Cloud AI',
    modeOffline: 'Offline-First',
    engineCloudLabel: 'Cloud AI · Detailed Scene',
    engineOfflineLabel: 'On-Device AI · Works Offline',
    onlineStatus: 'Online',
    offlineStatus: 'Offline Mode',
    cautionAhead: 'Caution Ahead',
    pathClearNote: 'No immediate hazard detected',
    detectedItemsHeading: 'Detected Around You',
    readableTextHeading: 'Visible Text & Signs',
    noNarrationYetTitle: 'Ready to be your eyes',
    noNarrationYetBody:
      'Press Describe Surroundings or tap Spacebar to hear everything around you in English, Hindi, Kannada, or Tamil.',
    historyEmpty: 'No saved narrations yet. Your spoken descriptions are stored locally for offline replay.',
    clearHistory: 'Clear History',
    playEntry: 'Listen',
    offlinePackTitle: 'Offline-First Vision Pack',
    offlinePackBody:
      'Drishti works even without mobile data or Wi-Fi. Pre-download the on-device neural vision model once to detect 80 everyday objects, obstacles, spatial clock-face directions, and ambient lighting completely offline.',
    downloadOfflineModel: 'Download Offline Vision Model',
    downloadingModel: 'Caching Neural Model...',
    modelReadyLabel: 'On-device vision model ready offline',
    modelNotLoadedLabel: 'Model not yet cached on this device',
    offlineCapabilitiesTitle: 'What Works Offline',
    installAppTitle: 'Install Drishti on Home Screen',
    installAppBody: 'Install as a standalone app for instant one-tap launch and full offline caching.',
    installButton: 'Install App',
    installedLabel: 'Installed on this device',
    settingsTitle: 'Voice & Accessibility Settings',
    speechRateLabel: 'Speaking Speed',
    voiceEngineLabel: 'Voice Engine',
    voiceStudio: 'Studio Voice (Online)',
    voiceDevice: 'Device Voice (Instant / Offline)',
    voicePersonaLabel: 'Guide Voice',
    autoIntervalLabel: 'Auto-Narrate Interval',
    soundCuesLabel: 'Audio Cues (Earcons)',
    hapticsLabel: 'Haptic Vibration',
    textSizeLabel: 'Caption Text Size',
    themeLabel: 'Display Contrast',
    themeDark: 'Obsidian Dark',
    themeLight: 'High-Contrast Light',
    shortcutsHeading: 'Keyboard Shortcuts',
    cameraPermissionError: 'Camera unavailable. You can switch to Upload Photo or test with the sample scenes below.',
    switchedToOfflineSpeech: 'Internet disconnected. Switched to offline on-device recognition.',
    switchedToOnlineSpeech: 'Back online. Detailed cloud recognition is available.',
    autoNarrateStartedSpeech: 'Continuous narration started. I will describe your surroundings as they change.',
    autoNarrateStoppedSpeech: 'Continuous narration stopped.',
    offlineModelReadySpeech: 'Offline vision model is downloaded and ready to use without internet.',
    noSpeechRecognition: 'Voice control is not supported in this browser. Please use Chrome or Edge, or type your question.',
    handsFreeHeading: 'Hands-Free Voice Control',
    handsFreeListening: 'Listening for your voice — no buttons needed',
    handsFreePausedSpeaking: 'Speaking now — microphone resumes automatically',
    handsFreeOff: 'Hands-free voice paused',
    handsFreeEnablePrompt: 'Tap anywhere once to activate hands-free voice control',
    handsFreeStartButton: 'Enable Voice Control',
    handsFreePauseButton: 'Pause Voice',
    handsFreeHeardPrefix: 'Heard',
    handsFreeHint: 'Say: "Describe", "Safety", "Read text", "Start auto", "Offline", "Hindi / Kannada / Tamil", or ask any question.',
    handsFreeActivatedSpeech: 'Hands-free voice control is on. Just speak whenever you want me to describe your surroundings, check safety, read text, or answer a question. Say help anytime.',
    handsFreePausedSpeech: 'Hands-free voice control paused.',
    handsFreeSettingLabel: 'Always-On Hands-Free Voice',
    voiceCommandsHeading: 'Hands-Free Voice Commands',
    sosButtonLabel: 'SOS Call',
    sosModalTitle: 'Emergency SOS',
    sosCountdownSpeech: 'Emergency SOS activated. Calling your emergency contact in 5 seconds. Say Cancel to stop.',
    sosCancelledSpeech: 'Emergency SOS cancelled. Returning to live view.',
    sosCallingNow: 'Dialing emergency contact now',
    sosCallNowButton: 'Call Now',
    sosSendSmsButton: 'Send Location SMS',
    sosCancelButton: 'Cancel SOS',
    sosSirenOn: 'Stop Siren',
    sosSirenOff: 'Sound Siren',
    sosContactHeading: 'Emergency SOS Contact',
    sosContactNameLabel: 'Contact Name',
    sosContactPhoneLabel: 'Emergency Phone Number',
    sosLocationLabel: 'Current GPS Location',
    sosLocationFetching: 'Locating your GPS position...',
    sosLocationUnavailable: 'Location unavailable (enable GPS permission)',
    sosVoiceHint: 'Say "Cancel" anytime to abort the SOS countdown.',
  },
  hi: {
    appName: 'दृष्टि',
    navLive: 'लाइव दृश्य',
    navHistory: 'इतिहास',
    navOffline: 'ऑफ़लाइन पैक',
    navSettings: 'सेटिंग्स',
    describeNow: 'आस-पास का विवरण सुनें',
    analyzing: 'दृश्य देखा जा रहा है...',
    autoNarrateOn: 'ऑटो-विवरण रोकें',
    autoNarrateOff: 'ऑटो-विवरण शुरू करें',
    stopSpeaking: 'आवाज़ रोकें',
    repeatLast: 'दोहराएँ',
    voiceAsk: 'बोलकर पूछें',
    listening: 'सुन रहा हूँ...',
    focusEverything: 'सब कुछ',
    focusSafety: 'सुरक्षा और रास्ता',
    focusText: 'लिखावट पढ़ें',
    focusAsk: 'सवाल पूछें',
    askPlaceholder: 'सामने के दृश्य के बारे में कुछ भी पूछें (जैसे: क्या रास्ता साफ है?)',
    askSubmit: 'पूछें',
    cameraSource: 'लाइव कैमरा',
    uploadPhoto: 'फ़ोटो चुनें',
    flipCamera: 'कैमरा बदलें',
    torchOn: 'लाइट चालू',
    torchOff: 'लाइट बंद',
    sampleScenesLabel: 'अभ्यास दृश्य',
    sampleStreet: 'सड़क क्रॉसवॉक',
    sampleDesk: 'अध्ययन मेज़',
    sampleCafe: 'कैफ़े काउंटर',
    languageHeading: 'बोलने की भाषा',
    engineHeading: 'पहचान मोड',
    modeAuto: 'स्मार्ट ऑटो',
    modeCloud: 'क्लाउड AI',
    modeOffline: 'ऑफ़लाइन-फ़र्स्ट',
    engineCloudLabel: 'क्लाउड AI · विस्तृत विवरण',
    engineOfflineLabel: 'ऑन-डिवाइस AI · बिना इंटरनेट',
    onlineStatus: 'ऑनलाइन',
    offlineStatus: 'ऑफ़लाइन मोड',
    cautionAhead: 'आगे सावधानी रखें',
    pathClearNote: 'तत्काल कोई खतरा नहीं मिला',
    detectedItemsHeading: 'आपके आस-पास पहचानी गई चीज़ें',
    readableTextHeading: 'दिखाई देने वाले शब्द और बोर्ड',
    noNarrationYetTitle: 'आपकी आँखें बनने के लिए तैयार',
    noNarrationYetBody:
      'आस-पास का पूरा विवरण सुनने के लिए "आस-पास का विवरण सुनें" दबाएँ या स्पेसबार दबाएँ।',
    historyEmpty: 'अभी कोई सहेजा गया विवरण नहीं है। सभी विवरण ऑफ़लाइन सुनने के लिए यहाँ सुरक्षित रहते हैं।',
    clearHistory: 'इतिहास मिटाएँ',
    playEntry: 'सुनें',
    offlinePackTitle: 'ऑफ़लाइन-फ़र्स्ट विज़न पैक',
    offlinePackBody:
      'इंटरनेट न होने पर भी दृष्टि काम करता है। 80 आम वस्तुओं, बाधाओं, दिशा और रोशनी की पहचान के लिए ऑन-डिवाइस मॉडल एक बार डाउनलोड करें।',
    downloadOfflineModel: 'ऑफ़लाइन विज़न मॉडल डाउनलोड करें',
    downloadingModel: 'मॉडल सहेजा जा रहा है...',
    modelReadyLabel: 'ऑन-डिवाइस मॉडल ऑफ़लाइन उपयोग के लिए तैयार है',
    modelNotLoadedLabel: 'मॉडल अभी इस डिवाइस में डाउनलोड नहीं है',
    offlineCapabilitiesTitle: 'ऑफ़लाइन क्या काम करता है',
    installAppTitle: 'दृष्टि को होम स्क्रीन पर इंस्टॉल करें',
    installAppBody: 'एक टैप में खोलने और पूर्ण ऑफ़लाइन अनुभव के लिए ऐप इंस्टॉल करें।',
    installButton: 'ऐप इंस्टॉल करें',
    installedLabel: 'इस डिवाइस पर इंस्टॉल है',
    settingsTitle: 'आवाज़ और सुगम्यता सेटिंग्स',
    speechRateLabel: 'बोलने की गति',
    voiceEngineLabel: 'आवाज़ इंजन',
    voiceStudio: 'स्टूडियो आवाज़ (ऑनलाइन)',
    voiceDevice: 'डिवाइस आवाज़ (तुरंत / ऑफ़लाइन)',
    voicePersonaLabel: 'गाइड की आवाज़',
    autoIntervalLabel: 'ऑटो-विवरण अंतराल',
    soundCuesLabel: 'ध्वनि संकेत',
    hapticsLabel: 'वाइब्रेशन संकेत',
    textSizeLabel: 'अक्षर का आकार',
    themeLabel: 'स्क्रीन कंट्रास्ट',
    themeDark: 'गहरा डार्क मोड',
    themeLight: 'उच्च कंट्रास्ट लाइट',
    shortcutsHeading: 'कीबोर्ड शॉर्टकट',
    cameraPermissionError: 'कैमरा उपलब्ध नहीं है। आप फ़ोटो चुन सकते हैं या नीचे दिए अभ्यास दृश्यों का उपयोग कर सकते हैं।',
    switchedToOfflineSpeech: 'इंटरनेट बंद हो गया है। ऑफ़लाइन ऑन-डिवाइस पहचान चालू कर दी गई है।',
    switchedToOnlineSpeech: 'इंटरनेट वापस जुड़ गया है। विस्तृत क्लाउड पहचान उपलब्ध है।',
    autoNarrateStartedSpeech: 'लगातार विवरण शुरू हो गया है। बदलाव होने पर मैं आपको बताऊँगा।',
    autoNarrateStoppedSpeech: 'लगातार विवरण रोक दिया गया है।',
    offlineModelReadySpeech: 'ऑफ़लाइन विज़न मॉडल तैयार है। अब आप बिना इंटरनेट के पहचान कर सकते हैं।',
    noSpeechRecognition: 'इस ब्राउज़र में आवाज़ नियंत्रण समर्थित नहीं है। कृपया क्रोम या एज ब्राउज़र उपयोग करें।',
    handsFreeHeading: 'हैंड्स-फ़्री वॉयस कंट्रोल',
    handsFreeListening: 'आपकी आवाज़ सुन रहा हूँ — बटन छूने की ज़रूरत नहीं',
    handsFreePausedSpeaking: 'अभी बोल रहा हूँ — उसके बाद फिर सुनूँगा',
    handsFreeOff: 'हैंड्स-फ़्री आवाज़ रुकी हुई है',
    handsFreeEnablePrompt: 'हैंड्स-फ़्री आवाज़ शुरू करने के लिए स्क्रीन पर कहीं भी एक बार टैप करें',
    handsFreeStartButton: 'आवाज़ नियंत्रण चालू करें',
    handsFreePauseButton: 'आवाज़ रोकें',
    handsFreeHeardPrefix: 'सुना गया',
    handsFreeHint: 'बोलें: "सामने क्या है", "सुरक्षा", "लिखावट पढ़ो", "ऑटो शुरू", "ऑफ़लाइन", "कन्नड़ / तमिल", या कोई भी सवाल।',
    handsFreeActivatedSpeech: 'हैंड्स-फ़्री वॉयस कंट्रोल चालू है। अब बिना बटन छुए बस बोलकर पूछें — जैसे सामने क्या है, सुरक्षा, लिखावट पढ़ो, या मदद।',
    handsFreePausedSpeech: 'हैंड्स-फ़्री वॉयस कंट्रोल रोक दिया गया है।',
    handsFreeSettingLabel: 'हमेशा चालू हैंड्स-फ़्री आवाज़',
    voiceCommandsHeading: 'हैंड्स-फ़्री वॉयस कमांड',
    sosButtonLabel: 'SOS कॉल',
    sosModalTitle: 'आपातकालीन SOS',
    sosCountdownSpeech: 'आपातकालीन SOS चालू है। 5 सेकंड में कॉल किया जाएगा। रोकने के लिए कैंसल बोलें।',
    sosCancelledSpeech: 'आपातकालीन SOS रद्द कर दिया गया है।',
    sosCallingNow: 'आपातकालीन नंबर पर कॉल लगाया जा रहा है',
    sosCallNowButton: 'अभी कॉल करें',
    sosSendSmsButton: 'लोकेशन SMS भेजें',
    sosCancelButton: 'SOS रद्द करें',
    sosSirenOn: 'सायरन बंद करें',
    sosSirenOff: 'तेज़ सायरन बजाएँ',
    sosContactHeading: 'आपातकालीन SOS संपर्क',
    sosContactNameLabel: 'संपर्क का नाम',
    sosContactPhoneLabel: 'आपातकालीन फ़ोन नंबर',
    sosLocationLabel: 'वर्तमान GPS स्थान',
    sosLocationFetching: 'आपका GPS स्थान पता किया जा रहा है...',
    sosLocationUnavailable: 'स्थान उपलब्ध नहीं है',
    sosVoiceHint: 'कॉल रोकने के लिए "कैंसल" या "रद्द" बोलें।',
  },
  kn: {
    appName: 'ದೃಷ್ಟಿ',
    navLive: 'ಲೈವ್ ನೋಟ',
    navHistory: 'ಇತಿಹಾಸ',
    navOffline: 'ಆಫ್‌ಲೈನ್ ಪ್ಯಾಕ್',
    navSettings: 'ಸೆಟ್ಟಿಂಗ್‌ಗಳು',
    describeNow: 'ಸುತ್ತಮುತ್ತಲಿನ ವಿವರಣೆ ಕೇಳಿ',
    analyzing: 'ದೃಶ್ಯವನ್ನು ಗಮನಿಸಲಾಗುತ್ತಿದೆ...',
    autoNarrateOn: 'ಸ್ವಯಂ ವಿವರಣೆ ನಿಲ್ಲಿಸಿ',
    autoNarrateOff: 'ಸ್ವಯಂ ವಿವರಣೆ ಪ್ರಾರಂಭಿಸಿ',
    stopSpeaking: 'ಧ್ವನಿ ನಿಲ್ಲಿಸಿ',
    repeatLast: 'ಮತ್ತೆ ಕೇಳಿ',
    voiceAsk: 'ಧ್ವನಿಯಲ್ಲಿ ಕೇಳಿ',
    listening: 'ಕೇಳಿಸಿಕೊಳ್ಳುತ್ತಿದೆ...',
    focusEverything: 'ಎಲ್ಲವೂ',
    focusSafety: 'ಸುರಕ್ಷತೆ ಮತ್ತು ದಾರಿ',
    focusText: 'ಪಠ್ಯ ಓದಿ',
    focusAsk: 'ಪ್ರಶ್ನೆ ಕೇಳಿ',
    askPlaceholder: 'ಮುಂದಿರುವ ದೃಶ್ಯದ ಬಗ್ಗೆ ಕೇಳಿ (ಉದಾ: ದಾರಿ ಸ್ಪಷ್ಟವಾಗಿದೆಯೇ?)',
    askSubmit: 'ಕೇಳಿ',
    cameraSource: 'ಲೈವ್ ಕ್ಯಾಮೆರಾ',
    uploadPhoto: 'ಫೋಟೋ ಆಯ್ಕೆಮಾಡಿ',
    flipCamera: 'ಕ್ಯಾಮೆರಾ ಬದಲಿಸಿ',
    torchOn: 'ಬೆಳಕು ಆನ್',
    torchOff: 'ಬೆಳಕು ಆಫ್',
    sampleScenesLabel: 'ಪರೀಕ್ಷಾ ದೃಶ್ಯಗಳು',
    sampleStreet: 'ರಸ್ತೆ ಕ್ರಾಸ್‌ವಾಕ್',
    sampleDesk: 'ಅಧ್ಯಯನ ಮೇಜು',
    sampleCafe: 'ಕೆಫೆ ಕೌಂಟರ್',
    languageHeading: 'ಮಾತನಾಡುವ ಭಾಷೆ',
    engineHeading: 'ಗುರುತಿಸುವಿಕೆ ಮೋಡ್',
    modeAuto: 'ಸ್ಮಾರ್ಟ್ ಆಟೋ',
    modeCloud: 'ಕ್ಲೌಡ್ AI',
    modeOffline: 'ಆಫ್‌ಲೈನ್-ಫಸ್ಟ್',
    engineCloudLabel: 'ಕ್ಲೌಡ್ AI · ಸಂಪೂರ್ಣ ವಿವರಣೆ',
    engineOfflineLabel: 'ಆನ್-ಡಿವೈಸ್ AI · ಇಂಟರ್ನೆಟ್ ಇಲ್ಲದೆ',
    onlineStatus: 'ಆನ್‌ಲೈನ್',
    offlineStatus: 'ಆಫ್‌ಲೈನ್ ಮೋಡ್',
    cautionAhead: 'ಮುಂದೆ ಎಚ್ಚರಿಕೆ',
    pathClearNote: 'ತಕ್ಷಣದ ಅಪಾಯ ಕಂಡುಬಂದಿಲ್ಲ',
    detectedItemsHeading: 'ನಿಮ್ಮ ಸುತ್ತ ಗುರುತಿಸಲಾದ ವಸ್ತುಗಳು',
    readableTextHeading: 'ಕಾಣುವ ಬರಹ ಮತ್ತು ಫಲಕಗಳು',
    noNarrationYetTitle: 'ನಿಮ್ಮ ಕಣ್ಣುಗಳಾಗಲು ಸಿದ್ಧ',
    noNarrationYetBody:
      'ನಿಮ್ಮ ಸುತ್ತಲಿನ ಎಲ್ಲವನ್ನೂ ಕೇಳಲು "ಸುತ್ತಮುತ್ತಲಿನ ವಿವರಣೆ ಕೇಳಿ" ಒತ್ತಿರಿ ಅಥವಾ ಸ್ಪೇಸ್‌ಬಾರ್ ಒತ್ತಿರಿ.',
    historyEmpty: 'ಇನ್ನೂ ಯಾವುದೇ ವಿವರಣೆ ಉಳಿಸಲಾಗಿಲ್ಲ. ಆಫ್‌ಲೈನ್‌ನಲ್ಲಿ ಕೇಳಲು ವಿವರಣೆಗಳು ಇಲ್ಲಿ ಉಳಿಯುತ್ತವೆ.',
    clearHistory: 'ಇತಿಹಾಸ ಅಳಿಸಿ',
    playEntry: 'ಕೇಳಿ',
    offlinePackTitle: 'ಆಫ್‌ಲೈನ್-ಫಸ್ಟ್ ವಿಷನ್ ಪ್ಯಾಕ್',
    offlinePackBody:
      'ಇಂಟರ್ನೆಟ್ ಇಲ್ಲದಿದ್ದರೂ ದೃಷ್ಟಿ ಕಾರ್ಯನಿರ್ವಹಿಸುತ್ತದೆ. 80 ದಿನನಿತ್ಯದ ವಸ್ತುಗಳು, ಅಡೆತಡೆಗಳು, ದಿಕ್ಕು ಮತ್ತು ಬೆಳಕನ್ನು ಗುರುತಿಸಲು ಆನ್-ಡಿವೈಸ್ ಮಾಡೆಲ್ ಡೌನ್‌ಲೋಡ್ ಮಾಡಿ.',
    downloadOfflineModel: 'ಆಫ್‌ಲೈನ್ ಮಾಡೆಲ್ ಡೌನ್‌ಲೋಡ್ ಮಾಡಿ',
    downloadingModel: 'ಮಾಡೆಲ್ ಉಳಿಸಲಾಗುತ್ತಿದೆ...',
    modelReadyLabel: 'ಆನ್-ಡಿವೈಸ್ ಮಾಡೆಲ್ ಆಫ್‌ಲೈನ್‌ಗೆ ಸಿದ್ಧವಾಗಿದೆ',
    modelNotLoadedLabel: 'ಮಾಡೆಲ್ ಇನ್ನೂ ಡೌನ್‌ಲೋಡ್ ಆಗಿಲ್ಲ',
    offlineCapabilitiesTitle: 'ಆಫ್‌ಲೈನ್‌ನಲ್ಲಿ ಏನು ಕೆಲಸ ಮಾಡುತ್ತದೆ',
    installAppTitle: 'ದೃಷ್ಟಿ ಆ್ಯಪ್ ಇನ್‌ಸ್ಟಾಲ್ ಮಾಡಿ',
    installAppBody: 'ತಕ್ಷಣ ತೆರೆಯಲು ಮತ್ತು ಪೂರ್ಣ ಆಫ್‌ಲೈನ್ ಬಳಕೆಗೆ ಹೋಮ್ ಸ್ಕ್ರೀನ್‌ಗೆ ಸೇರಿಸಿ.',
    installButton: 'ಆ್ಯಪ್ ಇನ್‌ಸ್ಟಾಲ್ ಮಾಡಿ',
    installedLabel: 'ಈ ಸಾಧನದಲ್ಲಿ ಇನ್‌ಸ್ಟಾಲ್ ಆಗಿದೆ',
    settingsTitle: 'ಧ್ವನಿ ಮತ್ತು ಸುಗಮ್ಯತೆ ಸೆಟ್ಟಿಂಗ್‌ಗಳು',
    speechRateLabel: 'ಮಾತಿನ ವೇಗ',
    voiceEngineLabel: 'ಧ್ವನಿ ಎಂಜಿನ್',
    voiceStudio: 'ಸ್ಟುಡಿಯೋ ಧ್ವನಿ (ಆನ್‌ಲೈನ್)',
    voiceDevice: 'ಡಿವೈಸ್ ಧ್ವನಿ (ತಕ್ಷಣ / ಆಫ್‌ಲೈನ್)',
    voicePersonaLabel: 'ಮಾರ್ಗದರ್ಶಿ ಧ್ವನಿ',
    autoIntervalLabel: 'ಸ್ವಯಂ ವಿವರಣೆ ಅಂತರ',
    soundCuesLabel: 'ಧ್ವನಿ ಸೂಚನೆಗಳು',
    hapticsLabel: 'ಕಂಪನ ಸೂಚನೆ',
    textSizeLabel: 'ಅಕ್ಷರದ ಗಾತ್ರ',
    themeLabel: 'ಪರದೆಯ ಕಾಂಟ್ರಾಸ್ಟ್',
    themeDark: 'ಗಾಢ ಡಾರ್ಕ್',
    themeLight: 'ಹೆಚ್ಚು ಕಾಂಟ್ರಾಸ್ಟ್ ಲೈಟ್',
    shortcutsHeading: 'ಕೀಬೋರ್ಡ್ ಶಾರ್ಟ್‌ಕಟ್‌ಗಳು',
    cameraPermissionError: 'ಕ್ಯಾಮೆರಾ ಲಭ್ಯವಿಲ್ಲ. ಫೋಟೋ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ ಅಥವಾ ಕೆಳಗಿನ ಪರೀಕ್ಷಾ ದೃಶ್ಯಗಳನ್ನು ಬಳಸಿ.',
    switchedToOfflineSpeech: 'ಇಂಟರ್ನೆಟ್ ಸಂಪರ್ಕ ಕಡಿತಗೊಂಡಿದೆ. ಆಫ್‌ಲೈನ್ ಗುರುತಿಸುವಿಕೆಗೆ ಬದಲಿಸಲಾಗಿದೆ.',
    switchedToOnlineSpeech: 'ಇಂಟರ್ನೆಟ್ ಮರುಸಂಪರ್ಕವಾಗಿದೆ. ವಿವರವಾದ ಕ್ಲೌಡ್ ಗುರುತಿಸುವಿಕೆ ಲಭ್ಯವಿದೆ.',
    autoNarrateStartedSpeech: 'ನಿರಂತರ ವಿವರಣೆ ಪ್ರಾರಂಭವಾಗಿದೆ.',
    autoNarrateStoppedSpeech: 'ನಿರಂತರ ವಿವರಣೆ ನಿಲ್ಲಿಸಲಾಗಿದೆ.',
    offlineModelReadySpeech: 'ಆಫ್‌ಲೈನ್ ವಿಷನ್ ಮಾಡೆಲ್ ಸಿದ್ಧವಾಗಿದೆ.',
    noSpeechRecognition: 'ಈ ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಧ್ವನಿ ನಿಯಂತ್ರಣ ಬೆಂಬಲಿತವಾಗಿಲ್ಲ. ದಯವಿಟ್ಟು ಕ್ರೋಮ್ ಬಳಸಿ.',
    handsFreeHeading: 'ಹ್ಯಾಂಡ್ಸ್-ಫ್ರೀ ಧ್ವನಿ ನಿಯಂತ್ರಣ',
    handsFreeListening: 'ನಿಮ್ಮ ಧ್ವನಿ ಕೇಳಿಸಿಕೊಳ್ಳುತ್ತಿದೆ — ಬಟನ್ ಒತ್ತಬೇಕಿಲ್ಲ',
    handsFreePausedSpeaking: 'ಈಗ ಮಾತನಾಡುತ್ತಿದೆ — ನಂತರ ಮತ್ತೆ ಕೇಳುತ್ತದೆ',
    handsFreeOff: 'ಧ್ವನಿ ನಿಯಂತ್ರಣ ವಿರಾಮದಲ್ಲಿದೆ',
    handsFreeEnablePrompt: 'ಧ್ವನಿ ನಿಯಂತ್ರಣ ಪ್ರಾರಂಭಿಸಲು ಪರದೆಯ ಮೇಲೆ ಎಲ್ಲಾದರೂ ಒಮ್ಮೆ ಟ್ಯಾಪ್ ಮಾಡಿ',
    handsFreeStartButton: 'ಧ್ವನಿ ನಿಯಂತ್ರಣ ಆನ್ ಮಾಡಿ',
    handsFreePauseButton: 'ಧ್ವನಿ ನಿಲ್ಲಿಸಿ',
    handsFreeHeardPrefix: 'ಕೇಳಿದ್ದು',
    handsFreeHint: 'ಹೇಳಿ: "ಮುಂದೆ ಏನಿದೆ", "ಸುರಕ್ಷತೆ", "ಪಠ್ಯ ಓದು", "ಸ್ವಯಂ ಪ್ರಾರಂಭ", "ಆಫ್‌ಲೈನ್", "ಹಿಂದಿ / ತಮಿಳು", ಅಥವಾ ಯಾವುದೇ ಪ್ರಶ್ನೆ.',
    handsFreeActivatedSpeech: 'ಹ್ಯಾಂಡ್ಸ್-ಫ್ರೀ ಧ್ವನಿ ನಿಯಂತ್ರಣ ಸಿದ್ಧವಾಗಿದೆ. ಬಟನ್ ಮುಟ್ಟದೆ ನೇರವಾಗಿ ಮಾತನಾಡಿ — ಮುಂದೆ ಏನಿದೆ, ಸುರಕ್ಷತೆ, ಪಠ್ಯ ಓದು ಅಥವಾ ಸಹಾಯ ಎಂದು ಹೇಳಿ.',
    handsFreePausedSpeech: 'ಧ್ವನಿ ನಿಯಂತ್ರಣ ನಿಲ್ಲಿಸಲಾಗಿದೆ.',
    handsFreeSettingLabel: 'ಸದಾ ಸಕ್ರಿಯ ಧ್ವನಿ ನಿಯಂತ್ರಣ',
    voiceCommandsHeading: 'ಹ್ಯಾಂಡ್ಸ್-ಫ್ರೀ ಧ್ವನಿ ಆಜ್ಞೆಗಳು',
    sosButtonLabel: 'SOS ಕರೆ',
    sosModalTitle: 'ತುರ್ತು SOS',
    sosCountdownSpeech: 'ತುರ್ತು SOS ಪ್ರಾರಂಭವಾಗಿದೆ. 5 ಸೆಕೆಂಡುಗಳಲ್ಲಿ ಕರೆ ಮಾಡಲಾಗುವುದು. ನಿಲ್ಲಿಸಲು ರದ್ದು ಎಂದು ಹೇಳಿ.',
    sosCancelledSpeech: 'ತುರ್ತು SOS ರದ್ದುಗೊಳಿಸಲಾಗಿದೆ.',
    sosCallingNow: 'ತುರ್ತು ಸಂಖ್ಯೆಗೆ ಈಗ ಕರೆ ಮಾಡಲಾಗುತ್ತಿದೆ',
    sosCallNowButton: 'ಈಗ ಕರೆ ಮಾಡಿ',
    sosSendSmsButton: 'ಸ್ಥಳ SMS ಕಳುಹಿಸಿ',
    sosCancelButton: 'SOS ರದ್ದುಮಾಡಿ',
    sosSirenOn: 'ಸೈರನ್ ನಿಲ್ಲಿಸಿ',
    sosSirenOff: 'ಸೈರನ್ ಬಾರಿಸಿ',
    sosContactHeading: 'ತುರ್ತು SOS ಸಂಪರ್ಕ',
    sosContactNameLabel: 'ಸಂಪರ್ಕದ ಹೆಸರು',
    sosContactPhoneLabel: 'ತುರ್ತು ಫೋನ್ ಸಂಖ್ಯೆ',
    sosLocationLabel: 'ಪ್ರಸ್ತುತ GPS ಸ್ಥಳ',
    sosLocationFetching: 'ನಿಮ್ಮ GPS ಸ್ಥಳ ಹುಡುಕುತ್ತಿದೆ...',
    sosLocationUnavailable: 'ಸ್ಥಳ ಲಭ್ಯವಿಲ್ಲ',
    sosVoiceHint: 'ನಿಲ್ಲಿಸಲು ಯಾವಾಗ ಬೇಕಾದರೂ "ರದ್ದು" ಎಂದು ಹೇಳಿ.',
  },
  ta: {
    appName: 'திருஷ்டி',
    navLive: 'நேரடி காட்சி',
    navHistory: 'வரலாறு',
    navOffline: 'ஆஃப்லைன் பேக்',
    navSettings: 'அமைப்புகள்',
    describeNow: 'சுற்றுப்புறத்தை விவரிக்கவும்',
    analyzing: 'காட்சியை ஆராய்கிறது...',
    autoNarrateOn: 'தானியங்கி விவரிப்பை நிறுத்து',
    autoNarrateOff: 'தானியங்கி விவரிப்பை தொடங்கு',
    stopSpeaking: 'ஒலியை நிறுத்து',
    repeatLast: 'மீண்டும் கேள்',
    voiceAsk: 'குரலில் கேள்',
    listening: 'கேட்கிறது...',
    focusEverything: 'அனைத்தும்',
    focusSafety: 'பாதுகாப்பு & பாதை',
    focusText: 'எழுத்தைப் படி',
    focusAsk: 'கேள்வி கேள்',
    askPlaceholder: 'முன்னால் உள்ளதைப் பற்றி கேளுங்கள் (எ.கா: பாதை தெளிவாக உள்ளதா?)',
    askSubmit: 'கேள்',
    cameraSource: 'நேரடி கேமரா',
    uploadPhoto: 'படம் பதிவேற்று',
    flipCamera: 'கேமரா மாற்று',
    torchOn: 'விளக்கு ஆன்',
    torchOff: 'விளக்கு ஆஃப்',
    sampleScenesLabel: 'மாதிரி காட்சிகள்',
    sampleStreet: 'சாலை கடவை',
    sampleDesk: 'படிப்பு மேசை',
    sampleCafe: 'கஃபே கவுண்டர்',
    languageHeading: 'பேசும் மொழி',
    engineHeading: 'அடையாள முறை',
    modeAuto: 'ஸ்மார்ட் ஆட்டோ',
    modeCloud: 'கிளவுட் AI',
    modeOffline: 'ஆஃப்லைன்-முதல்',
    engineCloudLabel: 'கிளவுட் AI · முழு விவரம்',
    engineOfflineLabel: 'சாதன AI · இணையம் இன்றி',
    onlineStatus: 'ஆன்லைன்',
    offlineStatus: 'ஆஃப்லைன் நிலை',
    cautionAhead: 'முன்னால் கவனம்',
    pathClearNote: 'உடனடி ஆபத்து எதுவும் இல்லை',
    detectedItemsHeading: 'உங்களைச் சுற்றி கண்டறியப்பட்டவை',
    readableTextHeading: 'காணப்படும் எழுத்து & பலகைகள்',
    noNarrationYetTitle: 'உங்கள் கண்களாக உதவத் தயார்',
    noNarrationYetBody:
      'உங்கள் சுற்றுப்புறத்தைக் கேட்க "சுற்றுப்புறத்தை விவரிக்கவும்" பொத்தானை அல்லது ஸ்பேஸ்பாரை அழுத்தவும்.',
    historyEmpty: 'சேமிக்கப்பட்ட விவரிப்புகள் இல்லை. ஆஃப்லைனில் மீண்டும் கேட்க விவரிப்புகள் இங்கே சேமிக்கப்படும்.',
    clearHistory: 'வரலாற்றை அழி',
    playEntry: 'கேள்',
    offlinePackTitle: 'ஆஃப்லைன்-முதல் பார்வை பேக்',
    offlinePackBody:
      'இணையம் இல்லாதபோதும் திருஷ்டி செயல்படும். 80 அன்றாடப் பொருட்கள், தடைகள், திசை மற்றும் வெளிச்சத்தை அறிய சாதன மாடலை ஒருமுறை பதிவிறக்கவும்.',
    downloadOfflineModel: 'ஆஃப்லைன் மாடலைப் பதிவிறக்கு',
    downloadingModel: 'மாடல் சேமிக்கப்படுகிறது...',
    modelReadyLabel: 'சாதன பார்வை மாடல் ஆஃப்லைனுக்குத் தயார்',
    modelNotLoadedLabel: 'மாடல் இன்னும் பதிவிறக்கப்படவில்லை',
    offlineCapabilitiesTitle: 'ஆஃப்லைனில் செயல்படுபவை',
    installAppTitle: 'முகப்புத் திரையில் நிறுவுக',
    installAppBody: 'உடனடி அணுகல் மற்றும் முழு ஆஃப்லைன் பயன்பாட்டிற்கு செயலியாக நிறுவுங்கள்.',
    installButton: 'செயலியை நிறுவு',
    installedLabel: 'இந்தச் சாதனத்தில் நிறுவப்பட்டுள்ளது',
    settingsTitle: 'குரல் மற்றும் அணுகல் அமைப்புகள்',
    speechRateLabel: 'பேச்சு வேகம்',
    voiceEngineLabel: 'குரல் இயந்திரம்',
    voiceStudio: 'ஸ்டுடியோ குரல் (ஆன்லைன்)',
    voiceDevice: 'சாதன குரல் (உடனடி / ஆஃப்லைன்)',
    voicePersonaLabel: 'வழிகாட்டி குரல்',
    autoIntervalLabel: 'தானியங்கி இடைவெளி',
    soundCuesLabel: 'ஒலி குறிப்புகள்',
    hapticsLabel: 'அதிர்வு உணர்வு',
    textSizeLabel: 'எழுத்து அளவு',
    themeLabel: 'திரை மாறுபாடு',
    themeDark: 'அடர் இருண்ட நிலை',
    themeLight: 'உயர் மாறுபாடு ஒளி',
    shortcutsHeading: 'விசைப்பலகை குறுக்குவழிகள்',
    cameraPermissionError: 'கேமரா கிடைக்கவில்லை. படத்தைப் பதிவேற்றலாம் அல்லது கீழுள்ள மாதிரி காட்சிகளைப் பயன்படுத்தலாம்.',
    switchedToOfflineSpeech: 'இணைய இணைப்பு துண்டிக்கப்பட்டது. ஆஃப்லைன் அடையாள முறைக்கு மாற்றப்பட்டது.',
    switchedToOnlineSpeech: 'மீண்டும் இணையம் இணைக்கப்பட்டது. விரிவான கிளவுட் அடையாளம் கிடைக்கிறது.',
    autoNarrateStartedSpeech: 'தொடர் விவரிப்பு தொடங்கியது.',
    autoNarrateStoppedSpeech: 'தொடர் விவரிப்பு நிறுத்தப்பட்டது.',
    offlineModelReadySpeech: 'ஆஃப்லைன் பார்வை மாடல் தயாராக உள்ளது.',
    noSpeechRecognition: 'இந்த உலாவியில் குரல் கட்டுப்பாடு ஆதரிக்கப்படவில்லை. குரோம் உலாவியைப் பயன்படுத்தவும்.',
    handsFreeHeading: 'கைகளற்ற குரல் கட்டுப்பாடு',
    handsFreeListening: 'உங்கள் குரலைக் கேட்கிறது — பொத்தான் தொடத் தேவையில்லை',
    handsFreePausedSpeaking: 'இப்போது பேசுகிறது — பிறகு தானாகக் கேட்கும்',
    handsFreeOff: 'குரல் கட்டுப்பாடு நிறுத்தப்பட்டுள்ளது',
    handsFreeEnablePrompt: 'குரல் கட்டுப்பாட்டைத் தொடங்க திரையில் எங்காவது ஒருமுறை தட்டவும்',
    handsFreeStartButton: 'குரல் கட்டுப்பாட்டை இயக்கு',
    handsFreePauseButton: 'குரலை இடைநிறுத்து',
    handsFreeHeardPrefix: 'கேட்டது',
    handsFreeHint: 'சொல்லுங்கள்: "விவரி", "பாதுகாப்பு", "எழுத்தைப் படி", "தானியங்கி தொடங்கு", "ஆஃப்லைன்", "இந்தி / கன்னடம்", அல்லது கேள்வி கேளுங்கள்.',
    handsFreeActivatedSpeech: 'கைகளற்ற குரல் கட்டுப்பாடு இயக்கப்பட்டது. எந்தப் பொத்தானையும் தொடாமல் பேசுங்கள் — விவரி, பாதுகாப்பு, எழுத்தைப் படி அல்லது உதவி என்று சொல்லுங்கள்.',
    handsFreePausedSpeech: 'குரல் கட்டுப்பாடு நிறுத்தப்பட்டது.',
    handsFreeSettingLabel: 'எப்போதும் இயங்கும் குரல் கட்டுப்பாடு',
    voiceCommandsHeading: 'கைகளற்ற குரல் கட்டளைகள்',
    sosButtonLabel: 'SOS அழைப்பு',
    sosModalTitle: 'அவசர SOS',
    sosCountdownSpeech: 'அவசர SOS இயக்கப்பட்டது. 5 வினாடிகளில் அழைக்கப்படும். நிறுத்த ரத்து என்று சொல்லுங்கள்.',
    sosCancelledSpeech: 'அவசர SOS ரத்து செய்யப்பட்டது.',
    sosCallingNow: 'அவசர எண்ணை இப்போது அழைக்கிறது',
    sosCallNowButton: 'இப்போது அழை',
    sosSendSmsButton: 'இருப்பிட SMS அனுப்பு',
    sosCancelButton: 'SOS ரத்து செய்',
    sosSirenOn: 'சைரனை நிறுத்து',
    sosSirenOff: 'சைரனை ஒலி',
    sosContactHeading: 'அவசர SOS தொடர்பு',
    sosContactNameLabel: 'தொடர்பு பெயர்',
    sosContactPhoneLabel: 'அவசர தொலைபேசி எண்',
    sosLocationLabel: 'தற்போதைய GPS இடம்',
    sosLocationFetching: 'உங்கள் GPS இடம் கண்டறியப்படுகிறது...',
    sosLocationUnavailable: 'இடம் கிடைக்கவில்லை',
    sosVoiceHint: 'நிறுத்த எப்போது வேண்டுமானாலும் "ரத்து" என்று சொல்லுங்கள்.',
  },
};

/**
 * Full multilingual dictionary for COCO-SSD's 80 on-device object classes
 * so Offline-First mode speaks fluent English, Hindi, Kannada, and Tamil.
 */
export const COCO_CLASS_TRANSLATIONS: Record<
  string,
  Record<SupportedLanguage, string>
> = {
  person: { en: 'person', hi: 'व्यक्ति', kn: 'ವ್ಯಕ್ತಿ', ta: 'நபர்' },
  bicycle: { en: 'bicycle', hi: 'साइकिल', kn: 'ಸೈಕಲ್', ta: 'மிதிவண்டி' },
  car: { en: 'car', hi: 'कार', kn: 'ಕಾರು', ta: 'கார்' },
  motorcycle: { en: 'motorcycle', hi: 'मोटरसाइकिल', kn: 'ಬೈಕ್', ta: 'இருசக்கர வாகனம்' },
  airplane: { en: 'airplane', hi: 'हवाई जहाज़', kn: 'ವಿಮಾನ', ta: 'விமானம்' },
  bus: { en: 'bus', hi: 'बस', kn: 'ಬಸ್', ta: 'பேருந்து' },
  train: { en: 'train', hi: 'ट्रेन', kn: 'ರೈಲು', ta: 'ரயில்' },
  truck: { en: 'truck', hi: 'ट्रक', kn: 'ಲಾರಿ', ta: 'லாரி' },
  boat: { en: 'boat', hi: 'नाव', kn: 'ದೋಣಿ', ta: 'படகு' },
  'traffic light': { en: 'traffic light', hi: 'ट्रैफ़िक सिग्नल', kn: 'ಟ್ರಾಫಿಕ್ ಸಿಗ್ನಲ್', ta: 'போக்குவரத்து சிக்னல்' },
  'fire hydrant': { en: 'hydrant post', hi: 'हाइड्रेंट खंभा', kn: 'ನೀರಿನ ಕಂಬ', ta: 'தீயணைப்பு கம்பம்' },
  'stop sign': { en: 'stop sign', hi: 'रुकने का साइन बोर्ड', kn: 'ನಿಲ್ಲುವ ಫಲಕ', ta: 'நிறுத்து பலகை' },
  'parking meter': { en: 'parking meter', hi: 'पार्किंग मीटर', kn: 'ಪಾರ್ಕಿಂಗ್ ಮೀಟರ್', ta: 'பார்க்கிங் மீட்டர்' },
  bench: { en: 'bench', hi: 'बेंच', kn: 'ಬೆಂಚ್', ta: 'பெஞ்ச்' },
  bird: { en: 'bird', hi: 'पक्षी', kn: 'ಪಕ್ಷಿ', ta: 'பறவை' },
  cat: { en: 'cat', hi: 'बिल्ली', kn: 'ಬೆಕ್ಕು', ta: 'பூனை' },
  dog: { en: 'dog', hi: 'कुत्ता', kn: 'ನಾಯಿ', ta: 'நாய்' },
  horse: { en: 'horse', hi: 'घोड़ा', kn: 'ಕುದುರೆ', ta: 'குதிரை' },
  sheep: { en: 'sheep', hi: 'भेड़', kn: 'ಕುರಿ', ta: 'ஆடு' },
  cow: { en: 'cow', hi: 'गाय', kn: 'ಹಸು', ta: 'பசு' },
  elephant: { en: 'elephant', hi: 'हाथी', kn: 'ಆನೆ', ta: 'யானை' },
  bear: { en: 'bear', hi: 'भालू', kn: 'ಕರಡಿ', ta: 'கரடி' },
  zebra: { en: 'zebra', hi: 'ज़ेबरा', kn: 'ಜೀಬ್ರಾ', ta: 'வரிக்குதிரை' },
  giraffe: { en: 'giraffe', hi: 'जिराफ़', kn: 'ಜಿರಾಫೆ', ta: 'ஒட்டகச்சிவிங்கி' },
  backpack: { en: 'backpack', hi: 'बैगपैक', kn: 'ಬೆನ್ನಿನ ಬ್ಯಾಗ್', ta: 'முதுகுப்பை' },
  umbrella: { en: 'umbrella', hi: 'छाता', kn: 'ಕೊಡೆ', ta: 'குடை' },
  handbag: { en: 'handbag', hi: 'हैंडबैग', kn: 'ಕೈಚೀಲ', ta: 'கைப்பை' },
  tie: { en: 'necktie', hi: 'टाई', kn: 'ಟೈ', ta: 'டை' },
  suitcase: { en: 'suitcase', hi: 'सूटकेस', kn: 'ಸೂಟ್‌ಕೇಸ್', ta: 'பெட்டி' },
  frisbee: { en: 'disc', hi: 'डिस्क', kn: 'ಡಿಸ್ಕ್', ta: 'வட்டு' },
  skis: { en: 'skis', hi: 'स्की', kn: 'ಸ್ಕೀ', ta: 'ஸ்கீ' },
  snowboard: { en: 'board', hi: 'बोर्ड', kn: 'ಬೋರ್ಡ್', ta: 'பலகை' },
  'sports ball': { en: 'ball', hi: 'गेंद', kn: 'ಚೆಂಡು', ta: 'பந்து' },
  kite: { en: 'kite', hi: 'पतंग', kn: 'ಗಾಳಿಪಟ', ta: 'பட்டம்' },
  'baseball bat': { en: 'bat', hi: 'बैट', kn: 'ಬ್ಯಾಟ್', ta: 'மட்டை' },
  'baseball glove': { en: 'glove', hi: 'दस्ताना', kn: 'ಕೈಗವಸು', ta: 'கையுறை' },
  skateboard: { en: 'skateboard', hi: 'स्केटबोर्ड', kn: 'ಸ್ಕೇಟ್‌ಬೋರ್ಡ್', ta: 'ஸ்கேட்போர்டு' },
  surfboard: { en: 'surfboard', hi: 'सर्फ़बोर्ड', kn: 'ಸರ್ಫ್‌ಬೋರ್ಡ್', ta: 'சர்ஃப்போர்டு' },
  'tennis racket': { en: 'racket', hi: 'रैकेट', kn: 'ರಾಕೆಟ್', ta: 'ராக்கெட்' },
  bottle: { en: 'bottle', hi: 'बोतल', kn: 'ಬಾಟಲಿ', ta: 'பாட்டில்' },
  'wine glass': { en: 'glass', hi: 'गिलास', kn: 'ಗಾಜಿನ ಲೋಟ', ta: 'கண்ணாடி டம்ளர்' },
  cup: { en: 'cup', hi: 'कप', kn: 'ಕಪ್', ta: 'கோப்பை' },
  fork: { en: 'fork', hi: 'काँटा', kn: 'ಫೋರ್ಕ್', ta: 'முட்கரண்டி' },
  knife: { en: 'knife', hi: 'चाकू', kn: 'ಚಾಕು', ta: 'கத்தி' },
  spoon: { en: 'spoon', hi: 'चम्मच', kn: 'ಚಮಚ', ta: 'கரண்டி' },
  bowl: { en: 'bowl', hi: 'कटोरा', kn: 'ಬಟ್ಟಲು', ta: 'கிண்ணம்' },
  banana: { en: 'banana', hi: 'केला', kn: 'ಬಾಳೆಹಣ್ಣು', ta: 'வாழைப்பழம்' },
  apple: { en: 'apple', hi: 'सेब', kn: 'ಸೇಬು', ta: 'ஆப்பிள்' },
  sandwich: { en: 'sandwich', hi: 'सैंडविच', kn: 'ಸ್ಯಾಂಡ್‌ವಿಚ್', ta: 'சாண்ட்விச்' },
  orange: { en: 'orange', hi: 'संतरा', kn: 'ಕಿತ್ತಳೆ', ta: 'ஆரஞ்சு' },
  broccoli: { en: 'broccoli', hi: 'ब्रोकली', kn: 'ಬ್ರೊಕೊಲಿ', ta: 'ப்ரோக்கோலி' },
  carrot: { en: 'carrot', hi: 'गाजर', kn: 'ಕ್ಯಾರೆಟ್', ta: 'கேரட்' },
  'hot dog': { en: 'snack', hi: 'नाश्ता', kn: 'ತಿಂಡಿ', ta: 'சிற்றுண்டி' },
  pizza: { en: 'pizza', hi: 'पिज़्ज़ा', kn: 'ಪಿಜ್ಜಾ', ta: 'பீட்சா' },
  donut: { en: 'donut', hi: 'डोनट', kn: 'ಡೋನಟ್', ta: 'டோனட்' },
  cake: { en: 'cake', hi: 'केक', kn: 'ಕೇಕ್', ta: 'கேக்' },
  chair: { en: 'chair', hi: 'कुर्सी', kn: 'ಕುರ್ಚಿ', ta: 'நாற்காலி' },
  couch: { en: 'sofa', hi: 'सोफ़ा', kn: 'ಸೋಫಾ', ta: 'சோபா' },
  'potted plant': { en: 'potted plant', hi: 'गमले का पौधा', kn: 'ಕುಂಡದ ಸಸಿ', ta: 'தொட்டிச் செடி' },
  bed: { en: 'bed', hi: 'बिस्तर', kn: 'ಹಾಸಿಗೆ', ta: 'படுக்கை' },
  'dining table': { en: 'table', hi: 'मेज़', kn: 'ಮೇಜು', ta: 'மேசை' },
  toilet: { en: 'toilet', hi: 'शौचालय', kn: 'ಶೌಚಾಲಯ', ta: 'கழிவறை' },
  tv: { en: 'screen or TV', hi: 'टीवी या स्क्रीन', kn: 'ಟಿವಿ ಅಥವಾ ಪರದೆ', ta: 'தொலைக்காட்சி திரை' },
  laptop: { en: 'laptop', hi: 'लैपटॉप', kn: 'ಲ್ಯಾಪ್‌ಟಾಪ್', ta: 'மடிக்கணினி' },
  mouse: { en: 'computer mouse', hi: 'माउस', kn: 'ಮೌಸ್', ta: 'மவுஸ்' },
  remote: { en: 'remote control', hi: 'रिमोट', kn: 'ರಿಮೋಟ್', ta: 'ரிமோட்' },
  keyboard: { en: 'keyboard', hi: 'कीबोर्ड', kn: 'ಕೀಬೋರ್ಡ್', ta: 'விசைப்பலகை' },
  'cell phone': { en: 'mobile phone', hi: 'मोबाइल फ़ोन', kn: 'ಮೊಬೈಲ್ ಫೋನ್', ta: 'கைபேசி' },
  microwave: { en: 'microwave', hi: 'माइक्रोवेव', kn: 'ಮೈಕ್ರೋವೇವ್', ta: 'மைக்ரோவேவ்' },
  oven: { en: 'oven', hi: 'ओवन', kn: 'ಓವನ್', ta: 'அடுப்பு' },
  toaster: { en: 'toaster', hi: 'टोस्टर', kn: 'ಟೋಸ್ಟರ್', ta: 'டோஸ்டர்' },
  sink: { en: 'sink', hi: 'सिंक', kn: 'ಸಿಂಕ್', ta: 'தொட்டி' },
  refrigerator: { en: 'refrigerator', hi: 'फ़्रिज', kn: 'ಫ್ರಿಡ್ಜ್', ta: 'குளிர்சாதனப் பெட்டி' },
  book: { en: 'book', hi: 'किताब', kn: 'ಪುಸ್ತಕ', ta: 'புத்தகம்' },
  clock: { en: 'clock', hi: 'घड़ी', kn: 'ಗಡಿಯಾರ', ta: 'கடிகாரம்' },
  vase: { en: 'vase', hi: 'फूलदान', kn: 'ಹೂದಾನಿ', ta: 'பூச்சாடி' },
  scissors: { en: 'scissors', hi: 'कैंची', kn: 'ಕತ್ತರಿ', ta: 'கத்தரிக்கோல்' },
  'teddy bear': { en: 'soft toy', hi: 'खिलौना', kn: 'ಆಟಿಕೆ', ta: 'பொம்மை' },
  'hair drier': { en: 'hair dryer', hi: 'हेयर ड्रायर', kn: 'ಹೇರ್ ಡ್ರೈಯರ್', ta: 'ஹேர் ட்ரையர்' },
  toothbrush: { en: 'toothbrush', hi: 'टूथब्रश', kn: 'ಟೂತ್‌ಬ್ರಶ್', ta: 'பல் துலக்கி' },
};
