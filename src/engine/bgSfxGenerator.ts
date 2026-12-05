import { AudioTrackData } from '../types/studio';

export type BgSfxPresetId =
  | 'rain'
  | 'wind'
  | 'crowd'
  | 'whoosh'
  | 'boom'
  | 'pop'
  | 'applause'
  | 'heartbeat'
  | 'clock-tick'
  | 'bell-ding'
  | 'camera-shutter'
  | 'suspense-drone';

export interface BgSfxPresetMeta {
  id: BgSfxPresetId;
  emoji: string;
  name: string;
  urduName: string;
  duration: number;
  category: 'ambience' | 'impact' | 'accent';
}

export const BG_SFX_PRESETS: BgSfxPresetMeta[] = [
  {
    id: 'rain',
    emoji: '🌧️',
    name: 'Rain Ambience',
    urduName: 'بارش کا ماحول',
    duration: 8,
    category: 'ambience',
  },
  {
    id: 'wind',
    emoji: '🌬️',
    name: 'Soft Wind Breeze',
    urduName: 'ہوا کی آواز',
    duration: 7,
    category: 'ambience',
  },
  {
    id: 'crowd',
    emoji: '👥',
    name: 'Crowd / Cafe Murmur',
    urduName: 'ہجوم / بیک گراؤنڈ آواز',
    duration: 8,
    category: 'ambience',
  },
  {
    id: 'suspense-drone',
    emoji: '🎬',
    name: 'Cinematic Suspense',
    urduName: 'سسپنس بیک گراؤنڈ',
    duration: 8,
    category: 'ambience',
  },
  {
    id: 'whoosh',
    emoji: '💨',
    name: 'Transition Whoosh',
    urduName: 'ووش ایفیکٹ',
    duration: 1.4,
    category: 'impact',
  },
  {
    id: 'boom',
    emoji: '💥',
    name: 'Dramatic Bass Boom',
    urduName: 'ڈرامائی بوم',
    duration: 2.4,
    category: 'impact',
  },
  {
    id: 'pop',
    emoji: '🫧',
    name: 'Cartoon Pop',
    urduName: 'کارٹون پاپ',
    duration: 0.8,
    category: 'accent',
  },
  {
    id: 'applause',
    emoji: '👏',
    name: 'Crowd Applause',
    urduName: 'تالیاں (ایپلاز)',
    duration: 4.5,
    category: 'ambience',
  },
  {
    id: 'heartbeat',
    emoji: '💓',
    name: 'Suspense Heartbeat',
    urduName: 'دل کی دھڑکن',
    duration: 5.5,
    category: 'ambience',
  },
  {
    id: 'clock-tick',
    emoji: '⏱️',
    name: 'Clock Ticking',
    urduName: 'گھڑی کی ٹک ٹک',
    duration: 6,
    category: 'accent',
  },
  {
    id: 'bell-ding',
    emoji: '🔔',
    name: 'Bright Bell Ding',
    urduName: 'گھنٹی / ڈنگ',
    duration: 1.8,
    category: 'accent',
  },
  {
    id: 'camera-shutter',
    emoji: '📸',
    name: 'Camera Click',
    urduName: 'کیمرہ کلک',
    duration: 0.9,
    category: 'accent',
  },
];

/**
 * Deterministic fast pseudo-random generator for smooth noise synthesis
 */
function createNoiseGen(seed = 1337) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return (s / 0xffffffff) * 2 - 1;
  };
}

/**
 * Encodes a mono Float32Array (-1..1) into a standard PCM 16-bit WAV Blob + normalized waveform peaks
 */
function encodeFloatSamplesToWavTrack(
  samples: Float32Array,
  sampleRate: number,
  name: string,
  defaultVolume = 0.7
): AudioTrackData {
  const totalSamples = samples.length;
  const buffer = new ArrayBuffer(44 + totalSamples * 2);
  const view = new DataView(buffer);

  const writeStr = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + totalSamples * 2, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true); // PCM
  view.setUint16(22, 1, true); // Mono
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeStr(36, 'data');
  view.setUint32(40, totalSamples * 2, true);

  // Normalize gently & build waveform peak array
  let maxAbs = 0.001;
  for (let i = 0; i < totalSamples; i++) {
    const a = Math.abs(samples[i]);
    if (a > maxAbs) maxAbs = a;
  }
  const normGain = maxAbs > 0.92 ? 0.92 / maxAbs : 1;

  const barCount = Math.max(40, Math.min(140, Math.round((totalSamples / sampleRate) * 18)));
  const samplesPerBar = Math.max(1, Math.floor(totalSamples / barCount));
  const rawPeaks: number[] = [];
  let barMax = 0;

  for (let i = 0; i < totalSamples; i++) {
    const v = Math.max(-1, Math.min(1, samples[i] * normGain));
    view.setInt16(44 + i * 2, Math.round(v * 32767), true);
    const av = Math.abs(v);
    if (av > barMax) barMax = av;
    if ((i + 1) % samplesPerBar === 0 && rawPeaks.length < barCount) {
      rawPeaks.push(barMax);
      barMax = 0;
    }
  }
  while (rawPeaks.length < barCount) {
    rawPeaks.push(0.12);
  }

  const maxPeak = Math.max(...rawPeaks, 0.05);
  const waveformPeaks = rawPeaks.map((p) =>
    Math.max(0.08, Math.min(1, p / maxPeak))
  );

  const blob = new Blob([buffer], { type: 'audio/wav' });
  const url = URL.createObjectURL(blob);

  return {
    name,
    url,
    duration: Number((totalSamples / sampleRate).toFixed(2)),
    waveformPeaks,
    volume: defaultVolume,
    isSynthesized: true,
  };
}

