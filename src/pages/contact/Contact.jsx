import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import "./Contact.css";
import { NavBar } from "../../components/navbar/navbar.jsx";
import { Footer } from "../../components/footer/Footer.jsx";
import ContactComponent from "../../components/contact/Contact";
import Seo from "../../components/Seo.jsx";

gsap.registerPlugin(ScrollTrigger);

// eslint-disable-next-line react/prop-types
export const Contact = ({ mode = "obra" }) => {
  const path = mode === "cv" ? "/trabaja-con-nosotros" : "/contacto";

  return (
    <section id="about" className="contact">
      <Seo path={path} />
      <NavBar />
      <ContactComponent key={mode} mode={mode} />
      <Footer />
    </section>
  );
};