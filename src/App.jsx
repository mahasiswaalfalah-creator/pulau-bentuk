import { useEffect, useState } from "react";
import "./App.css";

const levels = [
  {
    id: 1,
    name: "Gerbang Pulau Bentuk",
    topic: "Mengenali tiga bentuk dasar",
    description:
      "Jelajahi pulau dan kumpulkan segitiga, persegi, serta lingkaran.",
    targets: ["Segitiga", "Persegi", "Lingkaran"],
    unlocked: true,
  },
  {
    id: 2,
    name: "Lembah Bentuk",
    topic: "Mengenali sisi dan titik sudut",
    description: "Pelajari jumlah sisi dan titik sudut bangun datar.",
    targets: ["3 sisi", "4 titik sudut", "Tanpa titik sudut"],
    unlocked: false,
  },
  {
    id: 3,
    name: "Hutan Bentuk",
    topic: "Penerapan bangun datar",
    description: "Temukan bangun datar dalam kehidupan sehari-hari.",
    targets: ["Jam", "Atap rumah", "Ubin"],
    unlocked: false,
  },
];

function App() {
  const [selectedLevel, setSelectedLevel] = useState(null);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    if (!notice) return;

    const timer = window.setTimeout(() => {
      setNotice("");
    }, 2200);

    return () => window.clearTimeout(timer);
  }, [notice]);

  function openLevel(level) {
    if (!level.unlocked) {
      setNotice("Selesaikan level sebelumnya untuk membuka level ini.");
      return;
    }

    setNotice("");
    setSelectedLevel(level);
  }

  function showMenu(name) {
    if (name === "Peta") {
      setSelectedLevel(null);
      setNotice("");
      return;
    }

    setNotice(`Menu ${name} akan dikembangkan berikutnya.`);
  }

  return (
    <main className="phone-app">
      {!selectedLevel ? (
        <section className="reference-screen">
          {/* SATU GAMBAR UTUH DESAIN DOSEN */}
          <img
            className="reference-image"
            src="/assets/00_map_screen_reference.png"
            alt="Peta Petualangan Pulau Bentuk"
            draggable="false"
          />

          {/* LEVEL 1 */}
          <button
            className="tap-area level-one"
            onClick={() => openLevel(levels[0])}
            aria-label="Masuk level 1"
          />

          {/* LEVEL 2 */}
          <button
            className="tap-area level-two"
            onClick={() => openLevel(levels[1])}
            aria-label="Level 2 terkunci"
          />

          {/* LEVEL 3 */}
          <button
            className="tap-area level-three"
            onClick={() => openLevel(levels[2])}
            aria-label="Level 3 terkunci"
          />

          {/* TOMBOL KEMBALI */}
          <button
            className="tap-area back-area"
            onClick={() => setNotice("Kamu sedang berada di halaman peta.")}
            aria-label="Kembali"
          />

          {/* PENGATURAN */}
          <button
            className="tap-area settings-area"
            onClick={() => setNotice("Pengaturan akan dikembangkan.")}
            aria-label="Pengaturan"
          />

          {/* MISI HARIAN */}
          <button
            className="tap-area daily-area"
            onClick={() => setNotice("Misi harian akan dikembangkan.")}
            aria-label="Misi harian"
          />

          {/* KOLEKSI BENTUK */}
          <button
            className="tap-area collection-area"
            onClick={() => setNotice("Koleksi bentuk akan dikembangkan.")}
            aria-label="Koleksi bentuk"
          />

          {/* NAVIGASI BAWAH */}
          <button
            className="tap-area nav-home"
            onClick={() => showMenu("Beranda")}
            aria-label="Beranda"
          />

          <button
            className="tap-area nav-map"
            onClick={() => showMenu("Peta")}
            aria-label="Peta"
          />

          <button
            className="tap-area nav-achievement"
            onClick={() => showMenu("Prestasi")}
            aria-label="Prestasi"
          />

          <button
            className="tap-area nav-material"
            onClick={() => showMenu("Materi")}
            aria-label="Materi"
          />

          <button
            className="tap-area nav-profile"
            onClick={() => showMenu("Profil")}
            aria-label="Profil"
          />

          {notice && (
            <div className="notice-message" role="status">
              <span>{notice}</span>
              <button onClick={() => setNotice("")} aria-label="Tutup">
                ×
              </button>
            </div>
          )}
        </section>
      ) : (
        <section className="mission-page">
          <button
            className="mission-back"
            onClick={() => {
              setSelectedLevel(null);
              setNotice("");
            }}
          >
            ← Kembali ke Peta
          </button>

          <div className="mission-content">
            <div className="mission-level">LEVEL {selectedLevel.id}</div>

            <h1>{selectedLevel.name}</h1>

            <p className="mission-topic">{selectedLevel.topic}</p>

            <div className="mission-card">
              <h2>Misi Petualangan</h2>

              <p>{selectedLevel.description}</p>

              <h3>Target yang harus dikumpulkan</h3>

              {selectedLevel.targets.map((target, index) => (
                <div className="target-item" key={target}>
                  <span>{index + 1}</span>
                  <strong>{target}</strong>
                </div>
              ))}

              <div className="mission-tip">
                Kumpulkan semua target untuk membuka gerbang soal!
              </div>
            </div>
          </div>
        </section>
      )}
    </main>
  );
}

export default App;
