// ============================================================
// Cacyli — Villa showcase: deck of cards (photos only)
// Photos are stacked and animate as a physical deck.
// The info panel stays in place and cross-fades content.
// ============================================================

const VillaShowcase = () => {
  const sectionRef = React.useRef(null);
  const photoRefs = React.useRef([]);
  const [activeIdx, setActiveIdx] = React.useState(0);
  const [pagerVisible, setPagerVisible] = React.useState(false);
  const villas = window.VILLAS;

  const SCROLL_PER_VILLA = 1; // viewports per villa

  React.useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const onScroll = () => {
      const sec = sectionRef.current;
      if (!sec) return;
      const rect = sec.getBoundingClientRect();
      const vh = window.innerHeight;
      const perStep = vh * SCROLL_PER_VILLA;
      const total = villas.length * perStep;

      const scrolled = Math.min(Math.max(-rect.top, 0), total);
      const progress = scrolled / perStep;
      const idx = Math.min(villas.length - 1, Math.floor(progress + 0.5));
      setActiveIdx(idx);

      const visible = rect.top <= 80 && rect.bottom > vh * 0.5;
      setPagerVisible(visible);

      // Animate ONLY the photo cards
      photoRefs.current.forEach((el, i) => {
        if (!el) return;
        const localP = progress - i;
        let transform, opacity = 1, zIndex;

        if (reduced) {
          // Skip motion — just show the active photo
          el.style.transform = 'translate3d(0,0,0)';
          el.style.opacity = i === idx ? '1' : '0';
          el.style.zIndex = String(villas.length - Math.abs(i - idx));
          return;
        }

        if (localP >= 1) {
          transform = `translate3d(-130%, -8%, 0) rotate(-22deg)`;
          opacity = 0;
          zIndex = 0;
        } else if (localP >= 0) {
          const e = localP;
          const ease = e < 0.5 ? 2 * e * e : 1 - Math.pow(-2 * e + 2, 2) / 2;
          const tx = -ease * 130;
          const ty = -ease * 8;
          const rot = -ease * 22;
          const scale = 1 - ease * 0.05;
          opacity = 1 - Math.max(0, (e - 0.6) / 0.4);
          transform = `translate3d(${tx}%, ${ty}%, 0) rotate(${rot}deg) scale(${scale})`;
          zIndex = villas.length + 10;
        } else {
          const depth = -localP;
          if (depth > 3) {
            transform = `translate3d(0, 14%, 0) scale(0.82)`;
            opacity = 0;
            zIndex = 0;
          } else {
            const ty = depth * 4.2;
            const scale = 1 - depth * 0.05;
            const rot = depth * 1.2;
            const tx = depth * 2.2;
            opacity = depth > 2.5 ? Math.max(0, 1 - (depth - 2.5) / 0.5) : 1;
            transform = `translate3d(${tx}%, ${ty}%, 0) rotate(${rot}deg) scale(${scale})`;
            zIndex = villas.length - Math.ceil(depth);
          }
        }

        el.style.transform = transform;
        el.style.opacity = String(opacity);
        el.style.zIndex = String(zIndex);
      });
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    onScroll();
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [villas.length]);

  const goTo = (i) => {
    const sec = sectionRef.current;
    if (!sec) return;
    const top = sec.offsetTop + i * window.innerHeight * SCROLL_PER_VILLA;
    window.scrollTo({ top, behavior: 'smooth' });
  };

  const totalHeight = `${villas.length * 100 * SCROLL_PER_VILLA + 50}vh`;
  const v = villas[activeIdx];

  return (
    <section
      className="villas villas-deck"
      id="villas"
      ref={sectionRef}
      aria-labelledby="villas-title"
      style={{ height: totalHeight, padding: 0 }}
    >
      <h2 id="villas-title" className="sr-only">Nos villas</h2>

      <div className="villa-frame">
        <div className="villas-heading">
          <span className="eyebrow eyebrow-pill">
            Nos villas — {String(activeIdx + 1).padStart(2, '0')} / {String(villas.length).padStart(2, '0')}
          </span>
        </div>

        <div className="vd-layout">
          {/* LEFT — Photo deck (animated) */}
          <div className="vd-photo-stage" aria-hidden="true">
            {villas.map((vv, i) => (
              <div
                key={vv.id}
                ref={(el) => (photoRefs.current[i] = el)}
                className={`vd-photo ph ${vv.img}`}
                data-label={vv.name}
              >
                <span className="villa-img-tag">{vv.tag}</span>
                <span className="villa-img-counter">
                  {String(i + 1).padStart(2, '0')} / {String(villas.length).padStart(2, '0')}
                </span>
              </div>
            ))}
          </div>

          {/* RIGHT — Info panel (stable position, content cross-fades) */}
          <div className="vd-info-stage" aria-live="polite">
            <article key={v.id} className="vd-info vd-info-fade">
              <span className="eyebrow">Bien {String(activeIdx + 1).padStart(2, '0')}</span>
              <h3>{v.name}</h3>
              <p className="location">
                <Icon name="pin" size={16} /> {v.location}
              </p>
              <p className="desc">{v.desc}</p>

              <div className="villa-specs">
                {v.specs.map((s, k) => (
                  <div key={k} className="villa-spec">
                    <span className="villa-spec-icon"><Icon name={s.icon} size={18} /></span>
                    <span className="villa-spec-text">
                      <span className="lab">{s.lab}</span>
                      <span className="val">{s.val}</span>
                    </span>
                  </div>
                ))}
              </div>

              <div className="villa-finance glass-deep">
                <div className="villa-finance-cell">
                  <span className="lab">Valeur du bien</span>
                  <span className="val">{v.price}</span>
                </div>
                <div className="villa-finance-cell accent">
                  <span className="lab">Rendement brut</span>
                  <span className="val">{v.yield}</span>
                </div>
                <div className="villa-finance-cell">
                  <span className="lab">Revenus / an</span>
                  <span className="val">{v.revenue}</span>
                </div>
              </div>

              <div className="villa-actions">
                <a
                  href="#"
                  className="btn btn-primary"
                  style={{ padding: '14px 24px', fontSize: '0.95rem' }}
                  aria-label={`Voir ${v.name} sur Airbnb · ${v.rate} par nuit (s'ouvre dans un nouvel onglet)`}
                >
                  <Icon name="link" size={16} />
                  Voir sur Airbnb · {v.rate}/nuit
                </a>
              </div>
            </article>
          </div>
        </div>

        {activeIdx === 0 && (
          <div className="deck-hint" aria-hidden="true">
            <span>Scroller pour défiler les cartes</span>
            <Icon name="arrow-down" size={16} />
          </div>
        )}
      </div>

      <nav
        className={`villa-pager ${pagerVisible ? 'is-visible' : ''}`}
        aria-label="Navigation entre les villas"
      >
        {villas.map((vv, i) => (
          <button
            key={vv.id}
            type="button"
            className={i === activeIdx ? 'is-active' : ''}
            onClick={() => goTo(i)}
            aria-label={`Aller à la villa ${vv.name}`}
            aria-current={i === activeIdx ? 'true' : undefined}
          >
            <span className="label">{vv.name}</span>
          </button>
        ))}
      </nav>
    </section>
  );
};

window.VillaShowcase = VillaShowcase;
