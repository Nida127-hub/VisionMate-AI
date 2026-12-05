import { SupportedLanguage } from '../types';

export type VoiceCommandIntent =
  | { type: 'describe' }
  | { type: 'safety' }
  | { type: 'read_text' }
  | { type: 'auto_start' }
  | { type: 'auto_stop' }
  | { type: 'stop_speaking' }
  | { type: 'repeat' }
  | { type: 'language'; language: SupportedLanguage }
  | { type: 'mode'; mode: 'offline' | 'cloud' | 'auto' }
  | { type: 'navigate'; tab: 'live' | 'history' | 'offline' | 'settings' }
  | { type: 'flip_camera' }
  | { type: 'torch'; on: boolean }
  | { type: 'speed'; delta: number }
  | { type: 'sos' }
  | { type: 'cancel_sos' }
  | { type: 'help' }
  | { type: 'ask'; question: string };

function matchesAny(text: string, patterns: string[]): boolean {
  return patterns.some((p) => text.includes(p));
}

/**
 * Parses natural spoken utterances in English, Hindi, Kannada, and Tamil
 * (both native scripts and common phonetic transliterations) into direct
 * hands-free app commands. Unmatched utterances become natural visual questions.
 */
export function parseVoiceCommand(rawTranscript: string): VoiceCommandIntent {
  const cleaned = rawTranscript.trim();
  const t = cleaned.toLowerCase();

  // 0. Highest priority: Emergency SOS & Cancel SOS commands
  if (
    matchesAny(t, [
      'cancel sos',
      'cancel emergency',
      'cancel call',
      'i am safe',
      'false alarm',
      'कैंसल',
      'रद्द',
      'मैं सुरक्षित',
      'ರದ್ದು',
      'ರದ್ದುಮಾಡು',
      'நான் பாதுகாப்பாக',
      'ரத்து',
    ]) ||
    t === 'cancel'
  ) {
    return { type: 'cancel_sos' };
  }

  if (
    matchesAny(t, [
      'sos',
      's o s',
      'emergency',
      'call emergency',
      'call help',
      'call 112',
      'call 911',
      'help sos',
      'save me',
      'i need help',
      'danger',
      'इमरजेंसी',
      'बचाओ',
      'मदद बुलाओ',
      'आपातकाल',
      'ತುರ್ತು',
      'ಕಾಪಾಡಿ',
      'ಸಹಾಯ ಬೇಕು',
      'ಅಪಾಯದ ಕರೆ',
      'அவசரம்',
      'காப்பாற்று',
      'உதவி அழைப்பு',
    ])
  ) {
    return { type: 'sos' };
  }

  // 1. Immediate stop / silence commands
  if (
    matchesAny(t, [
      'stop speaking',
      'stop audio',
      'be quiet',
      'silence',
      'mute',
      'shush',
      'रुको',
      'चुप',
      'आवाज़ बंद',
      'बंद करो',
      'ನಿಲ್ಲಿಸು',
      'ಧ್ವನಿ ನಿಲ್ಲಿಸು',
      'ಸಾಕು',
      'நிறுத்து',
      'அமைதி',
      'ஒலி நிறுத்து',
    ]) ||
    t === 'stop' ||
    t === 'quiet' ||
    t === 'ruko' ||
    t === 'chup' ||
    t === 'nillisu' ||
    t === 'niruthu'
  ) {
    return { type: 'stop_speaking' };
  }

  // 2. Auto-narrate start / stop
  if (
    matchesAny(t, [
      'stop auto',
      'pause auto',
      'turn off auto',
      'stop continuous',
      'ऑटो रोक',
      'ऑटो बंद',
      'लगातार बंद',
      'ಸ್ವಯಂ ನಿಲ್ಲಿಸು',
      'ಸ್ವಯಂ ಬಂದ್',
      'தானியங்கி நிறுத்து',
    ])
  ) {
    return { type: 'auto_stop' };
  }

  if (
    matchesAny(t, [
      'start auto',
      'auto narrate',
      'continuous mode',
      'keep describing',
      'keep telling',
      'every second',
      'one second',
      '1 second',
      'live update',
      'ऑटो शुरू',
      'हर सेकंड',
      'लगातार बताओ',
      'ಸ್ವಯಂ ಪ್ರಾರಂಭ',
      'ಪ್ರತಿ ಸೆಕೆಂಡ್',
      'ನಿರಂತರ ವಿವರಣೆ',
      'தானியங்கி தொடங்கு',
      'ஒவ்வொரு வினாடியும்',
      'தொடர்ந்து விவரி',
    ])
  ) {
    return { type: 'auto_start' };
  }

  // 3. Language switching
  if (
    matchesAny(t, [
      'switch to hindi',
      'speak hindi',
      'in hindi',
      'hindi language',
      'हिन्दी',
      'हिंदी',
    ]) ||
    t === 'hindi'
  ) {
    return { type: 'language', language: 'hi' };
  }

  if (
    matchesAny(t, [
      'switch to kannada',
      'speak kannada',
      'in kannada',
      'kannada language',
      'ಕನ್ನಡ',
      'कन्नड़',
    ]) ||
    t === 'kannada'
  ) {
    return { type: 'language', language: 'kn' };
  }

  if (
    matchesAny(t, [
      'switch to tamil',
      'speak tamil',
      'in tamil',
      'tamil language',
      'தமிழ்',
      'तमिल',
    ]) ||
    t === 'tamil'
  ) {
    return { type: 'language', language: 'ta' };
  }

  if (
    matchesAny(t, [
      'switch to english',
      'speak english',
      'in english',
      'english language',
      'अंग्रेज़ी',
      'इंग्लिश',
      'ಇಂಗ್ಲಿಷ್',
      'ஆங்கிலம்',
    ]) ||
    t === 'english'
  ) {
    return { type: 'language', language: 'en' };
  }

  // 4. Offline / Online recognition mode switching
  if (
    matchesAny(t, [
      'offline mode',
      'go offline',
      'use offline',
      'switch offline',
      'ऑफ़लाइन',
      'ऑफलाइन',
      'ಆಫ್‌ಲೈನ್',
      'ஆஃப்லைன்',
    ]) ||
    t === 'offline'
  ) {
    return { type: 'mode', mode: 'offline' };
  }

  if (
    matchesAny(t, [
      'online mode',
      'cloud mode',
      'use cloud',
      'go online',
      'ऑनलाइन',
      'क्लाउड',
      'ಆನ್‌ಲೈನ್',
      'ஆன்லைன்',
    ]) ||
    t === 'online'
  ) {
    return { type: 'mode', mode: 'cloud' };
  }

  if (matchesAny(t, ['smart auto', 'auto mode', 'स्मार्ट ऑटो', 'ಸ್ಮಾರ್ಟ್ ಆಟೋ'])) {
    return { type: 'mode', mode: 'auto' };
  }

  // 5. Repeat last narration
  if (
    matchesAny(t, [
      'repeat',
      'say again',
      'say that again',
      'again please',
      'दोहरा',
      'फिर से बता',
      'दोबारा',
      'ಮತ್ತೆ ಹೇಳು',
      'ಪುನಃ ಹೇಳು',
      'மீண்டும்',
      'திரும்ப சொல்',
    ])
  ) {
    return { type: 'repeat' };
  }

  // 6. Help / voice commands list
  if (
    matchesAny(t, [
      'voice commands',
      'what can i say',
      'help me',
      'मदद',
      'कमांड',
      'ಸಹಾಯ',
      'உதவி',
    ]) ||
    t === 'help' ||
    t === 'commands'
  ) {
    return { type: 'help' };
  }

  // 7. Read text / signs
  if (
    matchesAny(t, [
      'read text',
      'read sign',
      'read menu',
      'read this',
      'read label',
      'read aloud',
      'लिखावट',
      'पढ़ो',
      'पढ़कर बताओ',
      'बोर्ड पढ़ो',
      'ಪಠ್ಯ ಓದು',
      'ಬರಹ ಓದು',
      'ಓದು',
      'எழுத்தைப் படி',
      'எழுத்து படி',
      'படி',
    ]) ||
    t === 'read'
  ) {
    return { type: 'read_text' };
  }

  // 8. Safety & path check
  if (
    matchesAny(t, [
      'safety',
      'check path',
      'is the path clear',
      'any obstacle',
      'obstacles',
      'hazard',
      'is it safe',
      'रास्ता साफ',
      'सुरक्षा',
      'खतरा',
      'बाधा',
      'ದಾರಿ ಹೇಗಿದೆ',
      'ಸುರಕ್ಷತೆ',
      'ಅಪಾಯ',
      'பாதை தெளிவாக',
      'பாதுகாப்பு',
      'ஆபத்து',
    ])
  ) {
    return { type: 'safety' };
  }

  // 9. Describe everything / surroundings
  if (
    matchesAny(t, [
      'describe',
      'surroundings',
      'around me',
      'what do you see',
      'what is in front',
      'what is ahead',
      'tell me everything',
      'look around',
      'scan now',
      'आस-पास',
      'आसपास',
      'सामने क्या है',
      'सब कुछ बताओ',
      'विवरण',
      'देखो',
      'ಸುತ್ತಮುತ್ತ',
      'ಮುಂದೆ ಏನಿದೆ',
      'ಎಲ್ಲವನ್ನೂ ಹೇಳು',
      'ವಿವರಿಸಿ',
      'சுற்றுப்புறம்',
      'முன்னால் என்ன',
      'விவரி',
      'அனைத்தையும் சொல்',
    ]) ||
    t === 'look' ||
    t === 'scan' ||
    t === 'see'
  ) {
    return { type: 'describe' };
  }

  // 10. Camera & flashlight controls
  if (
    matchesAny(t, [
      'flip camera',
      'switch camera',
      'front camera',
      'back camera',
      'कैमरा बदल',
      'ಕ್ಯಾಮೆರಾ ಬದಲಿಸಿ',
      'கேமரா மாற்று',
    ])
  ) {
    return { type: 'flip_camera' };
  }

  if (
    matchesAny(t, [
      'light on',
      'torch on',
      'flashlight on',
      'turn on light',
      'लाइट चालू',
      'ಬೆಳಕು ಆನ್',
      'விளக்கு ஆன்',
    ])
  ) {
    return { type: 'torch', on: true };
  }

  if (
    matchesAny(t, [
      'light off',
      'torch off',
      'flashlight off',
      'turn off light',
      'लाइट बंद',
      'ಬೆಳಕು ಆಫ್',
      'விளக்கு ஆஃப்',
    ])
  ) {
    return { type: 'torch', on: false };
  }

  // 11. Speech speed adjustments
  if (
    matchesAny(t, [
      'speak faster',
      'talk faster',
      'faster',
      'तेज़ बोलो',
      'ವೇಗವಾಗಿ',
      'வேகமாக',
    ])
  ) {
    return { type: 'speed', delta: 0.15 };
  }

  if (
    matchesAny(t, [
      'speak slower',
      'talk slower',
      'slower',
      'धीरे बोलो',
      'ನಿಧಾನವಾಗಿ',
      'மெதுவாக',
    ])
  ) {
    return { type: 'speed', delta: -0.15 };
  }

  // 12. Screen navigation by voice
  if (matchesAny(t, ['open history', 'show history', 'इतिहास', 'ಇತಿಹಾಸ', 'வரலாறு'])) {
    return { type: 'navigate', tab: 'history' };
  }
  if (matchesAny(t, ['open settings', 'settings', 'सेटिंग्स', 'ಸೆಟ್ಟಿಂಗ್', 'அமைப்புகள்'])) {
    return { type: 'navigate', tab: 'settings' };
  }
  if (matchesAny(t, ['offline pack', 'download model', 'ऑफ़लाइन पैक', 'ಆಫ್‌ಲೈನ್ ಪ್ಯಾಕ್', 'ஆஃப்லைன் பேக்'])) {
    return { type: 'navigate', tab: 'offline' };
  }
  if (matchesAny(t, ['live view', 'open camera', 'go back', 'home', 'लाइव दृश्य', 'ಲೈವ್ ನೋಟ', 'நேரடி காட்சி'])) {
    return { type: 'navigate', tab: 'live' };
  }

  // 13. Anything else is treated as a natural spoken question about the scene
  return { type: 'ask', question: cleaned };
}

