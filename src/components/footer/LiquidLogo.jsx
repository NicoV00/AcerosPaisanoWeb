import { Component, useEffect, useState } from "react";
import PropTypes from "prop-types";
import { LiquidMetal } from "@paper-design/shaders-react";

/*
  Isologo en metal líquido, el mismo shader de Paper (no un video):
  se renderiza en vivo con WebGL, el reflejo corre sobre la forma del logo
  y el fondo queda transparente sobre el negro del footer.
  Valores de partida = preset "Default" de Paper; tocá acá para afinarlo.
*/
const fallback = <img src="/images/logo-small.png" alt="" style={{ width: "100%", height: "100%", objectFit: "contain", filter: "brightness(0) invert(1)" }} />;

class ShaderBoundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? fallback : this.props.children; }
}
ShaderBoundary.propTypes = { children: PropTypes.node };

export default function LiquidLogo() {
  const [supported, setSupported] = useState(false);
  const [active, setActive] = useState(!document.hidden);
  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setActive(!document.hidden && !motion.matches);
    update();
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl2");
    setSupported(Boolean(gl));
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
    document.addEventListener("visibilitychange", update);
    motion.addEventListener("change", update);
    return () => {
      document.removeEventListener("visibilitychange", update);
      motion.removeEventListener("change", update);
    };
  }, []);

  if (!supported || !active) return fallback;
  return (
    <ShaderBoundary>
    <LiquidMetal
      image="/images/logo-small.png"
      colorBack="#00000000"
      colorTint="#ffffff"
      repetition={2}
      softness={0.3}
      shiftRed={0.08}
      shiftBlue={0.08}
      distortion={0.07}
      contour={0.4}
      angle={70}
      scale={0.9}
      fit="contain"
      speed={1}
      style={{ width: "100%", height: "100%" }}
    />
    </ShaderBoundary>
  );
}
