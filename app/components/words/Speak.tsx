import { useEffect, useState } from 'react';
import { useStudyContext } from '../../StudyContext';
import { useVolume } from '../../useVolume';

// The browser's own speech for a word or an example: a Dutch voice of the device
// (speechSynthesis), no recording and nothing sent anywhere. Netherlands Dutch is preferred
// over Flemish. Without speech, or with voices but none Dutch, the button stays away.
function dutchVoice() {
  const voices = window.speechSynthesis.getVoices(),
    lang = (voice: SpeechSynthesisVoice) => voice.lang.replace('_', '-').toLowerCase();
  const dutch = voices.filter((voice) => lang(voice).startsWith('nl'));
  return {
    // An empty list means the voices have not loaded yet (Safari); the button then shows.
    usable: !voices.length || dutch.length > 0,
    voice: dutch.find((voice) => lang(voice) === 'nl-nl') || dutch[0] || null,
  };
}

function useSpeechAvailable() {
  const [available, setAvailable] = useState(false);
  useEffect(() => {
    if (!('speechSynthesis' in window)) return;
    const check = () => setAvailable(dutchVoice().usable);
    check();
    window.speechSynthesis.addEventListener?.('voiceschanged', check);
    return () => {
      window.speechSynthesis.removeEventListener?.('voiceschanged', check);
      window.speechSynthesis.cancel();
    };
  }, []);
  return available;
}

export function speak(text: string, volume = 1) {
  const synth = window.speechSynthesis;
  if (!synth) return null;
  synth.cancel();
  const utterance = new SpeechSynthesisUtterance(text),
    { voice } = dutchVoice();
  utterance.lang = voice?.lang || 'nl-NL';
  if (voice) utterance.voice = voice;
  utterance.rate = 0.9;
  utterance.volume = volume;
  synth.speak(utterance);
  return utterance;
}

function SpeakerIcon() {
  // Lucide volume-2 (ISC), like the other word icons.
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z" />
      <path d="M16 9a5 5 0 0 1 0 6" />
      <path d="M19.364 18.364a9 9 0 0 0 0-12.728" />
    </svg>
  );
}

// A small round button beside the word or the example. It plays at the site's volume.
export function SpeakButton({
  text,
  className = '',
  small = false,
}: {
  text: string;
  className?: string;
  small?: boolean;
}) {
  const { t } = useStudyContext(),
    available = useSpeechAvailable(),
    volume = useVolume(),
    [speaking, setSpeaking] = useState(false);
  if (!available) return null;
  return (
    <button
      type="button"
      className={`practice-speak ${className}`}
      data-small={small || undefined}
      data-speaking={speaking || undefined}
      aria-label={`${t('Uitspraak', 'Pronunciation')}: ${text}`}
      title={t('Laat horen', 'Play')}
      onClick={(event) => {
        // The card behind turns on a tap; the button only speaks.
        event.stopPropagation();
        const utterance = speak(text, volume.muted ? 0 : volume.level);
        if (!utterance) return;
        setSpeaking(true);
        utterance.onend = utterance.onerror = () => setSpeaking(false);
      }}
    >
      <SpeakerIcon />
    </button>
  );
}
