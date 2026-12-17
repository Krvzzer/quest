
import './App.css'

const areas = [
  { jp: 'かな', name: 'Kana', detail: 'Lectura y escritura' },
  { jp: '語彙', name: 'Vocabulario', detail: 'Palabras en contexto' },
  { jp: '文法', name: 'Gramática', detail: 'Cómo se construye el japonés' },
  { jp: '漢字', name: 'Kanji', detail: 'Caracteres y significados' },
]

function App() {
  const goToStudy = () => {
    document.getElementById('study')?.scrollIntoView({
      behavior: 'smooth',
    })
  }

  return (
    <main className="app-shell">
      <header className="topbar">
        <a className="brand" href="#home" aria-label="Nippon Quest, inicio">
          <span className="brand-mark">NQ</span>
          <span className="brand-name">Nippon Quest</span>
        </a>

        <span className="topbar-caption">日本語の旅</span>
      </header>

      <section className="hero" id="home">
        <div className="hero-content">
          <span className="eyebrow">TU CAMINO EN JAPONÉS</span>

          <h1>
            一歩ずつ、
            <br />
            <span>自然な日本語へ。</span>
          </h1>

          <p className="hero-description">
            Aprendé japonés a tu ritmo. Comprendé, practicá y
            construí un conocimiento que puedas usar en la vida real.
          </p>

          <button className="primary-button" onClick={goToStudy}>
            Explorar mi camino
            <span aria-hidden="true">↗</span>
          </button>
        </div>

        <div className="hero-decoration" aria-hidden="true">
          <span className="moon" />
          <span className="orbit orbit-one" />
          <span className="orbit orbit-two" />
          <span className="decoration-kanji">夜</span>
        </div>

        <div className="hero-character">
          <img
            src="/icons/kuru-main.svg"
            alt="Kuru, tu guía de Nippon Quest"
          />
        </div>

        <span className="hero-note">YORU NO KYOTO · 01</span>
      </section>

      <section className="study-section" id="study">
        <div className="section-heading">
          <div>
            <span className="eyebrow">学習 · APRENDIZAJE</span>
            <h2>Tu espacio de estudio</h2>
          </div>
          <span className="section-index">01 / 04</span>
        </div>

        <div className="area-grid">
          {areas.map((area, index) => (
            <article className="area-card" key={area.jp}>
              <span className="area-index">0{index + 1}</span>
              <span className="area-japanese">{area.jp}</span>
              <h3>{area.name}</h3>
              <p>{area.detail}</p>
              <span className="area-arrow" aria-hidden="true">↗</span>
            </article>
          ))}
        </div>
      </section>

      <footer className="footer">
        <span>NIPPON QUEST</span>
        <span>自分のペースで。 A tu propio ritmo.</span>
      </footer>
    </main>
  )
}

export default App
