import { loadCustomAudioFile } from '../storage/customAudioStorage';
import { AmbientSoundType } from '../types/journal';

export interface AmbientSoundOption {
  id: Exclude<AmbientSoundType, 'custom'>;
  labelEn: string;
  labelUr: string;
  arabicLabel: string;
  descEn: string;
  descUr: string;
}

export const BUILTIN_AMBIENT_OPTIONS: AmbientSoundOption[] = [
  {
    id: 'rain',
    labelEn: 'Gentle Rain',
    labelUr: 'ہلکی بارش',
    arabicLabel: 'مَطَرٌ هَادِئٌ',
    descEn: 'Soft steady rainfall filtered for calm focus',
    descUr: 'بارش کی نرم اور پُرسکون پھوار',
  },
  {
    id: 'stream',
    labelEn: 'Flowing Stream',
    labelUr: 'بہتا چشمہ',
    arabicLabel: 'جَدْوَلُ مَاءٍ',
    descEn: 'Clear brook water gliding gently over stones',
    descUr: 'پتھروں پر بہتے صاف پانی کی سرسراہٹ',
  },
  {
    id: 'breeze',
    labelEn: 'Evening Breeze',
    labelUr: 'شام کی ہوا',
    arabicLabel: 'نَسِيمٌ',
    descEn: 'Slow, warm wind breathing through quiet leaves',
    descUr: 'پتوں سے گزرتی دھیمی ٹھنڈی ہوا',
  },
  {
    id: 'birds',
    labelEn: 'Dawn Birds',
    labelUr: 'فجر کے پرندے',
    arabicLabel: 'طُيُورُ الفَجْرِ',
    descEn: 'Morning meadow air with distant soft bird calls',
    descUr: 'صبح کی تازہ ہوا اور دور پرندوں کی مدھم چہچہاہٹ',
  },
  {
    id: 'night',
    labelEn: 'Quiet Night',
    labelUr: 'پُرسکون رات',
    arabicLabel: 'سَكِينَةُ اللَّيْلِ',
    descEn: 'Still evening air with distant soft warmth',
    descUr: 'رات کا گہرا سکون اور مدھم نغمگی',
  },
  {
    id: 'hearth',
    labelEn: 'Warm Hearth',
    labelUr: 'گرم الاؤ',
    arabicLabel: 'دِفْءٌ وَسَكُونٌ',
    descEn: 'Soft cozy warmth with subtle gentle crackle',
    descUr: 'دھیمی تپش اور ہلکی چٹختی ہوئی لکڑی کی آواز',
  },
];

/**
 * Generates 6 offline Web Audio soundscapes AND supports playing any user-selected
 * local audio file from phone storage via HTMLAudioElement + IndexedDB.
 */
class AmbientAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private activeNodes: AudioNode[] = [];
  private activeTimers: number[] = [];
  private currentSound: AmbientSoundType = 'rain';
  private isPlaying = false;

  // Custom local audio playback
  private customAudioEl: HTMLAudioElement | null = null;
  private customObjectUrl: string | null = null;

  private ensureContext(): AudioContext {
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  private createPinkNoiseBuffer(ctx: AudioContext, seconds = 6): AudioBuffer {
    const sampleRate = ctx.sampleRate;
    const length = sampleRate * seconds;
    const buffer = ctx.createBuffer(2, length, sampleRate);

    for (let ch = 0; ch < 2; ch++) {
      const output = buffer.getChannelData(ch);
      let b0 = 0;
      let b1 = 0;
      let b2 = 0;
      let b3 = 0;
      let b4 = 0;
      let b5 = 0;
      let b6 = 0;

      for (let i = 0; i < length; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.969 * b2 + white * 0.153852;
        b3 = 0.8665 * b3 + white * 0.3104856;
        b4 = 0.55 * b4 + white * 0.5329522;
        b5 = -0.7616 * b5 - white * 0.016898;
        const pink = b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362;
        b6 = white * 0.115926;
        output[i] = pink * 0.045;
      }

      const fadeSamples = Math.floor(sampleRate * 0.25);
      for (let i = 0; i < fadeSamples; i++) {
        const t = i / fadeSamples;
        output[i] *= t;
        output[length - 1 - i] *= t;
      }
    }

    return buffer;
  }

  private createBrownNoiseBuffer(ctx: AudioContext, seconds = 6): AudioBuffer {
    const sampleRate = ctx.sampleRate;
    const length = sampleRate * seconds;
    const buffer = ctx.createBuffer(2, length, sampleRate);

    for (let ch = 0; ch < 2; ch++) {
      const output = buffer.getChannelData(ch);
      let lastOut = 0;
      for (let i = 0; i < length; i++) {
        const white = Math.random() * 2 - 1;
        lastOut = (lastOut + 0.02 * white) / 1.02;
        output[i] = lastOut * 0.42;
      }

      const fadeSamples = Math.floor(sampleRate * 0.3);
      for (let i = 0; i < fadeSamples; i++) {
        const t = i / fadeSamples;
        output[i] *= t;
        output[length - 1 - i] *= t;
      }
    }

    return buffer;
  }

  private stopCustomAudio(): void {
    if (this.customAudioEl) {
      this.customAudioEl.pause();
      this.customAudioEl.removeAttribute('src');
      this.customAudioEl.load();
      this.customAudioEl = null;
    }
    if (this.customObjectUrl) {
      URL.revokeObjectURL(this.customObjectUrl);
      this.customObjectUrl = null;
    }
  }

  private clearActiveGraph(): void {
    for (const timerId of this.activeTimers) {
      window.clearInterval(timerId);
    }
    this.activeTimers = [];

    for (const node of this.activeNodes) {
      try {
        if ('stop' in node && typeof (node as AudioScheduledSourceNode).stop === 'function') {
          (node as AudioScheduledSourceNode).stop();
        }
        node.disconnect();
      } catch {
        // Node already stopped
      }
    }
    this.activeNodes = [];
  }

  private buildSoundGraph(
    ctx: AudioContext,
    master: GainNode,
    sound: Exclude<AmbientSoundType, 'custom'>
  ): void {
    if (sound === 'rain') {
      const pinkSource = ctx.createBufferSource();
      pinkSource.buffer = this.createPinkNoiseBuffer(ctx, 6);
      pinkSource.loop = true;

      const rainLowpass = ctx.createBiquadFilter();
      rainLowpass.type = 'lowpass';
      rainLowpass.frequency.value = 1450;
      rainLowpass.Q.value = 0.5;

      const rainHighpass = ctx.createBiquadFilter();
      rainHighpass.type = 'highpass';
      rainHighpass.frequency.value = 180;

      const layer1Gain = ctx.createGain();
      layer1Gain.gain.value = 0.65;

      pinkSource.connect(rainHighpass);
      rainHighpass.connect(rainLowpass);
      rainLowpass.connect(layer1Gain);
      layer1Gain.connect(master);
      pinkSource.start();

      const brownSource = ctx.createBufferSource();
      brownSource.buffer = this.createBrownNoiseBuffer(ctx, 6);
      brownSource.loop = true;

      const rumbleFilter = ctx.createBiquadFilter();
      rumbleFilter.type = 'lowpass';
      rumbleFilter.frequency.value = 320;

      const rumbleGain = ctx.createGain();
      rumbleGain.gain.value = 0.35;

      brownSource.connect(rumbleFilter);
      rumbleFilter.connect(rumbleGain);
      rumbleGain.connect(master);
      brownSource.start();

      const lfo = ctx.createOscillator();
      lfo.type = 'sine';
      lfo.frequency.value = 0.08;
      const lfoGain = ctx.createGain();
      lfoGain.gain.value = 220;
      lfo.connect(lfoGain);
      lfoGain.connect(rainLowpass.frequency);
      lfo.start();

      this.activeNodes.push(
        pinkSource,
        rainHighpass,
        rainLowpass,
        layer1Gain,
        brownSource,
        rumbleFilter,
        rumbleGain,
        lfo,
        lfoGain
      );
      return;
    }

    if (sound === 'stream') {
      const pinkSource = ctx.createBufferSource();
      pinkSource.buffer = this.createPinkNoiseBuffer(ctx, 7);
      pinkSource.loop = true;

      const streamBand1 = ctx.createBiquadFilter();
      streamBand1.type = 'bandpass';
      streamBand1.frequency.value = 780;
      streamBand1.Q.value = 1.1;

      const streamBand2 = ctx.createBiquadFilter();
      streamBand2.type = 'bandpass';
      streamBand2.frequency.value = 1650;
      streamBand2.Q.value = 1.8;

      const lfo1 = ctx.createOscillator();
      lfo1.type = 'sine';
      lfo1.frequency.value = 0.27;
      const lfo1Depth = ctx.createGain();
      lfo1Depth.gain.value = 240;
      lfo1.connect(lfo1Depth);
      lfo1Depth.connect(streamBand1.frequency);

      const lfo2 = ctx.createOscillator();
      lfo2.type = 'sine';
      lfo2.frequency.value = 0.43;
      const lfo2Depth = ctx.createGain();
      lfo2Depth.gain.value = 320;
      lfo2.connect(lfo2Depth);
      lfo2Depth.connect(streamBand2.frequency);

      const g1 = ctx.createGain();
      g1.gain.value = 0.55;
      const g2 = ctx.createGain();
      g2.gain.value = 0.3;

      pinkSource.connect(streamBand1);
      streamBand1.connect(g1);
      g1.connect(master);

      pinkSource.connect(streamBand2);
      streamBand2.connect(g2);
      g2.connect(master);

      const brownBase = ctx.createBufferSource();
      brownBase.buffer = this.createBrownNoiseBuffer(ctx, 6);
      brownBase.loop = true;
      const baseFilter = ctx.createBiquadFilter();
      baseFilter.type = 'lowpass';
      baseFilter.frequency.value = 360;
      const baseGain = ctx.createGain();
      baseGain.gain.value = 0.42;

      brownBase.connect(baseFilter);
      baseFilter.connect(baseGain);
      baseGain.connect(master);

      pinkSource.start();
      brownBase.start();
      lfo1.start();
      lfo2.start();

      this.activeNodes.push(
        pinkSource,
        streamBand1,
        streamBand2,
        lfo1,
        lfo1Depth,
        lfo2,
        lfo2Depth,
        g1,
        g2,
        brownBase,
        baseFilter,
        baseGain
      );
      return;
    }

    if (sound === 'breeze') {
      const brownSource = ctx.createBufferSource();
      brownSource.buffer = this.createBrownNoiseBuffer(ctx, 8);
      brownSource.loop = true;

      const windFilter = ctx.createBiquadFilter();
      windFilter.type = 'bandpass';
      windFilter.frequency.value = 340;
      windFilter.Q.value = 1.4;

      const windGain = ctx.createGain();
      windGain.gain.value = 0.9;

      const lfo = ctx.createOscillator();
      lfo.type = 'sine';
      lfo.frequency.value = 0.1;
      const lfoDepth = ctx.createGain();
      lfoDepth.gain.value = 140;
      lfo.connect(lfoDepth);
      lfoDepth.connect(windFilter.frequency);
      lfo.start();

      const pinkSource = ctx.createBufferSource();
      pinkSource.buffer = this.createPinkNoiseBuffer(ctx, 6);
      pinkSource.loop = true;
      const softAirFilter = ctx.createBiquadFilter();
      softAirFilter.type = 'lowpass';
      softAirFilter.frequency.value = 600;
      const softAirGain = ctx.createGain();
      softAirGain.gain.value = 0.28;

      brownSource.connect(windFilter);
      windFilter.connect(windGain);
      windGain.connect(master);

      pinkSource.connect(softAirFilter);
      softAirFilter.connect(softAirGain);
      softAirGain.connect(master);

      brownSource.start();
      pinkSource.start();

      this.activeNodes.push(
        brownSource,
        windFilter,
        windGain,
        lfo,
        lfoDepth,
        pinkSource,
        softAirFilter,
        softAirGain
      );
      return;
    }

    if (sound === 'birds') {
      // Gentle morning air + sparse distant soft songbird chirps
      const airSource = ctx.createBufferSource();
      airSource.buffer = this.createPinkNoiseBuffer(ctx, 7);
      airSource.loop = true;

      const airFilter = ctx.createBiquadFilter();
      airFilter.type = 'lowpass';
      airFilter.frequency.value = 680;
      const airGain = ctx.createGain();
      airGain.gain.value = 0.34;

      airSource.connect(airFilter);
      airFilter.connect(airGain);
      airGain.connect(master);
      airSource.start();

      this.activeNodes.push(airSource, airFilter, airGain);

      const triggerBirdCall = () => {
        if (!this.ctx || !this.masterGain || !this.isPlaying) return;
        const baseNow = this.ctx.currentTime;
        const chirps = 2 + Math.floor(Math.random() * 2);
        const startFreq = 2100 + Math.random() * 900;

        for (let i = 0; i < chirps; i++) {
          const offset = i * (0.14 + Math.random() * 0.08);
          const osc = this.ctx.createOscillator();
          const gain = this.ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(startFreq, baseNow + offset);
          osc.frequency.exponentialRampToValueAtTime(
            startFreq * (1.16 + Math.random() * 0.14),
            baseNow + offset + 0.08
          );
          osc.frequency.exponentialRampToValueAtTime(
            startFreq * 0.94,
            baseNow + offset + 0.13
          );

          gain.gain.setValueAtTime(0.0001, baseNow + offset);
          gain.gain.linearRampToValueAtTime(0.032, baseNow + offset + 0.025);
          gain.gain.exponentialRampToValueAtTime(0.0001, baseNow + offset + 0.13);

          osc.connect(gain);
          gain.connect(this.masterGain);
          osc.start(baseNow + offset);
          osc.stop(baseNow + offset + 0.15);
        }
      };

      triggerBirdCall();
      const timer = window.setInterval(() => {
        if (Math.random() > 0.25) triggerBirdCall();
      }, 3600);
      this.activeTimers.push(timer);
      return;
    }

    if (sound === 'hearth') {
      const brownSource = ctx.createBufferSource();
      brownSource.buffer = this.createBrownNoiseBuffer(ctx, 6);
      brownSource.loop = true;

      const warmFilter = ctx.createBiquadFilter();
      warmFilter.type = 'lowpass';
      warmFilter.frequency.value = 300;
      const warmGain = ctx.createGain();
      warmGain.gain.value = 0.65;

      brownSource.connect(warmFilter);
      warmFilter.connect(warmGain);
      warmGain.connect(master);
      brownSource.start();
      this.activeNodes.push(brownSource, warmFilter, warmGain);

      // Gentle soft crackle bursts
      const triggerCrackle = () => {
        if (!this.ctx || !this.masterGain || !this.isPlaying) return;
        const now = this.ctx.currentTime;
        const dur = 0.028;
        const buf = this.ctx.createBuffer(1, Math.floor(this.ctx.sampleRate * dur), this.ctx.sampleRate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < data.length; i++) {
          data[i] = (Math.random() * 2 - 1) * Math.exp((-i / data.length) * 4);
        }
        const src = this.ctx.createBufferSource();
        src.buffer = buf;

        const bp = this.ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.value = 1400 + Math.random() * 1400;
        bp.Q.value = 2.0;

        const g = this.ctx.createGain();
        g.gain.value = 0.08 + Math.random() * 0.08;

        src.connect(bp);
        bp.connect(g);
        g.connect(this.masterGain);
        src.start(now);
      };

      const timer = window.setInterval(() => {
        if (Math.random() > 0.35) triggerCrackle();
      }, 520);
      this.activeTimers.push(timer);
      return;
    }

    // Quiet Night
    const nightBed = ctx.createBufferSource();
    nightBed.buffer = this.createBrownNoiseBuffer(ctx, 7);
    nightBed.loop = true;

    const nightFilter = ctx.createBiquadFilter();
    nightFilter.type = 'lowpass';
    nightFilter.frequency.value = 280;

    const nightGain = ctx.createGain();
    nightGain.gain.value = 0.55;

    nightBed.connect(nightFilter);
    nightFilter.connect(nightGain);
    nightGain.connect(master);
    nightBed.start();

    this.activeNodes.push(nightBed, nightFilter, nightGain);

    const notes = [293.66, 329.63, 392.0, 440.0];
    const triggerSoftNote = () => {
      if (!this.ctx || !this.masterGain || !this.isPlaying) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const noteGain = this.ctx.createGain();
      const freq = notes[Math.floor(Math.random() * notes.length)];
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);

      noteGain.gain.setValueAtTime(0.0001, now);
      noteGain.gain.linearRampToValueAtTime(0.045, now + 0.9);
      noteGain.gain.exponentialRampToValueAtTime(0.0001, now + 4.8);

      osc.connect(noteGain);
      noteGain.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 5.0);
    };

    triggerSoftNote();
    const timer = window.setInterval(triggerSoftNote, 6200);
    this.activeTimers.push(timer);
  }

  async start(sound: AmbientSoundType, volume: number): Promise<boolean> {
    this.clearActiveGraph();
    this.stopCustomAudio();
    this.currentSound = sound;

    if (sound === 'custom') {
      const stored = await loadCustomAudioFile();
      if (!stored) {
        this.isPlaying = false;
        return false;
      }
      const url = URL.createObjectURL(stored.blob);
      this.customObjectUrl = url;
      const audio = new Audio(url);
      audio.loop = true;
      audio.volume = Math.max(0.05, Math.min(1, volume));
      this.customAudioEl = audio;
      this.isPlaying = true;
      try {
        await audio.play();
        return true;
      } catch {
        this.isPlaying = false;
        return false;
      }
    }

    const ctx = this.ensureContext();
    if (!this.masterGain) {
      this.masterGain = ctx.createGain();
      this.masterGain.gain.setValueAtTime(0.0001, ctx.currentTime);
      this.masterGain.connect(ctx.destination);
    }

    this.isPlaying = true;
    this.buildSoundGraph(ctx, this.masterGain, sound);

    const target = Math.max(0.01, Math.min(1, volume)) * 0.55;
    const now = ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(Math.max(0.0001, this.masterGain.gain.value), now);
    this.masterGain.gain.linearRampToValueAtTime(target, now + 0.55);
    return true;
  }

  stop(): void {
    this.isPlaying = false;
    this.stopCustomAudio();

    if (!this.ctx || !this.masterGain) {
      this.clearActiveGraph();
      return;
    }

    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
    this.masterGain.gain.linearRampToValueAtTime(0.0001, now + 0.35);

    window.setTimeout(() => {
      if (!this.isPlaying) {
        this.clearActiveGraph();
      }
    }, 380);
  }

  setVolume(volume: number): void {
    const clamped = Math.max(0.05, Math.min(1, volume));
    if (this.customAudioEl && this.isPlaying) {
      this.customAudioEl.volume = clamped;
      return;
    }
    if (!this.ctx || !this.masterGain || !this.isPlaying) return;
    const target = clamped * 0.55;
    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.linearRampToValueAtTime(target, now + 0.12);
  }

  getCurrentSound(): AmbientSoundType {
    return this.currentSound;
  }
}

export const ambientAudioEngine = new AmbientAudioEngine();
