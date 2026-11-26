// Animaciones compartidas (GSAP cargado bajo demanda).
//
// - blurReveal: los elementos aparecen desde desenfocados (blur + leve
//   subida + opacidad) cuando entran en pantalla, en cascada.
// - animateCut: el corte a 45° de las imágenes/videos arranca más grande y
//   se cierra a su tamaño final mientras la pieza entra con el scroll.
//
// Ambas respetan prefers-reduced-motion (dejan todo visible sin animar).

let gsapPromise = null;

export const loadMotion = () => {
  if (!gsapPromise) {
    gsapPromise = Promise.all([import("gsap"), import("gsap/ScrollTrigger")]).then(
      ([g, st]) => {
        const gsap = g.default || g.gsap;
        gsap.registerPlugin(st.ScrollTrigger);
        return { gsap, ScrollTrigger: st.ScrollTrigger };
      }
    );
  }
  return gsapPromise;
};

const reducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Clip-path con corte a 45° en los vértices sup-izq e inf-der. El tamaño sale
// de --cut (definido en CSS por breakpoint) multiplicado por --cut-k, que es
// lo que anima GSAP.
export const CUT_CLIP =
  "polygon(calc(var(--cut) * var(--cut-k, 1)) 0, 100% 0, 100% calc(100% - var(--cut) * var(--cut-k, 1)), calc(100% - var(--cut) * var(--cut-k, 1)) 100%, 0 100%, 0 calc(var(--cut) * var(--cut-k, 1)))";

// Mismo corte en toda la web, a 45° como la imagen de Sobre nosotros (64px)
export const CUT_VARS = { "--cut": { xs: "40px", md: "64px" } };

/**
 * Aparición desde blur. `targets`: elementos (o NodeList). Si `immediate`
 * es true anima apenas carga (para el hero); si no, al entrar en pantalla.
 * Devuelve una función de limpieza.
 */
export async function blurReveal(targets, { immediate = false, delay = 0, stagger = 0.1, y = 18, blur = 14 } = {}) {
  const els = Array.from(targets || []).filter(Boolean);
  if (!els.length) return () => {};
  if (reducedMotion()) return () => {};

  const { gsap, ScrollTrigger } = await loadMotion();
  const from = { opacity: 0, y, filter: `blur(${blur}px)` };
  const to = {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    duration: 1.1,
    ease: "power3.out",
    stagger,
    delay,
    clearProps: "filter,transform,will-change",
    willChange: "filter, transform, opacity",
  };

  if (immediate) {
    const tween = gsap.fromTo(els, from, to);
    return () => tween.kill();
  }

  // al entrar en pantalla, en cascada por grupo de elementos que entran juntos
  gsap.set(els, from);
  const batch = ScrollTrigger.batch(els, {
    start: "top 88%",
    once: true,
    onEnter: (group) => gsap.to(group, { ...to, delay: 0 }),
  });
  return () => batch.forEach((t) => t.kill());
}

/**
 * Corte que se cierra con el scroll + leve zoom-out del contenido.
 * `el` es el contenedor con clip-path CUT_CLIP; `inner` (opcional) la
 * imagen/video de adentro.
 */
export async function animateCut(el, inner) {
  if (!el || reducedMotion()) return () => {};
  const { gsap } = await loadMotion();
  const tl = gsap.timeline({
    scrollTrigger: { trigger: el, start: "top 95%", end: "top 35%", scrub: 0.8 },
  });
  tl.fromTo(el, { "--cut-k": 2.6 }, { "--cut-k": 1, ease: "none" }, 0);
  if (inner) tl.fromTo(inner, { scale: 1.12 }, { scale: 1, ease: "none" }, 0);
  return () => {
    tl.scrollTrigger?.kill();
    tl.kill();
  };
}
