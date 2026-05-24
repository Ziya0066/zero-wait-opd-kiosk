import { SPEECH_LANG_CODES } from '../constants/languages';

export function speakText(text, language = 'English') {
  if (typeof window === 'undefined' || !window.speechSynthesis || !text?.trim()) {
    return;
  }

  window.speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(text.trim());
  utterance.lang = SPEECH_LANG_CODES[language] || 'en-US';
  utterance.rate = 0.95;
  utterance.pitch = 1;

  window.speechSynthesis.speak(utterance);
}

export function stopSpeaking() {
  if (typeof window !== 'undefined' && window.speechSynthesis) {
    window.speechSynthesis.cancel();
  }
}
