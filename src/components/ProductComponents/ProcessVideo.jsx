import { useState } from 'react';
import PropTypes from 'prop-types';
import ManagedVideo from '../ManagedVideo';

// Panel de video de planta para la ficha de producto: 16:9, corte a 45° en
// sup-izq e inf-der, y contador en mono. Si hay varias tomas se encadenan en orden
// (una barra por toma muestra el avance); si hay una sola, queda en loop.
const ProcessVideo = ({ sources = [], title }) => {
  const [index, setIndex] = useState(0);
  const [progress, setProgress] = useState(0);

  const many = sources.length > 1;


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
    <div className="process-video">
      <div className="process-video__frame">
        <ManagedVideo
          key={sources[index]}
          className="process-video__media"
          src={sources[index]}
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

ProcessVideo.propTypes = { sources: PropTypes.arrayOf(PropTypes.string), title: PropTypes.string };

export default ProcessVideo;
