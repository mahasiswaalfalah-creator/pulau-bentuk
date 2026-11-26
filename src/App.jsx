import { useEffect, useState } from "react";
import { levels } from "./data/gameData";
import { isLevelUnlocked, loadProgress, saveProgress } from "./data/progress";
import "./App.css";

function App() {
  const [selectedLevel, setSelectedLevel] = useState(null);
  const [notice, setNotice] = useState("");
  const [progress, setProgress] = useState(loadProgress);

  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  useEffect(() => {
    if (!notice) return;

    const timer = window.setTimeout(() => setNotice(""), 2200);
    return () => window.clearTimeout(timer);
  }, [notice]);

  function openLevel(levelId) {
    const level = levels.find((item) => item.id === levelId);
    if (!level) return;

    if (!isLevelUnlocked(level.id, progress)) {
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

          {/* TITIK YANG SUDAH MEMILIKI KOORDINAT PADA PETA SAAT INI */}
          <button
            className="tap-area level-one"
            onClick={() => openLevel(1)}
            aria-label="Masuk level 1"
          />
          <button
            className="tap-area level-two"
            onClick={() => openLevel(2)}
            aria-label="Level 2 terkunci"
          />
          <button
            className="tap-area level-three"
            onClick={() => openLevel(3)}
            aria-label="Level 3 terkunci"
          />

          <button
            className="tap-area back-area"
            onClick={() => setNotice("Kamu sedang berada di halaman peta.")}
            aria-label="Kembali"
          />
          <button
            className="tap-area settings-area"
            onClick={() => setNotice("Pengaturan akan dikembangkan.")}
            aria-label="Pengaturan"
          />
          <button
            className="tap-area daily-area"
            onClick={() => setNotice("Misi harian akan dikembangkan.")}
            aria-label="Misi harian"
          />
          <button
            className="tap-area collection-area"
            onClick={() => setNotice("Koleksi bentuk akan dikembangkan.")}
            aria-label="Koleksi bentuk"
          />

          {/* NAVIGASI BAWAH */}
          <button className="tap-area nav-home" onClick={() => showMenu("Beranda")} aria-label="Beranda" />
          <button className="tap-area nav-map" onClick={() => showMenu("Peta")} aria-label="Peta" />
          <button className="tap-area nav-achievement" onClick={() => showMenu("Prestasi")} aria-label="Prestasi" />
          <button className="tap-area nav-material" onClick={() => showMenu("Materi")} aria-label="Materi" />
          <button className="tap-area nav-profile" onClick={() => showMenu("Profil")} aria-label="Profil" />

          {notice && (
            <div className="notice-message" role="status">
              <span>{notice}</span>
              <button onClick={() => setNotice("")} aria-label="Tutup">×</button>
            </div>
          )}
        </section>
      ) : (
        <section className="mission-page">
          <button className="mission-back" onClick={() => setSelectedLevel(null)}>
            ← Kembali ke Peta
          </button>

          <div className="mission-content">
            <div className="mission-level">DUNIA {selectedLevel.worldId} · LEVEL {selectedLevel.id}</div>
            <h1>{selectedLevel.name}</h1>
            <p className="mission-topic">{selectedLevel.worldName}</p>
            <p className="mission-topic">{selectedLevel.topic}</p>

            <div className="mission-card">
              <h2>Misi Petualangan</h2>
              <p>{selectedLevel.worldDescription}</p>
              <h3>Target yang harus dikumpulkan</h3>

              {selectedLevel.targets.map((target, index) => (
                <div className="target-item" key={target}>
                  <span>{index + 1}</span>
                  <strong>{target}</strong>
                </div>
              ))}

              <div className="mission-tip">
                Selesaikan tantangan untuk melanjutkan petualangan ke level berikutnya.
              </div>
            </div>
          </div>
        </section>
      )}
    </main>
  );
}

export default App;
