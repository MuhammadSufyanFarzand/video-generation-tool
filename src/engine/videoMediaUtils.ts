/**
 * Video media probing & thumbnail extraction helper for timeline video import.
 */

import { extractWaveformPeaks } from './audioWaveformUtils';

export interface ProbedVideoInfo {
  name: string;
  videoUrl: string;
  duration: number;
  width: number;
  height: number;
  thumbnailUrl?: string;
  audioWaveformPeaks?: number[];
}

/**
 * Generates a subtle deterministic fallback waveform when a video container's
 * audio stream cannot be decoded in memory (or is too large / silent).
 */
function buildFallbackVideoPeaks(barCount = 120): number[] {
  const peaks: number[] = [];
  for (let i = 0; i < barCount; i++) {
    const wave =
      0.34 +
      0.22 * Math.sin(i * 0.42) +
      0.16 * Math.cos(i * 0.95) +
      0.1 * Math.sin(i * 1.7);
    peaks.push(Math.max(0.12, Math.min(0.88, wave)));
  }
  return peaks;
}

/**
 * Best-effort audio waveform extraction from a video File (capped at 45 MB to keep import fast).
 */
async function tryExtractVideoAudioPeaks(file: File): Promise<number[]> {
  if (file.size > 45 * 1024 * 1024) {
    return buildFallbackVideoPeaks(120);
  }
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return buildFallbackVideoPeaks(120);

    const arrayBuffer = await file.arrayBuffer();
    const audioCtx = new AudioCtx();
    try {
      const audioBuffer = await Promise.race([
        audioCtx.decodeAudioData(arrayBuffer.slice(0)),
        new Promise<never>((_, rej) =>
          window.setTimeout(() => rej(new Error('DECODE_TIMEOUT')), 3500)
        ),
      ]);
      return extractWaveformPeaks(audioBuffer, 140);
    } finally {
      await audioCtx.close().catch(() => {});
    }
  } catch {
    return buildFallbackVideoPeaks(120);
  }
}

export async function probeVideoFile(file: File): Promise<ProbedVideoInfo> {
  const cleanName = file.name.replace(/\.[^/.]+$/, '').trim() || file.name;
  const videoUrl = URL.createObjectURL(file);

  const peaksPromise = tryExtractVideoAudioPeaks(file);

  const baseInfo = await new Promise<ProbedVideoInfo>((resolve, reject) => {
    const video = document.createElement('video');
    video.preload = 'metadata';
    video.muted = true;
    video.playsInline = true;
    video.src = videoUrl;

    let settled = false;
    const finish = (info: ProbedVideoInfo) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(fallbackTimer);
      video.onloadedmetadata = null;
      video.onseeked = null;
      video.onerror = null;
      video.src = '';
      resolve(info);
    };

    const fallbackTimer = window.setTimeout(() => {
      finish({
        name: cleanName,
        videoUrl,
        duration: Math.max(
          1,
          Number.isFinite(video.duration) && video.duration > 0
            ? Number(video.duration.toFixed(2))
            : 8
        ),
        width: video.videoWidth || 1280,
        height: video.videoHeight || 720,
      });
    }, 4500);

    video.onerror = () => {
      if (settled) return;
      settled = true;
      window.clearTimeout(fallbackTimer);
      URL.revokeObjectURL(videoUrl);
      reject(new Error('VIDEO_DECODE_FAILED'));
    };

    video.onloadedmetadata = () => {
      const dur =
        Number.isFinite(video.duration) && video.duration > 0.1
          ? Number(video.duration.toFixed(2))
          : 8;
      const vw = video.videoWidth || 1280;
      const vh = video.videoHeight || 720;

      // Capture a compact JPEG thumbnail from near the start of the video
      const captureThumb = () => {
        let thumbnailUrl: string | undefined;
        try {
          if (video.videoWidth > 0 && video.videoHeight > 0) {
            const thumbCanvas = document.createElement('canvas');
            const targetW = 120;
            const targetH = Math.max(
              44,
              Math.round((video.videoHeight / video.videoWidth) * targetW)
            );
            thumbCanvas.width = targetW;
            thumbCanvas.height = targetH;
            const tCtx = thumbCanvas.getContext('2d');
            if (tCtx) {
              tCtx.drawImage(video, 0, 0, targetW, targetH);
              thumbnailUrl = thumbCanvas.toDataURL('image/jpeg', 0.72);
            }
          }
        } catch {
          // Thumbnail is optional
        }
        finish({
          name: cleanName,
          videoUrl,
          duration: dur,
          width: vw,
          height: vh,
          thumbnailUrl,
        });
      };

      video.onseeked = captureThumb;
      try {
        video.currentTime = Math.min(0.25, dur * 0.1);
      } catch {
        captureThumb();
      }
    };
  });

  const audioWaveformPeaks = await peaksPromise;
  return {
    ...baseInfo,
    audioWaveformPeaks,
  };
}
