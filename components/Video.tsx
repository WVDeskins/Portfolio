'use client';

import { useEffect, useRef } from 'react';

type Props = {
  /** Name of a video in public/videos (name.webm, name.mp4, name-poster.jpg) */
  name?: string;
  /** Used when the video isn't in public/videos */
  src?: string;
  label?: string;
};

/** Muted, looping video that loads and plays only while it's near the screen. */
export default function Video({ name, src, label }: Props) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.muted = true; // React doesn't write the muted attribute, and browsers only autoplay muted video
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      el.controls = true;
      return;
    }
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) el.play().catch(() => {});
      else el.pause();
    }, { rootMargin: '200px' });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const base = name && `/videos/${name}`;
  return (
    <video ref={ref} muted loop playsInline preload="none" aria-label={label || undefined}
      {...(base ? { width: 1018, height: 866, poster: `${base}-poster.jpg` } : {})}>
      {base ? (
        <>
          <source src={`${base}.webm`} type="video/webm; codecs=av01.0.05M.08" />
          <source src={`${base}.mp4`} type="video/mp4" />
        </>
      ) : <source src={src} />}
    </video>
  );
}