export const VOICE_HELP_SPEECH: Record<SupportedLanguage, string> = {
  en: 'Hands-free voice control is active. Say: Describe, Safety, Read text, Start auto for every-second updates, Emergency or SOS to call for help, Repeat, Stop, Offline, or switch to Hindi, Kannada, or Tamil.',
  hi: 'हैंड्स-फ़्री वॉयस कंट्रोल चालू है। बोलें: सामने क्या है, सुरक्षा, लिखावट पढ़ो, हर सेकंड ऑटो शुरू, मदद के लिए इमरजेंसी या एसओएस, दोहराओ, रुको, या भाषा बदलें।',
  kn: 'ಹ್ಯಾಂಡ್ಸ್-ಫ್ರೀ ಧ್ವನಿ ನಿಯಂತ್ರಣ ಸಕ್ರಿಯವಾಗಿದೆ. ಹೇಳಿ: ಮುಂದೆ ಏನಿದೆ, ಸುರಕ್ಷತೆ, ಪಠ್ಯ ಓದು, ಪ್ರತಿ ಸೆಕೆಂಡ್ ಸ್ವಯಂ ಪ್ರಾರಂಭ, ತುರ್ತು ಸಹಾಯಕ್ಕೆ ಎಸ್‌ಒಎಸ್, ಮತ್ತೆ ಹೇಳು, ಅಥವಾ ಭಾಷೆ ಬದಲಿಸಿ.',
  ta: 'கைகளற்ற குரல் கட்டுப்பாடு செயல்பாட்டில் உள்ளது. சொல்லுங்கள்: விவரி, பாதுகாப்பு, எழுத்தைப் படி, ஒவ்வொரு வினாடியும் தானியங்கி, அவசர உதவிக்கு எஸ்ஓஎஸ், மீண்டும், நிறுத்து, அல்லது மொழி மாற்று.',
};
