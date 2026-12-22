import { lazy, useEffect } from "react";
import Nav from "../components/Nav";
import CursorSpotlight from "../components/CursorSpotlight";
import Footer from "../components/Footer";
import Hero from "../components/Hero";
import { CubeProvider } from "../components/CubeController";
import DeferredSection from "../components/DeferredSection";
import { usePageMetadata } from "../hooks/usePageMetadata";

const Builder = lazy(() => import("../components/Builder"));
const Work = lazy(() => import("../sections/Work"));
const Timeline = lazy(() => import("../components/Timeline"));
const TechStack = lazy(() => import("../components/TechStack"));
const BeyondScreen = lazy(() => import("../components/BeyondScreen"));
const Contact = lazy(() => import("../components/Contact"));

export default function Home() {
  usePageMetadata("Niraj — Software Engineer · Product Builder", "/");

  useEffect(() => {
    document.title = "Niraj — Software Engineer · Product Builder";
  }, []);

  return (
    <CubeProvider>
      <main className="page-shell" id="main">
        <CursorSpotlight />
        <Nav />

        <div className="container" style={{ position: "relative", zIndex: 10 }}>
          <Hero />
          <DeferredSection id="builder" minHeight={440} component={Builder} />
          <DeferredSection id="work" minHeight={980} component={Work} />
          <DeferredSection id="chapter" minHeight={540} component={Timeline} />
          <DeferredSection id="tools" minHeight={720} component={TechStack} />
          <DeferredSection id="beyond" minHeight={520} component={BeyondScreen} />
          <DeferredSection id="contact" minHeight={520} component={Contact} />
        </div>

        <Footer />
      </main>
    </CubeProvider>
  );
}