/**
 * Generates clean procedural studio Background Sound Effects / Ambience WAV tracks on demand.
 */
export function generateBuiltInBgSfxTrack(presetId: BgSfxPresetId): AudioTrackData {
  const meta =
    BG_SFX_PRESETS.find((p) => p.id === presetId) || BG_SFX_PRESETS[0];
  const sampleRate = 22050;
  const totalSamples = Math.max(1, Math.round(sampleRate * meta.duration));
  const samples = new Float32Array(totalSamples);
  const rand = createNoiseGen(
    presetId.split('').reduce((acc, ch) => acc * 31 + ch.charCodeAt(0), 7)
  );

  let lp1 = 0;
  let lp2 = 0;
  let hpPrev = 0;
  let hpInPrev = 0;

  for (let i = 0; i < totalSamples; i++) {
    const t = i / sampleRate;
    const u = i / totalSamples;
    // Gentle edge fades to guarantee zero click artifacts
    const edgeFade =
      Math.min(1, t / 0.06) * Math.min(1, (meta.duration - t) / 0.08);
    let out = 0;

    switch (presetId) {
      case 'rain': {
        // Pink-ish rain hiss + random raindrop pings + soft distant rumble
        const n = rand();
        lp1 = lp1 * 0.82 + n * 0.18;
        lp2 = lp2 * 0.96 + n * 0.04;
        const dropBurst =
          Math.sin(t * 27.3) * Math.sin(t * 61.7) > 0.92 ? n * 0.35 : 0;
        const rumble =
          Math.sin(2 * Math.PI * 58 * t + Math.sin(t * 1.1)) *
          0.14 *
          (0.4 + 0.6 * Math.pow(Math.max(0, Math.sin(t * 0.6)), 3));
        out = (lp1 * 0.52 + lp2 * 0.35 + dropBurst + rumble) * 0.85;
        break;
      }

      case 'wind': {
        // Sweeping band-limited breeze
        const n = rand();
        const cutoff = 0.03 + 0.08 * (0.5 + 0.5 * Math.sin(t * 0.95));
        lp1 += cutoff * (n - lp1);
        lp2 += cutoff * 0.6 * (lp1 - lp2);
        const whistle =
          Math.sin(2 * Math.PI * (240 + Math.sin(t * 0.95) * 90) * t) *
          0.08 *
          (0.5 + 0.5 * Math.sin(t * 0.95));
        out = (lp2 * 2.4 + whistle) * 0.72;
        break;
      }

      case 'crowd': {
        // Warm room murmur: layered formant-modulated noise + soft babble cadence
        const n = rand();
        lp1 = lp1 * 0.88 + n * 0.12;
        const voiceMod1 = 0.5 + 0.5 * Math.sin(t * 7.2 + Math.sin(t * 2.1));
        const voiceMod2 = 0.5 + 0.5 * Math.sin(t * 11.4 + Math.cos(t * 1.7));
        const formant =
          Math.sin(2 * Math.PI * 210 * t) * 0.12 * voiceMod1 +
          Math.sin(2 * Math.PI * 340 * t) * 0.09 * voiceMod2 +
          Math.sin(2 * Math.PI * 520 * t) * 0.05 * voiceMod1;
        out = (lp1 * 0.75 + formant) * 0.85;
        break;
      }

      case 'suspense-drone': {
        // Deep cinematic pad with slow harmonic pulse
        const lfo = 0.65 + 0.35 * Math.sin(2 * Math.PI * 0.35 * t);
        const sub = Math.sin(2 * Math.PI * 55 * t) * 0.48;
        const fifth = Math.sin(2 * Math.PI * 82.4 * t) * 0.28;
        const minor = Math.sin(2 * Math.PI * 130.8 * t + Math.sin(t * 0.8)) * 0.16;
        const shimmer = Math.sin(2 * Math.PI * 261.6 * t) * 0.05 * lfo;
        out = (sub + fifth + minor + shimmer) * lfo * 0.82;
        break;
      }

      case 'whoosh': {
        // Dynamic air sweep peaking in the middle
        const env = Math.sin(Math.PI * Math.pow(u, 0.85));
        const n = rand();
        const alpha = 0.04 + env * 0.38;
        lp1 += alpha * (n - lp1);
        const hp = 0.94 * (hpPrev + lp1 - hpInPrev);
        hpPrev = hp;
        hpInPrev = lp1;
        const tone = Math.sin(2 * Math.PI * (120 + env * 340) * t) * 0.12 * env;
        out = (hp * 1.45 * env + tone) * 0.95;
        break;
      }

      case 'boom': {
        // Cinematic sub drop impact
        const env = Math.exp(-t * 2.1);
        const freq = 34 + 98 * Math.exp(-t * 9.5);
        const sub = Math.sin(2 * Math.PI * freq * t) * env;
        const punch = rand() * Math.exp(-t * 24) * 0.65;
        lp1 = lp1 * 0.75 + punch * 0.25;
        out = Math.tanh((sub * 1.2 + lp1 * 1.4) * 1.35) * 0.92;
        break;
      }

      case 'pop': {
        // Snappy cartoon bubble pop
        const env = Math.exp(-t * 14);
        const freq = 240 + 620 * Math.min(1, t * 18);
        const body = Math.sin(2 * Math.PI * freq * t) * env;
        const click = rand() * Math.exp(-t * 55) * 0.35;
        out = (body * 0.88 + click) * 0.95;
        break;
      }

      case 'applause': {
        // Layered clapping bursts
        const n = rand();
        const swell =
          Math.min(1, t / 0.4) * Math.min(1, (meta.duration - t) / 0.9);
        const clap1 = Math.pow(Math.max(0, Math.sin(t * 29.0)), 10);
        const clap2 = Math.pow(Math.max(0, Math.sin(t * 37.5 + 1.1)), 10);
        const clap3 = Math.pow(Math.max(0, Math.sin(t * 43.2 + 2.4)), 10);
        const hp = 0.78 * (hpPrev + n - hpInPrev);
        hpPrev = hp;
        hpInPrev = n;
        const density = 0.28 + (clap1 + clap2 + clap3) * 0.55;
        out = hp * density * swell * 0.9;
        break;
      }

      case 'heartbeat': {
        // Realistic lub-dub double pulse every 0.95s
        const beatCycle = t % 0.95;
        const lub =
          beatCycle < 0.16
            ? Math.sin(2 * Math.PI * 56 * beatCycle) * Math.exp(-beatCycle * 22)
            : 0;
        const dubT = beatCycle - 0.22;
        const dub =
          dubT >= 0 && dubT < 0.16
            ? Math.sin(2 * Math.PI * 48 * dubT) * Math.exp(-dubT * 24) * 0.72
            : 0;
        out = (lub + dub) * 0.95;
        break;
      }

      case 'clock-tick': {
        // Crisp alternating tick / tock every 0.5s
        const stepIdx = Math.floor(t / 0.5);
        const localT = t - stepIdx * 0.5;
        const isTick = stepIdx % 2 === 0;
        const env = Math.exp(-localT * 65);
        const freq = isTick ? 1950 : 1480;
        out =
          (Math.sin(2 * Math.PI * freq * localT) * 0.6 + rand() * 0.35) *
          env *
          0.88;
        break;
      }

      case 'bell-ding': {
        // Pure shimmering metallic bell chime
        const env1 = Math.exp(-t * 2.4);
        const env2 = Math.exp(-t * 4.2);
        out =
          (Math.sin(2 * Math.PI * 1046.5 * t) * 0.55 * env1 +
            Math.sin(2 * Math.PI * 2093 * t) * 0.28 * env2 +
            Math.sin(2 * Math.PI * 3136 * t) * 0.12 * Math.exp(-t * 7)) *
          0.9;
        break;
      }

      case 'camera-shutter': {
        // Mechanical dual shutter click
        const c1 = t < 0.08 ? rand() * Math.exp(-t * 58) : 0;
        const t2 = t - 0.11;
        const c2 = t2 >= 0 && t2 < 0.1 ? rand() * Math.exp(-t2 * 45) * 0.8 : 0;
        const ping =
          Math.sin(2 * Math.PI * 2400 * t) * Math.exp(-t * 40) * 0.25;
        out = (c1 + c2 + ping) * 0.95;
        break;
      }
    }

    samples[i] = out * edgeFade;
  }

  return encodeFloatSamplesToWavTrack(
    samples,
    sampleRate,
    `${meta.emoji} ${meta.name}`,
    meta.category === 'ambience' ? 0.55 : 0.85
  );
}
