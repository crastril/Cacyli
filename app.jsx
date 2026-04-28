// ============================================================
// Cacyli — App root
// ============================================================

const App = () => {
  useReveal();

  return (
    <>
      <a href="#main" className="skip-link">Aller au contenu principal</a>

      <div className="bg-ambient" aria-hidden="true">
        <div className="halo-3"></div>
      </div>

      <Nav />

      <main id="main">
        <Hero />
        <Performance />
        <VillaShowcase />
        <AirbnbModel />
        <FAQ />
        <CTABand />
      </main>

      <Footer />
    </>
  );
};

ReactDOM.createRoot(document.getElementById('root')).render(<App />);
