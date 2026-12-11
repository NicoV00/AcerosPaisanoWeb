import { useLayoutEffect, useRef } from "react";
import PropTypes from "prop-types";
import { gsap } from "gsap";
import { CustomEase } from "gsap/CustomEase";
gsap.registerPlugin(CustomEase);
import "./HeroIntro.css";

/*
  Pantalla de carga negra (la de antes) con la marca:
  1. Sobre negro, "ACEROS PAISANO" sube junto, al centro.
  2. Sobre el negro, las palabras viajan a su lugar del logo original
     (ACEROS sobre PAISANO, arriba a la izquierda). La barrita NO aparece acá.
  3. El negro sube como cortina y recién ahí entra la barrita, ya en
     movimiento hacia la izquierda hasta su lugar; el logo queda fijo en el hero
     (los clones terminan en el píxel exacto del wordmark real) y entra todo lo demás.
*/

const ACEROS = "/images/logo-word-aceros.png";
const PAISANO = "/images/logo-word-paisano.png";
const ISO = "/images/logo-iso-trim.png";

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
    let finished = false;
    let safetyTimer;
    const html = document.documentElement;

    // Scroll trabado hasta que termina la intro: los clones del logo están
    // fijos en la posición del hero, si la página se mueve quedan flotando.
    // overflow:hidden no alcanza porque Lenis scrollea por su cuenta.
    const block = (e) => e.preventDefault();
    const SCROLL_KEYS = new Set([" ", "PageDown", "PageUp", "ArrowDown", "ArrowUp", "Home", "End"]);
    const blockKeys = (e) => SCROLL_KEYS.has(e.key) && e.preventDefault();
    const pinTop = () => window.scrollY !== 0 && window.scrollTo(0, 0);
    const lock = () => {
      html.classList.add("hero-intro-lock");
      window.__lenis?.stop();
      window.addEventListener("wheel", block, { passive: false });
      window.addEventListener("touchmove", block, { passive: false });
      window.addEventListener("keydown", blockKeys);
      window.addEventListener("scroll", pinTop);
      window.scrollTo(0, 0);
    };
    const unlock = () => {
      html.classList.remove("hero-intro-lock");
      window.removeEventListener("wheel", block);
      window.removeEventListener("touchmove", block);
      window.removeEventListener("keydown", blockKeys);
      window.removeEventListener("scroll", pinTop);
      window.__lenis?.start();
    };
    lock();

    const end = () => {
      if (killed || finished) return;
      finished = true;
      clearTimeout(safetyTimer);
      unlock();
      onDone?.();
    };

    safetyTimer = setTimeout(() => {
      tl?.kill();
      onReveal?.();
      end();
    }, 6500);

    // Sibling refs attach after this child layout effect. Measure next frame.
    const frame = requestAnimationFrame(() => {
    // en la primera carga Lenis se crea después de este efecto: frenarlo acá
    if (!finished && !killed) window.__lenis?.stop();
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
      if (killed || finished) return;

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
      const isoShift = Math.max(40, rI.width * 0.9); // entra desde la derecha
      gsap.set(isoRef.current, { opacity: 0, x: isoShift, filter: "brightness(0) invert(1) blur(10px)" });
      gsap.set(masks.map((m) => m.firstChild), { yPercent: 110 });
      masks.forEach((m) => (m.style.visibility = "visible"));

      tl = gsap.timeline({ defaults: { force3D: true }, onComplete: end });

      // Cada paso arranca mientras el anterior se asienta (sin esperas muertas):
      // ~2,8 s en total.
      // 1. Suben juntas
      tl.to(masks.map((m) => m.firstChild), { yPercent: 0, duration: 0.75, ease: "apOut", stagger: 0.05 }, 0.05);

      // 2. Viajan a su lugar del logo original (apiladas, arriba a la izquierda);
      //    salen cuando la subida ya casi terminó.
      tl.to(masks, { x: 0, y: 0, scale: 1, duration: 0.95, ease: "apSpread" }, 0.6);

      // 3. Sube el negro mientras las palabras aterrizan, y entra todo lo demás
      tl.call(() => onReveal?.(), null, 1.3);
      tl.to(curtainRef.current, { yPercent: -100, duration: 0.85, ease: "apCurtain" }, 1.3);

      // …con el hero ya destapado arriba, entra la barrita deslizándose hacia
      // la izquierda hasta su lugar (nunca se ve sobre el negro)
      tl.to(
        isoRef.current,
        { opacity: 1, x: 0, filter: "brightness(0) invert(1) blur(0px)", duration: 1.0, ease: "apOut" },
        1.75
      );
    })();
    });

    return () => {
      clearTimeout(safetyTimer);
      cancelAnimationFrame(frame);
      killed = true;
      tl?.kill();
      unlock();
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
