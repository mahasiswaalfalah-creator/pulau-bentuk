import { useState } from "react";
import "./App.css";

// Data tiga level sesuai rancangan UTS

const levels = [
  {
    id: 1,
    name: "Gerbang Pulau Bentuk",
    topic: "Mengenali tiga bentuk dasar",
    description:
      "Temukan segitiga, persegi, dan lingkaran yang tersebar di pulau.",
    icon: "🏝️",
    image: "/assets/07_world_01_pulau_bentuk.png",
    node: "/assets/19_level_01_active_node.png",
    unlocked: true,
    targets: ["Segitiga", "Persegi", "Lingkaran"],
  },
  {
    id: 2,
    name: "Lembah Bentuk",
    topic: "Mengenali sisi dan titik sudut",
    description: "Kumpulkan bentuk berdasarkan jumlah sisi dan titik sudutnya.",
    icon: "⛰️",
    image: "/assets/08_world_02_hutan_segi_empat.png",
    node: "/assets/20_level_02_node.png",
    unlocked: false,
    targets: ["3 sisi", "4 sisi", "Tanpa titik sudut"],
  },
  {
    id: 3,
    name: "Hutan Bentuk",
    topic: "Menemukan bentuk di sekitar kita",
    description: "Temukan bangun datar pada benda-benda kehidupan sehari-hari.",
    icon: "🌳",
    image: "/assets/09_world_03_pegunungan_segitiga.png",
    node: "/assets/21_level_03_locked_node.png",
    unlocked: false,
    targets: ["Jam", "Atap rumah", "Ubin"],
  },
];

function App() {
  // Mengatur halaman yang sedang ditampilkan
  const [page, setPage] = useState("home");

  // Menyimpan level yang dipilih
  const [selectedLevel, setSelectedLevel] = useState(null);

  function openLevel(level) {
    if (!level.unlocked) return;

    setSelectedLevel(level);
    setPage("mission");
  }

  return (
    <main className="app-shell">
      {/* Header aplikasi */}
      <header className="topbar">
        <div className="brand">
          <div className="brand-icon">PB</div>
          <div className="brand-text">
            <span>GAME EDUKASI MATEMATIKA</span>
            <strong>PULAU BENTUK</strong>
          </div>
        </div>

        <div className="world-badge">🌴 DUNIA 1</div>
      </header>

      {/* HALAMAN UTAMA */}
      {page === "home" && (
        <section className="home-screen">
          <div className="hero-content">
            <div className="eyebrow">✨ PETUALANGAN DIMULAI DI SINI</div>

            <h1>
              Ayo Jelajahi
              <span>Pulau Bentuk!</span>
            </h1>

            <p className="hero-description">
              Belajar mengenal bangun datar sambil berpetualang, mengumpulkan
              bentuk, dan menyelesaikan tantangan matematika yang seru!
            </p>

            <div className="game-stats">
              <div className="stat-item">
                <strong>3</strong>
                <span>LEVEL</span>
              </div>

              <div className="stat-item">
                <strong>15</strong>
                <span>SOAL</span>
              </div>

              <div className="stat-item">
                <strong>100</strong>
                <span>POIN / JAWABAN BENAR</span>
              </div>
            </div>

            <button className="primary-button" onClick={() => setPage("map")}>
              MULAI PETUALANGAN
              <span>➜</span>
            </button>

            <p className="small-note">🎮 Siap belajar sambil bermain?</p>
          </div>

          {/* Ilustrasi pulau menggunakan CSS dan emoji */}
          <div className="hero-art">
            <div className="sun"></div>
            <div className="cloud cloud-one">☁️</div>
            <div className="cloud cloud-two">☁️</div>

            <div className="floating-shape shape-triangle">▲</div>
            <div className="floating-shape shape-circle">●</div>
            <div className="floating-shape shape-square">■</div>

            <div className="island">
              <div className="island-top">
                <span className="palm palm-left">🌴</span>
                <span className="island-star">⭐</span>
                <span className="palm palm-right">🌴</span>
              </div>

              <div className="island-bottom">
                <span>🏡</span>
                <span>🌼</span>
                <span>🌳</span>
              </div>
            </div>

            <div className="art-caption">WELCOME TO PULAU BENTUK</div>
          </div>
        </section>
      )}

      {/* HALAMAN PETA LEVEL */}

      {page === "map" && (
        <section className="map-screen">
          <button className="back-button" onClick={() => setPage("home")}>
            ← Kembali
          </button>

          <div className="map-banner">
            <img
              src="/assets/05_map_title_banner.png"
              alt="Peta Petualangan Pulau Bentuk"
            />
          </div>

          <div className="map-levels">
            {levels.map((level) => (
              <article
                className={`world-card ${
                  level.unlocked ? "world-active" : "world-locked"
                }`}
                key={level.id}
              >
                <div className="world-image">
                  <img
                    src={level.image}
                    alt={level.name}
                    className="world-background"
                  />

                  <img
                    src={level.node}
                    alt={`Status level ${level.id}`}
                    className="world-node"
                  />

                  {!level.unlocked && <div className="world-lock">🔒</div>}
                </div>

                <div className="world-details">
                  <span>LEVEL {level.id}</span>
                  <h2>{level.name}</h2>
                  <p>{level.topic}</p>

                  <button
                    disabled={!level.unlocked}
                    onClick={() => openLevel(level)}
                    className="world-play-button"
                  >
                    {level.unlocked ? "MASUK PETUALANGAN →" : "TERKUNCI"}
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* HALAMAN MISI LEVEL */}
      {page === "mission" && selectedLevel && (
        <section className="mission-screen">
          <button className="back-button" onClick={() => setPage("map")}>
            ← Kembali ke Peta
          </button>

          <div className="mission-card">
            <div className="mission-icon">{selectedLevel.icon}</div>

            <span className="eyebrow">MISI LEVEL {selectedLevel.id}</span>

            <h1>{selectedLevel.name}</h1>

            <p>{selectedLevel.description}</p>

            <h3>TARGET YANG HARUS DIKUMPULKAN</h3>

            <div className="target-list">
              {selectedLevel.targets.map((target, index) => (
                <div className="target-item" key={target}>
                  <span>{index + 1}</span>
                  <strong>{target}</strong>
                </div>
              ))}
            </div>

            <div className="mission-notice">
              💡 Kumpulkan semua target untuk membuka gerbang soal!
            </div>
          </div>
        </section>
      )}

      <footer className="footer">
        PETUALANGAN BANGUN DATAR • BELAJAR SAMBIL BERMAIN
      </footer>
    </main>
  );
}

export default App;
