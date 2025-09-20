import { useState, useEffect, useRef, useCallback } from 'react';

// --- Type Definitions ---
interface SpeechRecognition extends EventTarget {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  start(): void;
  stop(): void;
  onresult: (event: any) => void;
  onerror: (event: any) => void;
  onend: () => void;
}

declare global {
  interface Window {
    SpeechRecognition: new () => SpeechRecognition;
    webkitSpeechRecognition: new () => SpeechRecognition;
  }
}

interface UseSpeechOptions {
  onTranscript: (transcript: string) => void;
}

const MALE_VOICE_ID = '5rYNidXP7BOYzjNzoiOL';
const FEMALE_VOICE_ID = 'H6QPv2pQZDcGqLwDTIJQ';
const ELEVENLABS_API_KEY = 'sk_61373b49b32debe44468773c4572d9290da82cc65ac38e78';

export const useSpeech = ({ onTranscript }: UseSpeechOptions) => {
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [supported, setSupported] = useState(false);
  
  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const speechQueueRef = useRef<{ text: string; voicePreference: 'female' | 'male' }[]>([]);
  const voicesLoadedRef = useRef(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const onTranscriptRef = useRef(onTranscript);
  useEffect(() => {
    onTranscriptRef.current = onTranscript;
  });

  const speakWithBrowserTTS = useCallback((text: string, voicePreference: 'female' | 'male' = 'female') => {
    const allVoices = window.speechSynthesis.getVoices();
    if (allVoices.length === 0) {
      console.warn("speakWithBrowserTTS called but no voices available.");
      return;
    }

    window.speechSynthesis.cancel();
    
    const utterance = new SpeechSynthesisUtterance(text);
    const enVoices = allVoices.filter(v => v.lang.startsWith('en'));

    if (enVoices.length === 0) {
      console.warn("speakWithBrowserTTS called but no English voices available.");
      setIsSpeaking(false);
      return;
    }
    
    let selectedVoice: SpeechSynthesisVoice | undefined;
    const femaleVoiceKeywords = ['female', 'samantha', 'zira', 'susan', 'fiona', 'serena', 'google uk english female'];
    const maleVoiceKeywords = ['male', 'david', 'mark', 'tom', 'google uk english male', 'jeet'];

    if (voicePreference === 'male') {
        selectedVoice = enVoices.find(v => maleVoiceKeywords.some(kw => v.name.toLowerCase().includes(kw)));
        if (!selectedVoice) {
            selectedVoice = enVoices.find(v => !femaleVoiceKeywords.some(kw => v.name.toLowerCase().includes(kw)));
        }
    } else { // female
        selectedVoice = enVoices.find(v => femaleVoiceKeywords.some(kw => v.name.toLowerCase().includes(kw)));
        if (!selectedVoice) {
            selectedVoice = enVoices.find(v => !maleVoiceKeywords.some(kw => v.name.toLowerCase().includes(kw)));
        }
    }

    if (!selectedVoice) {
        selectedVoice = enVoices.find(v => v.default) || enVoices[0];
    }
    
    if (selectedVoice) {
        utterance.voice = selectedVoice;
    }
    
    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = (e) => {
      if ((e as SpeechSynthesisErrorEvent).error === 'interrupted') {
        // This is expected if the user speaks over the AI. No need to log as an error.
        setIsSpeaking(false); // Ensure state is reset
        return;
      }
      console.error('Speech synthesis error:', (e as SpeechSynthesisErrorEvent).error);
      setIsSpeaking(false);
    };
    
    window.speechSynthesis.speak(utterance);
  }, []);

  const speak = useCallback(async (text: string, voicePreference: 'female' | 'male' = 'female'): Promise<() => void> => {
      if (!text) return () => {};

      // Stop any currently playing audio/speech
      window.speechSynthesis.cancel();
      if (audioRef.current) {
          audioRef.current.pause();
          if (audioRef.current.src) {
              URL.revokeObjectURL(audioRef.current.src);
          }
      }
      
      const voiceId = voicePreference === 'male' ? MALE_VOICE_ID : FEMALE_VOICE_ID;

      try {
          const response = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`, {
              method: 'POST',
              headers: {
                  'Content-Type': 'application/json',
                  'xi-api-key': ELEVENLABS_API_KEY,
              },
              body: JSON.stringify({
                  text: text,
                  model_id: 'eleven_multilingual_v2',
                  voice_settings: {
                      stability: 0.5,
                      similarity_boost: 0.75,
                      style: 0.0,
                      use_speaker_boost: true
                  }
              }),
          });

          if (!response.ok) {
              const errorData = await response.json();
              console.error("Error with ElevenLabs API:", errorData.detail?.message || 'API request failed');
              console.warn(`Falling back to browser TTS for ${voicePreference} voice due to ElevenLabs API error.`);
              return () => speakWithBrowserTTS(text, voicePreference);
          }

          const blob = await response.blob();
          const audioUrl = URL.createObjectURL(blob);
          const audio = new Audio(audioUrl);
          audioRef.current = audio;
          
          return () => {
              setIsSpeaking(true);
              audio.play();
              audio.onended = () => {
                  setIsSpeaking(false);
                  URL.revokeObjectURL(audioUrl);
              };
              audio.onerror = (e) => {
                  console.error('Audio playback error:', e);
                  setIsSpeaking(false);
                  URL.revokeObjectURL(audioUrl);
              };
          };
      } catch (error) {
          console.error("Error fetching from ElevenLabs API:", error);
          console.warn(`Falling back to browser TTS for ${voicePreference} voice due to network error.`);
          return () => speakWithBrowserTTS(text, voicePreference);
      }
  }, [speakWithBrowserTTS]);


  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      setSupported(true);
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = 'en-US';
      
      recognition.onresult = (event) => onTranscriptRef.current(event.results[0][0].transcript);
      recognition.onerror = (event) => {
        if (event.error === 'no-speech' || event.error === 'aborted') {
          // These are common and not critical errors. Don't log them.
        } else {
          console.error('Speech recognition error:', event.error);
        }
        setIsListening(false);
      };
      recognition.onend = () => setIsListening(false);
      recognitionRef.current = recognition;
    } else {
      setSupported(false);
    }

    const handleVoicesChanged = () => {
      if (window.speechSynthesis.getVoices().length > 0 && !voicesLoadedRef.current) {
        voicesLoadedRef.current = true;
        speechQueueRef.current.forEach(req => speakWithBrowserTTS(req.text, req.voicePreference));
        speechQueueRef.current = [];
      }
    };
    
    window.speechSynthesis.onvoiceschanged = handleVoicesChanged;
    if(window.speechSynthesis.getVoices().length > 0) handleVoicesChanged();

    return () => {
      window.speechSynthesis.cancel();
      if (audioRef.current) {
        audioRef.current.pause();
        if(audioRef.current.src) URL.revokeObjectURL(audioRef.current.src);
      }
      window.speechSynthesis.onvoiceschanged = null;
      if (recognitionRef.current) recognitionRef.current.stop();
    };
  }, [speakWithBrowserTTS]);

  const startListening = useCallback(() => {
    if (recognitionRef.current && !isListening) {
      try {
        window.speechSynthesis.cancel();
        if (audioRef.current) audioRef.current.pause();
        setIsSpeaking(false);
        recognitionRef.current.start();
        setIsListening(true);
      } catch(e) {
        console.error("Error starting speech recognition:", e);
        setIsListening(false);
      }
    }
  }, [isListening]);
  
  const stop = useCallback(() => {
    // Stop recognition
    if (recognitionRef.current && isListening) {
      recognitionRef.current.stop();
    }
    setIsListening(false);

    // Stop synthesis
    window.speechSynthesis.cancel();
    if (audioRef.current) {
      audioRef.current.pause();
      if (audioRef.current.src) {
        URL.revokeObjectURL(audioRef.current.src);
        audioRef.current.src = '';
      }
    }
    setIsSpeaking(false);
  }, [isListening]);

  return { isListening, isSpeaking, supported, startListening, stop, speak };
};