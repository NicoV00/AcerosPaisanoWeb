import { forwardRef, useEffect, useRef, useState } from 'react';
import PropTypes from 'prop-types';

// Keep the existing video element and sizing. Fetch near the viewport and
// decode/play only while visible; retry blocked autoplay on a real gesture.
const ManagedVideo = forwardRef(function ManagedVideo(
  { children, src, eager = false, autoPlay = true, preload = 'metadata', ...props }, forwardedRef
) {
  const ref = useRef(null);
  const [loaded, setLoaded] = useState(eager);

  useEffect(() => {
    const video = ref.current;
    if (!video) return undefined;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let visible = false;
    let disposed = false;
    const update = () => {
      if (disposed) return;
      if (loaded && visible && autoPlay && !document.hidden && !motion.matches) {
        video.muted = true;
        video.play().catch(() => {});
      } else video.pause();
    };
    const nearby = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setLoaded(true);
        nearby.disconnect();
      }
    }, { rootMargin: '200px' });
    const viewport = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      update();
    });
    if (!loaded) nearby.observe(video);
    viewport.observe(video);
    video.addEventListener('loadeddata', update);
    document.addEventListener('visibilitychange', update);
    window.addEventListener('pointerdown', update, { passive: true });
    window.addEventListener('touchend', update, { passive: true });
    motion.addEventListener('change', update);
    return () => {
      disposed = true;
      nearby.disconnect();
      viewport.disconnect();
      video.pause();
      video.removeEventListener('loadeddata', update);
      document.removeEventListener('visibilitychange', update);
      window.removeEventListener('pointerdown', update);
      window.removeEventListener('touchend', update);
      motion.removeEventListener('change', update);
    };
  }, [loaded, autoPlay]);

  return (
    <video
      {...props}
      data-managed-video="true"
      ref={(node) => {
        ref.current = node;
        if (typeof forwardedRef === 'function') forwardedRef(node);
        else if (forwardedRef) forwardedRef.current = node;
      }}
      src={loaded ? src : undefined}
      preload={loaded ? preload : 'none'}
    >
      {loaded ? children : null}
    </video>
  );
});

ManagedVideo.propTypes = {
  children: PropTypes.node,
  src: PropTypes.string,
  eager: PropTypes.bool,
  autoPlay: PropTypes.bool,
  preload: PropTypes.oneOf(['none', 'metadata', 'auto']),
};

export default ManagedVideo;
