import { useCallback, useEffect, useState } from 'react';
import { ambientAudioEngine } from '../audio/ambientAudioEngine';
import { saveCustomAudioFile } from '../storage/customAudioStorage';
import { AmbientSettings, AmbientSoundType } from '../types/journal';

export function useAmbientSound(
  ambientSettings: AmbientSettings,
  onUpdateAmbient: (next: AmbientSettings) => void
) {
  const [isPlaying, setIsPlaying] = useState(false);

  const togglePlay = useCallback(async () => {
    if (isPlaying) {
      ambientAudioEngine.stop();
      setIsPlaying(false);
    } else {
      const started = await ambientAudioEngine.start(
        ambientSettings.sound,
        ambientSettings.volume
      );
      setIsPlaying(started);
    }
  }, [isPlaying, ambientSettings.sound, ambientSettings.volume]);

  const selectSound = useCallback(
    async (sound: AmbientSoundType) => {
      onUpdateAmbient({ ...ambientSettings, sound });
      const started = await ambientAudioEngine.start(sound, ambientSettings.volume);
      setIsPlaying(started);
    },
    [ambientSettings, onUpdateAmbient]
  );

  const selectCustomAudioFile = useCallback(
    async (file: File): Promise<boolean> => {
      if (!file.type.startsWith('audio/') && !/\.(mp3|m4a|wav|ogg|aac|flac|opus)$/i.test(file.name)) {
        return false;
      }
      const saved = await saveCustomAudioFile(file);
      const nextSettings: AmbientSettings = {
        ...ambientSettings,
        sound: 'custom',
        customTrackName: saved.name,
      };
      onUpdateAmbient(nextSettings);
      const started = await ambientAudioEngine.start('custom', ambientSettings.volume);
      setIsPlaying(started);
      return true;
    },
    [ambientSettings, onUpdateAmbient]
  );

  const setVolume = useCallback(
    (volume: number) => {
      const clamped = Math.max(0.05, Math.min(1, volume));
      onUpdateAmbient({ ...ambientSettings, volume: clamped });
      ambientAudioEngine.setVolume(clamped);
    },
    [ambientSettings, onUpdateAmbient]
  );

  useEffect(() => {
    return () => {
      ambientAudioEngine.stop();
    };
  }, []);

  return {
    isPlaying,
    sound: ambientSettings.sound,
    volume: ambientSettings.volume,
    customTrackName: ambientSettings.customTrackName,
    togglePlay: () => {
      void togglePlay();
    },
    selectSound: (sound: AmbientSoundType) => {
      void selectSound(sound);
    },
    selectCustomAudioFile,
    setVolume,
  };
}
