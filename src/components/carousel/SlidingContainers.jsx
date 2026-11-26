import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Box } from '@mui/material';
import './SlidingContainers.css';

const SlidingContainers = () => {
  const items = [
    {
      title: "Encuéntranos",
      description: "Estamos en Ruta 5 Km 25.500, Las Piedras, Canelones. Coordinamos entregas programadas en todo Uruguay para que el acero llegue a tu obra cuando lo necesites.",
      buttonText: "Encontrar ahora",
      link: "https://www.google.com/maps?sca_esv=3d212cfe0cf3ba87&output=search&q=acero+paisano&source=lnms&fbs=ABzOT_BnMAgCWdhr5zilP5f1cnRvK9uZj3HA_MTJAA6lXR8yQOHuLLuvP9rOMou0fHm-Hy8eSubFbEldMsmAoEshXtP9tt6cBdTTkPoqUH2rp7zjSYFjeSGG4BlhQb6b48zLlYMqI6vZ4gzYBcaBejO-PTi4064AEXb_JBXmn7ualiXn97sfSS8bk6CCNpPXDUWiaaRBX5RLrgGRUMjLAZqV8zzpi3aJKg&entry=mc&ved=1t:200715&ictx=111",
      external: true
    },
    {
      title: "Productos y Servicios",
      description: "Mallas electrosoldadas, hierro cortado y doblado, armaduras de pilotes y barras de acero, fabricados bajo normas UNIT y con stock permanente en medidas estándar.",
      buttonText: "Explorar productos",
      link: "/productos",
      external: false
    },
    {
      title: "Conócenos",
      description: "Desde 2010 aportamos soluciones en acero a la construcción uruguaya. Conoce quiénes somos, nuestra visión y nuestro compromiso con la excelencia.",
      buttonText: "Empresa",
      link: "/sobre-nosotros",
      external: false
    },
    {
      title: "Contáctanos",
      description: "Un equipo de expertos disponible para asesorarte en tu próximo proyecto. Envíanos tu planilla de hierros o tus planos y te preparamos la cotización.",
      buttonText: "Contactar",
      link: "/contacto",
      external: false
    }
  ];

  // 4 copias: la animación corre -50% (2 juegos), así la tira siempre cubre
  // el viewport aunque la pantalla sea muy ancha.
  const allItems = [...items, ...items, ...items, ...items];

  // Tira infinita movida con JS: avanza sola y además se puede arrastrar
  // (dedo o mouse) para los dos lados. Al soltar conserva la inercia y vuelve
  // de a poco a su velocidad de crucero (la "tensión").
  const fatherRef = useRef(null);
  const trackRef = useRef(null);
  const dragMovedRef = useRef(false);

  useEffect(() => {
    const father = fatherRef.current;
    const track = trackRef.current;
    if (!father || !track) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let half = track.scrollWidth / 2;
    let x = 0;
    let v = 0;
    let hovering = false;
    let visible = true;
    let raf = 0;
    let last = performance.now();
    const drag = { id: null, active: false, startX: 0, startY: 0, startTrack: 0, lastX: 0, lastT: 0, vel: 0 };

    // velocidad de crucero: recorre medio track en 60s (desktop) / 40s (mobile)
    const cruise = () => {
      const secs = window.innerWidth <= 768 ? 40 : 60;
      return -(half / secs) * (reduced ? 0.35 : 1);
    };

    const wrap = (val) => {
      if (!half) return val;
      let r = val % half;
      if (r > 0) r -= half;
      return r;
    };

    const tick = (now) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      if (!drag.active) {
        const target = hovering ? 0 : cruise();
        // vuelve a la velocidad objetivo con un resorte suave
        v += (target - v) * (1 - Math.exp(-dt * 2.2));
        x = wrap(x + v * dt);
      }
      track.style.transform = `translate3d(${x}px,0,0)`;
      if (visible) raf = requestAnimationFrame(tick);
    };

    const start = () => {
      cancelAnimationFrame(raf);
      last = performance.now();
      raf = requestAnimationFrame(tick);
    };

    const onDown = (e) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      drag.id = e.pointerId;
      drag.active = false;
      drag.startX = drag.lastX = e.clientX;
      drag.startY = e.clientY;
      drag.startTrack = x;
      drag.lastT = performance.now();
      drag.vel = 0;
      dragMovedRef.current = false;
    };

    const onMove = (e) => {
      if (drag.id !== e.pointerId) return;
      const dx = e.clientX - drag.startX;
      const dy = e.clientY - drag.startY;
      if (!drag.active) {
        // solo toma el gesto si es horizontal: el scroll vertical sigue andando
        if (Math.abs(dx) < 6 || Math.abs(dx) < Math.abs(dy)) {
          if (Math.abs(dy) > 10) drag.id = null;
          return;
        }
        drag.active = true;
        dragMovedRef.current = true;
        father.setPointerCapture?.(e.pointerId);
        father.classList.add('is-dragging');
      }
      const now = performance.now();
      const ddt = Math.max(now - drag.lastT, 1) / 1000;
      const inst = (e.clientX - drag.lastX) / ddt;
      drag.vel = drag.vel * 0.7 + inst * 0.3;
      drag.lastX = e.clientX;
      drag.lastT = now;
      x = wrap(drag.startTrack + dx);
      if (wrap(drag.startTrack + dx) !== drag.startTrack + dx) {
        drag.startTrack = x - dx;
      }
    };

    const onUp = (e) => {
      if (drag.id !== e.pointerId) return;
      if (drag.active) {
        // soltar: hereda la velocidad del dedo (con tope) y decae a crucero
        const idle = performance.now() - drag.lastT > 90;
        v = idle ? 0 : Math.max(-2600, Math.min(2600, drag.vel));
        father.classList.remove('is-dragging');
      }
      drag.active = false;
      drag.id = null;
    };

    // tras arrastrar, el click no abre el link de la tarjeta
    const onClickCapture = (e) => {
      if (dragMovedRef.current) {
        e.preventDefault();
        e.stopPropagation();
        dragMovedRef.current = false;
      }
    };

    const onEnter = (e) => { if (e.pointerType === 'mouse') hovering = true; };
    const onLeave = (e) => { if (e.pointerType === 'mouse') hovering = false; onUp(e); };
    const onResize = () => {
      half = track.scrollWidth / 2;
      x = wrap(x);
    };

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) start();
      else cancelAnimationFrame(raf);
    });
    io.observe(father);

    father.addEventListener('pointerdown', onDown);
    father.addEventListener('pointermove', onMove);
    father.addEventListener('pointerup', onUp);
    father.addEventListener('pointercancel', onUp);
    father.addEventListener('pointerenter', onEnter);
    father.addEventListener('pointerleave', onLeave);
    father.addEventListener('click', onClickCapture, true);
    window.addEventListener('resize', onResize);
    start();

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      father.removeEventListener('pointerdown', onDown);
      father.removeEventListener('pointermove', onMove);
      father.removeEventListener('pointerup', onUp);
      father.removeEventListener('pointercancel', onUp);
      father.removeEventListener('pointerenter', onEnter);
      father.removeEventListener('pointerleave', onLeave);
      father.removeEventListener('click', onClickCapture, true);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  return (
    <div className="fatherContainer" ref={fatherRef}>
      <div className="sliderContainer" ref={trackRef}>
        {allItems.map((item, index) => (
          <Box key={index} className="sliderItem">
            <div>
              <h3>{item.title}</h3>
              <p>{item.description}</p>
            </div>
            {item.external ? (
              <a href={item.link} target="_blank" rel="noopener noreferrer">
                <button type="button">{item.buttonText}</button>
              </a>
            ) : (
              <Link to={item.link} onClick={() => window.scrollTo(0, 0)}>
                <button type="button">{item.buttonText}</button>
              </Link>
            )}
          </Box>
        ))}
      </div>
    </div>
  );
};

export default SlidingContainers;
