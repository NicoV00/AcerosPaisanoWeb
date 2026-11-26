import { useLayoutEffect, useRef } from "react";
import PropTypes from "prop-types";
import { gsap } from "gsap";
import { CustomEase } from "gsap/CustomEase";
gsap.registerPlugin(CustomEase);
import "./HeroIntro.css";

/*
  Pantalla de carga negra (la de antes) con la marca:
  1. Sobre negro, "ACEROS PAISANO" sube junto, al centro.
  2. Las palabras se separan hacia los lados y en el medio aparece el isologo.
  3. El negro sube como cortina; ACEROS · logo · PAISANO quedan fijos en el hero
     (los clones terminan en el píxel exacto del wordmark real) y entra todo lo demás.
*/

const ACEROS = "/images/logo-word-aceros.png";
const PAISANO = "/images/logo-word-paisano.png";
const ISO = "/images/logo-small.png";

const waitImg = (img) =>
  img && !(img.complete && img.naturalWidth) ? img.decode().catch(() => {}) : Promise.resolve();

export default function HeroIntro({ wordmarkRef, onReveal, onDone }) {
  const curtainRef = useRef(null);
  const aRef = useRef(null);
  const pRef = useRef(null);
  const isoRef = useRef(null);

  useLayoutEffect(() => {
    let tl;
    let killed = false;
    const html = document.documentElement;
    html.classList.add("hero-intro-lock");
    window.scrollTo(0, 0);

    const end = () => {
      html.classList.remove("hero-intro-lock");
      onDone?.();
    };

    // Sibling refs attach after this child layout effect. Measure next frame.
    const frame = requestAnimationFrame(() => {
    (async () => {
      const wm = wordmarkRef.current;
      const realA = wm?.querySelector(".hero-wordmark__word:not(.hero-wordmark__word--end)");
      const realP = wm?.querySelector(".hero-wordmark__word--end");
      const realIso = wm?.querySelector(".hero-wordmark__iso");
      if (!realA || !realP || !realIso) {
        onReveal?.();
        return end();
      }

      await Promise.all([
        waitImg(realA),
        waitImg(realP),
        waitImg(realIso),
        waitImg(aRef.current?.firstChild),
        waitImg(pRef.current?.firstChild),
        waitImg(isoRef.current),
      ]);
      if (killed) return;

      // Curvas propias
      CustomEase.create("apOut", "M0,0 C0.16,1 0.3,1 1,1"); // salida larga y sedosa
      CustomEase.create("apSpread", "M0,0 C0.6,0 0.1,1 1,1"); // arranca suave, aterriza suave
      CustomEase.create("apCurtain", "M0,0 C0.76,0 0.24,1 1,1"); // la cortina de antes, más fina

      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const rA = realA.getBoundingClientRect();
      const rP = realP.getBoundingClientRect();
      const rI = realIso.getBoundingClientRect();
      const masks = [aRef.current, pRef.current];

      // Cada clon ocupa el lugar final exacto de su par real
      [[aRef.current, rA], [pRef.current, rP], [isoRef.current, rI]].forEach(([m, r]) => {
        Object.assign(m.style, {
          left: `${r.left}px`,
          top: `${r.top}px`,
          width: `${r.width}px`,
          height: `${r.height}px`,
        });
      });

      // Arranque: "ACEROS PAISANO" juntas al centro de la pantalla
      const gap = rA.height * 0.9;
      const s0 = Math.min(1, (vw * 0.84) / (rA.width + rP.width + gap));
      const total = (rA.width + rP.width + gap) * s0;
      const left0 = vw / 2 - total / 2;
      const from = (r, cx) => ({
        x: cx - (r.left + r.width / 2),
        y: vh / 2 - (r.top + r.height / 2),
        scale: s0,
      });
      gsap.set(aRef.current, from(rA, left0 + (rA.width * s0) / 2));
      gsap.set(pRef.current, from(rP, left0 + total - (rP.width * s0) / 2));
      gsap.set(isoRef.current, { opacity: 0, scale: 0.86, filter: "brightness(0) invert(1) blur(14px)" });
      gsap.set(masks.map((m) => m.firstChild), { yPercent: 110 });
      masks.forEach((m) => (m.style.visibility = "visible"));

      tl = gsap.timeline({ defaults: { force3D: true }, onComplete: end });

      // 1. Suben juntas
      tl.to(masks.map((m) => m.firstChild), { yPercent: 0, duration: 0.95, ease: "apOut", stagger: 0.06 }, 0.1);

      // 2. Se separan hacia los lados…
      tl.to(masks, { x: 0, y: 0, scale: 1, duration: 1.15, ease: "apSpread" }, 1.05);

      // …y en el medio queda el logo
      tl.to(
        isoRef.current,
        { opacity: 1, scale: 1, filter: "brightness(0) invert(1) blur(0px)", duration: 0.9, ease: "apOut" },
        2.1
      );

      // 3. Sube el negro y entra todo lo demás
      tl.call(() => onReveal?.(), null, 2.1);
      tl.to(curtainRef.current, { yPercent: -100, duration: 0.95, ease: "apCurtain" }, 2.1);
    })();
    });

    return () => {
      cancelAnimationFrame(frame);
      killed = true;
      tl?.kill();
      html.classList.remove("hero-intro-lock");
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="hero-intro-overlay" aria-hidden="true">
      <div className="hero-intro-overlay__curtain" ref={curtainRef} />
      <div className="hero-intro-overlay__mask" ref={aRef}>
        <img src={ACEROS} alt="" />
      </div>
      <div className="hero-intro-overlay__mask" ref={pRef}>
        <img src={PAISANO} alt="" />
      </div>
      <img className="hero-intro-overlay__iso" ref={isoRef} src={ISO} alt="" />
    </div>
  );
}

HeroIntro.propTypes = {
  wordmarkRef: PropTypes.shape({ current: PropTypes.any }).isRequired,
  onReveal: PropTypes.func,
  onDone: PropTypes.func,
};
