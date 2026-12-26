import Header from './components/Header.jsx';
import Hero from './components/Hero.jsx';
import Capacidades from './components/Capacidades.jsx';
import Soluciones from './components/Soluciones.jsx';
import Proceso from './components/Proceso.jsx';
import Stack from './components/Stack.jsx';
import CasoReal from './components/CasoReal.jsx';
import Faq from './components/Faq.jsx';
import Contacto from './components/Contacto.jsx';
import Footer from './components/Footer.jsx';

export default function App() {
  return (
    <div className="relative min-h-screen overflow-x-clip">
      <div className="bg-scene" aria-hidden="true">
        <div className="bg-grid" />
        <div className="bg-orb bg-orb--teal" />
        <div className="bg-orb bg-orb--sky" />
      </div>

      <div className="relative z-10 flex min-h-screen flex-col">
        <Header />

        <main id="contenido" className="flex-1">
          <Hero />
          <Capacidades />
          <Soluciones />
          <Proceso />
          <Stack />
          <CasoReal />
          <Faq />
          <Contacto />
        </main>

        <Footer />
      </div>
    </div>
  );
}
