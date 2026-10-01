# ServiceHub Voice Architecture (STT & TTS)

## 1. Overview

ServiceHub provides a comprehensive, non-intrusive voice interaction system enabling natural speech input (Speech-to-Text) and natural speech output (Text-to-Speech) within the AI Assistant widget.

---

## 2. Voice State Machine

The voice subsystem operates across 8 distinct states:
1. `IDLE`: Default standby state, microphone inactive.
2. `LISTENING`: Microphone is capturing audio, pulsing pink/rose recording ring active.
3. `PROCESSING`: Audio transcription finalized, submitting to the AI pipeline.
4. `SPEAKING`: Browser SpeechSynthesis active, reading assistant responses.
5. `PAUSED`: User paused playback or recognition.
6. `STOPPED`: User explicitly clicked stop.
7. `ERROR`: Speech recognition or audio hardware error encountered.
8. `PERMISSION_DENIED`: User denied microphone access; graceful fallback to text input.

---

## 3. Speech-to-Text (STT)

- Utilizes the Web Speech API (`SpeechRecognition` / `webkitSpeechRecognition`) in the browser.
- Configured for Indian English and Hindi phonetic capture (`lang: 'en-IN'`).
- Supports continuous interim transcript streaming: as the user speaks, words appear live in the floating Voice Input Bar.
- User controls:
  - **Start / Stop**: Microphone toggle button in the search bar.
  - **Live Controls**: `[ Send ]` and `[ Cancel ]` buttons on the live voice bar.
  - **Permission Fallback**: If access is denied, a non-blocking toast informs the user, and text input remains 100% active.

---

## 4. Text-to-Speech (TTS)

- Uses browser `window.speechSynthesis` and `SpeechSynthesisUtterance`.
- **Voice Mode Toggle**: Located in the assistant header. OFF by default to prevent unexpected audio playback. When enabled, all assistant responses are spoken automatically.
- **Message-Level Audio Controls**: Every assistant bubble provides individual controls:
  - `Listen` (Speaker icon)
  - `Pause` / `Resume`
  - `Stop` (Square icon)
- **Pronunciation Cleaning**: Markdown symbols (`**`, `*`, `•`, links, code blocks) are stripped prior to synthesis, ensuring fluid, natural speech.
