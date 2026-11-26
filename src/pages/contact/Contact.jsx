import React, { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import "./Contact.css";
import { NavBar } from "../../components/navbar/navbar.jsx";
import { Footer } from "../../components/footer/Footer.jsx";
import ContactComponent from "../../components/contact/Contact";
import Seo from "../../components/Seo.jsx";

gsap.registerPlugin(ScrollTrigger);

export const Contact = () => {

  return (
    <section id="about" className="contact">
      <Seo path="/contacto" />
      <NavBar />
      <ContactComponent />
      <Footer />
    </section>
  );
};