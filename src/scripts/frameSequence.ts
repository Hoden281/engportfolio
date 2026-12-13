// Shared helpers for scroll-driven image sequences drawn on a canvas.
// Used by ScrollSequence (exploded views) and FeaStudy (FEA load animations).
//
// Frames live at public/media/<dir>/frame_0001.<ext> ... frame_NNNN.<ext>.

import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Reads a theme color token, e.g. themeColor('--accent'). Live, so theme switches apply. */
const rootStyle = getComputedStyle(document.documentElement);
export const themeColor = (name: string) => rootStyle.getPropertyValue(name).trim();

/**
 * A URL parameter that freezes an animation at a point, e.g. ?seq=0.6.
 * Returns null when absent or not a number; clamps to 0..1.
 */
export function frozenProgress(param: string): number | null {
  const raw = new URLSearchParams(location.search).get(param);
  if (raw === null) return null;
  const n = Number(raw);
  return Number.isFinite(n) ? Math.min(1, Math.max(0, n)) : null;
}

export const clamp01 = (n: number) => Math.min(1, Math.max(0, n));

/** Starts loading every frame; onLoad(i) fires as each one arrives. */
export function loadFrames(dir: string, count: number, ext = 'webp', onLoad?: (i: number) => void) {
  const frames: HTMLImageElement[] = [];
  for (let i = 0; i < count; i++) {
    const img = new Image();
    img.decoding = 'async';
    img.src = `/media/${dir}/frame_${String(i + 1).padStart(4, '0')}.${ext}`;
    if (onLoad) img.onload = () => onLoad(i);
    frames.push(img);
  }
  return frames;
}

/** Index of the frame for progress t (0..1). */
export const frameIndex = (frames: HTMLImageElement[], t: number) => Math.round(clamp01(t) * (frames.length - 1));

/** The frame for progress t, falling back to the nearest earlier frame that has loaded. */
export function frameAt(frames: HTMLImageElement[], t: number) {
  if (!frames.length) return undefined;
  let i = frameIndex(frames, t);
  while (i > 0 && !frames[i].complete) i--;
  const img = frames[i];
  return img?.complete && img.naturalWidth ? img : undefined;
}

/** Draws an image scaled to fit inside w × h, centred. */
export function drawContain(ctx: CanvasRenderingContext2D, img: HTMLImageElement, w: number, h: number, alpha = 1) {
  const scale = Math.min(w / img.naturalWidth, h / img.naturalHeight);
  const dw = img.naturalWidth * scale;
  const dh = img.naturalHeight * scale;
  ctx.globalAlpha = alpha;
  ctx.drawImage(img, (w - dw) / 2, (h - dh) / 2, dw, dh);
  ctx.globalAlpha = 1;
}

/** Keeps the canvas backing store matched to its CSS size (capped at 2× DPR) and redraws on resize. */
export function fitCanvas(canvas: HTMLCanvasElement, ctx: CanvasRenderingContext2D, redraw: () => void) {
  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(canvas.clientWidth * dpr);
    canvas.height = Math.round(canvas.clientHeight * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    redraw();
  };
  new ResizeObserver(resize).observe(canvas);
}

/** Ties a tall section's scroll position (top at top → bottom at bottom) to onProgress(0..1). */
export function scrubSection(section: HTMLElement, onProgress: (t: number) => void) {
  ScrollTrigger.create({
    trigger: section,
    start: 'top top',
    end: 'bottom bottom',
    scrub: true,
    onUpdate: (self) => onProgress(self.progress),
  });
}
