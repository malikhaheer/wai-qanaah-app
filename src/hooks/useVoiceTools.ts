import { useCallback, useEffect, useRef, useState } from 'react';
import { getTranslations } from '../i18n/translations';
import { saveVoiceNoteBlob } from '../storage/voiceNoteStorage';
import { AppLanguage, VoiceNoteMeta } from '../types/journal';
import {
  ensureNativeMicrophonePermission,
  isNativeAndroidApp,
  isNativeAndroidSpeechAvailable,
  startNativeAndroidSpeech,
  stopNativeAndroidSpeech,
  subscribeNativeAndroidSpeech,
} from '../utils/nativeWidgetBridge';

export type DictationLocale = 'en-US' | 'ur-PK' | 'ar-SA';

interface BrowserSpeechRecognitionAlternative {
  transcript: string;
}

interface BrowserSpeechRecognitionResult {
  isFinal: boolean;
  length: number;
  [index: number]: BrowserSpeechRecognitionAlternative;
}

interface BrowserSpeechRecognitionEvent extends Event {
  resultIndex: number;
  results: {
    length: number;
    [index: number]: BrowserSpeechRecognitionResult;
  };
}

interface BrowserSpeechRecognitionErrorEvent extends Event {
  error: string;
}

interface BrowserSpeechRecognition extends EventTarget {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((event: BrowserSpeechRecognitionEvent) => void) | null;
  onerror: ((event: BrowserSpeechRecognitionErrorEvent) => void) | null;
  onend: (() => void) | null;
  start(): void;
  stop(): void;
  abort(): void;
}

type SpeechRecognitionConstructor = new () => BrowserSpeechRecognition;

