export {};

declare global {
  interface Window {
    __navigate?: (path: string) => void;
    webkitAudioContext?: typeof AudioContext;
    SpeechRecognition?: any;
    webkitSpeechRecognition?: any;
  }
}
