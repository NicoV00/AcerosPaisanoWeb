import { useEffect, useRef, useState } from 'react';
import PropTypes from 'prop-types';
import Box from '@mui/material/Box';

// The same Box, crop and styles; defer below-the-fold background downloads.
export default function DeferredBackground({ sx, ...props }) {
  const ref = useRef(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setReady(true);
        observer.disconnect();
      }
    }, { rootMargin: '400px' });
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);
  return <Box {...props} ref={ref} sx={{ ...sx, backgroundImage: ready ? sx.backgroundImage : 'none' }} />;
}

DeferredBackground.propTypes = { sx: PropTypes.object.isRequired };
