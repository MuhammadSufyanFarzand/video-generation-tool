import { AudioTrackData } from '../types/studio';

/**
 * Extracts normalized waveform peak values (0.08 to 1.0) from an AudioBuffer
 */
export function extractWaveformPeaks(audioBuffer: AudioBuffer, barCount = 140): number[] {
  const rawData = audioBuffer.getChannelData(0);
  const blockSize = Math.max(1, Math.floor(rawData.length / barCount));
  const peaks: number[] = [];

  for (let i = 0; i < barCount; i++) {
    const start = i * blockSize;
    let sum = 0;
    for (let j = 0; j < blockSize; j++) {
      const sample = Math.abs(rawData[start + j] || 0);
      if (sample > sum) sum = sample;
    }
    peaks.push(sum);
  }

  const maxPeak = Math.max(...peaks, 0.01);
  return peaks.map((p) => Math.max(0.08, Math.min(1, p / maxPeak)));
}

/**
 * Decodes an uploaded File or Blob into AudioTrackData with waveform peaks and duration
 */
export async function decodeAudioFileToTrack(
  fileOrBlob: File | Blob,
  customName?: string
): Promise<AudioTrackData> {
  const arrayBuffer = await fileOrBlob.arrayBuffer();
  const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  const audioCtx = new AudioCtx();

  try {
    const audioBuffer = await audioCtx.decodeAudioData(arrayBuffer);
    const waveformPeaks = extractWaveformPeaks(audioBuffer, 150);
    const url = URL.createObjectURL(fileOrBlob);
    const name =
      customName ||
      (fileOrBlob instanceof File ? fileOrBlob.name : 'Recorded_Voiceover.webm');

    return {
      name,
      url,
      duration: Number(audioBuffer.duration.toFixed(2)),
      waveformPeaks,
      volume: 1.0,
    };
  } finally {
    await audioCtx.close().catch(() => {});
  }
}

/**
 * Generates a realistic 12-second synthesized narration cadence + background beat WAV Blob
 * so users can also test voiceover timeline synchronization with a single click
 */
export async function createDemoVoiceoverTrack(): Promise<AudioTrackData> {
  const sampleRate = 22050;
  const duration = 12;
  const totalSamples = sampleRate * duration;
  const buffer = new ArrayBuffer(44 + totalSamples * 2);
  const view = new DataView(buffer);

  const writeString = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  writeString(0, 'RIFF');
  view.setUint32(4, 36 + totalSamples * 2, true);
  writeString(8, 'WAVE');
  writeString(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true); // PCM
  view.setUint16(22, 1, true); // Mono
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeString(36, 'data');
  view.setUint32(40, totalSamples * 2, true);

  const peaks: number[] = [];
  const barCount = 150;
  const samplesPerBar = Math.floor(totalSamples / barCount);
  let currentBarPeak = 0;

  // Create distinct spoken-phrase cadence segments at 0-3s, 3.2-6.5s, 6.8-9.5s, 9.8-12s
  for (let i = 0; i < totalSamples; i++) {
    const t = i / sampleRate;
    const phraseEnvelope =
      (t >= 0.2 && t <= 2.8) ||
      (t >= 3.2 && t <= 6.2) ||
      (t >= 6.6 && t <= 9.2) ||
      (t >= 9.6 && t <= 11.7)
        ? 1.0
        : 0.08;

    const syllableMod =
      0.5 +
      0.5 * Math.sin(t * 19) * Math.cos(t * 7.5) * Math.sin(t * 3.2);

    const fundamental =
      Math.sin(2 * Math.PI * (165 + Math.sin(t * 4) * 25) * t) * 0.45 +
      Math.sin(2 * Math.PI * 330 * t) * 0.25 +
      Math.sin(2 * Math.PI * 495 * t) * 0.12;

    const sampleVal = fundamental * phraseEnvelope * syllableMod * 0.55;
    const clamped = Math.max(-1, Math.min(1, sampleVal));
    view.setInt16(44 + i * 2, clamped * 32767, true);

    const abs = Math.abs(clamped);
    if (abs > currentBarPeak) currentBarPeak = abs;

    if ((i + 1) % samplesPerBar === 0 && peaks.length < barCount) {
      peaks.push(Math.max(0.08, Math.min(1, currentBarPeak * 1.9)));
      currentBarPeak = 0;
    }
  }

  const blob = new Blob([buffer], { type: 'audio/wav' });
  const url = URL.createObjectURL(blob);

  return {
    name: 'Sample_Story_Voiceover.wav',
    url,
    duration,
    waveformPeaks: peaks,
    volume: 0.9,
    isSynthesized: true,
  };
}
