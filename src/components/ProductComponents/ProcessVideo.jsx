import React, { useEffect, useRef, useState } from 'react';

// Panel de video de planta para la ficha de producto: 16:9 nativo, esquinas
// rectas y contador en mono. Si hay varias tomas se encadenan en orden
// (una barra por toma muestra el avance); si hay una sola, queda en loop.
const ProcessVideo = ({ sources = [], title }) => {
  const wrapRef = useRef(null);
  const videoRef = useRef(null);
  const [index, setIndex] = useState(0);
  const [progress, setProgress] = useState(0);
  const [inView, setInView] = useState(false);

  const many = sources.length > 1;

  // solo carga y reproduce cuando está en pantalla
  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return undefined;
    const io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), {
      rootMargin: '200px 0px',
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (inView && !reduce) v.play().catch(() => {});
    else v.pause();
  }, [inView, index]);

  if (!sources.length) return null;

  const onTime = (e) => {
    const v = e.currentTarget;
    if (v.duration) setProgress(v.currentTime / v.duration);
  };

  const onEnded = () => {
    setProgress(0);
    setIndex((i) => (i + 1) % sources.length);
  };

  const pad = (n) => String(n).padStart(2, '0');

  return (
    <div className="process-video" ref={wrapRef}>
      <div className="process-video__frame">
        <video
          key={sources[index]}
          ref={videoRef}
          className="process-video__media"
          src={inView || index > 0 ? sources[index] : undefined}
          muted
          playsInline
          loop={!many}
          preload="metadata"
          onTimeUpdate={many ? onTime : undefined}
          onEnded={many ? onEnded : undefined}
          aria-label={`Video de planta: ${title}`}
        />
        <span className="process-video__shade" aria-hidden="true" />

        <div className="process-video__meta" aria-hidden="true">
          <span>EN PLANTA</span>
          {many && (
            <span>
              {pad(index + 1)} / {pad(sources.length)}
            </span>
          )}
        </div>

        {many && (
          <div className="process-video__bars" aria-hidden="true">
            {sources.map((src, i) => (
              <span key={src} className="process-video__bar">
                <span
                  style={{
                    transform: `scaleX(${i < index ? 1 : i === index ? progress : 0})`,
                  }}
                />
              </span>
            ))}
          </div>
        )}
      </div>

    </div>
  );
};

export default ProcessVideo;