function getSpeechRecognitionCtor(): SpeechRecognitionConstructor | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as {
    SpeechRecognition?: SpeechRecognitionConstructor;
    webkitSpeechRecognition?: SpeechRecognitionConstructor;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

function pickSupportedAudioMimeType(): string {
  if (typeof MediaRecorder === 'undefined' || typeof MediaRecorder.isTypeSupported !== 'function') {
    return 'audio/webm';
  }
  const candidates = [
    'audio/webm;codecs=opus',
    'audio/webm',
    'audio/mp4',
    'audio/ogg;codecs=opus',
    'audio/ogg',
  ];
  for (const mime of candidates) {
    if (MediaRecorder.isTypeSupported(mime)) return mime;
  }
  return '';
}

function createVoiceId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `vn-${crypto.randomUUID()}`;
  }
  return `vn-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function useVoiceTools(options: {
  appLanguage: AppLanguage;
  onCommitDictation: (text: string) => void;
}) {
  const { appLanguage, onCommitDictation } = options;
  const t = getTranslations(appLanguage);

  // Voice Note Recording state
  const [isRecording, setIsRecording] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [recordingError, setRecordingError] = useState('');
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);
  const recordStartMsRef = useRef<number>(0);

  // Live Voice Dictation state
  const [dictationLang, setDictationLang] = useState<DictationLocale>(
    appLanguage === 'ur' ? 'ur-PK' : 'en-US'
  );
  const [isDictating, setIsDictating] = useState(false);
  const [interimText, setInterimText] = useState('');
  const [dictationError, setDictationError] = useState('');
  const [nativeSpeechReady, setNativeSpeechReady] = useState(false);

  const shouldDictateRef = useRef(false);
  const webRecognitionRef = useRef<BrowserSpeechRecognition | null>(null);
  const webRestartTimerRef = useRef<number | null>(null);
  const lastWebInterimRef = useRef('');
  const nativeCleanupRef = useRef<(() => Promise<void>) | null>(null);
  const commitCallbackRef = useRef(onCommitDictation);
  commitCallbackRef.current = onCommitDictation;

  useEffect(() => {
    setDictationLang(appLanguage === 'ur' ? 'ur-PK' : 'en-US');
  }, [appLanguage]);

  useEffect(() => {
    let mounted = true;
    if (isNativeAndroidApp()) {
      void isNativeAndroidSpeechAvailable().then((avail) => {
        if (mounted) setNativeSpeechReady(avail);
      });
    }
    return () => {
      mounted = false;
    };
  }, []);

  const browserSpeechAvailable = Boolean(getSpeechRecognitionCtor());
  const dictationSupported = nativeSpeechReady || browserSpeechAvailable;

  const stopMediaTracks = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((track) => track.stop());
      mediaStreamRef.current = null;
    }
    mediaRecorderRef.current = null;
  }, []);

  const stopDictation = useCallback(async () => {
    shouldDictateRef.current = false;
    setIsDictating(false);
    setInterimText('');
    lastWebInterimRef.current = '';

    if (webRestartTimerRef.current !== null) {
      window.clearTimeout(webRestartTimerRef.current);
      webRestartTimerRef.current = null;
    }

    if (webRecognitionRef.current) {
      const rec = webRecognitionRef.current;
      webRecognitionRef.current = null;
      try {
        rec.onresult = null;
        rec.onerror = null;
        rec.onend = null;
        rec.stop();
      } catch {
        // Ignore stop errors
      }
    }

    if (nativeCleanupRef.current) {
      const cleanup = nativeCleanupRef.current;
      nativeCleanupRef.current = null;
      await cleanup();
    }

    if (isNativeAndroidApp()) {
      await stopNativeAndroidSpeech();
    }
  }, []);

  const startRecording = useCallback(async () => {
    setRecordingError('');
    if (isDictating) {
      await stopDictation();
    }

    const perm = await ensureNativeMicrophonePermission();
    if (perm !== 'granted') {
      setRecordingError(t.voice.micPermissionDenied);
      return;
    }

    if (
      typeof navigator === 'undefined' ||
      !navigator.mediaDevices ||
      typeof navigator.mediaDevices.getUserMedia !== 'function' ||
      typeof MediaRecorder === 'undefined'
    ) {
      setRecordingError(t.voice.recordingUnsupported);
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;
      chunksRef.current = [];

      const preferredMime = pickSupportedAudioMimeType();
      const recorder = preferredMime
        ? new MediaRecorder(stream, { mimeType: preferredMime })
        : new MediaRecorder(stream);

      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) {
          chunksRef.current.push(ev.data);
        }
      };

      mediaRecorderRef.current = recorder;
      recordStartMsRef.current = Date.now();
      setRecordingSeconds(0);
      setIsRecording(true);
      recorder.start(250);

      timerRef.current = window.setInterval(() => {
        const elapsed = Math.floor((Date.now() - recordStartMsRef.current) / 1000);
        setRecordingSeconds(elapsed);
      }, 400);
    } catch {
      stopMediaTracks();
      setIsRecording(false);
      setRecordingError(t.voice.micPermissionDenied);
    }
  }, [isDictating, stopDictation, stopMediaTracks, t.voice.micPermissionDenied, t.voice.recordingUnsupported]);

  const stopAndSaveRecording = useCallback(async (): Promise<VoiceNoteMeta | null> => {
    const recorder = mediaRecorderRef.current;
    if (!recorder || recorder.state === 'inactive') {
      stopMediaTracks();
      setIsRecording(false);
      return null;
    }

    const elapsedSec = Math.max(
      1,
      Math.round((Date.now() - recordStartMsRef.current) / 1000)
    );

    const blob = await new Promise<Blob>((resolve) => {
      recorder.onstop = () => {
        const mimeType = recorder.mimeType || 'audio/webm';
        resolve(new Blob(chunksRef.current, { type: mimeType }));
      };
      recorder.stop();
    });

    stopMediaTracks();
    setIsRecording(false);
    setRecordingSeconds(0);
    chunksRef.current = [];

    if (!blob || blob.size === 0) {
      return null;
    }

    const id = createVoiceId();
    await saveVoiceNoteBlob(id, blob);

    return {
      id,
      mimeType: blob.type || 'audio/webm',
      durationSec: elapsedSec,
      createdAt: new Date().toISOString(),
    };
  }, [stopMediaTracks]);

  const cancelRecording = useCallback(() => {
    const recorder = mediaRecorderRef.current;
    if (recorder && recorder.state !== 'inactive') {
      recorder.onstop = null;
      try {
        recorder.stop();
      } catch {
        // Ignore stop errors
      }
    }
    chunksRef.current = [];
    stopMediaTracks();
    setIsRecording(false);
    setRecordingSeconds(0);
  }, [stopMediaTracks]);

  const startWebSpeech = useCallback(
    (lang: DictationLocale) => {
      if (webRestartTimerRef.current !== null) {
        window.clearTimeout(webRestartTimerRef.current);
        webRestartTimerRef.current = null;
      }

      const Ctor = getSpeechRecognitionCtor();
      if (!Ctor) {
        shouldDictateRef.current = false;
        setIsDictating(false);
        setDictationError(t.voice.dictationUnsupported);
        return;
      }

      if (webRecognitionRef.current) {
        const oldRec = webRecognitionRef.current;
        webRecognitionRef.current = null;
        try {
          oldRec.onresult = null;
          oldRec.onerror = null;
          oldRec.onend = null;
          oldRec.abort();
        } catch {
          // Ignore cleanup errors
        }
      }

      const recognition = new Ctor();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = lang;

      recognition.onresult = (event) => {
        let finalChunk = '';
        let interimChunk = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const result = event.results[i];
          const transcript = result[0]?.transcript ?? '';
          if (result.isFinal) {
            finalChunk += transcript;
          } else {
            interimChunk += transcript;
          }
        }
        if (finalChunk.trim()) {
          lastWebInterimRef.current = '';
          commitCallbackRef.current(finalChunk.trim());
        }
        const trimmedInterim = interimChunk.trim();
        lastWebInterimRef.current = trimmedInterim;
        setInterimText(trimmedInterim);
      };

      recognition.onerror = (event) => {
        if (
          event.error === 'no-speech' ||
          event.error === 'aborted' ||
          event.error === 'audio-capture'
        ) {
          return;
        }
        if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
          setDictationError(t.voice.micPermissionDenied);
        } else if (event.error === 'network') {
          setDictationError(t.voice.dictationNetworkError);
        } else {
          setDictationError(t.voice.dictationGenericError);
        }
        shouldDictateRef.current = false;
        setIsDictating(false);
        lastWebInterimRef.current = '';
        setInterimText('');
      };

      recognition.onend = () => {
        if (lastWebInterimRef.current) {
          const leftover = lastWebInterimRef.current;
          lastWebInterimRef.current = '';
          commitCallbackRef.current(leftover);
        }
        setInterimText('');

        if (shouldDictateRef.current && webRecognitionRef.current === recognition) {
          webRecognitionRef.current = null;
          webRestartTimerRef.current = window.setTimeout(() => {
            webRestartTimerRef.current = null;
            if (shouldDictateRef.current) {
              startWebSpeech(lang);
            }
          }, 160);
        } else if (!shouldDictateRef.current) {
          setIsDictating(false);
        }
      };

      webRecognitionRef.current = recognition;
      try {
        recognition.start();
        setIsDictating(true);
      } catch {
        webRecognitionRef.current = null;
        if (shouldDictateRef.current) {
          webRestartTimerRef.current = window.setTimeout(() => {
            webRestartTimerRef.current = null;
            if (shouldDictateRef.current) {
              startWebSpeech(lang);
            }
          }, 280);
        } else {
          setIsDictating(false);
          setDictationError(t.voice.dictationGenericError);
        }
      }
    },
    [
      t.voice.dictationGenericError,
      t.voice.dictationNetworkError,
      t.voice.dictationUnsupported,
      t.voice.micPermissionDenied,
    ]
  );

  const startDictation = useCallback(
    async (overrideLang?: DictationLocale) => {
      const targetLang = overrideLang ?? dictationLang;
      setDictationError('');
      setInterimText('');

      if (isRecording) {
        cancelRecording();
      }

      const perm = await ensureNativeMicrophonePermission();
      if (perm !== 'granted') {
        setDictationError(t.voice.micPermissionDenied);
        return;
      }

      if (isNativeAndroidApp() && nativeSpeechReady) {
        await stopDictation();
        shouldDictateRef.current = true;
        setIsDictating(true);

        nativeCleanupRef.current = await subscribeNativeAndroidSpeech({
          onPartial: (text) => {
            if (shouldDictateRef.current) setInterimText(text);
          },
          onFinal: (text) => {
            if (shouldDictateRef.current && text.trim()) {
              setInterimText('');
              commitCallbackRef.current(text.trim());
            }
          },
          onState: (listening) => {
            if (!listening && !shouldDictateRef.current) {
              setIsDictating(false);
              setInterimText('');
            }
          },
          onError: (msg) => {
            shouldDictateRef.current = false;
            setIsDictating(false);
            setInterimText('');
            setDictationError(msg || t.voice.dictationGenericError);
          },
        });

        try {
          await startNativeAndroidSpeech(targetLang);
        } catch {
          await stopDictation();
          if (browserSpeechAvailable) {
            shouldDictateRef.current = true;
            startWebSpeech(targetLang);
          } else {
            setDictationError(t.voice.dictationGenericError);
          }
        }
        return;
      }

      if (browserSpeechAvailable) {
        await stopDictation();
        shouldDictateRef.current = true;
        startWebSpeech(targetLang);
        return;
      }

      setDictationError(t.voice.dictationUnsupported);
    },
    [
      browserSpeechAvailable,
      cancelRecording,
      dictationLang,
      isRecording,
      nativeSpeechReady,
      startWebSpeech,
      stopDictation,
      t.voice.dictationGenericError,
      t.voice.dictationUnsupported,
      t.voice.micPermissionDenied,
    ]
  );

  const toggleDictation = useCallback(async () => {
    if (isDictating) {
      await stopDictation();
    } else {
      await startDictation();
    }
  }, [isDictating, startDictation, stopDictation]);

  const changeDictationLang = useCallback(
    async (nextLang: DictationLocale) => {
      setDictationLang(nextLang);
      if (isDictating) {
        await startDictation(nextLang);
      }
    },
    [isDictating, startDictation]
  );

  // Clean up on unmount
  useEffect(() => {
    return () => {
      void stopDictation();
      cancelRecording();
    };
  }, [cancelRecording, stopDictation]);

  return {
    // Voice note recorder
    isRecording,
    recordingSeconds,
    recordingError,
    startRecording,
    stopAndSaveRecording,
    cancelRecording,
    // Live voice writing (speech-to-text)
    isDictating,
    interimText,
    dictationLang,
    dictationSupported,
    dictationError,
    startDictation,
    stopDictation,
    toggleDictation,
    changeDictationLang,
  };
}
